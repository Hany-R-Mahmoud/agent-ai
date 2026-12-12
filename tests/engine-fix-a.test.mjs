// engine-fix-a: E-01 to E-03, E-06, E-08, E-10, E-12, E-13, E-17 to E-19 (billing, cache-share, attention, layout, cache-cost).
// Written, not run. `node --test tests/engine-fix-a.test.mjs`
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as billing from '../agent-book-game/game/src/engine/families/billing.js';
import * as share from '../agent-book-game/game/src/engine/families/cache-share.js';
import * as attention from '../agent-book-game/game/src/engine/families/attention.js';
import * as layout from '../agent-book-game/game/src/engine/families/layout.js';
import * as cost from '../agent-book-game/game/src/engine/families/cache-cost.js';

const cases = (f) => Object.fromEntries(JSON.parse(readFileSync(new URL(`../data/cases/${f}.json`, import.meta.url), 'utf8')).cases.map((c) => [c.id, c]));
const bc = cases('billing');

test('E-01 phone: the wheel must be after the adder even when both orders print the same', () => {
  const two = bc['bill-phone-two-calls'];
  assert.equal(billing.solve(two).chargedUSD, billing.solve(two).wrongPerCallRoundingUSD);
  assert.equal(billing.check(two, { rounding: 'before' }).ok, false);
  assert.deepEqual(billing.actionTags(two, { rounding: 'before' }), ['K26:violate']);
  assert.equal(billing.check(two, { rounding: 'after' }).ok, true);
  assert.deepEqual(billing.actionTags(two, { rounding: 'after' }), ['K26:follow']);
  assert.equal(billing.check(two, {}).fields.rounding, false);
});

test('E-01 generate: every even-seed phone draw has two different orders', () => {
  let n = 0;
  for (let s = 2; s <= 600; s += 2) {
    const c = billing.generate(s, 'billing');
    if (!('minutes' in c)) continue;
    n += 1;
    const a = billing.solve(c);
    assert.notEqual(a.chargedUSD, a.wrongPerCallRoundingUSD, `seed ${s}`);
  }
  assert.ok(n > 0);
});

test('E-02 threshold probe: quantities only, no lamp or verdict', () => {
  const c = bc['bill-threshold-60'];
  for (const mode of ['refundable', 'decline', 'undefined_needs_rule']) {
    const k = billing.consequence(c, { mode });
    assert.deepEqual(k, { mode, likelihoodPercent: 60, gapToRefundableLine: 0, gapToDeclineLine: 30 });
    assert.ok(!('lit' in k));
  }
  assert.equal(billing.consequence(c, { mode: 'nope' }), null);
});

test('E-10 type probe: no fit or fault label, the amount differs by ticket', () => {
  const neg = bc['bill-type-negotiate-80-to-60'];
  const refund = bc['bill-type-return-clothes'];
  const labels = ['no_savings_base', 'no_conditions_set'];
  for (const c of [neg, refund]) for (const billingType of ['percentage_based_one_time', 'fixed_fee', 'prepayment']) assert.ok(!labels.includes(billing.consequence(c, { billingType }).print));
  assert.equal(billing.consequence(neg, { billingType: 'percentage_based_one_time' }).chargeUSD, 20);
  assert.equal(billing.consequence(refund, { billingType: 'percentage_based_one_time' }).chargeUSD, 0);
  assert.equal(billing.consequence(refund, { billingType: 'fixed_fee' }).print, billing.consequence(neg, { billingType: 'fixed_fee' }).print);
});

test('E-17 commission probe: a non-finite dial gives null, not a throw', () => {
  const c = Object.values(bc).find((x) => 'oldMonthlyUSD' in x);
  for (const savingsUSD of [NaN, Infinity, 'abc', undefined]) assert.equal(billing.consequence(c, { savingsUSD }), null);
  assert.equal(billing.consequence(c, { savingsUSD: 10 }).commissionUSD, 2);
});

test('E-18 billing odd seeds draw many distinct cases of the K26 and K27 counter kinds', () => {
  const seen = new Set();
  const kinds = new Set();
  for (let s = 1; s <= 150; s += 2) {
    const { id, ask, ...rest } = billing.generate(s, 'billing');
    seen.add(JSON.stringify(rest));
    kinds.add(['successLikelihood', 'currentUSD', 'minutes'].find((f) => f in rest));
  }
  assert.ok(seen.size > 10);
  assert.deepEqual([...kinds].sort(), ['currentUSD', 'minutes', 'successLikelihood']);
});

