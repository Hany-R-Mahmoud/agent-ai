// delegate family: the engine's solve equals data/expected/delegate.json (minus id); generator, check, ruling, consequence and tags.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as delegate from '../agent-book-game/game/src/engine/families/delegate.js';

const { solve, generate, check, ruling, consequence, actionTags, answerOf, shape } = delegate;
const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/delegate.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/delegate.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => {
  const a = solve(c);
  return 'decision' in a ? { decision: a.decision } : { missing: a.missing };
};

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const c = generate(seed, 'delegate');
    assert.deepEqual(c, generate(seed, 'delegate'));
    assert.equal(c.id, `delegate-s${seed}-delegate`);
    assert.equal(generate(seed).id, `delegate-s${seed}`);
    assert.deepEqual(c.rules, ['K47']);
    assert.equal(c.synthetic, true);
    const a = solve(c);
    assert.ok('decision' in a || Array.isArray(a.missing));
  }
});

test('seeds 1 and 2 give different cases', () => {
  const { id: a, ...one } = generate(1);
  const { id: b, ...two } = generate(2);
  assert.notDeepEqual(one, two);
});

test('odd seeds are counter-cases: a task so small that keeping it is right, or a brief with one field missing', () => {
  const routeShapes = new Set();
  for (let seed = 1; seed <= 59; seed += 2) {
    const c = generate(seed);
    const a = solve(c);
    if (shape(c) === 'route') {
      assert.equal(a.decision, 'main_agent', `seed ${seed}`);
      routeShapes.add(c.clearDeliverable);
    }
    else {
      assert.equal(shape(c), 'brief', `seed ${seed}`);
      assert.equal(a.missing.length, 1, `seed ${seed}`);
    }
  }
  assert.equal(routeShapes.size, 2);
});

test('even seeds reach all three shapes', () => {
  const kinds = new Set();
  for (let seed = 2; seed <= 200; seed += 2) kinds.add(shape(generate(seed)));
  assert.deepEqual([...kinds].sort(), ['brief', 'reply', 'route']);
});

test('check is true for the key build and false for the traps', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c)).ok, true, c.id);
  assert.equal(check(byId('iso-one-line-fix'), { decision: 'sub_agent' }).ok, false); // a one-line fix sent to the annex
  assert.equal(check(byId('iso-open-brainstorm'), { decision: 'sub_agent' }).ok, false); // no clear deliverable
  assert.equal(check(byId('brief-no-format'), { missing: [] }).ok, false); // sent as written
  assert.equal(check(byId('brief-no-format'), { missing: ['returnFormat', 'goal'] }).ok, false); // a slip for a field already there
  assert.equal(check(byId('brief-complete'), { missing: [] }).ok, true); // nothing to add is right
  assert.equal(check(byId('reply-conclusion-only'), { missing: ['unresolvedQuestions', 'evidenceLocations'] }).ok, true); // order of placing is free
  assert.equal(check(byId('iso-one-line-fix'), {}).ok, false); // nothing placed is wrong, not a default
  assert.equal(check(byId('brief-complete'), {}).ok, false);
});

test('check names the right and wrong field of a brief', () => {
  const r = check(byId('brief-no-format'), { missing: ['goal'] });
  assert.deepEqual(r.fields, { goal: false, scope: true, constraints: true, returnFormat: false, ambiguityHandling: true });
  assert.deepEqual(r.answer, { missing: ['returnFormat'] });
});

test('answerOf keeps the key order and ignores unknown field names', () => {
  assert.deepEqual(answerOf(byId('brief-goal-only'), { missing: ['ambiguityHandling', 'x', 'scope'] }), { missing: ['scope', 'ambiguityHandling'] });
  assert.deepEqual(answerOf(byId('iso-one-line-fix'), { decision: 'both' }), {});
});

test('ruling names the case rule and its book lines', () => {
  const rules = { K47: { statement: 'Isolate a sub-agent for work with a clear deliverable and a lot of intermediate material.', ranges: [[1097, 1101]] } };
  const c = byId('iso-payment-callback-search');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K47']);
  assert.equal(r.text, rules.K47.statement);
  assert.deepEqual(r.lines, rules.K47.ranges);
  assert.equal(r.example, false);
  assert.equal(ruling(generate(1), solve(generate(1)), rules).example, true);
});

test('consequence shows magnitudes of the build as it stands, nothing before a move', () => {
  assert.equal(consequence(byId('iso-one-line-fix'), {}), null);
  assert.deepEqual(consequence(byId('iso-one-line-fix'), { decision: 'main_agent' }), { route: 'main_agent', mainContext: 'small' });
  assert.deepEqual(consequence(byId('iso-payment-callback-search'), { decision: 'main_agent' }), { route: 'main_agent', mainContext: 'intermediate_material' });
  assert.deepEqual(consequence(byId('iso-open-brainstorm'), { decision: 'sub_agent' }), { route: 'sub_agent', mainContext: 'brief_and_reply', deliverable: 'unclear' });
  assert.deepEqual(consequence(byId('brief-goal-only'), { missing: ['scope', 'constraints'] }), { shape: 'brief', fields: 3, of: 5 });
  assert.deepEqual(consequence(byId('reply-conclusion-only'), { missing: [] }), { shape: 'reply', fields: 1, of: 3 });
});

test('actionTags: the right build follows K47, a wrong one violates it, nothing placed gives none', () => {
  assert.deepEqual(actionTags(byId('iso-one-line-fix'), { decision: 'main_agent' }), ['K47:follow']);
  assert.deepEqual(actionTags(byId('iso-one-line-fix'), { decision: 'sub_agent' }), ['K47:violate']);
  assert.deepEqual(actionTags(byId('brief-no-format'), { missing: [] }), ['K47:violate']);
  assert.deepEqual(actionTags(byId('brief-no-format'), { missing: ['returnFormat'] }), ['K47:follow']);
  assert.deepEqual(actionTags(byId('brief-no-format'), {}), []);
});

test('the bench has no what-if, so the module exports no refusal', () => {
  assert.equal(delegate.refusal, undefined);
});
