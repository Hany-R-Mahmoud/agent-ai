// J1 First two minutes (phone 390x844 only): title, start, leaflets S001..S006 with Done, the first bench S007, a wrong Send, the ruling (rule + book lines), retry.
// Taps only, no test hooks. "Fits" = the page does not scroll and every element of the main view lies inside the viewport; an element inside a scroll frame
// (the leaflet page, the rail strip, the capsule) is judged by its frame, which must itself lie inside the viewport (frames are logged).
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
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
let server;
let browser;
before(async () => {
  server = spawn(process.execPath, [path.join(WT, 'tools/serve-headers.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', (c) => no(new Error(`server exited ${c}`))); });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.kill(); });

const fitsNow = (page) => page.evaluate(() => {
  const vw = innerWidth;
  const vh = innerHeight;
  const de = document.documentElement;
  const scrolls = (el) => { const cs = getComputedStyle(el); return (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) || (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1); };
  const bad = [];
  const frames = [];
  for (const el of document.querySelectorAll('main, main *')) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (scrolls(el)) frames.push(`${el.tagName.toLowerCase()}.${el.className}`);
    let inFrame = false;
    for (let a = el.parentElement; a && a.tagName !== 'MAIN'; a = a.parentElement) if (scrolls(a)) { inFrame = true; break; }
    if (!inFrame && (r.bottom > vh + 1 || r.right > vw + 1 || r.left < -1 || r.top < -1)) bad.push(`${el.tagName.toLowerCase()}.${el.className} [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`);
  }
  return { scrollH: de.scrollHeight, vh, scrollW: de.scrollWidth, vw, frames, bad: bad.slice(0, 8) };
});
const seenFrames = {};
async function assertFits(page, label) {
  const f = await fitsNow(page);
  seenFrames[label] = f.frames;
  assert.ok(f.scrollH <= f.vh, `${label}: page scrolls vertically (${f.scrollH} > ${f.vh})`);
  assert.ok(f.scrollW <= f.vw, `${label}: page scrolls sideways (${f.scrollW} > ${f.vw})`);
  assert.deepEqual(f.bad, [], `${label}: elements beyond the viewport`);
}
const saved = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)).chapters.ch2, SAVE);

test('J1 phone 390x844: book hall to the S007 ruling and a retry', { timeout: 120000 }, async () => {
  const ctx = await browser.newContext(PHONE);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  const tap = (loc) => loc.tap();
  await seedLegacy(page);
  await page.goto(BASE);
  const go = page.locator(CH2);
  await go.waitFor();
  await tap(go);

  const doneIds = [];
  for (let i = 0; i < 40 && !(await page.locator('.lever').count()); i++) {
    const op = page.locator('.opening .openleaf');
    const done = page.locator('.sheet [data-ga-action="done"], .sheet.kp [data-ga-action="full"]');
    if (await op.count()) {
      await assertFits(page, `room opening #${i}`);
      await tap(op);
      await page.locator('.opening').waitFor({ state: 'detached' });
    } else if (await done.count()) {
      const id = /S\d{3}/.exec(await page.locator('.sheet > header .leaf').textContent())[0];
      assert.ok((await page.locator('.sheet .pt').count()) >= 3, `${id}: key points shown`);
      await assertFits(page, `leaflet ${id}`);
      await readToEnd(page, tap);
      await tap(page.locator('.sheet [data-ga-action="done"]'));
      await page.waitForFunction(([k, s]) => JSON.parse(localStorage.getItem(k) ?? '{}').chapters?.ch2?.done.includes(s), [SAVE, id]);
      doneIds.push(id);
      await page.waitForFunction((s) => !document.querySelector('.sheet > header .leaf')?.textContent.includes(s), id);
    } else await page.waitForTimeout(100);
  }
  assert.deepEqual(doneIds, ['S001', 'S002', 'S003', 'S004', 'S005', 'S006'], 'six leaflets marked done by Done, in order');
  assert.deepEqual((await saved(page)).done, doneIds, 'Done marks the step in the save');
  assert.ok((await page.locator('.rail .tag.done').count()) >= 1, 'rail shows a done chip');

  // S007, the first challenge: one real move (pin the first slip), then Send: wrong on purpose
  await assertFits(page, 'bench S007');
  await tap(page.locator('button.pinbtn').first());
  await tap(page.locator('.lever'));
  const ruling = page.locator('.sheet.ruling');
  await ruling.waitFor();
  await assertFits(page, 'ruling');
  assert.match(await ruling.locator('h2').textContent(), /sends the capsule back/i, 'the untouched Send is ruled wrong');
  const rule = (await ruling.locator('article.rule h3').first().textContent()).trim();
  assert.ok(rule.length > 2, 'the ruling names its rule');
  await tap(ruling.locator('footer button.tab.back')); // Book
  await ruling.locator('.bookline .bk').first().waitFor();
  const lines = (await ruling.locator('.bookline small').allTextContents()).join(' | ');
  assert.match(lines, /Book lines? \d+/, `the ruling names its book lines (${lines})`);
  await assertFits(page, 'ruling, book lines');
  await tap(ruling.locator('[data-ga-action="continue"]'));
  await ruling.waitFor({ state: 'detached' });
  await page.locator('.lever').waitFor();
  await assertFits(page, 'retry capsule');
  assert.match(await page.locator('.band .blamps').getAttribute('aria-label'), /2 \/ 3/, 'a wrong Send burnt one lamp');
  assert.deepEqual(errors, [], 'no console or page errors');
  console.log(`# J1 rule="${rule}" bookLines="${lines}" frames=${JSON.stringify(seenFrames)}`);
  await ctx.close();
});
