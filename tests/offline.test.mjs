// Offline: the generated precache covers a full play, and the manifest and head lines are wired.
// Build in a temporary copy so this test can run before the lead regenerates the tracked worker.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, precacheFiles, versionOf } from '../tools/build-sw.mjs';

const game = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../agent-book-game/game');
const read = (f) => fs.readFileSync(path.join(game, f), 'utf8');
const sw = read('sw.js');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-book-offline-'));
after(() => fs.rmSync(temp, { force: true, recursive: true }));
fs.cpSync(game, temp, { recursive: true });
build(temp);
const generated = fs.readFileSync(path.join(temp, 'sw.js'), 'utf8');
const block = generated.slice(generated.indexOf('/* build-sw:start */'), generated.indexOf('/* build-sw:end */'));
const listed = [...block.matchAll(/^ {2}'([^']+)',$/gm)].map((m) => m[1]);

const everyFile = (rel) => fs.readdirSync(path.join(game, rel), { withFileTypes: true }).flatMap((d) => {
  if (d.name.startsWith('.')) return [];
  return d.isDirectory() ? everyFile(`${rel}/${d.name}`) : [`${rel}/${d.name}`];
});

test('the precache list covers every file under the listed folders (and nothing from social.png)', () => {
  const need = ['landing', 'src', 'i18n', 'data', 'fonts', 'assets/book', 'art'].flatMap(everyFile).filter((f) => f !== 'art/social.png');
  assert.ok(need.length > 150, 'the folders hold the chapter');
  assert.deepEqual(need.filter((f) => !listed.includes(f)), [], 'every file is listed');
  assert.ok(!listed.includes('art/social.png'));
  assert.ok(listed.includes('data/chapters.json'));
  for (const id of ['ch1', 'ch2']) assert.ok(listed.includes(`data/${id}/summary.json`));
  assert.ok(listed.includes('assets/book/ch1/fig1-1.svg'));
  for (const f of ['index.html', 'play.html', 'manifest.webmanifest', 'LICENSE-book.txt', ...fs.readdirSync(game).filter((n) => n.endsWith('.css'))]) assert.ok(listed.includes(f), `${f} is listed`);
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
  assert.equal(m.id, './');
  assert.equal(m.start_url, './');
  assert.equal(m.scope, './');
  assert.equal(m.background_color, '#EFE8DA');
  assert.equal(m.theme_color, '#0B0A09');
  for (const f of ['art/icon-192.png', 'art/icon-512.png', 'art/icon-maskable-512.png']) assert.ok(m.icons.some((i) => i.src === f), f);
  assert.equal(m.icons.find((i) => i.src === 'art/icon-maskable-512.png').purpose, 'maskable');
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(game, i.src)));
});

// Stale-test update: drag-kit (b5ce914) made drag.css the last link; offline.css stays after the shared and bench sheets.
test('play.html links the manifest, theme colour, touch icon, offline.css after the shared and bench sheets, drag.css and flat.css last', () => {
  const page = read('play.html');
  assert.match(page, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.match(page, /<meta name="theme-color" content="#0B0A09">/);
  assert.match(page, /<link rel="apple-touch-icon" href="art\/apple-touch-icon\.png">/);
  const links = [...page.matchAll(/<link [^>]*>/g)].map((m) => m[0]);
  const hrefs = links.map((l) => /href="([^"]+)"/.exec(l)[1]);
  assert.deepEqual(hrefs.slice(-2), ['drag.css', 'flat.css']);
  const off = hrefs.indexOf('offline.css');
  assert.ok(off > 0);
  for (const h of hrefs.filter((x) => x.endsWith('.css') && /^(style|tokens|book|question|transfer)\.css$|benches\//.test(x))) {
    assert.ok(hrefs.indexOf(h) < off, `${h} comes before offline.css`);
  }
});

test('the update string is the locked "Update"', () => {
  assert.equal(JSON.parse(read('i18n/en.json'))['update.ready'], 'Update');
});

// Chrome shows its install prompt only with a registered worker, and the installed app opens on the landing page.
test('the landing page registers the same worker as the game', () => {
  const landing = fs.readFileSync(path.join(game, 'landing/landing.js'), 'utf8');
  const notice = fs.readFileSync(path.join(game, 'src/ui/update-notice.js'), 'utf8');
  assert.match(landing, /navigator\.serviceWorker\.register\('sw\.js'\)/);
  assert.match(notice, /navigator\.serviceWorker\.register\('sw\.js'\)/);
  assert.match(fs.readFileSync(path.join(game, 'index.html'), 'utf8'), /<script src="landing\/landing\.js" defer><\/script>/);
});
