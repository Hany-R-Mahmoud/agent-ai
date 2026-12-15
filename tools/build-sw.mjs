// Writes the precache list and version hash into game/sw.js. Usage: node tools/build-sw.mjs [game-folder]
// Run it again after any change to a listed file (every merge): a new hash is what makes browsers fetch the update and show the Update notice.
// The list: index.html, play.html, landing assets, the manifest, the top-level CSS, and every file under src, i18n, data, fonts, assets/book and art (not art/social.png).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const defaultGame = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../agent-book-game/game');
const FOLDERS = ['landing', 'src', 'i18n', 'data', 'fonts', 'assets/book', 'art'];
const SKIP = new Set(['art/social.png']);
const START = '/* build-sw:start */';
const END = '/* build-sw:end */';

const walk = (game, rel) => fs.readdirSync(path.join(game, rel), { withFileTypes: true }).flatMap((d) => {
  if (d.name.startsWith('.')) return [];
  const r = `${rel}/${d.name}`;
  return d.isDirectory() ? walk(game, r) : [r];
});

export function precacheFiles(game = defaultGame) {
  const top = fs.readdirSync(game).filter((n) => n.endsWith('.css') || n === 'index.html' || n === 'play.html' || n === 'manifest.webmanifest' || n === 'LICENSE-book.txt');
  return [...top, ...FOLDERS.flatMap((f) => walk(game, f))].filter((f) => !SKIP.has(f)).sort();
}

// the worker's own code (outside the generated block) counts too, so a logic change also gets a new cache name
const strip = (src) => src.slice(0, src.indexOf(START)) + src.slice(src.indexOf(END) + END.length);

export function versionOf(game, files, swSource) {
  const hash = crypto.createHash('sha256');
  for (const f of files) hash.update(`${f}\0`).update(fs.readFileSync(path.join(game, f)));
  return hash.update(strip(swSource)).digest('hex').slice(0, 12);
}

export function build(game = defaultGame) {
  const swPath = path.join(game, 'sw.js');
  const src = fs.readFileSync(swPath, 'utf8');
  const files = precacheFiles(game);
  const version = versionOf(game, files, src);
  const block = `${START}\nconst VERSION = '${version}';\nconst FILES = [\n${files.map((f) => `  '${f}',`).join('\n')}\n];\n${END}`;
  fs.writeFileSync(swPath, src.slice(0, src.indexOf(START)) + block + src.slice(src.indexOf(END) + END.length));
  return { version, count: files.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { version, count } = build(process.argv[2] ? path.resolve(process.argv[2]) : defaultGame);
  console.log(`sw.js: ${count} files, version ${version}`);
}
