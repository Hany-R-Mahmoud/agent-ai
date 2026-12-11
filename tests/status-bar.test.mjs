// status-bar family: the engine's solve equals data/expected/status-bar.json (minus id); generator, check, ruling, probe and tags.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, refusal, actionTags, buildAnswer } from '../agent-book-game/game/src/engine/families/status-bar.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/status-bar.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/status-bar.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
// The right dockets: a duplicate notice merges onto its call; a retry merges when calls count and stands alone when executions count.
const rightDockets = (c) => {
  const seen = new Set();
  return c.events.map((e) => {
    const dup = seen.has(`${e.merchant}/${e.callId}`);
    seen.add(`${e.merchant}/${e.callId}`);
    return { peg: e.merchant, merged: e.event === 'retry' ? c.budgetCounts !== 'executions' : dup };
  });
};
const keyBuild = (c) => ('events' in c ? { dockets: rightDockets(c) } : 'status' in c ? { valid: solve(c).valid } : solve(c));
const allCounted = (c) => ({ dockets: c.events.map((e) => ({ peg: e.merchant, merged: false })) });
const rules = {
  K35: { statement: 'Counts are kept by code.', ranges: [[884, 934], [991, 991]] },
  K36: { statement: 'Merge notices by call id.', ranges: [[1200, 1200]] },
  K37: { statement: 'Four statuses.', ranges: [[983, 983]] },
  K38: { statement: 'Replace costs (N-1)(1-alpha)R.', ranges: [[965, 973]] },
};

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('K38 costs are exact decimals: no float drift', () => {
  const c = { ...byId('status-cost-book'), statusTokens: 33, injections: 7, cachedPriceFactor: 0.35, cachedSuffixTokens: 123 };
  assert.deepEqual(solve(c), { replaceCost: 479.7, appendCost: 242.55, cheaper: 'append' }); // a float product gives 479.70000000000005
  assert.equal(solve(byId('status-cost-break-even')).cheaper, 'equal');
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (const tag of ['call-count', 'status-cost']) {
    for (let seed = 1; seed <= 60; seed++) {
      const c = generate(seed, tag);
      assert.deepEqual(c, generate(seed, tag));
      assert.equal(c.id, `status-bar-s${seed}-${tag}`);
      assert.equal(c.tag, tag);
      assert.ok(c.rules.length >= 1 && c.synthetic && c.ask);
      assert.ok(Object.keys(solve(c)).length >= 1);
    }
  }
  assert.equal(generate(3).id, 'status-bar-s3');
  assert.equal(generate(3).tag, 'call-count');
});

test('odd seeds are counter-cases: a duplicate notice and a retry; or append wins', () => {
  for (let seed = 1; seed <= 59; seed += 2) {
    const c = generate(seed, 'call-count');
    const ids = c.events.filter((e) => e.event === 'accepted').map((e) => `${e.merchant}/${e.callId}`);
    assert.ok(new Set(ids).size < ids.length, `seed ${seed}: duplicate notice`);
    assert.ok(c.events.some((e) => e.event === 'retry'), `seed ${seed}: retry`);
    assert.equal(solve(generate(seed, 'status-cost')).cheaper, 'append', `seed ${seed}`);
  }
});

test('even seeds stay in the replay ranges and draw TODO stamps too', () => {
  const kinds = new Set();
  for (let seed = 2; seed <= 200; seed += 2) {
    const c = generate(seed, 'call-count');
    kinds.add('status' in c ? 'todo' : 'count');
    const k = generate(seed, 'status-cost');
    assert.ok(k.statusTokens >= 20 && k.statusTokens <= 1000 && k.injections >= 2 && k.injections <= 30);
    assert.ok(k.cachedPriceFactor >= 0.05 && k.cachedPriceFactor <= 0.5 && k.cachedSuffixTokens >= 0 && k.cachedSuffixTokens <= 5000);
  }
  assert.deepEqual([...kinds].sort(), ['count', 'todo']);
});

test('seeds 1 and 2 give different cases', () => {
  for (const tag of ['call-count', 'status-cost']) {
    const { id: a, ...one } = generate(1, tag);
    const { id: b, ...two } = generate(2, tag);
    assert.notDeepEqual(one, two);
  }
});

