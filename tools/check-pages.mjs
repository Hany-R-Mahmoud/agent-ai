// Pager check. Usage: node tools/check-pages.mjs --units <id,id|all> [--sizes 390x844,1280x800] [--port 5416] [--out docs/verify/pages.md]
// Serves this checkout on 127.0.0.1:<port>, opens tests/e2e/fixtures/reader.html for each unit at each size, pages through it and asserts:
// no vertical scroll on the document, page box or body; nothing clipped or wider than the page; Done only on the last page; every footnote ref on a page has its
// note on that page (numbers 1, 2, ... in order); a block that scrolls sits alone in its own frame; buttons >= 44 px; body >= 17 px on a phone, 56-80 characters a line on a desktop.
// Also (first multi-page unit): ArrowRight/ArrowLeft, a touch swipe, Esc, resume from a saved block, and re-paging on a resize.
// Writes the page table to --out. Exit 1 on any problem. A short self-test of book/pager.js runs first.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { pack, sentenceCuts } from '../agent-book-game/game/src/book/pager.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, dflt) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : dflt; };
const port = Number(arg('port', 5416));
const sizes = arg('sizes', '390x844,1280x800').split(',').map((s) => s.split('x').map(Number));
const out = path.resolve(root, arg('out', 'docs/verify/pages.md'));
const unitDir = path.join(root, 'agent-book-game/game/data/ch2/book/units');
const all = fs.readdirSync(unitDir).map((f) => f.replace(/\.json$/, ''));
const units = arg('units', '') === 'all' ? all : arg('units', '').split(',').filter(Boolean);
if (!units.length) { console.error('usage: node tools/check-pages.mjs --units <id,id|all> [--sizes 390x844,1280x800]'); process.exit(2); }

// ---- self-test of the pure packing ----
{
  const ok = (c, m) => { if (!c) { console.error(`self-test failed: ${m}`); process.exit(1); } };
  const p = (h, notes, block, more = {}) => ({ h, notes, block, ...more });
  let r = pack([p(40, [], -1), p(100, ['a'], 0), p(100, [], 1), p(100, ['a'], 2)], { boxH: 300, gap: 10, noteBase: 10, noteH: { a: 30 } });
  ok(r.length === 2 && r[0].parts.length === 3 && r[1].notes[0] === 'a' && r[1].first === 2, 'whole blocks fill a page counting notes; notes repeat on the next page');
  r = pack([p(900, [], 0)], { boxH: 300 });
  ok(r.length === 1 && r[0].tall, 'a block taller than a page sits alone, marked tall');
  r = pack([p(250, [], 0, { splittable: true })], { boxH: 200, split: (x, fits) => (fits(p(150, [], 0)) ? { head: p(150, [], 0), tail: p(100, [], 0) } : null) });
  ok(r.length === 2 && r[0].parts[0].h === 150 && !r[1].tall, 'a splittable piece splits at the head that fits');
  const text = 'Use e.g. Foo now. Next one? Yes! lower case. Big end.';
  ok(JSON.stringify(sentenceCuts(text)) === JSON.stringify([text.indexOf('Next'), text.indexOf('Yes'), text.indexOf('Big')]), 'sentence ends: not e.g., not before a lowercase letter');
  ok(sentenceCuts(text, [[text.indexOf('case'), text.indexOf('Big') + 1]]).length === 2, 'no cut inside a blocked range');
}

const { chromium } = createRequire(import.meta.url)('playwright');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(port, '127.0.0.1', ok));

