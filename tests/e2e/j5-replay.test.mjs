// J5 Replay (no browser): per family and tag, seeds 1 and 2 give different cases and one seed twice gives the same case;
// 200 seeds per tag: the engine's solve equals the oracle's (`oracle/run.py --solve`) on every seed.
// tools/check-engine.mjs has the same seed mode but writes a shared file under BF/.logs; this test drives the engine and the oracle itself into a temp folder so it can run next to J4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const families = fs.readdirSync(path.join(WT, 'data/expected')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).filter((f) => f !== 'transfer-code').sort();
const ctx = { data: path.join(WT, 'data'), load: (rel) => readJson(path.join(WT, 'data', rel)) };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'abg-j5-'));
const noId = ({ id, ...rest }) => rest;
const solveByOracle = (fam, file) => new Promise((resolve, reject) => {
  const p = spawn('python3', [path.join(WT, 'oracle/run.py'), '--solve', fam, file], { cwd: WT });
  let out = '';
  let err = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { err += d; });
  p.on('error', reject);
  p.on('close', (code) => (code === 0 ? resolve(JSON.parse(out)) : reject(new Error(`oracle failed for ${fam}: ${err.trim().split('\n').pop()}`))));
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('J5: 16 families', () => assert.equal(families.length, 16));

test('J5 replay: different seeds give different cases; 200 seeds per tag, engine equals oracle', { concurrency: 4 }, async (t) => {
  await Promise.all(families.map((fam) => t.test(fam, async () => {
    const eng = await import(pathToFileURL(path.join(WT, 'agent-book-game/game/src/engine/families', `${fam}.js`)).href);
    const tags = [...new Set(readJson(path.join(WT, 'data/cases', `${fam}.json`)).cases.map((c) => c.tag))];
    assert.ok(tags.length > 0, `${fam}: no tags in data/cases`);
    for (const tag of tags) {
      const [a, b, again] = [eng.generate(1, tag), eng.generate(2, tag), eng.generate(1, tag)];
      assert.notDeepEqual(noId(a), noId(b), `${fam}/${tag}: seeds 1 and 2 give the same case`);
      assert.deepEqual(a, again, `${fam}/${tag}: seed 1 twice gives different cases`);
    }
    const gen = tags.flatMap((tag) => Array.from({ length: 200 }, (_, i) => eng.generate(i + 1, tag)));
    const file = path.join(tmp, `${fam}.json`);
    fs.writeFileSync(file, JSON.stringify(gen));
    const oracle = new Map((await solveByOracle(fam, file)).map(({ id, ...rest }) => [id, rest]));
    assert.equal(oracle.size, gen.length, `${fam}: the oracle answered ${oracle.size} of ${gen.length} generated cases (ids must be unique)`);
    const bad = gen.filter((c) => {
      let got;
      try { got = eng.solve(c, ctx); } catch (e) { got = { threw: String(e.message) }; }
      try { assert.deepStrictEqual(got, oracle.get(c.id)); return false; } catch { return true; }
    });
    assert.equal(bad.length, 0, `${fam}: ${bad.length} of ${gen.length} seeds differ from the oracle, first: ${bad[0]?.id}`);
  })));
});
