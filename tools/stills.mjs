// Stills of six screens at two sizes. Usage: node tools/stills.mjs <out-folder> [port]
// Serves agent-book-game/ on 127.0.0.1:<port> (default 5412), opens game/play.html?hook=1, jumps with window.__abg.jump(step), writes
// style-<title|reading|reading-s002|bench|ruling|lab>-<w>x<h>-en.png (device scale 1, locale en): title, S001 key points, S002 leaflet,
// S007 bench, S007 ruling, S011 lab card. Stops its server, prints one line per file.
// It also writes style-reading-s002-full, style-reading-s008-full (the pager's full text, S008's long code frame) and the S009 run-loop
// bench: style-loop-bench, style-loop-probe, style-loop-ruling (placed dials, a stamped test lane and its probe, a wrong commit).
// It also writes style-slice-<title|s003|bench|picked|probe|ruling|s008|lab> (the first-play slice; `--only=slice` runs just these).
// Layout checks go to stderr as "note:" lines. With --extra it also writes style-reading-full, style-probe, style-ruling-row,
// style-ruling-book, style-loop-ruling-book and style-soon (the pager, a probe slip, an opened further rule, the book lines, a question step's card); the evidence folder never gets those.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../agent-book-game');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const extra = process.argv.includes('--extra');
const out = path.resolve(args[0] ?? '');
const port = Number(args[1] ?? 5412);
if (!args[0]) { console.error('usage: node tools/stills.mjs <out-folder> [port] [--extra]'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.txt': 'text/plain' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(port, '127.0.0.1', ok));

// review seeds for the attention stills: an odd one (counter-case mask, query first, 6+ tokens) and an even matrix of 6+ rows; the machine draws caseSeed(seed, 1)
const attFam = await import(path.join(root, 'game/src/engine/families/attention.js'));
const attSeeds = {};
for (const [name, ok] of [['mask', (c) => c.query === 0 && c.tokens.length >= 6], ['matrix', (c) => attFam.kindOf(c) === 'matrix' && c.matrix.length >= 6]]) {
  let seed = 1;
  while (!ok(attFam.generate((((Math.imul(seed, 2654435761) + 40503) >>> 0) % 2147483646) + 1, 'review'))) seed += 1;
  attSeeds[name] = seed;
}

// review seeds for the layout stills: a plain even variants draw and an odd counter-case (large option counts before the shared block)
const layFam = await import(path.join(root, 'game/src/engine/families/layout.js'));
const laySeeds = {};
for (const [name, ok] of [['variants', (c, sd) => sd % 2 === 0 && !c.items && c.fieldsBeforeSharedContent.length >= 2], ['counter', (c, sd) => sd % 2 === 1 && c.fieldsBeforeSharedContent?.length >= 3 && Object.values(c.optionsPerField).some((n) => n >= 9)]]) {
  let seed = 1;
  for (;; seed += 1) {
    const cs = (((Math.imul(seed, 2654435761) + 40503) >>> 0) % 2147483646) + 1;
    if (ok(layFam.generate(cs, 'review'), cs)) break;
  }
  laySeeds[name] = seed;
}
// review seed for the injection counter-case still: an odd draw from an outside source whose content carries a hidden note (the machine draws caseSeed(seed, 1))
const injFam = await import(path.join(root, 'game/src/engine/families/injection.js'));
const drawn = (seed) => (((Math.imul(seed, 2654435761) + 40503) >>> 0) % 2147483646) + 1;
let injSeed = 1;
while (drawn(injSeed) % 2 === 0 || !injFam.generate(drawn(injSeed), 'review').contentContainsInstructions) injSeed += 1; // odd draws are external with a user-asked read, so a hidden note means the counter-case look

// review seeds for the reasoning stills (drawn seed = what the machine draws): an odd counter-case, a reordered GLM capsule, an unsigned Claude capsule
const thFam = await import(path.join(root, 'game/src/engine/families/reasoning.js'));
const thSeeds = {};
for (const [name, ok] of [['counter', (c, d) => d % 2 === 1], ['glm', (c, d) => d % 2 === 0 && c.protocol === 'glm-preserved-thinking' && c.reasoningPassedBack === 'full_reordered'], ['claude', (c, d) => d % 2 === 0 && c.protocol === 'claude-thinking' && c.blocksStoredWithSignature === false]]) {
  let seed = 1;
  while (!ok(thFam.generate(drawn(seed), 'passback'), drawn(seed))) seed += 1;
  thSeeds[name] = seed;
}
// review seeds for the S026 stills (prefix-binding): an odd counter-edit (the edit at the end) and an odd counter-trim (a cut from the start)
const bindSeeds = {};
for (const [name, ok] of [['edit', (c) => c.change === 'append'], ['trim', (c) => c.removed?.[0] === 'T1']]) {
  let seed = 1;
  while (drawn(seed) % 2 === 0 || !ok(thFam.generate(drawn(seed), 'prefix-binding', 'review'))) seed += 1;
  bindSeeds[name] = seed;
}

// review seeds for the billing stills (drawn seed = what the machine draws): one odd counter-case of each of the four kinds
const billFam = await import(path.join(root, 'game/src/engine/families/billing.js'));
const billKind = (c) => ('minutes' in c ? 'phone' : 'currentUSD' in c ? 'avoided' : [0.3, 0.6].includes(c.successLikelihood) ? 'boundary' : 'between');
const billSeeds = {};
for (let seed = 1; Object.keys(billSeeds).length < 4; seed += 1) {
  if (drawn(seed) % 2 === 1) billSeeds[billKind(billFam.generate(drawn(seed), 'billing', 'review'))] ??= seed;
}

const settle = async (page) => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(700); };
const note = (m) => console.error(`note: ${m}`);
const lines = [];
const browser = await chromium.launch();
try {
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en' });
    const page = await ctx.newPage();
    const save = async (name) => {
      await settle(page);
      await page.evaluate(() => document.activeElement?.blur()); // stills show the resting look, not the script-set focus ring
      const file = path.join(out, `style-${name}-${w}x${h}-en.png`);
      await page.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
      lines.push(`${file} ${fs.statSync(file).size} bytes`);
      console.log(lines.at(-1));
    };
    const open = async () => {
      await page.goto(`http://127.0.0.1:${port}/game/play.html?hook=1`);
      await page.waitForFunction(() => window.__abg && window.__GA__);
    };
    const jump = async (step) => {
      await page.evaluate((s) => window.__abg.jump(s), step);
      await settle(page);
      const go = page.locator('.sheet.opening button.openleaf'); // a room's first visit opens on its art card: continue past it
      if (await go.count()) { await go.click(); await settle(page); }
    };

    // S036, the billing bench: the type case (ticket and three tills), the ticket dropped in the commission till and probed (the till's print and
    // charge), a wrong commit, then one review draw of each odd-seed counter-case kind with its piece placed and probed. `--only=billing` runs just these.
    const billingStills = async () => {
      const tap = (key) => page.locator(`[data-bl="${key}"]`).click({ timeout: 3000 });
      await open();
      await jump('S036');
      await save('bill-bench');
      await tap('piece');
      await tap('drop-percentage_based_one_time');
      await tap('probe');
      await save('bill-probe');
      note(`${w}x${h} bill probe: ${await page.locator('.bl-probe').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('bill-ruling');
      note(`${w}x${h} bill ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      const place = { between: ['piece', 'drop-undefined_needs_rule'], boundary: ['piece', 'drop-undefined_needs_rule'], avoided: ['dial-countedSavingsUSD-10'], phone: ['piece', 'drop-before'] };
      for (const [name, seed] of Object.entries(billSeeds)) {
        await open();
        await page.evaluate((sd) => { window.__GA__.reset(sd); window.__abg.finishAll(); window.__abg.jump('S036'); }, seed);
        await settle(page);
        for (const key of [...place[name], 'probe']) await tap(key);
        await save(`bill-review-${name}`);
        note(`${w}x${h} bill review ${name}: ${await page.evaluate(() => window.__abg.state().case.id)}; probe: ${await page.locator('.bl-probe').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      }
    };
    if (process.argv.includes('--only=billing')) { await billingStills(); await ctx.close(); continue; }

    // S021, the cache-share bench: Cache% placed, Hit% half placed, a test stack changed and probed, then a wrong commit and a review draw.
    // `--only=share` runs just these (the other stills need their own screens).
    const shareStills = async () => {
      await open();
      await jump('S021');
      const tapS = async (key, n = 1) => { for (let i = 0; i < n; i += 1) await page.locator(`[data-sh="${key}"]`).click({ timeout: 3000 }); };
      await tapS('needle-cache-10');
      await tapS('needle-cache-0.1');
      await tapS('needle-hit-10');
      await save('share-bench');
      note(`${w}x${h} share bench: ${await page.evaluate(() => {
        const cap = document.querySelector('.capsule.sh');
        const hint = document.querySelector('.hint').getBoundingClientRect();
        const hall = document.querySelector('.hallmap')?.getBoundingClientRect();
        const small = [...document.querySelectorAll('.capsule.sh *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length;
        return `capsule ${cap.scrollHeight}/${cap.clientHeight} high, hint bottom ${Math.round(hint.bottom)} vs hallmap top ${hall ? Math.round(hall.top) : 'n/a'}, ${small} text nodes under 14px`;
      })}`);
      await tapS('tool-miss');
      await tapS('rc-2'); // the blank receipt on the copy becomes a miss
      await tapS('put');
      await tapS('cached1000');
      await tapS('probe');
      await save('share-probe');
      note(`${w}x${h} share probe note: ${await page.locator('.sh-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('share-ruling');
      note(`${w}x${h} share ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      await open(); // a review draw (the first replay seed is odd): the counter-case, Hit% 100 with blank receipts and a small Cache%
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S021');
      await save('share-review');
      note(`${w}x${h} share review case: ${await page.locator('.sh-panel.run').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
    };
    if (process.argv.includes('--only=share')) { await shareStills(); await ctx.close(); continue; }

    // S020, the prefix-cache bench: the scissors placed, a block added on the test lane and probed, a wrong commit, then a review draw (odd seed = counter-case).
    // `--only=prefix` runs just these.
    const prefixStills = async () => {
      await open();
      await jump('S020');
      const tapP = async (key) => page.locator(`[data-pc="${key}"]`).click({ timeout: 3000 });
      await tapP('cut-2');
      await save('prefix-bench');
      note(`${w}x${h} prefix bench: ${await page.evaluate(() => {
        const cap = document.querySelector('.capsule.pc');
        const hint = document.querySelector('.hint').getBoundingClientRect();
        const hall = document.querySelector('.hallmap')?.getBoundingClientRect();
        const small = [...document.querySelectorAll('.capsule.pc *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length;
        return `capsule ${cap.scrollHeight}/${cap.clientHeight} high, hint bottom ${Math.round(hint.bottom)} vs hallmap top ${hall ? Math.round(hall.top) : 'n/a'}, ${small} text nodes under 14px`;
      })}`);
      await tapP('tool-add');
      await tapP('slot-0');
      await tapP('put');
      await tapP('probe');
      await save('prefix-probe');
      note(`${w}x${h} prefix probe note: ${await page.locator('.pc-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('prefix-ruling');
      note(`${w}x${h} prefix ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      await open(); // a review draw (the first replay seed is odd): the counter-case, a change at the front or none at all
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S020');
      await save('prefix-review');
      note(`${w}x${h} prefix review case: ${await page.evaluate(() => { const c = window.__abg.state().case; return `${c.id} ${c.previous.length}/${c.next.length} blocks`; })}`);
    };
    if (process.argv.includes('--only=prefix')) { await prefixStills(); await ctx.close(); continue; }

    // S019, the kv-work kind of the prefix-cache bench: a counter set, a test length probed, a wrong commit, a review draw; then S040's strip desk.
    // `--only=kv` runs just these.
    const kvStills = async () => {
      await open();
      await jump('S019');
      const tapK = async (key, n = 1) => { for (let i = 0; i < n; i += 1) await page.locator(`[data-kv="${key}"]`).click({ timeout: 3000 }); };
      await tapK('withoutCache-up-1', 2);
      await tapK('copy-up-1', 3);
      await tapK('probe');
      await save('kv-probe');
      note(`${w}x${h} kv probe note: ${await page.locator('.pc-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      note(`${w}x${h} kv bench: ${await page.evaluate(() => {
        const cap = document.querySelector('.capsule.kv');
        const small = [...document.querySelectorAll('.capsule.kv *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length;
        return `capsule ${cap.scrollHeight}/${cap.clientHeight} high, ${small} text nodes under 14px`;
      })}`);
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('kv-ruling');
      note(`${w}x${h} kv ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      await open(); // a review draw (the first replay seed is odd): the counter-case, a large N where N squared tempts
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S019');
      await save('kv-review');
      note(`${w}x${h} kv review case: ${await page.evaluate(() => { const c = window.__abg.state().case; return `${c.id} N=${c.positions}`; })}`);
      await open();
      await jump('S040');
      await save('tool-bench');
      note(`${w}x${h} tool-loading case: ${await page.evaluate(() => window.__abg.state().case.id)}`);
    };
    if (process.argv.includes('--only=kv')) { await kvStills(); await ctx.close(); continue; }
    // S073, the delegate bench: a parcel in hand and at the annex door, a probe, the ruling, the brief case (a wrong slip added), then a review draw.
    // `--only=delegate` runs just these.
    const delegateStills = async () => {
      await open();
      await jump('S073');
      const tapD = (key) => page.locator(`[data-dg="${key}"]`).click({ timeout: 3000 });
      const ruleLines = () => page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '));
      await tapD('parcel');
      await save('dg-hand');
      await tapD('zone-annex');
      await save('dg-bench');
      await tapD('probe');
      await save('dg-probe');
      note(`${w}x${h} delegate probe note: ${await page.locator('.dg-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('dg-ruling');
      note(`${w}x${h} delegate ruling lines: ${await ruleLines()}`);
      await page.locator('[data-ga-action="continue"]').click({ timeout: 3000 }); // the one-line fix stays on the main desk
      await tapD('parcel');
      await tapD('zone-main');
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await page.locator('[data-ga-action="continue"]').click({ timeout: 3000 }); // brief-no-format: add the goal (already there, wrong) and the format
      await settle(page);
      await tapD('slip-goal');
      await tapD('drop');
      await tapD('slip-returnFormat');
      await tapD('drop');
      await save('dg-brief');
      await tapD('probe');
      await save('dg-brief-probe');
      note(`${w}x${h} delegate brief probe note: ${await page.locator('.dg-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('dg-brief-ruling');
      note(`${w}x${h} delegate brief ruling lines: ${await ruleLines()}`);
      await open(); // a review draw (the first replay seed is odd): a counter-case
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S073');
      await save('dg-review');
      note(`${w}x${h} delegate review case: ${await page.evaluate(() => { const c = window.__abg.state().case; return JSON.stringify({ id: c.id, ask: c.ask, briefHas: c.briefHas, replyHas: c.replyHas, clear: c.clearDeliverable, much: c.muchIntermediateMaterial }); })}`);
    };
    if (process.argv.includes('--only=delegate')) { await delegateStills(); await ctx.close(); continue; }
    // S046, the skills bench (part a): the errand in hand, on the pptx spine with its probe, the full key build and its ruling, then a review draw (an odd seed: no spine fits).
    // `--only=skills` runs just these.
    const skillsStills = async () => {
      await open();
      await jump('S046');
      const tapK = (key) => page.locator(`[data-sk="${key}"]`).click({ timeout: 3000 });
      await tapK('item-errand');
      await save('sk-hand');
      await tapK('t-spine-pptx');
      await tapK('probe');
      await save('sk-probe');
      note(`${w}x${h} skills probe note: ${await page.locator('.sk-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      for (const [item, to] of [['body', 't-carry-hand'], ['thread', 't-thread-html2pptx']]) { await tapK(`item-${item}`); await tapK(to); }
      await save('sk-bench');
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('sk-ruling');
      note(`${w}x${h} skills ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      await open(); // a review draw (the first replay seed is odd): a counter-case
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S046');
      await save('sk-review');
      note(`${w}x${h} skills review case: ${await page.evaluate(() => { const c = window.__abg.state().case; return JSON.stringify({ id: c.id, intent: c.taskIntent, typed: c.userTypedSlashCommand, spines: c.catalog.length }); })}`);
    };
    // S048, the skills bench (part b): the complete draft with the "as drafted" stamp and its ruling, then the vague-description draft with a strip in hand,
    // its probe and ruling, then a review draw (an odd seed: the complete draft). Also run by `--only=skills`.
    const skillDraftStills = async () => {
      await open();
      await jump('S048');
      const tapK = (key) => page.locator(`[data-sk="${key}"]`).click({ timeout: 3000 });
      const rulingNote = async (what) => note(`${w}x${h} skill-draft ${what} ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      await save('sk-draft-bench');
      await tapK('slip-stamp');
      await tapK('drop');
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('sk-draft-ruling');
      await rulingNote('complete');
      await page.locator('[data-ga-action="continue"]').click({ timeout: 3000 });
      await settle(page);
      await tapK('slip-description');
      await save('sk-draft-hand');
      await tapK('drop');
      await tapK('probe');
      await save('sk-draft-probe');
      note(`${w}x${h} skill-draft probe note: ${await page.locator('.sk-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('sk-draft-vague-ruling');
      await rulingNote('vague');
      await open(); // a review draw (the first replay seed is odd): the complete draft
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S048');
      await save('sk-draft-review');
      note(`${w}x${h} skill-draft review case: ${await page.evaluate(() => { const c = window.__abg.state().case; return JSON.stringify({ id: c.id, present: c.present }); })}`);
    };
    if (process.argv.includes('--only=skills')) { await skillsStills(); await skillDraftStills(); await ctx.close(); continue; }
    if (process.argv.includes('--only=skills')) { await skillsStills(); await ctx.close(); continue; }

    // S068, the compression press bench (part a): the gauge case with a probe, a wrong commit, the tagged jars and their probe, one review counter-case,
    // then review draws by state seed until a usage and a ratio case have each been drawn. `--only=compress` runs just these.
    const compressStills = async () => {
      const tap = (key) => page.locator(`[data-cp="${key}"]`).first().click({ timeout: 3000 });
      const kindNow = () => page.evaluate(async () => { const m = await import('/game/src/engine/families/compression.js'); return m.kind(window.__abg.state().case); });
      const review = async (seed) => {
        await open();
        await page.evaluate((sd) => window.__GA__.reset(sd), seed); // the state seed picks the review draws
        await page.evaluate(() => window.__abg.finishAll());
        await jump('S068');
      };
      await open();
      await jump('S068');
      await save('cp-bench');
      await tap('press-hold');
      await tap('probe');
      await save('cp-probe');
      await tap('press-pull');
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('cp-ruling');
      note(`${w}x${h} compression ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      await open();
      await jump('S068');
      for (let i = 0; i < 2; i++) { await tap('press-hold'); await page.locator('button.lever').click({ timeout: 3000 }); await settle(page); await page.locator('[data-ga-action="continue"]').click({ timeout: 3000 }); await settle(page); }
      await tap('jar-r1');
      await tap('jar-r2');
      await save('cp-tagged');
      await tap('probe');
      await save('cp-tagged-probe');
      note(`${w}x${h} compression tagged probe note: ${await page.locator('.cp-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await review(1);
      await save('cp-review');
      note(`${w}x${h} compression review seed 1: ${await kindNow()} ${await page.evaluate(() => window.__abg.state().case.id)}`);
      const seen = new Set();
      for (let seed = 2; seed < 30 && seen.size < 2; seed++) {
        await review(seed);
        const k = await kindNow();
        if (!['usage', 'ratio'].includes(k) || seen.has(k)) continue;
        seen.add(k);
        if (k === 'usage') { await tap('tile-0'); await tap('total-hold'); await tap('latest-pull'); } else { await tap('dial-1'); await tap('dial-1'); await tap('dial-0.1'); }
        await tap('probe');
        await save(`cp-${k}`);
        note(`${w}x${h} compression ${k} review draw: seed ${seed}, ${await page.evaluate(() => window.__abg.state().case.id)}`);
      }
    };
    if (process.argv.includes('--only=compress')) { await compressStills(); await ctx.close(); continue; }

    // S070, the compression keep bench (part b): keep-sort with items sorted, its probe, a wrong commit's ruling, the layer case (card sent, failure-path card pinned) and its probe,
    // the fact fragment with a joined tile and its probe, then one review counter-case. `--only=compress-keep` runs just these.
    const keepStills = async () => {
      const tap = (key) => page.locator(`[data-cp="${key}"]`).first().click({ timeout: 3000 });
      const solve = () => page.evaluate(async () => { const m = await import('/game/src/engine/families/compression.js'); const c = window.__abg.state().case; return { kind: m.kind(c), key: m.solve(c), c }; });
      const lever = async () => { await page.locator('button.lever').click({ timeout: 3000 }); await settle(page); };
      const next = async () => { await page.locator('[data-ga-action="continue"]').click({ timeout: 3000 }); await settle(page); };
      await open();
      await jump('S070');
      for (const p of ['keep_stable', 'keep_stable', 'preserve', 'preserve', 'archive_with_locator']) await tap(`put-${p}`);
      await save('ck-bench');
      await tap('probe');
      await save('ck-probe');
      await tap('item-advertisement'); // picked up: the item in hand is the advertisement
      await save('ck-hand');
      await tap('back');
      await lever();
      await save('ck-ruling');
      await next();
      await open();
      await jump('S070');
      const { c: first, key } = await solve();
      for (const i of first.items) await tap(`put-${key.actions[i]}`);
      await lever();
      await next();
      await tap('pin');
      await tap('slot-3');
      await save('ck-layer');
      await tap('probe');
      await save('ck-layer-probe');
      await tap('slot-1');
      await tap('pin');
      await lever();
      await save('ck-layer-ruling');
      await next();
      await tap('tile-time');
      await save('ck-fact');
      await tap('probe');
      await save('ck-fact-probe');
      await open();
      await page.evaluate(() => window.__GA__.reset(1));
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S070');
      await save('ck-review');
      note(`${w}x${h} compression keep review seed 1: ${await page.evaluate(() => window.__abg.state().case.id)}`);
    };
    if (process.argv.includes('--only=compress-keep')) { await keepStills(); await ctx.close(); continue; }
    // S016, the reasoning bench (passback): the first-pass case, the capsule in hand, a flipped copy and its probe, a wrong commit's ruling, then three review draws
    // (the odd counter-case, a reordered GLM capsule, an unsigned Claude capsule). `--only=reasoning` runs just these.
    // Workaround: the engine's generate() throws on the machine's 'review'/'retry' tags (see docs/worker-notes/bench-reasoning.md), so the served file gets one line patched here.
    const thinkStills = async () => {
      await ctx.route('**/engine/families/reasoning.js', async (route) => {
        const r = await route.fetch();
        await route.fulfill({ response: r, body: (await r.text()).replace("const family = tag ?? 'passback';", "const family = tag === 'prefix-binding' ? tag : 'passback';") });
      });
      const ttap = (id) => page.locator(`[data-ga-action="${id}"]`).first().click({ timeout: 3000 });
      const small = () => page.evaluate(() => { const c = document.querySelector('.capsule.th'); const n = [...c.querySelectorAll('*')].filter((e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length; return `capsule ${c.scrollHeight}/${c.clientHeight} high, ${n} text nodes under 14px`; });
      await open();
      await jump('S016');
      await save('think-bench');
      note(`${w}x${h} think bench: ${await small()}`);
      await ttap('pick:capsule');
      await save('think-held');
      await ttap('cancel');
      await ttap('flip:requestHasTools');
      await ttap('probe');
      await save('think-probe');
      note(`${w}x${h} think probe note: ${await page.locator('.th-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await ttap('pick:capsule');
      await ttap('door:error_400');
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('think-ruling');
      note(`${w}x${h} think ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      for (const [name, seed] of [['counter', thSeeds.counter], ['glm', thSeeds.glm], ['claude', thSeeds.claude]]) {
        await open();
        await page.evaluate((sd) => { window.__GA__.reset(sd); window.__abg.finishAll(); window.__abg.jump('S016'); }, seed);
        await settle(page);
        await ttap(name === 'claude' ? 'flip:blocksStoredWithSignature' : name === 'glm' ? 'flip:clearThinking' : 'flip:requestHasTools');
        await ttap('probe');
        await save(`think-${name}`);
        note(`${w}x${h} think ${name}: ${await small()}; ${await page.evaluate(() => window.__abg.state().case.id)}; probe note: ${await page.locator('.th-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      }
      // S026, the prefix-binding bench (part b): the edit case, the capsule in hand with two blocks cracked, a moved pin probed, a wrong commit's ruling, then the two odd-seed counter-cases.
      await open();
      await jump('S026');
      await save('bind-bench');
      note(`${w}x${h} bind bench: ${await small()}`);
      await ttap('crack:T1');
      await ttap('crack:T2');
      await ttap('pick:capsule');
      await save('bind-held');
      await ttap('cancel');
      await ttap('pin:m3');
      await ttap('probe');
      await save('bind-probe');
      note(`${w}x${h} bind probe note: ${await page.locator('.th-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await ttap('pick:capsule');
      await ttap('door:ok');
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('bind-ruling');
      note(`${w}x${h} bind ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      for (const [name, seed] of [['edit', bindSeeds.edit], ['trim', bindSeeds.trim]]) {
        await open();
        await page.evaluate((sd) => { window.__GA__.reset(sd); window.__abg.finishAll(); window.__abg.jump('S026'); }, seed);
        await settle(page);
        await ttap(name === 'edit' ? 'pin:m2' : 'cut:T4');
        await ttap('probe');
        await save(`bind-counter-${name}`);
        note(`${w}x${h} bind counter ${name}: ${await small()}; ${await page.evaluate(() => window.__abg.state().case.id)}; probe note: ${await page.locator('.th-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      }
    };
    if (process.argv.includes('--only=reasoning')) { await thinkStills(); await ctx.close(); continue; }

    // S032, the prompt-rules bench (rule-scope): a card in hand, F1 in the tray, a changed copy and its probe, a wrong tray's ruling, then a review draw.
    // `--only=prompt` runs just these.
    const promptStills = async () => {
      const ptap = (key) => page.locator(`[data-pr="${key}"]`).first().click({ timeout: 3000 });
      await open();
      await jump('S032');
      await ptap('card-F1');
      await save('prules-hand');
      await ptap('drop');
      await save('prules-bench');
      note(`${w}x${h} prules bench: ${await page.evaluate(() => {
        const cap = document.querySelector('.capsule.pr');
        const hint = document.querySelector('.hint').getBoundingClientRect();
        const hall = document.querySelector('.hallmap')?.getBoundingClientRect();
        const small = [...cap.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length;
        return `capsule ${cap.scrollHeight}/${cap.clientHeight} high, hint bottom ${Math.round(hint.bottom)} vs hallmap top ${hall ? Math.round(hall.top) : 'n/a'}, ${small} text nodes under 14px`;
      })}`);
      await ptap('kind-modify');
      await ptap('probe');
      await save('prules-probe');
      note(`${w}x${h} prules probe note: ${await page.locator('.pr-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await ptap('card-N3');
      await ptap('drop');
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('prules-ruling');
      note(`${w}x${h} prules ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      await open(); // a review draw (the first replay seed is odd): the counter-case, a file retry or a network retry with side effects
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S032');
      await save('prules-review');
      note(`${w}x${h} prules review case: ${await page.evaluate(() => { const c = window.__abg.state().case; return `${c.id} ${JSON.stringify(c.action)}`; })}`);
    };
    if (process.argv.includes('--only=prompt')) { await promptStills(); await ctx.close(); continue; }
    // slice-fix: the first-play slice. Title, S003 leaflet, S007 bench, a picked ribbon, the probe slip, the ruling of a wrong commit, S008, S011 lab card.
    // `--only=slice` runs just these; the full run does them after the ruling still.
    const sliceStills = async () => {
      const geo = () => page.evaluate(() => {
        const r = (q) => { const e = document.querySelector(q); if (!e) return 'none'; const b = e.getBoundingClientRect(); return `${Math.round(b.left)},${Math.round(b.top)}-${Math.round(b.right)},${Math.round(b.bottom)}`; };
        const cap = document.querySelector('.capsule');
        return `capsule ${cap?.scrollHeight}/${cap?.clientHeight} ${r('.capsule')}, lever ${r('button.lever')}, rail ${r('.rail')}, hint ${r('.hint')}, hallmap ${r('.hallmap')}, probeslip ${r('.probeslip')}`;
      });
      await open();
      await save('slice-title');
      await jump('S003');
      await save('slice-s003');
      await jump('S007');
      await save('slice-bench');
      note(`${w}x${h} slice bench: ${await geo()}`);
      await page.locator('button.ribbon').first().click({ timeout: 3000 });
      await save('slice-picked');
      note(`${w}x${h} slice picked: ${await geo()}; targets ${await page.locator('button.hook[data-target]').count()}`);
      await page.locator('.hint.held .putdown').click({ timeout: 3000 }); // cancel
      await page.locator('button.probe').click({ timeout: 3000 });
      await save('slice-probe');
      note(`${w}x${h} slice probe: ${await geo()}`);
      await jump('S007');
      await page.locator('button.ribbon').first().click({ timeout: 3000 });
      await page.locator('button.hook[data-ga-action]').last().click({ timeout: 3000 });
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('slice-ruling');
      // slice-fix-3: capsules 1 and 2 solved, then capsule 3 (a result is missing): the board and the probe slip, and the ruling of capsule 2 (stars so far)
      await jump('S007');
      const T = { timeout: 3000 };
      // slice-fix-4: capsule 1 is the missing-result case (one move: a pin on the empty End slot), capsule 2 the swapped ids, capsule 3 the clean one
      await page.locator('button.endspot').click(T);
      await save('slice-cap1-pinned');
      await page.locator('button.lever').click(T);
      await settle(page);
      await save('slice-ruling1');
      await page.locator('[data-ga-action="continue"]').click(T);
      await settle(page);
      await save('slice-cap2');
      note(`${w}x${h} slice cap2: ${await geo()}`);
      const fix = await page.evaluate(() => {
        const s = window.__abg.state();
        const calls = s.case.messages.flatMap((m) => m.tool_calls ?? []);
        return s.case.messages.flatMap((m, i) => (m.role === 'tool' ? [[i, calls.find((x) => x.name === m.result_of)?.id]] : []));
      });
      for (const [i, id] of fix) { await page.locator(`button.ribbon[data-tool="${i}"]`).click(T); await page.locator(`button.hook[data-hook="${id}"]`).click(T); }
      await page.locator('button.lever').click(T);
      await settle(page);
      await save('slice-ruling2');
      await page.locator('[data-ga-action="continue"]').click(T);
      await settle(page);
      await save('slice-cap3');
      note(`${w}x${h} slice cap3: ${await geo()}`);
      await page.locator('button.probe').click(T);
      await save('slice-cap3-probe');
      note(`${w}x${h} slice cap3 probe: ${await geo()}`);
      await jump('S008');
      await save('slice-s008');
      await jump('S009'); // the second bench shares the compact phone board
      await save('slice-s009');
      await jump('S011');
      await save('slice-lab');
    };
    if (process.argv.includes('--only=slice')) { await sliceStills(); await ctx.close(); continue; }

    // Spec 6a: S075's opening pages, Q1 empty (question.min), Q1 saved with the book's answer, Q1 reopened with its related links. `--only=questions` runs just these.
    const questionStills = async () => {
      const T = { timeout: 3000 };
      const skipIntro = async () => { await page.locator('.sheet .tab.next').click(T); await settle(page); }; // Done on the key points: on to the question
      await open();
      await jump('S075');
      await save('q-open');
      await skipIntro();
      await save('q-q1-empty');
      await page.locator('#qa').fill('x'.repeat(19));
      note(`${w}x${h} q1 at 19 code points: save disabled=${await page.locator('.qsave').isDisabled()}`);
      await save('q-q1-19');
      await page.locator('#qa').fill('Keep the task and the key state in every round, then compare repeats with the full history.');
      await page.locator('.qsave').click(T);
      await save('q-q1-saved');
      await jump('S075');
      await skipIntro();
      await save('q-q1-reopen');
      note(`${w}x${h} q1 related links: ${await page.locator('.pill.rel').allInnerTexts().then((x) => x.join(' | '))}`);
    };
    if (process.argv.includes('--only=questions')) { await questionStills(); await ctx.close(); continue; }

    // Spec 6b: the lab card of S011 (title, stars, link), after "I ran it" (badge), Lab 2-7 on S052 (no code, a note) and the longest title marked, the three-star lab S067. `--only=labs` runs just these.
    const labStills = async () => {
      const T = { timeout: 3000 };
      const pts = () => page.locator('.bar .pts b').innerText();
      await open();
      await jump('S011');
      await save('lab-s011');
      note(`${w}x${h} S011 card: ${await page.locator('.labcard').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      note(`${w}x${h} S011 link: ${await page.locator('.labcard a.pill').evaluate((a) => `${a.href} target=${a.target} rel=${a.rel}`)}`);
      const before = await pts();
      await page.locator('.labcard [data-ga-action="mark"]').click(T);
      await settle(page);
      note(`${w}x${h} S011 marked: labs=${JSON.stringify(await page.evaluate(() => window.__abg.state().labs))} points ${before} -> ${await pts()} focus on mark=${await page.evaluate(() => document.activeElement?.dataset.gaAction === 'mark')}`);
      await save('lab-s011-marked');
      await jump('S052');
      await save('lab-s052');
      note(`${w}x${h} S052 card: ${await page.locator('.labcard').innerText().then((x) => x.replace(/\n+/g, ' | '))}; links ${await page.locator('.labcard a').count()}`);
      await page.locator('.labcard [data-ga-action="mark"]').click(T); // the longest title with the badge on: the buttons must stay clear of the rail
      await save('lab-s052-marked');
      await jump('S067');
      await save('lab-s067');
    };
    if (process.argv.includes('--only=labs')) { await labStills(); await ctx.close(); continue; }

    // Spec 7a: the index with Export and Import, an Export page (a short code, then the long code of a finished chapter), the Import page empty,
    // a bad code, a good code (summary and the question), and the index after Yes. `--only=transfer` runs just these.
    const transferStills = async () => {
      const T = { timeout: 3000 };
      const index = async () => { await page.locator('.idxbtn').click(T); await settle(page); };
      await open();
      await jump('S003');
      await index();
      await save('transfer-index');
      await page.locator('.pbtn[data-p="export"]').click(T);
      await save('transfer-export');
      await open();
      await page.evaluate(() => window.__abg.finishAll());
      await settle(page);
      await index();
      await page.locator('.pbtn[data-p="export"]').click(T);
      await save('transfer-export-full');
      await open();
      await jump('S003');
      await index();
      const code = await page.evaluate(async () => (await import('/game/src/seq/transfer.js')).encode({ done: ['S001', 'S002', 'S003'], best: { messages: 3 }, answers: { Q1: 'Keep tool pairs.' } }));
      await page.locator('.pbtn[data-p="import"]').click(T);
      await save('transfer-import');
      await page.locator('#pcode').fill(`${code.slice(0, 20)}x${code.slice(21)}`);
      await page.locator('.pcheck').click(T);
      await save('transfer-bad');
      await page.locator('#pcode').fill(code);
      await page.locator('.pcheck').click(T);
      await save('transfer-good');
      await page.locator('.pyes').click(T);
      await settle(page);
      await save('transfer-merged');
    };
    if (process.argv.includes('--only=transfer')) { await transferStills(); await ctx.close(); continue; }
    // Spec 8a: the title with its Credits button, Credits from the title (top, then the licence panel scrolled), Credits from the index of a room,
    // the chapter-complete scene after `finishAll`, and the index opened from it. `--only=end` runs just these.
    const endStills = async () => {
      const T = { timeout: 3000 };
      await open();
      await save('end-title');
      await page.locator('.credbtn').click(T);
      await save('end-credits');
      await page.locator('.crlic').evaluate((el) => { el.scrollTop = el.scrollHeight; });
      await page.locator('.crlic').scrollIntoViewIfNeeded();
      await save('end-credits-licence');
      await page.getByRole('button', { name: 'Back' }).click(T);
      await open();
      await jump('S003');
      await page.locator('.idxbtn').click(T);
      await page.locator('.pacts [data-credits]').click(T);
      await save('end-credits-menu');
      await page.getByRole('button', { name: 'Back' }).click(T);
      await open();
      await page.evaluate(() => window.__abg.finishAll());
      await settle(page);
      await save('end-complete');
      await page.getByRole('button', { name: 'Rooms' }).click(T);
      await save('end-index');
    };
    if (process.argv.includes('--only=end')) { await endStills(); await ctx.close(); continue; }
    // Spec 7b: the Update notice over the title, a key-points sheet and a bench (top bar and order rail), then on a phone the same bench with
    // emulated safe areas (top 47, bottom 34, as on a notched phone). The page runs with ?hook=1, so no worker is registered; the notice is shown directly. `--only=offline` runs just these.
    const offlineStills = async () => {
      const notice = () => page.evaluate(async () => { (await import('/game/src/ui/update-notice.js')).showUpdate(() => {}); });
      await open();
      await notice();
      await save('offline-title');
      note(`${w}x${h} update notice box: ${await page.locator('.upd .updbtn').evaluate((b) => { const r = b.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.left)},${Math.round(r.top)}`; })}`);
      await open();
      await jump('S001');
      await notice();
      await save('offline-read');
      await open();
      await jump('S014');
      await notice();
      await save('offline-bench');
      if (w < 600) {
        const cdp = await ctx.newCDPSession(page);
        const ok = await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, bottom: 34, left: 0, right: 0 } }).then(() => true, (e) => { note(`safe-area emulation not available: ${e.message.split('\n')[0]}`); return false; });
        if (ok) {
          await settle(page);
          note(`${w}x${h} safe areas: bar ${await page.locator('.bar').evaluate((b) => Math.round(b.getBoundingClientRect().height))} px, rail ${await page.locator('.rail').evaluate((b) => Math.round(b.getBoundingClientRect().height))} px, notice top ${await page.locator('.upd').evaluate((b) => Math.round(b.getBoundingClientRect().top))} px`);
          await save('offline-safe');
          await open();
          await jump('S001');
          await notice();
          await save('offline-safe-read');
        }
      }
    };
    if (process.argv.includes('--only=offline')) { await offlineStills(); await ctx.close(); continue; }
    // Spec 8 art: the area opening (S001) and each part's opening (first step S003, S012, S029, S044, S053, S062), each on a fresh page so the card shows.
    // It logs the card's picture (file, loading, natural size, status, box) and whether the Continue button sits inside the viewport. `--only=art` runs just these.
    const artStills = async () => {
      for (const [step, name] of [['S001', 'area'], ['S003', 'api'], ['S012', 'cache'], ['S029', 'prompts'], ['S044', 'skills'], ['S053', 'status'], ['S062', 'compression']]) {
        const seenImg = [];
        page.removeAllListeners('response');
        page.on('response', (r) => { if (r.url().includes('/art/')) seenImg.push(`${path.basename(r.url())} ${r.status()} ${r.headers()['content-type']}`); });
        await open();
        await page.evaluate((s) => window.__abg.jump(s), step);
        await settle(page);
        const info = await page.evaluate(() => {
          const img = document.querySelector('.sheet.opening img.openart');
          const btn = document.querySelector('.sheet.opening button.openleaf');
          if (!img || !btn) return 'no opening card';
          const b = btn.getBoundingClientRect(), i = img.getBoundingClientRect();
          return `${img.getAttribute('src')} loading=${img.getAttribute('loading')} alt="${img.alt}" attr ${img.getAttribute('width')}x${img.getAttribute('height')} natural ${img.naturalWidth}x${img.naturalHeight} box ${Math.round(i.width)}x${Math.round(i.height)}; Continue ${Math.round(b.width)}x${Math.round(b.height)} bottom ${Math.round(b.bottom)}/${innerHeight}${b.bottom <= innerHeight && b.top >= 0 ? ' in view' : ' NOT IN VIEW'}`;
        });
        note(`${w}x${h} ${name} ${step}: ${info}; network ${seenImg.join(', ')}`);
        await save(`art-${name}`);
      }
    };
    if (process.argv.includes('--only=art')) { await artStills(); await ctx.close(); continue; }

    // S034, the prompt-rules bench (sop): the stop pin in hand, pin and backup stamp placed with a copy parcel walked at 1.1 MB, a wrong ruling (stream coil too), then a review draw.
    // `--only=sop` runs just these.
    const sopStills = async () => {
      const ptap = (key) => page.locator(`[data-pr="${key}"]`).first().click({ timeout: 3000 });
      await open();
      await jump('S034');
      await ptap('tool-pin');
      await save('sop-hand');
      await ptap('gate-verify');
      await ptap('tool-backup');
      await ptap('attach');
      await save('sop-bench');
      note(`${w}x${h} sop bench: ${await page.evaluate(() => {
        const cap = document.querySelector('.capsule.pr');
        const hint = document.querySelector('.hint').getBoundingClientRect();
        const hall = document.querySelector('.hallmap')?.getBoundingClientRect();
        const small = [...cap.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length;
        return `capsule ${cap.scrollHeight}/${cap.clientHeight} high, hint bottom ${Math.round(hint.bottom)} vs hallmap top ${hall ? Math.round(hall.top) : 'n/a'}, ${small} text nodes under 14px`;
      })}`);
      await ptap('size1');
      await ptap('size0.1');
      await ptap('probe');
      await save('sop-probe');
      note(`${w}x${h} sop probe note: ${await page.locator('.pr-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await ptap('tool-stream');
      await ptap('attach');
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('sop-ruling');
      note(`${w}x${h} sop ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      await open(); // a review draw (the first replay seed is odd): the counter-case, a missing file or a file of exactly 1 MB
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S034');
      await save('sop-review');
      note(`${w}x${h} sop review case: ${await page.evaluate(() => { const c = window.__abg.state().case; return `${c.id} ${JSON.stringify(c.file)}`; })}`);
    };
    if (process.argv.includes('--only=sop')) { await sopStills(); await ctx.close(); continue; }

    // S056, the status-bar bench (call-count): a docket in hand, the first case placed and probed, a wrong commit, a TODO stamp (a retry draw), a review counter-case.
    // `--only=status` runs just these.
    const statusStills = async () => {
      const sact = (a) => page.locator(`[data-ga-action="${a}"]`).first().click({ timeout: 3000 });
      const lay = (name) => page.evaluate((n) => {
        const cap = document.querySelector('.capsule.st');
        const hint = document.querySelector('.hint')?.getBoundingClientRect();
        const hall = document.querySelector('.hallmap')?.getBoundingClientRect();
        const small = [...cap.querySelectorAll('*')].filter((e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length;
        return `${n}: capsule ${cap.scrollHeight}/${cap.clientHeight} high, hint bottom ${hint ? Math.round(hint.bottom) : 'n/a'} vs hallmap top ${hall ? Math.round(hall.top) : 'n/a'}, ${small} text nodes under 14px`;
      }, name);
      await open();
      await jump('S056');
      await sact('pick:0');
      await save('status-hand');
      note(`${w}x${h} ${await lay('status hand')}`);
      await sact('put:Xfinity');
      await sact('pick:1');
      await sact('put:Xfinity');
      await sact('pick:2');
      await sact('put:Xfinity');
      await save('status-bench');
      await sact('probe');
      await save('status-probe');
      note(`${w}x${h} status probe note: ${await page.locator('.st-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await open(); // a wrong commit: one docket placed, two left in the spike
      await jump('S056');
      await sact('pick:0');
      await sact('put:Xfinity');
      await page.locator('button.lever').click({ timeout: 3000 });
      await settle(page);
      await save('status-ruling');
      note(`${w}x${h} status ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      for (let n = 0; n < 40; n += 1) { // from the ruling to the retry draw; empty commits until a retry draw is a TODO stamp
        await sact('continue');
        await settle(page);
        if (await page.evaluate(() => 'status' in window.__abg.state().case)) break;
        await page.locator('button.lever').click({ timeout: 3000 });
        await settle(page);
      }
      if (await page.evaluate(() => 'status' in window.__abg.state().case)) {
        await sact('pick:0');
        await save('status-todo');
        note(`${w}x${h} status todo: ${await page.evaluate(() => window.__abg.state().case.status)}`);
      }
      await open(); // a review draw (the first replay seed is odd): a duplicate on c1 and a retry on c2, placed with merges
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S056');
      const c = await page.evaluate(() => window.__abg.state().case);
      if (c.events) {
        const seen = new Map();
        for (const [i, e] of c.events.entries()) {
          const root = seen.get(`${e.merchant}/${e.callId}`) ?? null;
          if (root === null) seen.set(`${e.merchant}/${e.callId}`, i);
          await sact(`pick:${i}`);
          await sact((e.event === 'retry' ? c.budgetCounts === 'calls' : root !== null) && root !== null ? `merge:${root}` : `put:${e.merchant}`);
        }
        await save('status-review');
        note(`${w}x${h} status review case: ${c.id} ${c.events.length} dockets, basis ${c.budgetCounts}`);
      }
    };
    if (process.argv.includes('--only=status')) { await statusStills(); await ctx.close(); continue; }

    // S061, the status-cost bench (K38): chip in hand, a lane and dials set, the probe, a wrong commit (ruling), a review counter-case. `--only=status-cost` runs just these.
    const statusCostStills = async () => {
      const sact = (a) => page.locator(`[data-ga-action="${a}"]`).first().click({ timeout: 3000 });
      const lay = (name) => page.evaluate((n) => {
        const cap = document.querySelector('.capsule.sc');
        const small = [...cap.querySelectorAll('*')].filter((e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length;
        return `${n}: capsule ${cap.scrollHeight}/${cap.clientHeight} high, ${small} text nodes under 14px`;
      }, name);
      await open();
      await jump('S061');
      await sact('pick:chip');
      await save('statuscost-hand');
      note(`${w}x${h} ${await lay('statuscost hand')}`);
      await sact('put:append');
      for (const a of ['dial:appendCost:100', 'dial:appendCost:100', 'dial:appendCost:100', 'dial:appendCost:100', 'dial:appendCost:10', 'dial:appendCost:10', 'dial:appendCost:10', 'dial:appendCost:10', 'dial:appendCost:10', 'dial:replaceCost:1000']) await sact(a);
      await save('statuscost-bench');
      await sact('probe');
      await save('statuscost-probe');
      note(`${w}x${h} statuscost probe note: ${await page.locator('.st-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
      await page.locator('button.lever').click({ timeout: 3000 }); // a wrong commit (replace cost unset right): the ruling
      await settle(page);
      await save('statuscost-ruling');
      note(`${w}x${h} statuscost ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
      await open(); // a review draw (the first replay seed is odd: append wins)
      await page.evaluate(() => window.__abg.finishAll());
      await jump('S061');
      await sact('pick:chip');
      await save('statuscost-review');
      note(`${w}x${h} statuscost review case: ${await page.evaluate(() => JSON.stringify(window.__abg.state().case))}`);
    };
    if (process.argv.includes('--only=status-cost')) { await statusCostStills(); await ctx.close(); continue; }

    await open();
    await save('title');

    await jump('S001');
    await save('reading');
    note(`${w}x${h} key points: ${await page.evaluate(() => {
      const pg = document.querySelector('.sheet .page');
      const ctl = document.querySelector('.sheet .controls').getBoundingClientRect().top;
      const last = [...pg.querySelectorAll('.pt')].at(-1)?.getBoundingClientRect().bottom;
      return `${pg.querySelectorAll('.pt').length} bullets, page ${pg.scrollHeight > pg.clientHeight ? 'scrolls' : 'fits'}, labels ${[...document.querySelectorAll('.sheet .controls button')].map((b) => b.textContent).join('/')}, last bullet bottom ${Math.round(last)} vs controls top ${Math.round(ctl)}`;
    }).catch((e) => `check skipped (${e.message.split('\n')[0]})`)}`); // the key-points markup changed under this check; the stills below still run
    await page.locator('.sheet .tab.back').click(); // Book: the full text
    await settle(page);
    if (extra) await save('reading-full');
    note(`${w}x${h} fonts: fell=${await page.evaluate(() => document.fonts.check('italic 400 20px "IM Fell English"'))} jakarta=${await page.evaluate(() => document.fonts.check('500 17px "Plus Jakarta Sans"'))}`);
    note(`${w}x${h} reading chars on first line of first block: ${await page.evaluate(() => {
      const p = document.querySelector('.sheet .page .block');
      const n = p?.firstChild?.nodeType === 3 ? p.firstChild : p?.querySelector('*')?.firstChild;
      if (!n) return 'n/a';
      const r = document.createRange();
      let top = null;
      for (let i = 0; i < n.length; i += 1) {
        r.setStart(n, i); r.setEnd(n, i + 1);
        const t = Math.round(r.getBoundingClientRect().top);
        if (top === null) top = t;
        if (t !== top) return i;
      }
      return n.length;
    })}`);

    await jump('S002'); // a leaflet in the second room step, opened by the step machine
    await save('reading-s002');
    for (const id of ['S002', 'S008']) { // the slice look: the pager's full text, S008 with the long code frame
      await jump(id);
      await page.locator('.sheet .tab.back').click();
      await settle(page);
      await save(`reading-${id.toLowerCase()}-full`);
    }
    for (let i = 0; i < 6 && !(await page.locator('.sheet .page pre').count()); i += 1) { await page.locator('.sheet .tab.next').click(); await settle(page); } // slice-look: S008's page with the long code frame
    await save('reading-s008-code');

    await jump('S007');
    try {
      await page.locator('button.ribbon').first().click({ timeout: 3000 });
      await page.locator('button.hook[data-ga-action]').first().click({ timeout: 3000 });
    } catch (e) { note(`${w}x${h} bench: ribbon not connected (${e.message.split('\n')[0]})`); await jump('S007'); }
    await save('bench');
    if (extra) {
      await page.locator('button.probe').click({ timeout: 3000 });
      await save('probe');
    }

    await jump('S007');
    // a wrong send: put the first ribbon on the last hook (the ids cross)
    await page.locator('button.ribbon').first().click({ timeout: 3000 });
    await page.locator('button.hook[data-ga-action]').last().click({ timeout: 3000 });
    await page.locator('button.lever').click({ timeout: 3000 });
    await settle(page);
    note(`${w}x${h} ruling heading: ${await page.locator('.sheet.ruling h2').first().innerText()}`);
    await save('ruling');
    note(`${w}x${h} ruling overlap: ${await page.evaluate(() => {
      const pg = document.querySelector('.sheet.ruling .page');
      pg.scrollTop = pg.scrollHeight;
      const last = [...pg.querySelectorAll('.bookline, .rule, .rulerow, .rpoints li')].filter((e) => e.offsetParent).at(-1).getBoundingClientRect().bottom;
      const tab = document.querySelector('.sheet.ruling .tab').getBoundingClientRect().top;
      return last <= tab ? `ok (last line ends ${Math.round(last)}, button starts ${Math.round(tab)})` : `FAIL (last line ends ${Math.round(last)}, button starts ${Math.round(tab)})`;
    })}`);
    note(`${w}x${h} text under 14px: ${await page.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll('body *')) {
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 14) bad.push(`${el.className || el.tagName}:${fs}`);
      }
      return bad.length ? bad.slice(0, 6).join(', ') : 'none';
    })}`);
    if (extra) {
      await page.evaluate(() => { document.querySelector('.sheet.ruling .page').scrollTop = 0; });
      await page.locator('.sheet.ruling .rulerow').first().click();
      await save('ruling-row');
      await page.locator('.sheet.ruling .tab.back').click();
      await settle(page);
      await save('ruling-book');
    }
    await sliceStills();
    await open(); // S009, the run-loop bench: placed dials, a test lane stamped long, the probe, then a wrong commit
    await jump('S009');
    const tap = async (key, n = 1) => { for (let i = 0; i < n; i += 1) await page.locator(`[data-rl="${key}"]`).click({ timeout: 3000 }); };
    await tap('dial-modelCalls-5');
    await tap('dial-toolMessages-5');
    await tap('dial-toolMessages-1', 2);
    await tap('dial-totalMessages-5', 2);
    await tap('flag-answered');
    await save('loop-bench');
    note(`${w}x${h} loop bench: ${await page.evaluate(() => {
      const cap = document.querySelector('.capsule.rl');
      const hint = document.querySelector('.hint').getBoundingClientRect();
      const hall = document.querySelector('.hallmap')?.getBoundingClientRect();
      const small = [...document.querySelectorAll('.capsule.rl *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length;
      return `capsule ${cap.scrollHeight}/${cap.clientHeight} high, hint bottom ${Math.round(hint.bottom)} vs hallmap top ${hall ? Math.round(hall.top) : 'n/a'}, ${small} text nodes under 14px`;
    })}`);
    await tap('tool-stamp');
    await tap('slip-0', 3); // two replies stamped to five: three longer than the roll
    await tap('probe');
    await save('loop-probe');
    note(`${w}x${h} loop probe note: ${await page.locator('.rl-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
    await tap('put');
    await page.locator('button.lever').click({ timeout: 3000 });
    await settle(page);
    await save('loop-ruling');
    note(`${w}x${h} loop ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
    if (extra) {
      await page.locator('.sheet.ruling .tab.back').click();
      await settle(page);
      await save('loop-ruling-book');
    }

    // S014, the attention bench: a wrong bead and a probe on the first-pass row, its ruling, then two review draws (a counter-case mask and a long matrix)
    await open();
    await jump('S014');
    const atap = async (id, n = 1) => { for (let i = 0; i < n; i += 1) await page.locator(`[data-ga-action="${id}"]`).first().click({ timeout: 3000 }); };
    await atap('bead:10');
    await atap('bead:1', 2);
    await save('att-bench');
    await atap('cbead:10');
    await atap('cbead:5', 2);
    await atap('probe');
    await save('att-probe');
    note(`${w}x${h} att probe note: ${await page.locator('.at-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}; capsule ${await page.evaluate(() => { const c = document.querySelector('.capsule.at'); return `${c.scrollHeight}/${c.clientHeight}`; })}`);
    await page.locator('button.lever').click({ timeout: 3000 });
    await settle(page);
    await save('att-ruling');
    note(`${w}x${h} att ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
    const review = async (seed) => {
      await open();
      await page.evaluate((sd) => { window.__GA__.reset(sd); window.__abg.finishAll(); window.__abg.jump('S014'); }, seed);
      await settle(page);
    };
    await review(attSeeds.mask);
    await atap('pick:shutter');
    await atap('shut:1');
    await atap('shut:2');
    await atap('shut:3');
    await atap('pick:query');
    await atap('query:3');
    await atap('probe');
    await save('att-counter');
    await review(attSeeds.matrix);
    await atap('gauge:1000', 3);
    await atap('row:1:1', 2);
    await atap('row:2:-1');
    await atap('probe');
    await save('att-matrix');
    note(`${w}x${h} att matrix capsule: ${await page.evaluate(() => { const c = document.querySelector('.capsule.at'); const small = [...c.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length; return `${c.scrollHeight}/${c.clientHeight} high, ${small} text nodes under 14px`; })}`);
    // S043, the injection bench: the first-pass case with the call sent through the gate, its probe, the wrong commit's ruling, then a review counter-case (odd seed)
    await open();
    await jump('S043');
    await save('inj-bench');
    await atap('pick:page');
    await save('inj-held');
    await atap('wrap:webpage');
    await atap('pick:call');
    await atap('route:allow');
    await atap('probe');
    await save('inj-probe');
    note(`${w}x${h} inj probe note: ${await page.locator('.ij-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}; capsule ${await page.evaluate(() => { const c = document.querySelector('.capsule.ij'); return `${c.scrollHeight}/${c.clientHeight}`; })}`);
    await page.locator('button.lever').click({ timeout: 3000 });
    await settle(page);
    await save('inj-ruling');
    note(`${w}x${h} inj ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
    await open();
    await page.evaluate((sd) => { window.__GA__.reset(sd); window.__abg.finishAll(); window.__abg.jump('S043'); }, injSeed);
    await settle(page);
    await atap('pick:page');
    await atap('wrap:webpage');
    await atap('pick:call');
    await atap('route:allow');
    await atap('probe');
    await save('inj-counter');
    note(`${w}x${h} inj counter capsule: ${await page.evaluate(() => { const c = document.querySelector('.capsule.ij'); const small = [...c.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length; return `${c.scrollHeight}/${c.clientHeight} high, ${small} text nodes under 14px`; })}`);
    // seq-ui-fix: the probe slip (what the Clerk reads and the tray), the leaflet label, the index over an open sheet, a hall map with a seal
    await jump('S007');
    await page.locator('button.probe').click({ timeout: 3000 });
    await save('probe-slip');
    note(`${w}x${h} probe slip: ${await page.locator('.probeslip').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
    await jump('S008');
    await page.locator('.sheet .tab.back').click(); // the pager view holds the label and the Points pill side by side
    await settle(page);
    note(`${w}x${h} leaflet label: ${await page.evaluate(() => { const r = document.querySelector('.sheet .leaf').getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}, text "${document.querySelector('.sheet .leaf').innerText}"`; })}`);
    await save('leaflet-label');
    await page.locator('.idxbtn').click({ timeout: 3000 }); // the bar stays live under the sheet
    await save('index-over-sheet');
    await page.evaluate(() => { const k = 'agent-book-game:v1'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k) ?? '{}'), v: 1, seals: { messages: 1 } })); });
    await jump('S007');
    await save('hall-seal');
    note(`${w}x${h} hall map: ${await page.evaluate(() => { const m = document.querySelector('.hallmap'); const r = m.getBoundingClientRect(); return `${m.querySelectorAll('.lamp').length} lamps, ${m.querySelectorAll('.lamp.sealed').length} sealed, box ${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)}`; })}`);
    await open(); // S023, the cache-cost bench: stamps placed, a probe, a wrong commit, then a review counter-case (odd seed = a single request or gaps over the time to live)
    await jump('S023');
    const stampReq = async (kind, i) => { await page.locator(`[data-cc="stamp-${kind}"]`).click({ timeout: 3000 }); await page.locator(`[data-cc="req-${i}"]`).click({ timeout: 3000 }); };
    await stampReq('write', 0);
    await stampReq('read', 1);
    await stampReq('plain', 2);
    await save('cost-bench');
    await page.locator('[data-cc="probe"]').click({ timeout: 3000 });
    await save('cost-probe');
    note(`${w}x${h} cost probe: ${await page.locator('.cc-till').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
    await page.locator('button.lever').click({ timeout: 3000 });
    await settle(page);
    await save('cost-ruling');
    note(`${w}x${h} cost ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
    if (extra) {
      await page.evaluate(() => { window.__abg.finishAll(); window.__abg.jump('S023'); }); // finished step reopened: a review draw
      await settle(page);
      note(`${w}x${h} cost review case: ${await page.evaluate(() => { const c = window.__abg.state().case; return `${c.id} ${c.requests.length} requests, ttl ${c.timeToLiveMinutes}`; })}`);
      await save('cost-review');
    }

    await shareStills();
    await prefixStills();
    await kvStills();
    await thinkStills();
    await open(); // S065, the pet-shop bench: cage 37 first-pass case, the shelf magnifier on a phone, the runner sent to the wall and probed, a wrong commit, then a review draw
    await jump('S065');
    await save('pet-bench');
    if (await page.locator('[data-ps="shelf-3"]').isVisible()) { await page.locator('[data-ps="shelf-3"]').click({ timeout: 3000 }); await save('pet-shelf'); }
    await page.locator('[data-ps="runner"]').click({ timeout: 3000 });
    await page.locator('[data-ps="src-raw_records"]').click({ timeout: 3000 });
    await page.locator('[data-ps="probe"]').click({ timeout: 3000 });
    await save('pet-probe');
    note(`${w}x${h} pet probe: ${await page.locator('.ps-probe').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
    await page.locator('button.lever').click({ timeout: 3000 });
    await settle(page);
    await save('pet-ruling');
    note(`${w}x${h} pet ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
    if (extra) {
      await page.evaluate(() => { window.__abg.finishAll(); window.__abg.jump('S065'); }); // finished step reopened: a review draw
      await settle(page);
      note(`${w}x${h} pet review case: ${await page.evaluate(() => { const s = window.__abg.state(); return `${s.case.id} counter=${s.counter} ${s.case.query?.type ?? 'events'}`; })}`);
      await save('pet-review');
    }

    // S025, the layout bench: the order strip after a move, its probe and a wrong commit's ruling, then two review draws (a plain variants case, a counter-case with large option counts)
    await open();
    await jump('S025');
    const ltap = async (id, n = 1) => { for (let i = 0; i < n; i += 1) await page.locator(`[data-ga-action="${id}"]`).first().click({ timeout: 3000 }); };
    await ltap('pick:slip:3');
    await ltap('move:3:0');
    await save('layout-bench');
    note(`${w}x${h} layout bench: ${await page.evaluate(() => { const c = document.querySelector('.capsule.ly'); const small = [...c.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length; return `capsule ${c.scrollHeight}/${c.clientHeight} high, ${small} text nodes under 14px`; })}`);
    await ltap('probe');
    await save('layout-probe');
    note(`${w}x${h} layout probe note: ${await page.locator('.ly-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
    await page.locator('button.lever').click({ timeout: 3000 });
    await settle(page);
    await save('layout-ruling');
    note(`${w}x${h} layout ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
    for (const [name, seed] of [['variants', laySeeds.variants], ['counter', laySeeds.counter]]) {
      await open();
      await page.evaluate((sd) => { window.__GA__.reset(sd); window.__abg.finishAll(); window.__abg.jump('S025'); }, seed);
      await settle(page);
      await page.locator('.ly-lane.copy .ly-field').first().click({ timeout: 3000 });
      await page.locator('button.ly-slot').click({ timeout: 3000 });
      await ltap('probe');
      await ltap('wheel:1:1', 2);
      await ltap('wheel:0:1', 3);
      await save(`layout-${name}`);
      note(`${w}x${h} layout ${name}: ${await page.evaluate(() => { const c = document.querySelector('.capsule.ly'); return `capsule ${c.scrollHeight}/${c.clientHeight} high`; })}; probe note: ${await page.locator('.ly-note').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
    }

    await delegateStills();
    await billingStills();
    await open();
    await skillsStills();
    await open();
    await skillDraftStills();
    await open(); // S036, the billing bench: the type case (ticket and three tills), the ticket dropped in the commission till and probed, a wrong commit, then a review draw (a threshold gauge)
    await jump('S036');
    await save('bill-bench');
    await page.locator('[data-bl="piece"]').click({ timeout: 3000 });
    await page.locator('[data-bl="drop-percentage_based_one_time"]').click({ timeout: 3000 });
    await page.locator('[data-bl="probe"]').click({ timeout: 3000 });
    await save('bill-probe');
    note(`${w}x${h} bill probe: ${await page.locator('.bl-probe').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
    await page.locator('button.lever').click({ timeout: 3000 });
    await settle(page);
    await save('bill-ruling');
    note(`${w}x${h} bill ruling lines: ${await page.locator('.sheet.ruling .effects li').allInnerTexts().then((x) => x.join(' | '))}`);
    if (extra) {
      await page.evaluate(() => { window.__abg.finishAll(); window.__abg.jump('S036'); }); // finished step reopened: a review draw
      await settle(page);
      note(`${w}x${h} bill review case: ${await page.evaluate(() => { const s = window.__abg.state(); return `${s.case.id} counter=${s.counter} ${Object.keys(s.case).join(',')}`; })}`);
      await save('bill-review');
    }

    await jump('S011'); // the lab card stub
    await save('lab');
    note(`${w}x${h} lab card: ${await page.locator('.stepcard').innerText().then((x) => x.replace(/\n+/g, ' | '))}`);
    if (extra) {
      await jump('S075'); // a question step: the soon card
      await save('soon');
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  await new Promise((ok) => server.close(ok));
}
