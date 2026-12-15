// J9 Desktop keyboard (1280x800 only): Tab, Enter, Space and arrows only, no mouse, no test hook. Finish leaflets S001..S006 (one reading step and more) and the first challenge S007 (three capsules).
// Focus is checked after every Tab: the focused element must match :focus-visible, have an outline of 2px or more (or a shadow), and lie inside the viewport.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5464;
const BASE = `http://127.0.0.1:${PORT}/play.html`;
import { BOOK_SAVE as SAVE, CH2, seedLegacy, readToEnd } from './fixtures/book-hall.mjs';
let server;
let browser;
before(async () => {
  server = spawn(process.execPath, [path.join(WT, 'tools/serve-headers.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', (c) => no(new Error(`server exited ${c}`))); });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.kill(); });

test('J9 desktop 1280x800: keyboard only, one reading step and one challenge', { timeout: 180000 }, async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  const key = (k) => page.keyboard.press(k);
  let focusChecks = 0;
  async function assertFocus(label) {
    const f = await page.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return null;
      const r = a.getBoundingClientRect();
      const cs = getComputedStyle(a);
      return { el: `${a.tagName.toLowerCase()}.${a.className}`, visible: a.matches(':focus-visible'), ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2, shadow: cs.boxShadow !== 'none', inView: r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth };
    });
    focusChecks++;
    assert.ok(f, `${label}: something has focus`);
    assert.ok(f.visible && (f.ring || f.shadow) && f.inView, `${label}: focus is visible (${JSON.stringify(f)})`);
  }
  async function tabTo(selector, max = 90) {
    for (let i = 0; i < max; i++) {
      if (await page.evaluate((sel) => document.activeElement?.matches(sel), selector)) return;
      await key('Tab');
      await assertFocus(`Tab toward ${selector} (#${i + 1})`);
    }
    assert.fail(`Tab never reached ${selector}`);
  }
  const doneIds = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}').chapters?.ch2?.done ?? [], SAVE);

  await seedLegacy(page);
  await page.goto(BASE);
  await page.locator(CH2).waitFor();
  await tabTo(CH2);
  await key('Enter');
  await page.locator('.opening .openleaf').waitFor();
  await tabTo('.opening .openleaf');
  await key('Enter');
  await page.locator('.opening').waitFor({ state: 'detached' });

  const finished = [];
  for (let i = 0; i < 40 && !(await page.locator('.lever').count()); i++) {
    const op = page.locator('.opening .openleaf');
    if (await op.count()) {
      await assertFocus('room opening');
      await key('Enter');
      await page.locator('.opening').waitFor({ state: 'detached' });
    } else if (await page.locator('.sheet [data-ga-action="done"], .sheet.kp [data-ga-action="full"]').count()) {
      const id = /S\d{3}/.exec(await page.locator('.sheet > header .leaf').textContent())[0];
      await assertFocus(`leaflet ${id} opens with focus`);
      await readToEnd(page, (loc) => loc.click());
      await tabTo('.sheet [data-ga-action="done"]');
      await key('Enter');
      await page.waitForFunction(([k, s]) => JSON.parse(localStorage.getItem(k) ?? '{}').chapters?.ch2?.done.includes(s), [SAVE, id]);
      finished.push(id);
      await page.waitForFunction((s) => !document.querySelector('.sheet > header .leaf')?.textContent.includes(s), id);
    } else await page.waitForTimeout(100);
  }
  assert.deepEqual(finished, ['S001', 'S002', 'S003', 'S004', 'S005', 'S006'], 'six reading steps finished with the keyboard');

  // S007: capsule 1 pin the End gap; capsule 2 wire two ribbons to their hooks; capsule 3 is ready, send it as it is
  const ruling = page.locator('.sheet.ruling');
  const plans = [
    [['.endspot']],
    [['button.ribbon[data-tool="3"]', 'button.hook[data-hook="call_def456"]'], ['button.ribbon[data-tool="4"]', 'button.hook[data-hook="call_abc123"]']],
    [],
  ];
  for (const [n, plan] of plans.entries()) {
    await page.locator('.lever').waitFor();
    for (const moves of plan) for (const sel of moves) {
      await tabTo(sel);
      await key('Enter');
    }
    await tabTo('.lever');
    await key('Enter');
    await ruling.waitFor();
    assert.match(await ruling.locator('h2').textContent(), /takes the capsule/i, `capsule ${n + 1} is ruled right`);
    await assertFocus(`ruling ${n + 1}`);
    await tabTo('[data-ga-action="continue"]');
    await key('Enter');
    await ruling.waitFor({ state: 'detached' });
  }
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k) ?? '{}').chapters?.ch2?.done.includes('S007'), SAVE);
  const save = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).chapters.ch2, SAVE);
  assert.ok(save.best.messages >= 1, 'the bench scored stars');
  assert.deepEqual(await doneIds(), ['S001', 'S002', 'S003', 'S004', 'S005', 'S006', 'S007'], 'one challenge finished with the keyboard');
  assert.deepEqual(errors, [], 'no console or page errors');
  console.log(`# J9 focus checks=${focusChecks}`);
  await ctx.close();
});