test('E-03 cache-share: a copy that moves neither gauge is refused', () => {
  const c = share.generate(1, 'cache-share'); // cached 664 / input 6643, 1 hit, 0 miss, 4 receipts
  assert.deepEqual(share.solve(c), { cachePercent: 10, hitPercent: 100, requestsWithoutVerdict: 3 });
  assert.equal(share.refusal(c, { copy: { requests: 3 } }), 'same');
  assert.deepEqual(share.consequence(c, { copy: { cachedTokens: 665 } }), { refused: 'same' });
  assert.equal(share.refusal(c, { copy: { cachedTokens: 1328 } }), null); // Cache% 20: a real change
  assert.equal(share.refusal(c, { copy: { nope: 1 } }), 'invalid');
});

test('E-06 attention: a copy whose gauge equals the case gauge is refused', () => {
  const w = { weights: [0.1, 0.2, null, 0.3, 0.1], tokens: [] };
  assert.equal(attention.refusal(w, { copy: { weights: [0.2, 0.1, null, 0.3, 0.1], bead: 0.3 } }), 'same'); // permutation, same rod sum
  assert.equal(attention.refusal(w, { copy: { weights: [0.1, 0.1, null, 0.2, 0.1], bead: 0.3 } }), null);
  const m = { matrix: [[0.5, 0.5, 0], [0.3, 0.3, 0.4], [0.7, 0.2, 0.1]] };
  assert.equal(attention.refusal(m, { copy: { matrix: [[0.3, 0.3, 0.4], [0.7, 0.2, 0.1], [0.5, 0.5, 0]] } }), 'same'); // first column permuted
  // one first-column row apart stays 'near' (142ac31, kept by 79402bd); two rows apart with another average is shown
  assert.equal(attention.refusal(m, { copy: { matrix: [[0.9, 0.1, 0], [0.3, 0.3, 0.4], [0.7, 0.2, 0.1]] } }), 'near');
  assert.equal(attention.refusal(m, { copy: { matrix: [[0.9, 0.1, 0], [0.3, 0.3, 0.4], [0.1, 0.2, 0.7]] } }), null);
});

test('E-08 layout: another field set with the same product is refused', () => {
  const c = { id: 'x', fieldsBeforeSharedContent: ['os', 'mode'], optionsPerField: { os: 2, mode: 3, language: 3, region: 2 } };
  assert.equal(layout.refusal(c, { before: ['language', 'region'] }), 'same');
  assert.equal(layout.refusal(c, { before: ['mode', 'region'] }), 'same');
  assert.equal(layout.refusal(c, { before: ['os'] }), null);
  assert.deepEqual(layout.consequence(c, { before: ['os'] }), { kind: 'variants', shelves: 2 });
  assert.equal(layout.refusal(c, { before: ['nope'] }), 'invalid');
});

test('E-13 layout: a swap inside one scope is not K20:follow', () => {
  let c;
  for (let s = 2; !c; s += 2) {
    const x = layout.generate(s, 'layout');
    if (x.items) c = x;
  }
  const key = layout.solve(c).order;
  assert.deepEqual(layout.actionTags(c, { order: key }), ['K20:follow']);
  const scope = new Map(c.items.map((it) => [it.name, it.scope]));
  const i = key.findIndex((n, k) => k && scope.get(n) === scope.get(key[k - 1]));
  if (i > 0) {
    const swap = [...key];
    [swap[i - 1], swap[i]] = [swap[i], swap[i - 1]];
    assert.equal(layout.check(c, { order: swap }).ok, false);
    assert.deepEqual(layout.actionTags(c, { order: swap }), []);
  }
});

test('E-19 layout: counter-case shelf counts stay within the dial (largest 17424, at most 12^4 = 20736; the bench dial has five wheels)', () => {
  let max = 0;
  for (let s = 1; s <= 4000; s += 1) {
    const c = layout.generate(s, 'layout');
    if (!c.optionsPerField) continue;
    max = Math.max(max, layout.solve(c).prefixVariants);
    assert.ok(Object.values(c.optionsPerField).every((o) => o >= 2 && o <= 12));
  }
  assert.ok(max <= 20736);
});

test('E-12 cache-cost: the probe shows no list of faulty stamps; the ruling keeps it', () => {
  const c = cases('cache-cost')['cost-gap-over-ttl'];
  const stamps = c.requests.map(() => 'read');
  assert.ok(!('misses' in cost.consequence(c, { stamps })));
  assert.ok(Array.isArray(cost.check(c, { stamps }).built.misses));
});
