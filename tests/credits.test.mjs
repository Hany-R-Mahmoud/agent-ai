// Credits (Spec 8a): the statement of changes word for word, the shipped licence equals the book's, the pinned commit, vercel.json.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = path.join(root, 'agent-book-game/game');
const en = JSON.parse(fs.readFileSync(path.join(game, 'i18n/en.json'), 'utf8'));

test('the statement of changes is the locked sentence', () => {
  assert.equal(en['credits.changes'], 'Chapter 2 text, figures and reference answers keep their original wording, split into pages, with footnotes and maths set for the web. Figure 2-7 was converted to WebP and resized. Key points are short summaries written from the chapter. Challenges, cases and rulings are new material based on the chapter.');
  assert.equal(en['credits.changes.ch1'], 'Chapter 1 text, figures and reference answers keep their original wording, split into pages, with footnotes and maths set for the web. Key points are short summaries written from the chapter. Challenges, cases and rulings are new material based on the chapter.');
  assert.equal(en['credits.title'], 'Credits');
  assert.equal(en['chapter.more'], 'More chapters come later.');
  assert.equal(en['credits.licensed'], 'Licensed under the Apache License 2.0');
});

test('game/LICENSE-book.txt is an exact copy of the book licence', () => {
  assert.ok(fs.readFileSync(path.join(root, 'data/book/LICENSE-book.txt')).equals(fs.readFileSync(path.join(game, 'LICENSE-book.txt'))));
});

test('the repository link carries the commit the lab data pins', async () => {
  const { COMMIT, REPO } = await import(path.join(game, 'src/ui/credits.js'));
  const labs = JSON.parse(fs.readFileSync(path.join(root, 'data/labs.json'), 'utf8'));
  assert.ok(labs.source.endsWith(`@ ${COMMIT}`));
  assert.equal(COMMIT, '2531d2b58129fb6d625ddcb6f924e068b8fcd076');
  assert.ok(REPO.startsWith('https://github.com/bojieli/ai-agent-book/') && REPO.endsWith(COMMIT));
  assert.ok(fs.existsSync(path.join(game, 'fonts/OFL-Outfit.txt')) && fs.existsSync(path.join(game, 'fonts/OFL-PlusJakartaSans.txt')));
});

// Stale-test update: pack-fix (bd15c94) added the security and content-type headers to vercel.json.
test('vercel.json: static output, no build, Git deploys only from main, security and type headers', () => {
  const { headers, ...rest } = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.deepEqual(rest, {
    framework: null,
    outputDirectory: 'agent-book-game/game',
    git: { deploymentEnabled: { '*': false, main: true } },
  });
  const by = Object.fromEntries(headers.map((h) => [h.source, Object.fromEntries(h.headers.map((x) => [x.key, x.value]))]));
  const media = '/(art|landing/img|assets)/(.*)\\.(png|jpg|jpeg|webp|svg|ico|gif|avif)';
  assert.deepEqual(Object.keys(by), ['/(.*)', '/fonts/(.*)', media, '/(.*)\\.json', '/(.*)\\.webmanifest']);
  const all = by['/(.*)'];
  assert.match(all['Content-Security-Policy'], /^default-src 'self'; /);
  assert.match(all['Content-Security-Policy'], /frame-ancestors 'none'/);
  assert.ok(!/unsafe-|https?:/.test(all['Content-Security-Policy']));
  assert.equal(all['X-Content-Type-Options'], 'nosniff');
  assert.equal(all['Referrer-Policy'], 'no-referrer');
  assert.equal(all['X-Frame-Options'], 'DENY');
  assert.match(by['/fonts/(.*)']['Cache-Control'], /max-age=31536000/);
  assert.match(by[media]['Cache-Control'], /max-age=604800/);
  assert.equal(by['/(.*)\\.json']['Content-Type'], 'application/json; charset=utf-8');
  assert.equal(by['/(.*)\\.webmanifest']['Content-Type'], 'application/manifest+json; charset=utf-8');
});

// Cloudflare Workers static assets: the same output folder and headers as vercel.json, in wrangler.jsonc and _headers.
test('wrangler.jsonc and _headers: same output, real .html URLs, same security and cache headers', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8').replace(/^\s*\/\/.*$/gm, ''));
  assert.deepEqual(cfg.assets, { directory: './agent-book-game/game', html_handling: 'none', not_found_handling: 'none' });
  const text = fs.readFileSync(path.join(game, '_headers'), 'utf8');
  const rules = {};
  let cur;
  for (const line of text.split('\n').filter((l) => l.trim())) {
    if (!/^\s/.test(line)) rules[cur = line.trim()] = {};
    else { const i = line.indexOf(':'); rules[cur][line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  }
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).headers;
  assert.deepEqual(rules['/*'], Object.fromEntries(vercel[0].headers.map((x) => [x.key, x.value])));
  assert.equal(rules['/fonts/*']['Cache-Control'], vercel[1].headers[0].value);
  for (const p of ['/art/*', '/landing/img/*', '/assets/book/*']) assert.equal(rules[p]['Cache-Control'], vercel[2].headers[0].value, p);
  assert.ok(!Object.values(rules).some((h) => 'Content-Type' in h), 'Content-Type would be joined with the default, not replace it');
  assert.equal(fs.readFileSync(path.join(game, '_redirects'), 'utf8'), '/ /index.html 200\n');
});

test('every credits.* and chapter.* key the new screens use is defined', () => {
  for (const f of ['credits.js', 'chapter-end.js']) {
    const src = fs.readFileSync(path.join(game, 'src/ui', f), 'utf8');
    for (const [, k] of src.matchAll(/t\('((?:credits|chapter)\.[\w.]+)'/g)) assert.ok(k in en, `${f}: ${k}`);
  }
});
