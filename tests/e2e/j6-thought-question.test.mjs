// J6 Thought question (phone 390x844 and desktop 1280x800): Q1 at S075. Type 10 characters, then 40; the book's answer opens only after Save; reload keeps the answer.
// The test starts from a saved game with S001..S074 done (a localStorage save, since `__abg.jump` works on an in-memory save that a reload would lose); everything after that is typing and taps.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5464;
const BASE = `http://127.0.0.1:${PORT}/play.html`;
import { BOOK_SAVE, enterCh2, seedLegacy, readToEnd } from './fixtures/book-hall.mjs';
const SIZES = { phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, desktop: { viewport: { width: 1280, height: 800 } } };
const steps = JSON.parse(readFileSync(path.join(WT, 'agent-book-game/game/data/ch2/steps.json'), 'utf8'));
const before75 = steps.slice(0, steps.findIndex((x) => x.step === 'S075')).map((x) => x.step);
let server;
let browser;
before(async () => {
  server = spawn(process.execPath, [path.join(WT, 'tools/serve-headers.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', (c) => no(new Error(`server exited ${c}`))); });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.kill(); });

for (const size of ['phone', 'desktop']) {
  test(`J6 ${size}: 10 characters, then 40; reload`, { timeout: 90000 }, async () => {
    const ctx = await browser.newContext(SIZES[size]);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
    const tap = (loc) => (SIZES[size].hasTouch ? loc.tap() : loc.click());
    await seedLegacy(page, { done: before75, at: { step: 'S075', block: 0 } });
    await page.goto(BASE);
    await enterCh2(page, tap);
    const qa = page.locator('#qa');
    // S075 opens on the thought-questions unit (its key points), Done leads to Q1
    await page.locator('.opening .openleaf, .sheet [data-ga-action="done"], .sheet.kp [data-ga-action="full"]').first().waitFor();
    const op = page.locator('.opening .openleaf');
    if (await op.count()) {
      await tap(op);
      await page.locator('.opening').waitFor({ state: 'detached' });
    }
    await readToEnd(page, tap);
    await tap(page.locator('.sheet [data-ga-action="done"]'));
    await qa.waitFor();
    const save = page.locator('.qsave');
    const book = page.locator('.bookans');
    const answers = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}').chapters?.ch2?.answers ?? {}, BOOK_SAVE);

    await qa.pressSequentially('abcdefghij'); // 10 characters
    assert.equal((await qa.inputValue()).length, 10);
    assert.ok(await save.isDisabled(), '10 characters: Save is off');
    assert.ok(await page.locator('.qmin').isVisible(), '10 characters: the "write at least 20" note is shown');
    assert.equal(await book.count(), 0, '10 characters: no book answer');

    await qa.pressSequentially('klmnopqrstuvwxyz0123456789ABCD'); // 40 characters in all
    const text = await qa.inputValue();
    assert.equal(text.length, 40);
    assert.ok(await save.isEnabled(), '40 characters: Save is on');
    assert.equal(await book.count(), 0, '40 characters typed but not saved: still no book answer');
    assert.deepEqual(await answers(), {}, 'nothing is saved before Save');

    await tap(save);
    await book.waitFor();
    assert.ok((await book.innerText()).trim().length > 20, 'the book answer has text');
    assert.equal((await answers()).Q1, text, 'the 40-character answer is saved');

    await page.reload();
    await enterCh2(page, tap);
    await qa.waitFor();
    assert.equal(await qa.inputValue(), text, 'after reload the answer is still in the box');
    await book.waitFor();
    assert.equal((await answers()).Q1, text, 'after reload the answer is still saved');
    assert.deepEqual(errors, [], 'no console or page errors');
    await ctx.close();
  });
}
