// J3 Whole chapter (phone and desktop): the builder hook (?hook=1) opens all 83 steps in order, then finishes the chapter.
// Pass: every unit in data/sections.json shown (F-4: its key points are shown and its full text is reachable, every block on some page; F-1: `thought-questions` is S075's opening text);
// 73 required steps done; the chapter-complete scene; labs not needed (second check: a saved game with every required step but S083 done and no lab, finished by taps).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5464;
const BASE = `http://127.0.0.1:${PORT}/`;
const SAVE = 'agent-book-game:v1';
const SIZES = { phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, desktop: { viewport: { width: 1280, height: 800 } } };
const json = (p) => JSON.parse(readFileSync(path.join(WT, p), 'utf8'));
const steps = json('agent-book-game/game/data/ch2/steps.json');
const kp = json('agent-book-game/game/data/ch2/key-points.json').units;
const sections = json('data/sections.json').units;
const unitBlocks = (id) => json(`agent-book-game/game/data/ch2/book/units/${id}.json`).blocks.length;
let server;
let browser;
before(async () => {
  server = spawn(process.execPath, [path.join(WT, 'tools/serve-headers.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', (c) => no(new Error(`server exited ${c}`))); });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.kill(); });

async function newPage(size) {
  const ctx = await browser.newContext(SIZES[size]);
  const page = await ctx.newPage();
  const errors = [];
  page.at = ''; // the step being shown, named in every error
  page.on('pageerror', (e) => errors.push(`[${page.at}] pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`[${page.at}] console: ${m.text().slice(0, 90)}`));
  return { ctx, page, errors };
}
const passOpening = async (page) => {
  const op = page.locator('.opening .openleaf');
  if (await op.count()) {
    await op.click();
    await page.locator('.opening').waitFor({ state: 'detached' });
  }
};

for (const size of ['phone', 'desktop']) {
  test(`J3 ${size}: all 83 steps shown in order, chapter complete`, { timeout: 600000 }, async () => {
    const { ctx, page, errors } = await newPage(size);
    await page.goto(`${BASE}?hook=1`);
    await page.waitForFunction(() => window.__abg);
    const state = () => page.evaluate(() => window.__abg.state());
    assert.equal(steps.length, 83);
    assert.equal(steps.filter((x) => x.required).length, 73);
    const shown = new Set();
    for (const st of steps) {
      page.at = st.step;
      await page.evaluate((id) => window.__abg.jump(id), st.step);
      await passOpening(page);
      const s = await state();
      assert.equal(s.step, st.step, `jump to ${st.step}`);
      if (st.type === 'read' || st.step === 'S075') {
        const unit = st.type === 'read' ? st.unit : 'thought-questions';
        assert.equal(s.phase, 'read', `${st.step} opens as a leaflet`);
        await page.locator('.sheet .pt').first().waitFor();
        assert.equal(await page.locator('.sheet .pt').count(), kp[unit].points.length, `${st.step}: every key point of ${unit} is shown`);
        await page.locator('.sheet footer [data-ga-action="full"]').click(); // Book: the full text
        await page.locator('.sheet .body .blk').first().waitFor();
        const blocks = new Set();
        for (let i = 0; i < 80; i++) {
          for (const b of await page.locator('.sheet .body .blk').evaluateAll((els) => els.map((e) => Number(e.dataset.block)))) blocks.add(b);
          const label = await page.locator('.sheet .count').textContent();
          if (await page.locator('.sheet [data-ga-action="done"]').count()) break;
          await page.locator('.sheet [data-ga-action="next"]').click();
          await page.waitForFunction((c) => document.querySelector('.sheet .count')?.textContent !== c, label);
        }
        const n = unitBlocks(unit);
        const missing = Array.from({ length: n }, (_, i) => i).filter((i) => !blocks.has(i));
        assert.deepEqual(missing, [], `${st.step} (${unit}): every block of the full text is on some page`);
        shown.add(unit);
      } else if (st.type === 'challenge') {
        assert.ok(s.phase === 'bench' && s.case, `${st.step} opens its bench (phase ${s.phase})`);
      } else if (st.type === 'question') {
        assert.equal(s.phase, 'question', `${st.step} opens its question`);
        await page.locator('#qa').waitFor();
      } else assert.equal(s.phase, 'lab', `${st.step} opens its lab card`);
    }
    const missingUnits = sections.map((u) => u.id).filter((id) => !shown.has(id));
    assert.deepEqual(missingUnits, [], 'every unit in sections.json was shown');

    await page.evaluate(() => window.__abg.finishAll());
    const s = await state();
    assert.equal(s.done.length, 83, 'all 83 steps done');
    const required = steps.filter((x) => x.required).map((x) => x.step);
    assert.ok(required.every((id) => s.done.includes(id)) && required.length === 73, '73 required steps done');
    assert.deepEqual(s.labs, [], 'no lab marked, none needed');
    await page.locator('#endtitle').waitFor();
    assert.match(await page.locator('#endtitle').textContent(), /Chapter 2 complete/, 'the chapter-complete scene');
    assert.match(await page.locator('.endlead').textContent(), /73/, 'it counts 73 required steps');
    assert.deepEqual(errors, [], 'no console or page errors');
    await ctx.close();
  });

  test(`J3 ${size}: labs are not needed (73 required steps, no lab)`, { timeout: 120000 }, async () => {
    const { ctx, page, errors } = await newPage(size);
    await page.goto(BASE);
    const done = steps.filter((x) => x.required && x.step !== 'S083').map((x) => x.step);
    await page.evaluate(([k, d]) => localStorage.setItem(k, JSON.stringify({ v: 1, done: d, best: {}, answers: {}, at: { step: 'S083', block: 0 }, reads: { 'thought-questions': 1 }, reviews: {}, labs: [], seals: {} })), [SAVE, done]);
    await page.reload();
    await page.locator('#qa').waitFor();
    await page.locator('#qa').fill('A saved answer for the last thought question.');
    await page.locator('.qsave').click();
    await page.locator('.bookans').waitFor();
    await page.locator('[data-ga-action="continue"]').click();
    await page.locator('#endtitle').waitFor();
    const save = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), SAVE);
    assert.deepEqual(save.done, steps.filter((x) => x.required).map((x) => x.step).sort(), 'exactly the 73 required steps are done, no lab');
    assert.deepEqual(save.labs, []);
    assert.match(await page.locator('#endtitle').textContent(), /Chapter 2 complete/);
    assert.deepEqual(errors, [], 'no console or page errors');
    await ctx.close();
  });
}
