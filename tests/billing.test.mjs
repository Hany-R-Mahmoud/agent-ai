// billing family: the engine's solve equals data/expected/billing.json (minus id); generator, check, ruling, probe and tags.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, actionTags, buildAnswer, roundHalfUp } from '../agent-book-game/game/src/engine/families/billing.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/billing.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/billing.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
// The build that places every asked field at the key's value (the phone wheel goes after the adder).
const keyBuild = (c) => {
  const k = solve(c);
  if ('minutes' in c) return { rounding: 'after' };
  const { exactUSD, wrongPerCallRoundingUSD, ...rest } = k;
  return rest;
};
const rules = {
  K26: { statement: 'Commission on savings applies only to negotiating an existing bill down.', ranges: [[704, 716], [726, 726]] },
  K27: { statement: 'Threshold rules must also define the range between thresholds and the boundary values.', ranges: [[714, 714]] },
};

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('rounding is half up on the decimal string (R20), ties included', () => {
  assert.equal(roundHalfUp(2.675, 2), 2.68); // a float would give 2.67
  assert.equal(roundHalfUp(1.005, 2), 1.01);
  assert.equal(roundHalfUp(0.125, 2), 0.13);
  assert.equal(roundHalfUp(4.35, 2), 4.35);
  const c = { ...byId('bill-phone-three-calls'), minutes: [30] }; // 1.5 dollars: half up is 2, and one call rounds the same
  assert.deepEqual(solve(c), { exactUSD: 1.5, chargedUSD: 2, wrongPerCallRoundingUSD: 2 });
  assert.equal(solve({ ...c, minutes: [10, 10, 10] }).chargedUSD, 2); // 1.5 summed
  assert.equal(solve({ ...c, minutes: [10, 10, 10] }).wrongPerCallRoundingUSD, 3); // 0.5 rounds up three times
  assert.equal(solve({ oldMonthlyUSD: 80, newMonthlyUSD: 61, rate: 0.2 }).commissionUSD, 3.8);
});

test('K27 boundaries: exactly 0.30 and 0.60 are undefined, not decided', () => {
  const p = (successLikelihood) => solve({ successLikelihood }).mode;
  assert.deepEqual([p(0.6), p(0.3), p(0.61), p(0.29), p(0.45)], ['undefined_needs_rule', 'undefined_needs_rule', 'refundable', 'decline', 'undefined_needs_rule']);
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const c = generate(seed, 'billing');
    assert.deepEqual(c, generate(seed, 'billing'));
    assert.equal(c.id, `billing-s${seed}-billing`);
    assert.equal(generate(seed).id, `billing-s${seed}`);
    assert.ok(c.rules.length === 1 && c.synthetic && c.ask);
    assert.ok(Object.keys(solve(c)).length >= 1);
  }
});

test('odd seeds are counter-cases of four kinds: a 0.30 or 0.60 boundary, a likelihood between the lines, an avoided increase, a phone sum the orders split', () => {
  const kinds = new Set();
  for (let seed = 1; seed <= 199; seed += 2) {
    const c = generate(seed);
    const p = c.successLikelihood;
    if ('minutes' in c) {
      kinds.add('phone');
      assert.notEqual(solve(c).chargedUSD, solve(c).wrongPerCallRoundingUSD, `seed ${seed}`);
    } else if ('currentUSD' in c) {
      kinds.add('avoided');
      assert.deepEqual([c.preAgreedDefinition, solve(c).countedSavingsUSD, c.possibleFutureUSD > c.currentUSD], [false, 0, true]);
    } else {
      kinds.add([0.3, 0.6].includes(p) ? 'boundary' : 'between');
      assert.ok(p >= 0.3 && p <= 0.6, `seed ${seed}`);
      assert.equal(solve(c).mode, 'undefined_needs_rule');
      assert.deepEqual(c.rules, ['K27']);
    }
  }
  assert.deepEqual([...kinds].sort(), ['avoided', 'between', 'boundary', 'phone']); // `.sort()` is alphabetical
});

test('even seeds draw every kind and the phone minutes stay in 1 to 180', () => {
  const seen = new Set();
  for (let seed = 2; seed <= 200; seed += 2) {
    const c = generate(seed);
    seen.add(['taskKind', 'oldMonthlyUSD', 'currentUSD', 'minutes', 'successLikelihood'].find((f) => f in c));
    (c.minutes ?? []).forEach((m) => assert.ok(m >= 1 && m <= 180));
    if ('oldMonthlyUSD' in c) assert.ok(c.newMonthlyUSD >= 1 && c.newMonthlyUSD < c.oldMonthlyUSD);
    if ('successLikelihood' in c) assert.ok(![0.3, 0.6].includes(c.successLikelihood));
  }
  assert.equal(seen.size, 5);
});

test('seeds 1 and 2 give different cases', () => {
  const { id: a, ...one } = generate(1);
  const { id: b, ...two } = generate(2);
  assert.notDeepEqual(one, two);
});