// Runs in the page: everything a page must satisfy, plus what the table needs.
const inspect = () => {
  const bad = [];
  const q = (s) => document.querySelector(s);
  const sheet = q('.sheet.book');
  const pg = q('.sheet .page');
  const body = q('.sheet .body');
  const notesEl = q('.sheet .notes');
  const phone = innerWidth <= 600;
  const se = document.scrollingElement;
  if (se.scrollHeight > innerHeight + 1) bad.push(`document scrolls ${se.scrollHeight} > ${innerHeight}`);
  if (pg.scrollHeight > pg.clientHeight + 1 || pg.scrollWidth > pg.clientWidth + 1) bad.push('page box scrolls');
  if (body.scrollHeight > body.clientHeight + 1) bad.push(`body scrolls ${body.scrollHeight} > ${body.clientHeight}`);
  const b = body.getBoundingClientRect();
  const pr = pg.getBoundingClientRect();
  if (!notesEl.hidden) {
    const n = notesEl.getBoundingClientRect();
    if (n.bottom > pr.bottom + 1) bad.push('notes area below the page box');
    if (b.bottom > n.top + 1) bad.push('body overlaps notes area');
  }
  const blocks = [];
  for (const el of body.children) {
    const r = el.getBoundingClientRect();
    const tall = el.classList.contains('tall');
    const scrollsY = el.scrollHeight > el.clientHeight + 1;
    const id = `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}[${el.dataset.block ?? ''}]`;
    if (r.bottom > b.bottom + 1 || r.top < b.top - 1) bad.push(`${id} clipped by the page`);
    if (r.right > b.right + 1) bad.push(`${id} wider than the page`);
    if (scrollsY && !tall && el.hasAttribute('tabindex')) bad.push(`${id} scrolls vertically but is not a tall frame`);
    if (tall && el.parentElement.children.length > 1) bad.push(`${id} tall block shares its page`);
    if (tall && !el.hasAttribute('tabindex')) bad.push(`${id} tall frame has no tabindex`);
    if (el.matches('[tabindex]') && !el.getAttribute('aria-label')) bad.push(`${id} frame has no label`);
    for (const img of el.querySelectorAll('img')) if (img.getBoundingClientRect().bottom > b.bottom + 1) bad.push(`${id} image runs past the page`);
    blocks.push({ block: el.dataset.block, kind: [...el.classList].find((c) => c.startsWith('k-'))?.slice(2) ?? el.tagName.toLowerCase(), lines: el.dataset.lines, cont: el.hasAttribute('data-cont'), tall, scrollsY, quote: el.classList.contains('quote') });
  }
  const refs = [...body.querySelectorAll('button.fnref')].map((x) => [x.dataset.note, x.textContent]);
  const notes = [...notesEl.querySelectorAll('.note')].map((x) => [x.dataset.note, x.querySelector('.n').textContent]);
  for (const [id, n] of refs) if (!notes.some(([i, m]) => i === id && m === n)) bad.push(`note ${id} (${n}) is not on this page`);
  for (const [id] of notes) if (!refs.some(([i]) => i === id)) bad.push(`note ${id} has no ref on this page`);
  const nums = [...new Set(refs.map(([, n]) => +n))];
  if (nums.some((n, i) => n !== i + 1)) bad.push(`footnote numbers not 1, 2, ...: ${nums}`);
  for (const t of document.querySelectorAll('.controls .tab')) {
    const r = t.getBoundingClientRect();
    if (r.width < 44 || r.height < 44) bad.push(`button ${t.textContent} is ${r.width}x${r.height}`);
  }
  const done = !!q('.controls [data-ga-action="done"]');
  const next = !!q('.controls [data-ga-action="next"]');
  const count = q('.controls .count span:last-child')?.textContent;
  const p = body.querySelector('.k-p');
  let cpl = null;
  if (p) {
    const cs = getComputedStyle(p);
    if (phone && parseFloat(cs.fontSize) < 17) bad.push(`body text ${cs.fontSize} < 17px`);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const sample = 'the quick brown fox jumps over a lazy dog while context windows grow long';
    cpl = Math.round(p.clientWidth / (ctx.measureText(sample).width / sample.length));
    if (!phone && (cpl < 56 || cpl > 80)) bad.push(`${cpl} characters a line, want 60-75`);
  }
  return { bad, blocks, count, done, next, notes: notes.length, cpl, firstBlock: blocks.find((x) => x.block !== '-1' && x.block !== undefined)?.block, title: !!q('.sheet .body h2'), closed: window.__reader.closed, state: { ...window.__reader.state }, sheet: !!sheet };
};

const base = `http://127.0.0.1:${port}/tests/e2e/fixtures/reader.html`;
const rows = [];
const problems = [];
const fail = (where, m) => { problems.push(`${where}: ${m}`); console.log(`FAIL ${where}: ${m}`); };
const browser = await chromium.launch();
const engine = `Chromium ${browser.version()}`;
const open = async (w, h, unit, extra = '') => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en', hasTouch: w <= 600 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(`${unit} ${w}x${h}`, `page error ${e.message}`));
  await page.goto(`${base}?unit=${unit}${extra}`);
  await page.waitForSelector('html[data-ready="1"] .sheet.book .count');
  // settle: fonts loaded and the page count unchanged between two looks (a font arriving re-pages the sheet)
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  for (let i = 0, last = ''; i < 20; i++) {
    const now = await page.evaluate(() => JSON.stringify([window.__reader.state.pages, window.__reader.state.block]));
    if (now === last) break;
    last = now;
    await page.waitForTimeout(150);
  }
  return { ctx, page };
};
const state = (page) => page.evaluate(() => ({ ...window.__reader.state }));
const showsBlock = (page, b) => page.evaluate((x) => !!document.querySelector(`.sheet .body [data-block="${x}"]`), b);
let interactions = false;

