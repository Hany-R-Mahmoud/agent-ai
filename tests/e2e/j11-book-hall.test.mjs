import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { BOOK_SAVE, CH2, enterCh2, seedLegacy } from './fixtures/book-hall.mjs';

const PORT = 5467;
const BASE = `http://127.0.0.1:${PORT}/play.html`;
const SHOTS = '/private/tmp/codex-debug-screenshots/ch1-b5/';
const json = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const { chapters } = json('../../agent-book-game/game/data/chapters.json');
const { requiredSteps } = json('../../agent-book-game/game/data/ch1/summary.json');
const legacy = json('../fixtures/legacy-ch2-save.json');
const sample = json('../../data/expected/transfer-code.json').samples[0];
const CH1 = '[data-hall-chapter="ch1"]';
const OPENING = '.opening .openleaf';
let server;
let browser;

before(async () => {
  mkdirSync(SHOTS, { recursive: true });
  const serve = new URL('../../tools/serve-headers.mjs', import.meta.url);
  server = spawn(process.execPath, [decodeURIComponent(serve.pathname), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve, reject) => {
    server.stdout.once('data', resolve);
    server.once('error', reject);
    server.once('exit', (code) => reject(new Error(`server exited ${code}`)));
  });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.kill(); });

for (const [width, height] of [[390, 844], [1280, 800]]) {
  test(`J11 fresh hall and reachable tiles at ${width}×${height}`, async (t) => {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width === 390, isMobile: width === 390 });
    t.after(() => ctx.close());
    const page = await ctx.newPage();
    await page.goto(BASE);
    const tiles = page.locator('.book-hall-tile');
    await tiles.first().waitFor();
    assert.equal(await tiles.count(), 10);
    const titles = await tiles.allTextContents();
    for (const [i, chapter] of chapters.entries()) assert.ok(titles[i].includes(chapter.title), `tile ${i + 1}: ${chapter.title}`);
    assert.equal(await page.locator(CH1).count(), 1, 'Chapter 1 is open');
    assert.equal(await page.locator(CH2).count(), 1, 'Chapter 2 is open');
    assert.equal(await page.locator('[data-hall-chapter="ch3"]').count(), 1, 'Chapter 3 is open');
    assert.equal(await page.locator('[data-hall-chapter="ch4"]').count(), 1, 'Chapter 4 is open');
    assert.equal(await page.locator('[data-hall-chapter="ch5"]').count(), 1, 'Chapter 5 is open');
    assert.equal(await page.locator('[data-hall-chapter="ch6"]').count(), 1, 'Chapter 6 is open');
    assert.equal(await page.locator('[data-hall-chapter="ch7"]').count(), 1, 'Chapter 7 is open');
    assert.equal(await page.locator('[data-hall-chapter="ch8"]').count(), 1, 'Chapter 8 is open');
    assert.equal(await page.locator('[data-hall-chapter="ch9"]').count(), 1, 'Chapter 9 is open');
    assert.equal(await page.locator('[data-hall-chapter="ch10"]').count(), 1, 'Chapter 10 is open');
    assert.ok(titles.every((title) => !/Coming later/.test(title)), 'every chapter is built');
    await page.screenshot({ path: `${SHOTS}hall-${width}x${height}.png` });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the page has no horizontal overflow');
    for (const tile of await tiles.all()) {
      await tile.scrollIntoViewIfNeeded();
      assert.ok(await tile.evaluate((el) => {
        const { left, right, top, bottom } = el.getBoundingClientRect();
        return left >= 0 && right <= innerWidth && top >= 0 && bottom <= innerHeight;
      }), 'each tile fits inside the viewport when scrolled into view');
    }
    if (width === 1280) {
      const chapterTwo = page.locator(CH2);
      const notice = page.getByRole('dialog', { name: 'It is better to finish Chapter 1 first.' });
      await chapterTwo.click();
      await notice.getByRole('button', { name: 'Back' }).click();
      assert.equal(await notice.count(), 0);
      assert.equal(await page.locator('.opening').count(), 0);
      assert.ok(await chapterTwo.evaluate((el) => el === document.activeElement));
      await chapterTwo.click();
      await notice.getByRole('button', { name: 'Go anyway' }).click();
      assert.equal(await page.locator('.opening h2').innerText(), 'Entry');
    }
    if (width === 390) {
      await page.locator(CH1).tap();
      const opening = page.locator('.opening');
      await opening.waitFor();
      assert.equal(await opening.locator('h2').innerText(), chapters[0].title);
      await page.screenshot({ path: `${SHOTS}chapter-1-opening.png` });
      await opening.locator('.openleaf').tap();
      await page.locator('.opening .openleaf').waitFor();
      assert.notEqual(await page.locator('.opening h2').innerText(), chapters[0].title, 'Continue opens the first Chapter 1 room');
    }
  });
}

