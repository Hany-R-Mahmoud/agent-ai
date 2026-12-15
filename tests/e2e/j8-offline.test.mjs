// J8 Offline: load once online, wait until the service worker controls the page and its cache holds every listed file,
// go offline, reload: the title opens, six reading steps and the S007 bench play. Plain URL (no ?hook=, no ?step=), so the worker registers.
// Served by tools/serve-headers.mjs on port 5470. Phone 390x844 with touch and desktop 1280x800; a fresh browser context per size.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { BOOK_SAVE, CH2, enterCh2, playFirstBench, seedLegacy, readToEnd } from './fixtures/book-hall.mjs';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5470;
const URL_PLAIN = `http://127.0.0.1:${PORT}/play.html`;
const SIZES = [
  { name: 'phone 390x844', touch: true, opts: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  { name: 'desktop 1280x800', touch: false, opts: { viewport: { width: 1280, height: 800 } } },
];
// the files sw.js caches: the FILES list between its build-sw markers
const sw = fs.readFileSync(path.join(WT, 'agent-book-game/game/sw.js'), 'utf8');
const FILES = [...sw.slice(sw.indexOf('/* build-sw:start */'), sw.indexOf('/* build-sw:end */')).matchAll(/^\s+'([^']+)',$/gm)].map((m) => m[1]);

let server;
let browser;
before(async () => {
  server = spawn('node', [path.join(WT, 'tools/serve-headers.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { server.once('error', no); server.once('exit', () => no(new Error(`serve-headers exited: is port ${PORT} busy?`))); server.stdout.once('data', ok); });
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  server?.kill();
});

for (const size of SIZES) {
  test(`J8 offline: the game opens after a reload with no network; a reading step and a challenge play, ${size.name}`, async () => {
    assert.ok(FILES.length > 100, `sw.js lists its files: ${FILES.length}`);
    const ctx = await browser.newContext({ locale: 'en', ...size.opts });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`page: ${e.message}`));
    page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()} ${r.failure()?.errorText}`));
    const tap = (loc) => (size.touch ? loc.tap() : loc.click());
    const opening = async () => { if (await page.locator('.sheet.opening .openleaf').count()) await tap(page.locator('.sheet.opening .openleaf')); };
    try {
      // online: first load; the worker installs (all files cached), activates and takes control of this page
      await seedLegacy(page);
      await page.goto(URL_PLAIN);
      await page.locator(CH2).waitFor();
      await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 30000 });
      const cached = await page.evaluate(async () => {
        const names = (await caches.keys()).filter((k) => k.startsWith('abg-'));
        const keys = names.length ? (await (await caches.open(names[0])).keys()).map((r) => new URL(r.url).pathname) : [];
        return { names, keys };
      });
      assert.equal(cached.names.length, 1, `one abg cache: ${cached.names}`);
      assert.deepEqual([...cached.keys].sort(), FILES.map((f) => `/${f}`).sort(), 'the cache holds exactly the files sw.js lists');

      // offline: a network fetch must fail now, then reload
      await ctx.setOffline(true);
      assert.equal(await page.evaluate(() => fetch(`/not-cached-${Date.now()}`).then(() => 'reached', () => 'failed')), 'failed', 'the network is off');
      errors.length = 0; // only what happens offline counts from here (the failed probe above is expected)
      const res = await page.reload();
      assert.ok(res.fromServiceWorker(), 'the page itself came from the service worker');
      await page.locator(CH2).waitFor();

      const landing = await page.goto(new URL('./', URL_PLAIN).href);
      assert.ok(landing.fromServiceWorker(), 'the comic opens offline at the site root');
      await tap(page.locator('nav .play'));
      await page.locator(CH2).waitFor();
      assert.equal(page.url(), URL_PLAIN, 'Play returns to the installed game entry');

      // play: start, six reading steps, then the S007 bench with the answer-key build
      await enterCh2(page, tap);
      for (let i = 0; i < 6; i++) {
        await page.locator('.sheet.opening .openleaf, .sheet [data-ga-action="done"], .sheet.kp [data-ga-action="full"]').first().waitFor();
        await opening();
        await readToEnd(page, tap);
        await tap(page.locator('.sheet [data-ga-action="done"]'));
        await page.waitForTimeout(900); // the filed stamp takes 700 ms
      }
      await page.locator('.sheet.opening .openleaf, .screen.bench').first().waitFor();
      await opening();
      await playFirstBench(page, tap);
      await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key) ?? '{}').chapters?.ch2?.done.includes('S007'), BOOK_SAVE);
      const save = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).chapters.ch2, BOOK_SAVE);
      assert.ok(save.done.includes('S006') && save.done.length >= 7, `reading steps and the bench are done: ${save.done}`);
      assert.equal(save.best.messages, 3, `the bench has a best score: ${JSON.stringify(save.best)}`);
      assert.deepEqual(errors, []);
    } finally {
      await ctx.close();
    }
  });
}
