// Plays a built chapter through the real page, at each size, and writes screenshots and <out>/summary.json.
// Usage: node tools/play-chapter.mjs <chN> [--sizes 390x844,1280x800] [--out <dir>] [--port 5493]
// Per bench step: open it with the builder hook (?chapter=<chN>&hook=1), screenshot, one wrong Send, then right Sends until the step is done,
// screenshot, and one replay of the step. Right builds are found by a search over the game's own actions (window.__GA__ legalActions, step,
// snapshot, restore) scored against the engine's check(): no per-family tables. Every action is then clicked through its [data-ga-action] element.
// Also walked once per size: read, lab and question steps that end a room (room-end screen), the chapter end, Credits and the way back to the hall.
// Recorded per step: ok or the failure, console errors, horizontal overflow, covered or off-screen [data-ga-action] controls.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(root, 'package.json'))('playwright');

const argv = process.argv.slice(2);
const opt = (name, fallback) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : fallback);
const chapter = argv.find((a) => /^ch\d+$/.test(a));
if (!chapter) {
  console.error('Usage: node tools/play-chapter.mjs <chN> [--sizes 390x844,1280x800] [--out <dir>] [--port 5493]');
  process.exit(2);
}
const only = opt('--only', null); // one step id, for repair rounds
const sizes = opt('--sizes', '390x844,1280x800').split(',').map((s) => s.split('x').map(Number));
const out = path.resolve(opt('--out', `/private/tmp/codex-debug-screenshots/${chapter}-build/`));
const port = Number(opt('--port', 5493));
const base = `http://127.0.0.1:${port}/play.html?chapter=${chapter}&hook=1`;
const dataDir = path.join(root, 'agent-book-game/game/data', chapter);
const steps = JSON.parse(readFileSync(path.join(dataDir, 'steps.json'), 'utf8'));
const rooms = JSON.parse(readFileSync(path.join(dataDir, 'rooms.json'), 'utf8'));
mkdirSync(out, { recursive: true });

// ---- in-page code (serialized by Playwright, so self-contained) ----

// Search for the actions that make the engine's check() pass: greedy, one action or a pair at a time, scored by how many leaves of the
// player's engine-shaped build equal the solved answer (numbers count partly). Returns {seq, ok}. The game is restored afterwards.
async function searchInPage({ family, wrong }) {
  const { families } = await import('/src/engine/index.js');
  const { plugins } = await import('/src/ui/benches/index.js');
  const G = window.__GA__;
  const plug = plugins[family];
  const F = families[family];
  const skip = (id) => /^(send|idle|probe|open:|cancel$)/.test(id);
  const flat = (v, p = '', m = new Map()) => {
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) flat(x, `${p}/${k}`, m);
    else m.set(p, v);
    return m;
  };
  const look = () => {
    const s = G.snapshot();
    const eb = plug.engineBuild({ case: s.case, build: s.build, held: s.held });
    const r = F.check(s.case, eb);
    if (r.fields?.rows) return { ok: r.ok, n: Object.values(r.fields.rows).filter(Boolean).length }; // worksheets report each row
    const want = flat(r.answer);
    let n = 0;
    for (const [k, v] of flat(eb)) {
      if (want.get(k) === v) n += 1;
      else if (typeof v === 'number' && typeof want.get(k) === 'number') n += 0.9 / (1 + Math.abs(v - want.get(k)));
    }
    return { ok: r.ok, n };
  };
  // restore() does not clear a piece held in hand, so put it down first (every trial then starts from the same state)
  const reset = (snap) => {
    G.restore(snap);
    if (G.legalActions().some((a) => a.id === 'cancel')) G.step('cancel');
  };
  const ids = () => G.legalActions().map((a) => a.id).filter((id) => !skip(id));
  const snap0 = G.snapshot();
  const seq = [];
  let cur = look();
  for (let i = 0; i < 60 && !cur.ok; i++) {
    const base = G.snapshot();
    let found = null;
    let best = -1;
    for (const a of ids()) {
      reset(base);
      G.step(a);
      const l = look();
      if (l.ok) { found = [a]; break; }
      if (l.n > cur.n && l.n > best) { best = l.n; found = [a]; } // the best single move, so a dial with +1, +10, +100 steps takes the big step first
    }
    if (!found) {
      reset(base);
      outer: for (const a of ids()) {
        reset(base);
        G.step(a);
        for (const b of ids()) {
          reset(base);
          G.step(a);
          G.step(b);
          const l = look();
          if (l.ok || l.n > cur.n) { found = [a, b]; break outer; }
        }
      }
    }
    reset(base);
    if (!found) break;
    for (const a of found) G.step(a);
    seq.push(...found);
    cur = look();
  }
  let wrongSeq = null;
  if (wrong && cur.ok) {
    // A wrong build that can still be sent (the lever may be off until every part is placed): the right one plus one more move.
    const done = G.snapshot();
    const sendable = () => { const lever = document.querySelector('[data-ga-action="send"]'); return !look().ok && lever && !lever.disabled; };
    outer: for (const a of ids()) {
      reset(done);
      G.step(a);
      if (sendable()) { wrongSeq = [...seq, a]; break; }
      for (const b of ids()) {
        reset(done);
        G.step(a);
        G.step(b);
        if (sendable()) { wrongSeq = [...seq, a, b]; break outer; }
      }
    }
  }
  reset(snap0);
  return { seq, ok: cur.ok, wrongSeq, left: ids().slice(0, 8), score: cur.n };
}

