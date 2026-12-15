// J10 Credits: open Credits from the book hall; title, author, licence text, link, commit and the statement of changes are shown.
// Served by tools/serve-headers.mjs on port 5465 (the production headers, CSP included). Phone 390x844 with touch and desktop 1280x800.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5465;
const BASE = `http://127.0.0.1:${PORT}/play.html`;
const SIZES = [
  { name: 'phone 390x844', opts: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  { name: 'desktop 1280x800', opts: { viewport: { width: 1280, height: 800 } } },
];
const COMMIT = '2531d2b58129fb6d625ddcb6f924e068b8fcd076';
const licenceFile = fs.readFileSync(path.join(WT, 'agent-book-game/game/LICENSE-book.txt'), 'utf8');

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
  test(`J10 credits, ${size.name}`, async () => {
    const ctx = await browser.newContext({ locale: 'en', ...size.opts });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`page: ${e.message}`));
    try {
      await page.goto(BASE);
      await page.locator('[data-hall-action="credits"]').click({ timeout: 10000 });
      assert.equal(await page.locator('h1#crtitle').innerText(), 'Credits');
      const body = await page.locator('.crbody').innerText();
      // title and author
      assert.ok(body.includes('AI Agents in Depth: Design Principles and Engineering Practice'), 'book title shown');
      assert.ok(body.includes('Bojie Li'), 'author shown');
      // commit, shown as text and carried by the link
      assert.ok((await page.locator('.crcommit').innerText()).includes(COMMIT), 'pinned commit shown as text');
      const link = page.locator('a.pill[href*="github.com/bojieli/ai-agent-book"]');
      assert.equal(await link.count(), 1, 'one link to the book repository');
      assert.equal(await link.getAttribute('href'), `https://github.com/bojieli/ai-agent-book/tree/${COMMIT}`);
      assert.equal(await link.getAttribute('target'), '_blank');
      assert.match(await link.getAttribute('rel'), /noopener/);
      // licence line and the full licence text, loaded into a scrolling panel
      assert.ok(body.includes('Licensed under the Apache License 2.0'), 'licence line shown');
      await page.waitForFunction(() => document.querySelector('.crlic')?.textContent.includes('Apache License'), null, { timeout: 5000 });
      const lic = await page.evaluate(() => { const el = document.querySelector('.crlic'); return { text: el.textContent, scrolls: el.scrollHeight > el.clientHeight }; });
      assert.equal(lic.text, licenceFile, 'licence panel shows LICENSE-book.txt unchanged');
      assert.match(lic.text, /Version 2\.0, January 2004/);
      assert.match(lic.text, /limitations under the License\.\s*$/);
      assert.ok(lic.scrolls, 'licence text scrolls inside its own panel');
      // statement of changes
      assert.ok(body.includes('Statement of changes'), 'statement heading shown');
      const changes = await page.locator('.crchanges').innerText();
      assert.match(changes, /shown unchanged/);
      assert.match(changes, /new material/);
      // Back returns to the book hall
      await page.locator('.crback').click();
      assert.equal(await page.locator('.book-hall').count(), 1);
      assert.deepEqual(errors, []);
    } finally {
      await ctx.close();
    }
  });
}
