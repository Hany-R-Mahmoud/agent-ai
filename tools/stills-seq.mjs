// Stills of the chapter UI at two sizes. Usage: node tools/stills-seq.mjs <out-folder> [port]
// Serves agent-book-game/ on 127.0.0.1:<port> (default 5421), seeds localStorage, writes seq-<name>-<w>x<h>-en.png:
// index (mid-chapter), index-done (all 83 done, lamps lit, chapter complete), open-entry and open-api (room openings),
// review (S007 replay bench), topbar (clip of the bar with the family tag, seal and points). Layout checks go to stderr as "note:" lines.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../agent-book-game');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const out = path.resolve(args[0] ?? '');
const port = Number(args[1] ?? 5421);
if (!args[0]) { console.error('usage: node tools/stills-seq.mjs <out-folder> [port]'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.txt': 'text/plain' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(port, '127.0.0.1', ok));

const ids = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => `S${String(a + i).padStart(3, '0')}`);
const mid = { v: 1, done: [...ids(1, 8)], best: { messages: 2 }, answers: {}, at: { step: 'S009', block: 0 }, reads: { intro: 2 }, reviews: { S007: 2 }, labs: [], seals: { messages: 1 } };
const note = (m) => console.error(`note: ${m}`);
const settle = async (page) => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(700); };
const browser = await chromium.launch();
try {
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    const url = `http://127.0.0.1:${port}/game/index.html?hook=1`;
    const load = async (save) => {
      await page.goto(url);
      await page.evaluate((s) => (s ? localStorage.setItem('agent-book-game:v1', JSON.stringify(s)) : localStorage.clear()), save);
      await page.goto(url);
      await page.waitForFunction(() => window.__abg && window.__GA__);
    };
    const shot = async (name, opts = {}) => {
      await settle(page);
      await page.evaluate(() => document.activeElement?.blur());
      const file = path.join(out, `seq-${name}-${w}x${h}-en.png`);
      await page.screenshot({ path: file, animations: 'disabled', caret: 'hide', ...opts });
      console.log(`${file} ${fs.statSync(file).size} bytes`);
    };
    const small = (sel) => page.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => e.offsetParent && (e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5)).map((e) => `${e.className}:${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`).slice(0, 5), sel);

    await load(mid);
    await page.locator('.idxbtn').click();
    await shot('index');
    note(`${w}x${h} index: rows ${await page.locator('.irow').count()}, small targets ${JSON.stringify(await small('button.irow, .iback, .idxbtn, .tag'))}`);
    note(`${w}x${h} index: scrolled to ${await page.evaluate(() => { const r = document.querySelector('.irow.here')?.getBoundingClientRect(); return r ? `${Math.round(r.top)}..${Math.round(r.bottom)}` : 'none'; })}`);
    await page.locator('.ibody').evaluate((e) => { e.scrollTop = 0; });
    await shot('index-top');
    await page.keyboard.press('Escape');
    note(`${w}x${h} esc closes index: ${(await page.locator('.sheet.index').count()) === 0}`);

    await load(mid);
    await page.evaluate(() => window.__abg.finishAll());
    await page.locator('.idxbtn').click();
    await shot('index-done');
    note(`${w}x${h} all done: ${await page.locator('.irow.done').count()} done rows, ${await page.locator('.iroom .lamp:not(.dark)').count()} lit lamps, complete ${await page.locator('.icomplete').count()}`);

    await load(null);
    await page.evaluate(() => window.__GA__.step('start'));
    await shot('open-entry');
    note(`${w}x${h} opening: ${await page.locator('.sheet.opening').innerText().then((x) => x.replace(/\n+/g, ' | '))}, img ${await page.evaluate(() => { const i = document.querySelector('.openart'); return `${i.naturalWidth}x${i.naturalHeight} shown ${Math.round(i.getBoundingClientRect().width)}x${Math.round(i.getBoundingClientRect().height)}`; })}`);
    await page.locator('.opening .openleaf').click();
    note(`${w}x${h} after Continue: opening gone ${(await page.locator('.sheet.opening').count()) === 0}, leaflet ${await page.locator('.sheet.kp, .sheet .pt').count() > 0}`);
    await load({ ...mid, done: ids(1, 2), at: { step: 'S003', block: 0 }, best: {}, seals: {}, reviews: {}, reads: {} });
    await shot('open-api');

    await load(mid);
    await page.evaluate(() => window.__abg.jump('S007'));
    await shot('review');
    note(`${w}x${h} review bench: review tag ${await page.locator('.revtag').count()}, fam tag "${await page.locator('.famtag').innerText().then((x) => x.replace(/\n+/g, ' '))}"`);
    note(`${w}x${h} bar: overflow ${await page.evaluate(() => { const b = document.querySelector('.bar'); const bb = b.getBoundingClientRect(); const bad = [...b.children].filter((c) => c.offsetParent && (c.getBoundingClientRect().right > bb.right + 0.5 || c.getBoundingClientRect().left < bb.left - 0.5)).map((c) => c.className); return bad.length ? `FAIL ${bad}` : `none (scroll ${b.scrollWidth} vs ${b.clientWidth})`; })}; points chip "${await page.locator('.pts').innerText()}"`);
    await shot('topbar', { clip: { x: 0, y: 0, width: w, height: 56 } });
    if (errors.length) note(`${w}x${h} console errors: ${errors.slice(0, 3).join(' | ')}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  await new Promise((ok) => server.close(ok));
}
