// Offline: the precache list in sw.js covers every file a full play reads, the version is current, the manifest and head lines are wired.
// Written, not run before P4 (PLAN R43). Run `node tools/build-sw.mjs` after any change to a listed file, or the first two tests fail.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { precacheFiles, versionOf } from '../tools/build-sw.mjs';

const game = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../agent-book-game/game');
const read = (f) => fs.readFileSync(path.join(game, f), 'utf8');
const sw = read('sw.js');
const block = sw.slice(sw.indexOf('/* build-sw:start */'), sw.indexOf('/* build-sw:end */'));
const listed = [...block.matchAll(/^ {2}'([^']+)',$/gm)].map((m) => m[1]);

const everyFile = (rel) => fs.readdirSync(path.join(game, rel), { withFileTypes: true }).flatMap((d) => {
  if (d.name.startsWith('.')) return [];
  return d.isDirectory() ? everyFile(`${rel}/${d.name}`) : [`${rel}/${d.name}`];
});

test('the precache list covers every file under the listed folders (and nothing from social.png)', () => {
  const need = ['src', 'i18n', 'data/ch2', 'fonts', 'assets/book', 'art'].flatMap(everyFile).filter((f) => f !== 'art/social.png');
  assert.ok(need.length > 150, 'the folders hold the chapter');
  assert.deepEqual(need.filter((f) => !listed.includes(f)), [], 'every file is listed');
  assert.ok(!listed.includes('art/social.png'));
  for (const f of ['index.html', 'manifest.webmanifest', 'LICENSE-book.txt', ...fs.readdirSync(game).filter((n) => n.endsWith('.css'))]) assert.ok(listed.includes(f), `${f} is listed`);
  assert.deepEqual(listed.filter((f) => !fs.existsSync(path.join(game, f))), [], 'no listed file is missing');
});

test('the list is what tools/build-sw.mjs writes now, with the current version', () => {
  assert.deepEqual(listed, precacheFiles(game));
  assert.equal(new RegExp(`const VERSION = '${versionOf(game, listed, sw)}';`).test(block), true);
});

test('the worker never touches localStorage and only answers its own origin', () => {
  assert.doesNotMatch(sw.replace(/\/\/.*$/gm, ''), /localStorage/);
  assert.match(sw, /u\.origin !== location\.origin\) return/);
});

test('the manifest names the game, is standalone, relative, and its icons exist', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.name, JSON.parse(fs.readFileSync(path.join(game, '../ga.json'), 'utf8')).title);
  assert.ok(m.short_name);
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, './');
  assert.equal(m.scope, './');
  assert.equal(m.background_color, '#FFFDF5');
  assert.equal(m.theme_color, '#1E293B');
  for (const f of ['art/icon-192.png', 'art/icon-512.png', 'art/icon-maskable-512.png']) assert.ok(m.icons.some((i) => i.src === f), f);
  assert.equal(m.icons.find((i) => i.src === 'art/icon-maskable-512.png').purpose, 'maskable');
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(game, i.src)));
});

// Stale-test update: drag-kit (b5ce914) made drag.css the last link; offline.css stays after the shared and bench sheets.
test('index.html links the manifest, theme colour, touch icon, offline.css after the shared and bench sheets, drag.css last', () => {
  const page = read('index.html');
  assert.match(page, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.match(page, /<meta name="theme-color" content="#1E293B">/);
  assert.match(page, /<link rel="apple-touch-icon" href="art\/icon-192\.png">/);
  const links = [...page.matchAll(/<link [^>]*>/g)].map((m) => m[0]);
  const hrefs = links.map((l) => /href="([^"]+)"/.exec(l)[1]);
  assert.equal(hrefs.at(-1), 'drag.css');
  const off = hrefs.indexOf('offline.css');
  assert.ok(off > 0);
  for (const h of hrefs.filter((x) => x.endsWith('.css') && /^(style|tokens|book|question|transfer)\.css$|benches\//.test(x))) {
    assert.ok(hrefs.indexOf(h) < off, `${h} comes before offline.css`);
  }
});

test('the update string is the locked "Update"', () => {
  assert.equal(JSON.parse(read('i18n/en.json'))['update.ready'], 'Update');
});
