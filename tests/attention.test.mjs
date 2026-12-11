// attention family: the engine's solve equals data/expected/attention.json (minus id); generator, check, ruling and what-if.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, refusal, actionTags, roundHalfUp, kindOf } from '../agent-book-game/game/src/engine/families/attention.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/attention.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/attention.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => {
  const a = solve(c);
  return 'masked' in a ? { masked: a.masked } : 'missing' in a ? { missing: a.missing } : { firstColumnAverage: a.firstColumnAverage };
};
const rules = { K11: { statement: 'A position reads itself and earlier positions only.', ranges: [[482, 501]] } };

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('rounding is half up on the decimal string, ties included', () => {
  assert.equal(roundHalfUp(0.125, 2), 0.13);
  assert.equal(roundHalfUp(1.005, 2), 1.01); // the string 1.005 is a tie, though the double sits just below it
  assert.equal(roundHalfUp(0.00125, 4), 0.0013);
  assert.equal(roundHalfUp(0.15000000000000002, 2), 0.15);
  assert.equal(roundHalfUp(0.1499999999999999, 2), 0.15);
  assert.equal(roundHalfUp(0.00001, 4), 0);
  assert.equal(roundHalfUp(1, 2), 1);
  assert.equal(roundHalfUp(-0.125, 2), -0.13);
});

test('generate is deterministic, well formed and named by seed and tag', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const c = generate(seed, 'attention');
    assert.deepEqual(c, generate(seed, 'attention'));
    assert.equal(c.id, `attention-s${seed}-attention`);
    assert.equal(generate(seed).id, `attention-s${seed}`);
    assert.deepEqual(c.rules, ['K11']);
    assert.equal(c.synthetic, true);
    const n = c.tokens?.length ?? c.matrix.length;
    assert.ok(n >= 3 && n <= 8, `size ${n}`);
    if (kindOf(c) === 'weights') {
      assert.equal(c.weights.filter((w) => w === null).length, 1);
      assert.equal(roundHalfUp(c.weights.reduce((s, w) => s + (w ?? 0), 0) + solve(c).missing, 2), 1);
    }
    if (kindOf(c) === 'mask') assert.ok(c.query >= 0 && c.query < n);
    if (kindOf(c) === 'matrix') for (const row of c.matrix) assert.equal(row.length, n);
  }
});

test('even seeds draw every kind', () => {
  const kinds = new Set();
  for (let seed = 2; seed <= 60; seed += 2) kinds.add(kindOf(generate(seed)));
  assert.deepEqual([...kinds].sort(), ['mask', 'matrix', 'weights']);
});

test('odd seeds are the counter-case: the query first (all later masked) or last on 8 tokens (none masked)', () => {
  for (let seed = 1; seed <= 59; seed += 2) {
    const c = generate(seed);
    assert.equal(kindOf(c), 'mask', `seed ${seed}`);
    const a = solve(c);
    const first = c.query === 0 && a.visible.length === 1 && a.masked.length === c.tokens.length - 1;
    const last = c.tokens.length === 8 && c.query === 7 && a.masked.length === 0;
    assert.ok(first || last, `seed ${seed}`);
  }
});

test('seeds 1 and 2 give different cases', () => {
  const { id: a, ...one } = generate(1);
  const { id: b, ...two } = generate(2);
  assert.notDeepEqual(one, two);
});

test('check is true for the key build of every case', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c)).ok, true, c.id);
  for (let seed = 1; seed <= 60; seed++) assert.equal(check(generate(seed), keyBuild(generate(seed))).ok, true, `seed ${seed}`);
  assert.equal(check(byId('att-mask-1'), { visible: [0, 1] }).ok, true); // lit blocks say the same as shutters
  assert.equal(check(byId('att-missing-today'), { missing: 0.15000000000000002 }).ok, true); // read at two places
});