test('check is true for the key build of every case and false for a trap build', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c)).ok, true, c.id);
  const bad = check(byId('bill-threshold-60'), { mode: 'refundable' });
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.fields, { mode: false });
  assert.equal(check(byId('bill-avoided-increase'), { countedSavingsUSD: 30 }).ok, false);
  assert.equal(check(byId('bill-phone-three-calls'), { rounding: 'before' }).ok, false); // per-call rounding gives 5
  const two = check(byId('bill-phone-two-calls'), { rounding: 'before' }); // both orders print 4, but K26 names the order
  assert.equal(two.ok, false);
  assert.deepEqual([two.fields, two.answer.rounding], [{ chargedUSD: true, rounding: false }, 'after']);
  assert.equal(check(byId('bill-commission'), { savingsUSD: 20 }).ok, false); // commission left unset
  assert.equal(check(byId('bill-type-return-clothes'), {}).ok, false);
  assert.equal(buildAnswer(byId('bill-phone-three-calls'), { rounding: 'before' }).chargedUSD, 5);
});

test('ruling names the case rules and their book lines', () => {
  const c = byId('bill-threshold-60');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K27']);
  assert.equal(r.text, rules.K27.statement);
  assert.deepEqual(r.lines, rules.K27.ranges);
  assert.equal(r.example, false);
  const k26 = ruling(byId('bill-commission'), {}, rules);
  assert.deepEqual([k26.rules, k26.lines], [['K26'], rules.K26.ranges]);
  assert.equal(ruling(generate(1), {}, rules).example, true);
});

test('the probe prints only the chosen till or dial, never the key', () => {
  const nego = byId('bill-type-negotiate-80-to-60');
  assert.equal(consequence(nego, {}), null);
  assert.deepEqual(consequence(nego, { billingType: 'fixed_fee' }), { till: 'fixed_fee', print: 'flat_fee', chargeUSD: 25 });
  assert.deepEqual(consequence(nego, { billingType: 'percentage_based_one_time' }), { till: 'percentage_based_one_time', print: 'commission_on_savings', chargeUSD: 20 });
  const refund = byId('bill-type-return-clothes'); // the print is the till's own, the same on every ticket; only the amount follows the ticket
  assert.deepEqual(consequence(refund, { billingType: 'percentage_based_one_time' }), { till: 'percentage_based_one_time', print: 'commission_on_savings', chargeUSD: 0 });
  assert.equal(consequence(refund, { billingType: 'prepayment' }).chargeUSD, 0);
  assert.deepEqual(consequence(byId('bill-commission'), { savingsUSD: 25 }), { savingsUSD: 25, commissionUSD: 5 });
  assert.deepEqual(consequence(byId('bill-phone-three-calls'), { rounding: 'before' }), { rounding: 'before', exactUSD: 4.35, printedUSD: 5 });
  // threshold: the needle in percent and its signed gap (points) to both lines, no verdict; only the echoed mode follows the placed zone
  const gaps = { likelihoodPercent: 60, gapToRefundableLine: 0, gapToDeclineLine: 30 };
  assert.deepEqual(consequence(byId('bill-threshold-60'), { mode: 'refundable' }), { mode: 'refundable', ...gaps });
  assert.deepEqual(consequence(byId('bill-threshold-60'), { mode: 'undefined_needs_rule' }), { mode: 'undefined_needs_rule', ...gaps });
  assert.deepEqual(consequence(byId('bill-threshold-20'), { mode: 'decline' }), { mode: 'decline', likelihoodPercent: 20, gapToRefundableLine: -40, gapToDeclineLine: -10 });
});

test('action tags: follow on the right build, violate on the K26 and K27 traps', () => {
  assert.deepEqual(actionTags(byId('bill-type-negotiate-80-to-60'), { billingType: 'percentage_based_one_time' }), ['K26:follow']);
  assert.deepEqual(actionTags(byId('bill-type-return-clothes'), { billingType: 'percentage_based_one_time' }), ['K26:violate']);
  assert.deepEqual(actionTags(byId('bill-type-return-clothes'), { billingType: 'prepayment' }), []);
  assert.deepEqual(actionTags(byId('bill-avoided-increase'), { countedSavingsUSD: 30 }), ['K26:violate']);
  assert.deepEqual(actionTags(byId('bill-phone-three-calls'), { rounding: 'after' }), ['K26:follow']);
  assert.deepEqual(actionTags(byId('bill-phone-three-calls'), { rounding: 'before' }), ['K26:violate']);
  assert.deepEqual(actionTags(byId('bill-threshold-60'), { mode: 'refundable' }), ['K27:violate']);
  assert.deepEqual(actionTags(byId('bill-threshold-60'), { mode: 'undefined_needs_rule' }), ['K27:follow']);
  assert.deepEqual(actionTags(byId('bill-threshold-75'), { mode: 'decline' }), []);
});