// Controls that are wider than the screen, or covered by another element once scrolled to the middle.
function auditInPage() {
  const scrolls = [...document.querySelectorAll('*')].filter((e) => e.scrollTop).map((e) => [e, e.scrollTop]);
  const offscreen = [];
  const covered = [];
  const els = [...document.querySelectorAll('[data-ga-action]')].filter((e) => !e.closest('[aria-hidden="true"]') && e.dataset.gaAction !== 'idle').slice(0, 80);
  for (const el of els) {
    const r0 = el.getBoundingClientRect();
    if (!r0.width || !r0.height || getComputedStyle(el).visibility === 'hidden') continue;
    if (r0.left < -1 || r0.right > innerWidth + 1) offscreen.push(el.dataset.gaAction);
    el.scrollIntoView({ block: 'center', inline: 'nearest' });
    const r = el.getBoundingClientRect();
    const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
    if (top && !el.contains(top) && !top.contains(el)) covered.push(`${el.dataset.gaAction} under ${top.className || top.tagName}`);
  }
  for (const [e, y] of scrolls) e.scrollTop = y;
  const wide = [document.documentElement, ...document.querySelectorAll('.work-desk, .capsule, .sheet')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.className || e.tagName);
  return { overflow: wide, offscreen, covered };
}

// ---- driver ----