test('check is false for the look-ahead trap and the other wrong builds, with the field named', () => {
  const c = byId('att-mask-1');
  const trap = { masked: [3] }; // block 2 left lit after the query
  const r = check(c, trap);
  assert.equal(r.ok, false);
  assert.deepEqual(r.fields, { positions: [true, true, false, true] });
  assert.deepEqual(actionTags(c, trap), ['K11:violate']);
  assert.deepEqual(actionTags(c, { masked: [] }), ['K11:violate']); // everything lit
  assert.deepEqual(actionTags(c, keyBuild(c)), ['K11:follow']);
  assert.deepEqual(actionTags(c, { masked: [1, 2, 3] }), []); // over-shuttered: wrong, but not look-ahead
  assert.equal(check(c, {}).ok, false); // nothing placed is wrong, not "all open"
  assert.equal(check(byId('att-missing-today'), { missing: 0.2 }).ok, false);
  assert.equal(check(byId('att-missing-today'), {}).ok, false);
  assert.equal(check(byId('att-sink'), { firstColumnAverage: 1 / 3 }).ok, false);
  assert.deepEqual(actionTags(byId('att-sink'), keyBuild(byId('att-sink'))), ['K11:follow']);
});

test('ruling names the case rules and their book lines', () => {
  const c = byId('att-mask-1');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K11']);
  assert.equal(r.text, rules.K11.statement);
  assert.deepEqual(r.lines, rules.K11.ranges);
  assert.equal(r.example, false);
  assert.equal(ruling(byId('att-sink'), solve(byId('att-sink')), rules).example, true);
  assert.equal(ruling(generate(2), solve(generate(2)), rules).example, true);
});

test('the what-if on the mask moves the query on the case row and never shows the real answer', () => {
  const c = byId('att-mask-1');
  assert.equal(consequence(c, keyBuild(c)), null);
  assert.equal(refusal(c, { copy: { query: 1 } }), 'same');
  assert.equal(refusal(c, { copy: { query: 4 } }), 'invalid');
  assert.equal(refusal(c, { copy: { query: 0.5 } }), 'invalid');
  assert.deepEqual(consequence(c, { copy: { query: 1 } }), { refused: 'same' });
  assert.deepEqual(consequence(c, { copy: { query: 0 } }), { query: 0, visible: [0], masked: [1, 2, 3] });
});

test('the what-if on the hidden weight is a stock row of its own: same row or one weight apart is refused', () => {
  const c = byId('att-missing-today'); // [0.2, 0.1, 0.55, null]
  assert.equal(refusal(c, { copy: { weights: [0.2, 0.1, 0.55, null] } }), 'same');
  assert.equal(refusal(c, { copy: { weights: [0.2, 0.1, 0.6, null] } }), 'near');
  assert.equal(refusal(c, { copy: { weights: [0.2, 0.1, 0.55] } }), 'invalid'); // wrong length
  assert.equal(refusal(c, { copy: { weights: [0.2, 0.1, 0.55, 0.15] } }), 'invalid'); // no gap
  assert.equal(refusal(c, { copy: { weights: [0.5, 0.3, 0.1, null] } }), null);
  assert.deepEqual(consequence(c, { copy: { weights: [0.5, 0.3, 0.1, null], bead: 0.05 } }), { total: 0.95 }); // the bar short of 1
  assert.deepEqual(consequence(c, { copy: { weights: [0.5, 0.3, 0.1, null], bead: 0.1 } }), { total: 1 });
  assert.deepEqual(consequence(c, { copy: { weights: [0.5, 0.3, 0.1, null] } }), { total: 0.9 }); // bead not placed
});

test('the what-if on the matrix is a stock matrix whose first column differs from the case by two rows or more', () => {
  const c = byId('att-sink'); // first column [1, 0.6, 0.5]
  const stock = (col) => col.map((v, i) => [v, ...Array(2).fill(0)]);
  assert.equal(refusal(c, { copy: { matrix: c.matrix } }), 'same');
  assert.equal(refusal(c, { copy: { matrix: stock([1, 0.6, 0.4]) } }), 'near');
  assert.equal(refusal(c, { copy: { matrix: [[1, 0], [0, 1]] } }), 'invalid'); // wrong size
  assert.equal(refusal(c, { copy: { matrix: stock([0.2, 0.9, 0.7]) } }), null);
  assert.deepEqual(consequence(c, { copy: { matrix: stock([0.2, 0.9, 0.7]) } }), { firstColumnAverage: 0.6 });
  assert.deepEqual(consequence(c, { copy: { matrix: c.matrix } }), { refused: 'same' });
});
