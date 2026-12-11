// Stills of four screens at two sizes. Usage: node tools/stills.mjs <out-folder> [port]
// Serves agent-book-game/ on 127.0.0.1:<port> (default 5412), opens game/index.html?hook=1, writes
// style-<title|reading|bench|ruling>-<w>x<h>-en.png (device scale 1, locale en), stops its server, prints one line per file.
// Layout checks go to stderr as "note:" lines.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../agent-book-game');
const out = path.resolve(process.argv[2] ?? '');
const port = Number(process.argv[3] ?? 5412);
if (!process.argv[2]) { console.error('usage: node tools/stills.mjs <out-folder> [port]'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.txt': 'text/plain' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(port, '127.0.0.1', ok));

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
      const file = path.join(out, `style-${name}-${w}x${h}-en.png`);
      await page.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
      lines.push(`${file} ${fs.statSync(file).size} bytes`);
      console.log(lines.at(-1));
    };
    const open = async () => {
      await page.goto(`http://127.0.0.1:${port}/game/index.html?hook=1`);
      await page.waitForFunction(() => window.__abg && window.__GA__);
    };
    const jump = async (step) => { await page.evaluate((s) => window.__abg.jump(s), step); await settle(page); };

    await open();
    await save('title');

    await jump('S001');
    await save('reading');
    note(`${w}x${h} fonts: outfit=${await page.evaluate(() => document.fonts.check('800 20px Outfit'))} jakarta=${await page.evaluate(() => document.fonts.check('500 17px "Plus Jakarta Sans"'))}`);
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

    await jump('S007');
    try {
      await page.locator('button.ribbon').first().click({ timeout: 3000 });
      await page.locator('button.hook[data-ga-action]').first().click({ timeout: 3000 });
    } catch (e) { note(`${w}x${h} bench: ribbon not connected (${e.message.split('\n')[0]})`); await jump('S007'); }
    await save('bench');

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
      const last = [...pg.querySelectorAll('.bookline, .rule')].at(-1).getBoundingClientRect().bottom;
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
    await ctx.close();
  }
} finally {
  await browser.close();
  await new Promise((ok) => server.close(ok));
}