try {
  for (const unit of units) {
    for (const [w, h] of sizes) {
      const where = `${unit} ${w}x${h}`;
      const { ctx, page } = await open(w, h, unit);
      let info = await page.evaluate(inspect);
      const total = (await state(page)).pages;
      const tall = [];
      const splits = new Set();
      const seenBlocks = new Map();
      const cpls = [];
      for (let i = 0; i < total; i++) {
        if (i > 0) {
          await page.click('.controls [data-ga-action="next"]');
          await page.waitForFunction((n) => window.__reader.state.page === n && document.querySelector('.controls .count')?.textContent.startsWith(`${n + 1} /`), i);
          info = await page.evaluate(inspect);
        }
        for (const m of info.bad) fail(`${where} page ${i + 1}`, m);
        if (info.count !== `${i + 1} / ${total}`) fail(`${where} page ${i + 1}`, `count shows "${info.count}"`);
        if (info.done !== (i === total - 1) || info.next === (i === total - 1)) fail(`${where} page ${i + 1}`, `Done/Next wrong (done ${info.done}, next ${info.next})`);
        if (info.cpl) cpls.push(info.cpl);
        for (const bl of info.blocks) {
          if (bl.tall) tall.push(`${bl.kind} ${bl.lines ?? ''}${bl.scrollsY ? '' : ' (fits, framed)'}`.trim());
          if (bl.block === '-1' || bl.block == null || bl.kind === 'h2') continue;
          if (seenBlocks.has(bl.block) && seenBlocks.get(bl.block) !== i) splits.add(bl.block);
          seenBlocks.set(bl.block, i);
          if (bl.cont) splits.add(bl.block);
        }
      }
      if (!(await page.evaluate(() => !!document.querySelector('.controls [data-ga-action="done"]')))) fail(where, 'no Done on the last page');
      else { await page.click('.controls [data-ga-action="done"]'); if (!(await state(page)).done) fail(where, 'Done did nothing'); }
      const notesTotal = await page.evaluate(() => window.__reader.unit.blocks.reduce((a, b) => a + (b.notes?.length ?? 0), 0));
      rows.push({ unit, size: `${w}x${h}`, pages: total, tall: [...new Set(tall)].join('; ') || '-', splits: splits.size, notes: notesTotal, cpl: cpls.length ? `${Math.min(...cpls)}-${Math.max(...cpls)}` : '-' });

      if (!interactions && total >= 3) { // keys, swipe, Esc, resume, resize: once, on the first unit with enough pages
        interactions = true;
        const { ctx: c2, page: p2 } = await open(w, h, unit);
        await p2.keyboard.press('ArrowRight');
        if ((await state(p2)).page !== 1) fail(where, 'ArrowRight did not turn the page');
        await p2.keyboard.press('ArrowLeft');
        if ((await state(p2)).page !== 0) fail(where, 'ArrowLeft did not turn back');
        const swipe = (dx) => p2.evaluate((d) => {
          const el = document.querySelector('.sheet .page');
          const ev = (type, x) => el.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', clientX: x, clientY: 300, bubbles: true }));
          ev('pointerdown', 300);
          ev('pointerup', 300 + d);
        }, dx);
        await swipe(-120);
        if ((await state(p2)).page !== 1) fail(where, 'swipe left did not turn the page');
        await swipe(120);
        if ((await state(p2)).page !== 0) fail(where, 'swipe right did not turn back');
        await p2.keyboard.press('Escape');
        if (!(await p2.evaluate(() => window.__reader.closed))) fail(where, 'Esc did not close the sheet');
        // resume from a saved block, then re-page on a resize keeping that block on show
        await p2.goto(`${base}?unit=${unit}&block=${await p2.evaluate(() => window.__reader.unit.blocks.length >> 1)}`);
        await p2.waitForSelector('html[data-ready="1"] .sheet.book .count');
        await p2.waitForTimeout(400);
        const want = await p2.evaluate(() => window.__reader.state.block);
        const at = await p2.evaluate(() => window.__reader.state.page);
        if (!(await showsBlock(p2, want))) fail(where, `resume: block ${want} is not on the page shown (${at + 1})`);
        const [w2, h2] = sizes.find(([a]) => a !== w) ?? [w + 120, h];
        await p2.setViewportSize({ width: w2, height: h2 });
        await p2.waitForTimeout(500);
        const keep = (await p2.evaluate(() => window.__reader.state.block));
        if (!(await showsBlock(p2, keep))) fail(where, `resize to ${w2}x${h2}: block ${keep} is no longer on the page shown`);
        for (const m of (await p2.evaluate(inspect)).bad) fail(`${where} after resize`, m);
        await c2.close();
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}

const md = [
  '# Page table (tools/check-pages.mjs)',
  '',
  `Fixture sheet pages at the viewport sizes below; \`tall\` = a block taller than its page, alone in a scrolling frame ("fits, framed" = alone and framed but no scroll). \`splits\` = blocks cut at sentence ends. \`chars\` = characters a line, measured on desktop. Page counts depend on the machine's math and fallback fonts; these were measured on ${process.platform} with ${engine}.`,
  '',
  '| unit | size | pages | tall blocks | splits | footnotes | chars |',
  '| --- | --- | --- | --- | --- | --- | --- |',
  ...rows.map((r) => `| ${r.unit} | ${r.size} | ${r.pages} | ${r.tall} | ${r.splits} | ${r.notes} | ${r.cpl} |`),
  '',
  problems.length ? `Problems (${problems.length}):\n${problems.map((x) => `- ${x}`).join('\n')}` : 'No problems.',
  '',
].join('\n');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, md);
for (const r of rows) console.log(`${r.unit} ${r.size}: ${r.pages} pages, tall: ${r.tall}, splits ${r.splits}, cpl ${r.cpl}`);
console.log(problems.length ? `${problems.length} problem(s)` : `ok: ${rows.length} unit/size runs, no problems`);
process.exit(problems.length ? 1 : 0);