const rows = [];
const server = spawn(process.execPath, [path.join(root, 'tools/serve-headers.mjs'), String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', (c) => no(new Error(`server exited ${c}`))); });
const browser = await chromium.launch();
try {
  for (const [width, height] of sizes) {
    const size = `${width}x${height}`;
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 600, isMobile: width < 600 });
    const page = await ctx.newPage();
    let errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text().slice(0, 120)}`));
    const shot = (name) => page.screenshot({ path: path.join(out, `${size}-${name}.png`) });
    const snap = (id) => page.evaluate((x) => { const s = window.__GA__.snapshot(); return { step: s.step, phase: s.phase, done: s.done.includes(x ?? s.step) }; }, id);
    const sheetText = async () => (await page.locator('.sheet.ruling').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const open = async (id) => {
      await page.evaluate((x) => window.__abg.jump(x), id);
      const op = page.locator('.opening .openleaf');
      if (await op.count()) { await op.click(); await page.locator('.opening').waitFor({ state: 'detached' }); }
    };
    const act = async (id, rec) => {
      const loc = page.locator(`[data-ga-action="${id}"]:not([disabled])`).first();
      if (!(await loc.count())) {
        // rank-list jumps (rank:<item>:<position>) are drag moves with no button of their own: click the item's up or down arrow until it gets there
        const jump = id.match(/^rank:([^:]+):(\d+)$/);
        if (jump) {
          const row = page.locator(`.rank-row[data-rank-item="${jump[1]}"]`);
          for (let i = 0; i < 20; i++) {
            const at = await row.evaluate((el) => [...el.parentNode.children].indexOf(el));
            if (at === Number(jump[2])) return;
            await row.locator(`.rank-move[data-rank-direction="${at < Number(jump[2]) ? 1 : -1}"]`).click({ timeout: 4000 });
          }
        }
        rec.noElement.push(id); await page.evaluate((x) => window.__GA__.step(x), id); return;
      }
      await loc.scrollIntoViewIfNeeded().catch(() => {});
      await loc.click({ timeout: 4000 }).catch(async () => { rec.clickFail.push(id); await page.evaluate((x) => window.__GA__.step(x), id); });
    };
    const proceed = async () => { // ruling or room-end screens: continue until neither is showing
      for (let i = 0; i < 4; i++) {
        const cont = page.locator('.sheet.ruling [data-ga-action="continue"]');
        const room = page.locator('.opening .pill.fwd');
        if (await cont.count()) { await cont.click(); await page.waitForTimeout(150); } else if (await room.count()) return 'roomEnd';
        else return null;
      }
      return null;
    };
    await page.goto(base);
    await page.waitForFunction(() => window.__abg);

    const newRec = (st) => ({ room: null, size, step: st.step, type: st.type, family: st.family ?? null, ok: false, failure: null, errors: [], overflow: [], offscreen: [], covered: [], noElement: [], clickFail: [], wrong: null, rounds: 0, replay: null, roomEnd: null });
    const finish = (rec) => { rec.errors = errors; errors = []; rows.push(rec); };
    const play = async (rec, wantWrong, shotName) => {
      for (let round = 0; round < 8; round++) {
        const now = await snap();
        if (now.phase !== 'bench' || now.step !== rec.step) return now;
        const st = steps.find((x) => x.step === rec.step);
        const plan = await page.evaluate(searchInPage, { family: st.family, wrong: wantWrong });
        if (!plan.ok) { rec.failure = `no right build found (${plan.seq.join(' ')}; score ${plan.score}; then offered ${plan.left.join(' ')})`; return null; }
        if (wantWrong) {
          wantWrong = false;
          const lever = page.locator('[data-ga-action="send"]');
          let seq = [];
          if (await lever.isDisabled().catch(() => true)) {
            if (!plan.wrongSeq) { rec.wrong = 'no wrong build could be sent'; continue; }
            seq = plan.wrongSeq;
          }
          for (const id of seq) await act(id, rec);
          await act('send', rec);
          await page.locator('.sheet.ruling').waitFor({ timeout: 4000 }).catch(() => {});
          const text = await sheetText();
          rec.wrong = /sends the capsule back|Wrong Send/i.test(text) ? 'ruled wrong' : `not ruled wrong: ${text.slice(0, 80)}`;
          if (round === 0) { await page.waitForTimeout(1200); await shot(`${rec.step}-wrong`); } // the ruling text reveals itself after a moment
          await proceed();
          continue;
        }
        if (round <= 1 && shotName && !rec.shotAfterTaken) await shot(`${rec.step}-before-build`).catch(() => {});
        for (const id of plan.seq) await act(id, rec);
        await act('send', rec);
        await page.locator('.sheet.ruling').waitFor({ timeout: 4000 }).catch(() => {});
        const text = await sheetText();
        rec.rounds += 1;
        if (!/takes the capsule|Stars for this capsule/i.test(text)) { rec.failure = `right build not accepted: ${text.slice(0, 120)}`; return null; }
        if (!rec.shotAfterTaken) { rec.shotAfterTaken = true; await page.waitForTimeout(1200); await shot(`${rec.step}-after`); }
        if ((await proceed()) === 'roomEnd') {
          rec.roomEnd = (await page.locator('.opening h2').innerText()).trim();
          await page.waitForTimeout(600); // the card pops in
          await shot(`roomend-${rec.step}`);
          await page.locator('.opening .pill.fwd').click();
          return snap();
        }
      }
      return snap();
    };

    // 1. the hall and the way in
    await page.goto(`http://127.0.0.1:${port}/play.html`);
    await page.locator('.book-hall-tile').first().waitFor();
    await shot('hall');
    await page.goto(base);
    await page.waitForFunction(() => window.__abg);

    // 2. every bench step
    for (const st of steps.filter((x) => x.type === 'challenge' && (!only || x.step === only))) {
      const rec = newRec(st);
      try {
        await open(st.step);
        await page.waitForFunction(() => window.__GA__.phase() === 'bench', null, { timeout: 5000 });
        await page.waitForTimeout(250);
        await shot(`${st.step}-before`);
        Object.assign(rec, await page.evaluate(auditInPage));
        const end = await play(rec, true, true);
        if (!rec.failure) {
          if (!(await snap(rec.step)).done) rec.failure = `step not done (phase ${end?.phase})`;
        }
        if (!rec.failure) { // replay once: the done step reopens in review mode
          await open(st.step);
          const phase = await snap();
          if (phase.phase !== 'bench') rec.replay = `not offered (phase ${phase.phase})`;
          else {
            const before = rec.rounds;
            await play(rec, false, false);
            rec.replay = rec.failure ? 'failed' : rec.rounds > before ? 'ok' : 'no capsule won';
          }
        }
        rec.ok = !rec.failure && !rec.wrong?.startsWith('not ruled') && rec.replay !== 'failed';
      } catch (e) {
        rec.failure = e.message.split('\n').slice(0, 3).join(' ').slice(0, 260);
      }
      finish(rec);
    }

    // 3. room ends: a save with everything before the room's last step done (the hook copies it into its sandbox),
    // then the last step played to its end. The last room ends the chapter instead.
    for (const [index, room] of rooms.entries()) {
      const last = steps.find((x) => x.step === room.steps.at(-1));
      if (only && only !== last.step) continue;
      const rec = newRec(last);
      rec.room = room.id;
      try {
        const before = steps.slice(0, steps.indexOf(last)).filter((x) => x.required).map((x) => x.step);
        await page.evaluate(([key, value]) => localStorage.setItem(key, value), ['agent-book-game:v2', JSON.stringify({ v: 2, chapters: { [chapter]: { v: 1, done: before, best: {}, answers: {}, at: { step: last.step, block: 0 }, reads: {}, reviews: {}, labs: [], seals: {} } } })]);
        await page.goto(`http://127.0.0.1:${port}/play.html?ga=1`); // the real hall and save; ?ga=1 only adds window.__GA__ once the chapter is entered
        await page.locator(`[data-hall-chapter="${chapter}"]`).click();
        const go = page.getByRole('button', { name: 'Go anyway', exact: true });
        const leaf = page.locator('.opening .openleaf');
        await go.or(leaf).first().waitFor();
        if (await go.isVisible()) await go.click();
        for (let i = 0; i < 3 && (await leaf.count()); i++) { await leaf.click(); await page.waitForTimeout(200); }
        await page.waitForFunction(() => window.__GA__);
        await shot(`${last.step}-before`);
        Object.assign(rec, await page.evaluate(auditInPage));
        if (last.type === 'challenge') {
          await page.waitForFunction(() => window.__GA__.phase() === 'bench');
          await play(rec, false, false);
          if (rec.failure) throw new Error(rec.failure);
          if (rec.roomEnd) { // play() already met, shot and left the room-end screen
            if (!(await page.locator('.opening .openleaf').first().waitFor({ timeout: 4000 }).then(() => true, () => false))) rec.failure = 'no opening of the next room after Continue';
            rec.ok = !rec.failure;
            finish(rec);
            continue;
          }
        } else if (last.type === 'read') {
          const full = page.locator('.sheet.kp .tab.back[data-ga-action="full"]');
          if (await full.count()) await full.click();
          const next = page.locator('.sheet [data-ga-action="next"]');
          const done = page.locator('.sheet [data-ga-action="done"]');
          await done.or(next).first().waitFor();
          for (let i = 0; i < 120 && (await next.count()); i++) {
            const label = await page.locator('.sheet .count').textContent();
            await next.click();
            await page.waitForFunction((c) => document.querySelector('.sheet .count')?.textContent !== c, label);
          }
          await shot(`${last.step}-last-page`);
          await done.click();
        } else if (last.type === 'lab') await page.locator('[data-ga-action="continue"]').click();
        else {
          await page.locator('#qa').fill('This answer is written by the play script and is long enough to save.');
          await page.locator('[data-ga-action="save"]').click();
          await shot(`${last.step}-after`);
          await page.locator('[data-ga-action="continue"]').click({ timeout: 4000 }).catch(() => {});
        }
        if (index === rooms.length - 1) {
          await page.waitForTimeout(500);
          rec.roomEnd = (await page.locator('body').innerText()).match(/chapter[^.\n]*complete/i)?.[0] ?? null;
          if (!rec.roomEnd) rec.failure = 'no chapter-complete scene after the last step';
        } else {
          const heading = page.locator('.opening h2');
          await heading.waitFor({ timeout: 5000 }).catch(() => {});
          const text = (await heading.count()) ? (await heading.innerText()).trim() : '';
          if (/complete/i.test(text)) {
            rec.roomEnd = text;
            await page.waitForTimeout(600); // the card pops in
            await shot(`roomend-${last.step}`);
            await page.locator('.opening .pill.fwd').click();
            await page.locator('.opening .openleaf').first().waitFor({ timeout: 4000 }).catch(() => { rec.failure = 'no opening of the next room after Continue'; });
          } else rec.failure = `no room-end screen after the last step (saw "${text}")`;
        }
        rec.ok = !rec.failure;
      } catch (e) {
        rec.failure = e.message.split('\n').slice(0, 3).join(' ').slice(0, 260);
      }
      finish(rec);
    }
    await page.goto(base);
    await page.waitForFunction(() => window.__abg);

    // 4. chapter end, Credits, the hall
    const end = newRec({ step: 'chapter-end', type: 'end' });
    try {
      await page.evaluate(() => window.__abg.finishAll());
      await page.waitForTimeout(400);
      await shot('chapter-end');
      Object.assign(end, await page.evaluate(auditInPage));
      await page.getByRole('button', { name: /credits/i }).first().click({ timeout: 4000 });
      await page.locator('#crtitle, h1').first().waitFor();
      const credits = await page.locator('body').innerText();
      await shot('credits');
      if (!new RegExp(`Chapter ${chapter.slice(2)}\\b`).test(credits)) end.failure = `Credits do not list Chapter ${chapter.slice(2)}`;
      await page.getByRole('button', { name: /book hall/i }).first().click({ timeout: 4000 });
      await page.locator('.book-hall-tile').first().waitFor({ timeout: 5000 });
      end.ok = !end.failure;
    } catch (e) {
      end.failure = e.message.split('\n')[0].slice(0, 160);
    }
    finish(end);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}

writeFileSync(path.join(out, 'summary.json'), `${JSON.stringify(rows, null, 1)}\n`);
console.log(['size', 'step', 'family', 'ok', 'wrong', 'replay', 'roomEnd', 'problems'].join('\t'));
for (const r of rows) {
  const problems = [r.failure, r.errors.length && `${r.errors.length} console errors`, r.overflow.length && `overflow ${r.overflow.join(',')}`, r.offscreen.length && `off-screen ${r.offscreen.length}`, r.covered.length && `covered ${r.covered.length}`, r.noElement.length && `no element ${r.noElement.length}`, r.clickFail.length && `click fell back ${r.clickFail.length}`].filter(Boolean).join('; ');
  console.log([r.size, r.step, r.family ?? r.type, r.ok ? 'ok' : 'FAIL', r.wrong ?? '', r.replay ?? '', r.roomEnd ?? '', problems].join('\t'));
}
process.exitCode = rows.every((r) => r.ok) ? 0 : 1;
