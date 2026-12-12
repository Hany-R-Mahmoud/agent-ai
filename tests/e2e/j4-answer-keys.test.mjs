// J4 Answer keys (no browser): the engine on every case equals data/expected/, and the oracle equals it too.
// The engine side runs `tools/check-engine.mjs <family>` and reads its "answer keys n/n" line (that script also runs the J5 seed checks; J5 has its own test, so the exit code is not judged here).
// The oracle side runs `oracle/run.py --chapter ch2` over all Chapter 2 families and the transfer code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const families = fs.readdirSync(path.join(WT, 'data/expected')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).filter((f) => f !== 'transfer-code').sort();
const wanted = Object.fromEntries(families.map((f) => [f, readJson(path.join(WT, 'data/expected', `${f}.json`)).answers.length]));
const total = Object.values(wanted).reduce((a, b) => a + b, 0);

const run = (cmd, args) => new Promise((resolve, reject) => {
  const p = spawn(cmd, args, { cwd: WT });
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { out += d; });
  p.on('error', reject);
  p.on('close', (code) => resolve({ code, out }));
});

test('the answer keys hold 150 cases in 16 families', () => {
  assert.equal(families.length, 16);
  assert.equal(total, 150);
});

test('J4 engine: every case equals data/expected', { concurrency: 4 }, async (t) => {
  await Promise.all(families.map((fam) => t.test(fam, async () => {
    const { out } = await run('node', [path.join(WT, 'tools/check-engine.mjs'), fam]);
    const m = /answer keys (\d+)\/(\d+)/.exec(out);
    assert.ok(m, `no "answer keys" line for ${fam}:\n${out.slice(0, 600)}`);
    assert.equal(Number(m[2]), wanted[fam], `${fam}: cases checked`);
    assert.equal(Number(m[1]), wanted[fam], `${fam}: ${wanted[fam] - Number(m[1])} case(s) differ from data/expected\n${out.slice(0, 900)}`);
  })));
});

test('J4 oracle: every case equals data/expected (and the transfer code checks out)', async () => {
  const { code, out } = await run('python3', [path.join(WT, 'oracle/run.py'), '--chapter', 'ch2']);
  const m = /TOTAL mismatches: (\d+) of (\d+)/.exec(out);
  assert.ok(m, `no TOTAL line:\n${out.slice(-600)}`);
  assert.equal(Number(m[2]), total + 1, 'oracle checked every case plus the transfer-code sample set');
  assert.equal(Number(m[1]), 0, out.slice(0, 1200));
  assert.equal(code, 0);
});
