// J2 Paged reading (phone 390x844): open S008 (the core-loop code section), page through to the end.
// Pass: no page scrolls vertically; the long code block scrolls only inside its frame; Done appears only on the last page.
// `__abg.jump` only reaches the start step. The long block is scrolled with real touch swipes (CDP), once in its frame and then past its end.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5464;
const BASE = `http://127.0.0.1:${PORT}/play.html`;
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
let server;
let browser;
before(async () => {
  server = spawn(process.execPath, [path.join(WT, 'tools/serve-headers.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', (c) => no(new Error(`server exited ${c}`))); });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.kill(); });

async function swipeUp(page, cdp, box, times) {
  const x = box.x + box.width / 2;
  const y0 = box.y + box.height * 0.8;
  const y1 = box.y + box.height * 0.2;
  for (let n = 0; n < times; n++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
    for (let i = 1; i <= 8; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + ((y1 - y0) * i) / 8 }] });
      await page.waitForTimeout(12);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(120);
  }
}

test('J2 phone 390x844: S008 paged reading', { timeout: 120000 }, async () => {
  const ctx = await browser.newContext(PHONE);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  await page.goto(`${BASE}?hook=1`);
  await page.waitForFunction(() => window.__abg);
  await page.evaluate(() => window.__abg.jump('S008'));
  const op = page.locator('.opening .openleaf');
  if (await op.count()) await op.tap();
  await page.locator('.sheet footer [data-ga-action="full"]').tap(); // Book: the pager
  await page.locator('.sheet .body .blk').first().waitFor();
  const cdp = await ctx.newCDPSession(page);
  const state = () => page.evaluate(() => {
    const de = document.documentElement;
    const pg = document.querySelector('.sheet section.page');
    const body = pg.querySelector('.body');
    const long = pg.querySelector('.blk.tall');
    return {
      docOver: de.scrollHeight - innerHeight, y: scrollY, pageOver: pg.scrollHeight - pg.clientHeight, pageTop: pg.scrollTop, bodyOver: body.scrollHeight - body.clientHeight,
      count: document.querySelector('.sheet .count')?.textContent.trim(), done: document.querySelectorAll('.sheet [data-ga-action="done"]').length, next: document.querySelectorAll('.sheet [data-ga-action="next"]').length,
      long: long ? { sh: long.scrollHeight, ch: long.clientHeight, top: long.scrollTop } : null,
    };
  });
  let sawLong = false;
  let total = 0;
  for (let i = 0; i < 40; i++) {
    const s = await state();
    const m = /(\d+) \/ (\d+)/.exec(s.count);
    assert.ok(m, `page counter on page ${i + 1}`);
    total = Number(m[2]);
    const last = Number(m[1]) === total;
    assert.equal(s.docOver <= 0 && s.y === 0, true, `page ${s.count}: the document does not scroll`);
    assert.ok(s.pageOver <= 1 && s.pageTop === 0 && s.bodyOver <= 1, `page ${s.count}: the page does not scroll vertically (${JSON.stringify(s)})`);
    assert.equal(s.done, last ? 1 : 0, `Done only on the last page (page ${s.count})`);
    assert.equal(s.next, last ? 0 : 1, `Next on every page but the last (page ${s.count})`);
    if (s.long) {
      sawLong = true;
      assert.ok(s.long.sh > s.long.ch + 100, `the long code block is taller than its frame (${s.long.sh} vs ${s.long.ch})`);
      const box = await page.locator('.sheet .blk.tall').boundingBox();
      await swipeUp(page, cdp, box, 3);
      const a = await state();
      assert.ok(a.long.top > 0, 'a touch swipe inside the frame scrolls the frame');
      assert.equal(a.count, s.count, 'the swipe inside the frame does not turn the page');
      await swipeUp(page, cdp, box, 14); // far past the end
      const b = await state();
      assert.ok(b.long.top >= a.long.top && b.long.top + b.long.ch >= b.long.sh - 2, 'the frame scrolls to its end');
      assert.ok(b.y === 0 && b.pageTop === 0 && b.docOver <= 0 && b.count === s.count, 'scrolling past the frame end moves nothing else');
    }
    if (last) break;
    await page.locator('.sheet [data-ga-action="next"]').tap();
    await page.waitForFunction((c) => document.querySelector('.sheet .count')?.textContent.trim() !== c, s.count);
  }
  assert.ok(total >= 2, 'S008 has several pages');
  assert.ok(sawLong, 'S008 has a code block taller than a page, alone in its own frame');
  assert.deepEqual(errors, [], 'no console or page errors');
  console.log(`# J2 pages=${total}`);
  await ctx.close();
});
