// Renders the mock-up pages to exact-size PNGs. Run: node production/mockup/render.mjs [bench|reading|title ...]
import { chromium } from '../../../node_modules/playwright/index.mjs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'evidence');
const sizes = [[1280, 800], [390, 844]];
const pages = process.argv.length > 2 ? process.argv.slice(2) : ['bench', 'reading', 'title'];

const browser = await chromium.launch();
for (const name of pages) {
  for (const [width, height] of sizes) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, locale: 'en' });
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(join(here, `${name}.html`)).href);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const check = await page.evaluate(() => ({
      scroll: document.documentElement.scrollHeight - innerHeight,
      // elements whose box leaves the viewport (ignores the grey slots' parents that clip on purpose)
      outside: [...document.querySelectorAll('.screen *')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && el.tagName !== 'svg' && !el.closest('svg') && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1);
      }).map((el) => el.className || el.tagName).slice(0, 6),
      small: [...document.querySelectorAll('.screen *')].filter((el) => {
        const t = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        return t && parseFloat(getComputedStyle(el).fontSize) < 14;
      }).map((el) => el.className || el.tagName).slice(0, 6),
    }));
    const file = join(out, `style-${name}-${width}x${height}-en.png`);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width, height } });
    console.log(name, width, height, JSON.stringify(check));
    await ctx.close();
  }
}
await browser.close();