test('check is true for the key build of every case and false for trap builds', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c)).ok, true, c.id);
  const dup = byId('count-duplicate-notice');
  const r = check(dup, allCounted(dup)); // the duplicate notice counted as a new call
  assert.equal(r.ok, false);
  assert.deepEqual(r.fields, { counts: false, statusLines: false, mayCallAgain: false });
  assert.deepEqual(buildAnswer(dup, allCounted(dup)).counts, { Xfinity: 3 });
  assert.equal(check(byId('count-retry-counts-executions'), { dockets: rightDockets(byId('count-retry-counts-calls')) }).ok, false); // the retry merged
  assert.equal(check(dup, {}).ok, false); // nothing placed
  assert.equal(check(byId('todo-invalid'), { valid: true }).ok, false);
  const book = byId('status-cost-book');
  assert.deepEqual(check(book, { cheaper: 'replace', replaceCost: 8100, appendCost: 450 }).fields, { replaceCost: true, appendCost: true, cheaper: false });
  assert.equal(check(book, { cheaper: 'append' }).ok, false); // the costs were not set
});

test('ruling names the case rules and their book lines', () => {
  const c = byId('count-duplicate-notice');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K35', 'K36']);
  assert.equal(r.text, `${rules.K35.statement} ${rules.K36.statement}`);
  assert.deepEqual(r.lines, [...rules.K35.ranges, ...rules.K36.ranges]);
  assert.equal(r.example, false);
  assert.deepEqual(ruling(byId('todo-valid'), {}, rules).rules, ['K37']);
  assert.deepEqual(ruling(byId('status-cost-book'), {}, rules).lines, rules.K38.ranges);
  assert.equal(ruling(generate(1, 'status-cost'), {}, rules).example, true);
});

test('the probe shows the board for the pegs as placed, or one lane till, never the key', () => {
  const dup = byId('count-duplicate-notice');
  assert.equal(consequence(dup, {}), null);
  assert.deepEqual(consequence(dup, allCounted(dup)).counts, { Xfinity: 3 });
  assert.equal(consequence(dup, allCounted(dup)).mayCallAgain.Xfinity, false);
  assert.equal(consequence(byId('todo-valid'), { valid: true }), null);
  assert.equal(refusal(byId('todo-valid'), { valid: true }), 'none'); // a probe on a TODO stamp is refused, no lamp burns
  assert.equal(refusal(dup, allCounted(dup)), null);
  assert.equal(refusal(byId('status-cost-book'), { cheaper: 'append' }), null);
  const book = byId('status-cost-book');
  assert.deepEqual(consequence(book, { cheaper: 'append' }), { lane: 'append', cost: 450 });
  assert.deepEqual(consequence(book, { cheaper: 'replace' }), { lane: 'replace', cost: 8100 });
  assert.equal(consequence(book, { cheaper: 'equal' }), null);
  assert.equal(consequence(book, {}), null);
});

test('action tags: follow on the right build, violate on the K35, K36, K37 and K38 traps', () => {
  const dup = byId('count-duplicate-notice');
  assert.deepEqual(actionTags(dup, keyBuild(dup)), ['K35:follow', 'K36:follow']);
  assert.deepEqual(actionTags(dup, allCounted(dup)), ['K36:violate']);
  const book = byId('count-book-xfinity');
  assert.deepEqual(actionTags(book, { dockets: book.events.map(() => ({ peg: 'Verizon', merged: false })) }), ['K35:violate']);
  const calls = byId('count-retry-counts-calls');
  assert.deepEqual(actionTags(calls, allCounted(calls)), ['K36:violate']); // retry counted when calls count
  const execs = byId('count-retry-counts-executions');
  assert.deepEqual(actionTags(execs, { dockets: rightDockets(calls) }), ['K36:violate']); // retry merged when executions count
  assert.deepEqual(actionTags(byId('todo-invalid'), { valid: true }), ['K37:violate']);
  assert.deepEqual(actionTags(byId('todo-valid'), { valid: false }), []);
  assert.deepEqual(actionTags(byId('todo-valid'), { valid: true }), ['K37:follow']);
  const long = byId('status-cost-long-status');
  assert.deepEqual(actionTags(long, keyBuild(long)), ['K38:follow']);
  assert.deepEqual(actionTags(long, { ...keyBuild(long), cheaper: 'append' }), ['K38:violate']); // the book's lesson, applied where replace wins
  assert.deepEqual(actionTags(long, { cheaper: 'replace' }), []); // the lane is right, the costs unset
});
