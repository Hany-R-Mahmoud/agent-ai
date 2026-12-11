// Syntax check: node --check over every .js and .mjs under agent-book-game/game and tools. One line per failure, then a total.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const roots = [join(bf, 'agent-book-game', 'game'), join(bf, 'tools')];

function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== 'node_modules') yield* walk(p);
    } else if (/\.(m?js)$/.test(e.name)) yield p;
  }
}

let total = 0;
let failed = 0;
for (const root of roots) {
  for (const file of walk(root)) {
    total += 1;
    const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (r.status !== 0) {
      failed += 1;
      console.log(`FAIL ${file.replace(bf + '/', '')}: ${(r.stderr.split('\n').find((l) => /Error/.test(l)) ?? r.stderr).trim()}`);
    }
  }
}
console.log(`checked ${total} files, ${failed} failed`);
process.exit(failed ? 1 : 0);
