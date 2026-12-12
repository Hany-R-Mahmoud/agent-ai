// Book build (Spec 1a): node --test tests/book.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildBook } from '../tools/build-book.mjs';
import { chapterInputs } from '../tools/chapter-inputs.mjs';

test('Chapter 1 figures use their own asset folder and retain attribution', () => {
  const result = buildBook(chapterInputs('ch1')[0]);
  assert.deepEqual(result.problems, []);
  const illustrated = result.index.filter((unit) => unit.figures.length);
  const figures = illustrated.flatMap((unit) => unit.figures);
  assert.equal(figures.length, 7);
  assert.ok(figures.every((file) => /^ch1\/[\w-]+\.svg$/.test(file)));
  assert.ok(illustrated.every((unit) => unit.figureCredit.includes('Apache-2.0')));
});

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assets = join(root, 'agent-book-game', 'game', 'assets', 'book');
const book = buildBook();
const blocks = book.units.flatMap((u) => u.blocks.map((b) => ({ unit: u.id, ...b })));
const covering = (line) => blocks.filter((b) => b.lines[0] <= line && line <= b.lines[1]);

test('the build reports no problems (every line covered, refs resolve, files present)', () => {
  assert.deepEqual(book.problems, []);
});

test('42 units, each with blocks; index matches', () => {
  assert.equal(book.units.length, 42);
  assert.equal(new Set(book.units.map((u) => u.id)).size, 42);
  for (const u of book.units) assert.ok(u.blocks.length > 0, `${u.id} has no blocks`);
  assert.deepEqual(book.index.map((u) => u.id), book.units.map((u) => u.id));
  assert.deepEqual(book.index.map((u) => u.blocks), book.units.map((u) => u.blocks.length));
});

test('every footnote ref resolves; 30 notes; no definition line left as text', () => {
  assert.equal(Object.keys(book.footnotes).length, 30);
  for (const b of blocks) {
    const refs = [...b.html.matchAll(/data-fn="([^"]+)"/g)].map((m) => m[1]);
    for (const id of refs) assert.ok(book.footnotes[id], `${b.unit} lines ${b.lines}: [^${id}] has no note`);
    assert.deepEqual([...new Set(refs)], b.notes ?? [], `${b.unit} lines ${b.lines}: notes field`);
    assert.ok(!b.html.includes('[^'), `${b.unit} lines ${b.lines}: raw footnote marker`);
  }
});

test('no style attribute, no inline svg, links open safely', () => {
  for (const html of [...blocks.map((b) => b.html), ...Object.values(book.footnotes)]) {
    assert.ok(!/\sstyle\s*=/i.test(html) && !/<svg/i.test(html), html.slice(0, 80));
    for (const a of html.match(/<a [^>]*>/g) ?? []) assert.match(a, /target="_blank" rel="noopener noreferrer"/);
  }
});

test('currency lines 716, 726, 876, 912 give no <math>; real math is present', () => {
  for (const n of [716, 726, 876, 912]) {
    const hit = covering(n);
    assert.ok(hit.length > 0, `line ${n} is in no block`);
    for (const b of hit) assert.ok(!b.html.includes('<math'), `line ${n} has math`);
  }
  assert.ok(blocks.some((b) => b.kind === 'math' && b.lines[0] === 31 && b.html.includes('<math')));
  for (const n of [29, 37, 558, 596, 971]) assert.ok(covering(n).some((b) => b.html.includes('<math')), `line ${n} lost its math`);
});

test('the 100-line code block (271-370) is one code block', () => {
  const hit = covering(271);
  assert.equal(hit.length, 1);
  assert.equal(hit[0].kind, 'code');
  assert.deepEqual(hit[0].lines, [271, 370]);
  assert.ok(hit[0].html.startsWith('<pre><code class="language-python">'));
});

test('figures: 17 files exist; fig2-7 is a WebP no wider than 1600', () => {
  const figs = blocks.filter((b) => b.kind === 'figure');
  assert.equal(figs.length, 17);
  for (const f of figs) {
    const file = /src="assets\/book\/([^"]+)"/.exec(f.html)[1];
    assert.ok(existsSync(join(assets, file)), file);
    assert.ok(f.w > 0 && f.h > 0, file);
    assert.ok(f.html.includes('<figcaption>') && f.html.includes('loading="lazy"'), file);
  }
  const f7 = figs.find((f) => f.html.includes('fig2-7'));
  assert.ok(f7.html.includes('assets/book/fig2-7.webp'));
  assert.ok(f7.w <= 1600);
  const head = readFileSync(join(assets, 'fig2-7.webp')).subarray(0, 12);
  assert.equal(head.toString('latin1', 0, 4), 'RIFF');
  assert.equal(head.toString('latin1', 8, 12), 'WEBP');
});

test('a blockquote is split into child blocks marked quote:true', () => {
  const box = covering(498);
  assert.ok(box.length > 0 && box.every((b) => b.quote === true));
  assert.ok(blocks.some((b) => b.kind === 'table' && b.quote === true));
});