test('J11 legacy v1 opens Chapter 2 and resumes at S002', async (t) => {
  const ctx = await browser.newContext();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await seedLegacy(page, legacy);
  await page.goto(BASE);
  await enterCh2(page);
  const leaf = page.locator('.sheet > header .leaf');
  await leaf.waitFor();
  assert.match(await leaf.innerText(), /S002/);
  assert.ok(await page.locator('.rail .tag.done').count(), 'legacy completed step appears in the Chapter 2 rail');
});

test('J11 top bar Book hall returns from a phone reading to the chapter tile', async (t) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await page.goto(BASE);
  const tile = page.locator(CH1);
  const originalLength = await page.evaluate(() => history.length);
  await tile.tap();
  await page.locator(OPENING).tap();
  await page.locator(OPENING).tap();
  await page.locator('.sheet.kp').waitFor();
  assert.equal(await page.evaluate(() => history.length), originalLength + 1);
  await page.locator('.bar').getByRole('button', { name: 'Book hall', exact: true }).tap();
  await tile.waitFor();
  assert.ok(await tile.evaluate((el) => el === document.activeElement));
});

test('J11 browser Back returns from Chapter 2 with saved progress and tile focus', async (t) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await seedLegacy(page, legacy);
  await page.goto(BASE);
  await enterCh2(page);
  await page.locator('.sheet > header .leaf').waitFor();
  const saved = await page.evaluate((key) => localStorage.getItem(key), BOOK_SAVE);
  await page.goBack();
  const tile = page.locator(CH2);
  await tile.waitFor();
  assert.ok(await tile.evaluate((el) => el === document.activeElement));
  assert.equal(await page.evaluate((key) => localStorage.getItem(key), BOOK_SAVE), saved);
});

test('J11 completed Chapter 1 returns to the hall and Chapter 2 enters directly', async (t) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await page.addInitScript(([key, done]) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ v: 2, chapters: { ch1: { v: 1, done } } }));
  }, [BOOK_SAVE, requiredSteps]);
  await page.goto(BASE);
  await page.locator(CH2).waitFor();
  assert.match(await page.locator(CH1).innerText(), /Done/);
  await page.locator(CH1).click();
  await page.locator(OPENING).click();
  const back = page.getByRole('button', { name: 'Book hall', exact: true });
  await back.click();
  await page.locator(CH2).waitFor();
  assert.match(await page.locator(CH1).innerText(), /Done/);
  assert.equal(await page.locator(CH1).evaluate((el) => el === document.activeElement), true, 'focus returns to Chapter 1');
  await page.screenshot({ path: `${SHOTS}hall-after-chapter-1.png` });
  await page.locator(CH2).click();
  assert.equal(await page.locator('.opening h2').innerText(), 'Entry');
});

test('J11 AB1 import from a fresh hall preserves Chapter 2 fixture progress', async (t) => {
  const ctx = await browser.newContext();
  t.after(() => ctx.close());
  const page = await ctx.newPage();
  await page.goto(BASE);
  await page.locator('[data-hall-action="transfer"]').click();
  await page.locator('[data-p="import"]').click();
  await page.locator('#pcode').fill(sample.code);
  await page.locator('.pcheck').click();
  assert.match(await page.locator('.psum').innerText(), /Chapter 2/);
  await page.locator('.pyes').click();
  const { done, best, answers } = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).chapters.ch2, BOOK_SAVE);
  assert.deepEqual({ v: 1, done, best, answers }, sample.progress);
  await page.reload();
  await page.locator(CH2).waitFor();
});
