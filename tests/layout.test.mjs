// layout family: the engine's solve equals data/expected/layout.json (minus id); generator, check, ruling, probe and refusal.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, refusal, actionTags, answerOf } from '../agent-book-game/game/src/engine/families/layout.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/layout.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/layout.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => (c.items ? { order: solve(c).order } : { prefixVariants: solve(c).prefixVariants });

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('order is stable inside one scope and a variants product of nothing is 1', () => {
  const c = byId('layout-order');
  const order = solve(c).order;
  assert.ok(order.indexOf('tool-definitions') < order.indexOf('system-rules')); // both global, given order kept
  assert.ok(order.indexOf('current-time') < order.indexOf('new-observation')); // both turn, given order kept
  assert.equal(solve(byId('layout-variants-moved-after')).prefixVariants, 1);
  assert.equal(solve(byId('layout-variants-four-fields')).prefixVariants, 24);
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const c = generate(seed, 'layout');
    assert.deepEqual(c, generate(seed, 'layout'));
    assert.equal(c.id, `layout-s${seed}-layout`);
    assert.equal(generate(seed).id, `layout-s${seed}`);
    assert.deepEqual(c.rules, ['K20']);
    assert.ok(Boolean(solve(c).order) !== Boolean(solve(c).prefixVariants));
    if (c.items) assert.ok(c.items.every((it) => c.scopeOrder.includes(it.scope)));
  }
});

test('seeds 1 and 2 give different cases', () => {
  const { id: a, ...one } = generate(1);
  const { id: b, ...two } = generate(2);
  assert.notDeepEqual(one, two);
});

test('odd seeds are counter-cases: variants with large option counts or no field before the shared block', () => {
  for (let seed = 1; seed <= 59; seed += 2) {
    const c = generate(seed);
    assert.equal(c.items, undefined, `seed ${seed}`);
    const large = Object.values(c.optionsPerField).every((n) => n >= 6);
    assert.ok(large || c.fieldsBeforeSharedContent.length === 0, `seed ${seed}`);
    if (large) assert.ok(c.fieldsBeforeSharedContent.length >= 2, `seed ${seed}`);
  }
});

test('check is true for the key build and false for the tempting builds', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c)).ok, true, c.id);
  const book = byId('layout-variants-book-three-before');
  assert.equal(check(book, { prefixVariants: 6 }).ok, false); // 2 + 2 + 2, not 2 x 2 x 2
  assert.equal(check(book, { prefixVariants: 1 }).ok, false);
  assert.equal(check(book, {}).ok, false); // dial left unset
  assert.deepEqual(actionTags(book, { prefixVariants: 6 }), ['K20:violate']);
  assert.deepEqual(actionTags(book, { prefixVariants: 8 }), ['K20:follow']);
  const c = byId('layout-order');
  const profileFirst = ['user-profile', ...solve(c).order.filter((n) => n !== 'user-profile')]; // personal details at the top
  const r = check(c, { order: profileFirst });
  assert.equal(r.ok, false);
  assert.deepEqual(r.got.order, profileFirst);
  assert.deepEqual(r.answer, solve(c));
  assert.deepEqual(actionTags(c, { order: profileFirst }), ['K20:violate']);
  assert.deepEqual(actionTags(c, keyBuild(c)), ['K20:follow']);
  assert.deepEqual(actionTags(c, { order: ['tool-definitions'] }), []); // not every slip placed
  assert.equal(answerOf(c, {}), null);
});

test('ruling names the case rule and its book lines', () => {
  const rules = { K20: { statement: 'Order the prefix by stability.', ranges: [[596, 596]] } };
  const c = byId('layout-order');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K20']);
  assert.equal(r.text, rules.K20.statement);
  assert.deepEqual(r.lines, rules.K20.ranges);
  assert.equal(r.example, false);
  assert.equal(ruling(generate(2), solve(generate(2)), rules).example, true);
});

test('the order probe shows how many leading slips stay shared per scope change, never the key', () => {
  const c = byId('layout-order');
  const asKey = consequence(c, keyBuild(c));
  assert.equal(asKey.kind, 'order');
  assert.deepEqual(asKey.reused.map((x) => [x.changes, x.slips]), [['workspace', 2], ['user', 3], ['session', 4], ['turn', 5]]);
  const asGiven = consequence(c, {}); // the order as it stands: tool-definitions, current-time, ...
  assert.deepEqual(asGiven.reused.map((x) => x.slips), [1, 1, 1, 1]);
  const turnFirst = ['new-observation', ...solve(c).order.filter((n) => n !== 'new-observation')];
  assert.deepEqual(consequence(c, { order: turnFirst }).reused.map((x) => x.slips), [0, 0, 0, 0]);
  assert.equal(consequence(c, { order: ['tool-definitions'] }).refused, 'invalid');
});

test('the variants probe shows the shelves of a rearranged placement and refuses the arrangement the case has', () => {
  const c = byId('layout-variants-book-three-before');
  assert.equal(consequence(c, {}), null);
  assert.equal(refusal(c, { before: ['language', 'os', 'mode'] }), 'same'); // same fields, other order
  assert.deepEqual(consequence(c, { before: ['language', 'os', 'mode'] }), { refused: 'same' });
  assert.equal(refusal(c, { before: ['language', 'nope'] }), 'invalid');
  assert.equal(refusal(c, { before: ['os', 'os'] }), 'invalid');
  assert.equal(refusal(c, { before: 'os' }), 'invalid');
  assert.deepEqual(consequence(c, { before: ['os', 'mode'] }), { kind: 'variants', shelves: 4 });
  assert.deepEqual(consequence(c, { before: [] }), { kind: 'variants', shelves: 1 });
  const none = byId('layout-variants-moved-after'); // nothing before: the same placement is refused, putting a field before is not
  assert.equal(refusal(none, { before: [] }), 'same');
  assert.deepEqual(consequence(none, { before: ['os', 'mode', 'language'] }), { kind: 'variants', shelves: 8 });
});
