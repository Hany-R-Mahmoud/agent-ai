// Engine check for one family: node tools/check-engine.mjs <family>
// (a) solve on every case in data/cases equals data/expected (numbers compared numerically);
// (b) seeds 1 to 200 for every tag of the family: the engine's solve equals the oracle's (`oracle/run.py --solve`);
// (c) seeds 1 and 2 give different cases, the same seed twice gives the same case.
// Prints counts and at most 5 mismatches. Exit 1 on any mismatch.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { basename, dirname, join } from 'node:path';

const family = process.argv[2];
if (!family) {
  console.log('usage: node tools/check-engine.mjs <family>');
  process.exit(2);
}
const wt = join(dirname(fileURLToPath(import.meta.url)), '..');
const bf = basename(dirname(wt)) === '.worktrees' ? dirname(dirname(wt)) : wt; // logs live in the build folder, not the worktree
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const ctx = { data: join(wt, 'data'), load: (rel) => readJson(join(wt, 'data', rel)) };
const eng = await import(pathToFileURL(join(wt, 'agent-book-game/game/src/engine/families', `${family}.js`)).href);

const same = (a, b) =>
  a && b && typeof a === 'object' && typeof b === 'object'
    ? Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k]))
    : a === b;
const short = (x) => JSON.stringify(x)?.slice(0, 110);
const bad = [];
const run = (c) => {
  try {
    return eng.solve(c, ctx);
  } catch (e) {
    return { threw: String(e.message).slice(0, 80) };
  }
};

// (a) answer keys
const { cases } = readJson(join(wt, 'data/cases', `${family}.json`));
const { answers } = readJson(join(wt, 'data/expected', `${family}.json`));
const byId = new Map(cases.map((c) => [c.id, c]));
let keyBad = 0;
for (const { id, ...want } of answers) {
  const got = byId.has(id) ? run(byId.get(id)) : { threw: 'no such case' };
  if (!same(got, want)) {
    keyBad += 1;
    bad.push(`key ${id}: want ${short(want)} got ${short(got)}`);
  }
}

// (b) 200 seeds per tag against the oracle
const tags = [...new Set(cases.map((c) => c.tag))];
const gen = tags.flatMap((tag) => Array.from({ length: 200 }, (_, i) => eng.generate(i + 1, tag)));
mkdirSync(join(bf, '.logs'), { recursive: true });
const seedFile = join(bf, '.logs', `engine-${family}-seeds.json`);
writeFileSync(seedFile, JSON.stringify(gen));
const py = spawnSync('python3', [join(wt, 'oracle/run.py'), '--solve', family, seedFile], { encoding: 'utf8', maxBuffer: 1 << 28 });
let seedBad = 0;
if (py.status !== 0) {
  seedBad = gen.length;
  bad.push(`oracle failed: ${(py.stderr.trim().split('\n').pop() ?? '').slice(0, 160)}`);
} else {
  const oracle = new Map(JSON.parse(py.stdout).map(({ id, ...rest }) => [id, rest]));
  for (const c of gen) {
    const got = run(c);
    if (!same(got, oracle.get(c.id))) {
      seedBad += 1;
      bad.push(`seed ${c.id}: engine ${short(got)} oracle ${short(oracle.get(c.id))}`);
    }
  }
}

// (c) seeds
const noId = ({ id, ...rest }) => rest;
const tag = tags[0];
const seedsBad = [];
if (same(noId(eng.generate(1, tag)), noId(eng.generate(2, tag)))) seedsBad.push('seeds 1 and 2 give the same case');
if (!same(eng.generate(1, tag), eng.generate(1, tag))) seedsBad.push('seed 1 twice gives different cases');
bad.push(...seedsBad);

const total = keyBad + seedBad + seedsBad.length;
console.log(`${family}: answer keys ${answers.length - keyBad}/${answers.length}; oracle seeds ${gen.length - seedBad}/${gen.length} (tags: ${tags.join(', ')}); seed checks ${seedsBad.length ? 'FAIL' : 'ok'}`);
bad.slice(0, 5).forEach((m) => console.log(`  ${m}`));
console.log(`engine mismatches: ${total}`);
process.exit(total ? 1 : 0);
