// Billing bench plugin (written, not run): the key build placed through the plugin's own moves checks ok on every case and on generated draws of
// all five kinds, nothing is placed at the start, drops and dials move the arrangement while pick and cancel only hold, and the K26 and K27 tags.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import plugin, { kindOf } from '../agent-book-game/game/src/ui/benches/billing.js';
import * as fam from '../agent-book-game/game/src/engine/families/billing.js';

const cases = JSON.parse(fs.readFileSync(new URL('../agent-book-game/game/data/ch2/cases/billing.json', import.meta.url), 'utf8')).cases;
const ctxOf = (c) => ({ case: c, build: plugin.init(c), held: null, fam });
const FIELD = { type: 'billingType', phone: 'rounding', threshold: 'mode' };
const dialTo = (ctx, f, v) => {
  for (const n of [10, 1, 0.1]) while (Math.round(((ctx.build[f] ?? 0) + n) * 100) / 100 <= v) plugin.act(ctx, `dial:${f}:${n}`);
};

function playKey(c) {
  const ctx = ctxOf(c);
  const key = fam.solve(c);
  const k = kindOf(c);
  if (k === 'commission') { dialTo(ctx, 'savingsUSD', key.savingsUSD); dialTo(ctx, 'commissionUSD', key.commissionUSD); }
  else if (k === 'avoided') { plugin.act(ctx, 'dial:countedSavingsUSD:1'); plugin.act(ctx, 'dial:countedSavingsUSD:-1'); dialTo(ctx, 'countedSavingsUSD', key.countedSavingsUSD); }
  else {
    const value = k === 'type' ? key.billingType : k === 'phone' ? 'after' : key.mode;
    plugin.act(ctx, 'pick:piece');
    plugin.act(ctx, `put:${value}`);
  }
  return ctx;
}

test('the key build placed by moves checks ok on every case and on 30 generated draws', () => {
  for (const c of cases) assert.equal(fam.check(c, plugin.engineBuild(playKey(c))).ok, true, c.id);
  for (let seed = 1; seed <= 30; seed++) {
    const c = fam.generate(seed);
    assert.equal(fam.check(c, plugin.engineBuild(playKey(c))).ok, true, c.id);
  }
});

test('nothing is placed at the start: every field is unset, so the case is wrong and no tag is sent', () => {
  for (const c of cases) {
    const ctx = ctxOf(c);
    assert.equal(fam.check(c, plugin.engineBuild(ctx)).ok, false, c.id);
    assert.deepEqual(plugin.tags(ctx, 'send'), [], c.id);
  }
});

test('a drop moves the arrangement, pick and cancel only hold, a dial at its floor is the same', () => {
  const ctx = ctxOf(cases[0]);
  assert.equal(plugin.act(ctx, 'pick:piece'), 'same');
  assert.equal(plugin.act(ctx, 'put:fixed_fee'), true);
  assert.equal(ctx.held, null);
  plugin.act(ctx, 'pick:piece');
  assert.equal(plugin.act(ctx, 'put:fixed_fee'), 'same');
  assert.equal(plugin.act(ctx, 'nonsense'), false);
  const dial = ctxOf(cases.find((c) => c.id === 'bill-commission'));
  assert.equal(plugin.act(dial, 'dial:savingsUSD:-10'), true); // dash then the floor, 0 is a placed number
  assert.equal(plugin.act(dial, 'dial:savingsUSD:-10'), 'same');
});

test('tags: the key follows K26 or K27, the commission till for a bill that is not negotiated, a decided zone on 60% and the per-call wheel violate', () => {
  const type = ctxOf(cases.find((c) => c.id === 'bill-type-cancel-80-service'));
  plugin.act(type, 'pick:piece');
  assert.deepEqual(plugin.tags(type, 'put:fixed_fee'), ['K26:follow']);
  assert.deepEqual(plugin.tags(type, 'put:percentage_based_one_time'), ['K26:violate']);
  const edge = ctxOf(cases.find((c) => c.id === 'bill-threshold-60'));
  plugin.act(edge, 'pick:piece');
  assert.deepEqual(plugin.tags(edge, 'put:undefined_needs_rule'), ['K27:follow']);
  assert.deepEqual(plugin.tags(edge, 'put:refundable'), ['K27:violate']);
  const phone = ctxOf(cases.find((c) => c.id === 'bill-phone-three-calls'));
  plugin.act(phone, 'pick:piece');
  assert.deepEqual(plugin.tags(phone, 'put:before'), ['K26:violate']);
  assert.deepEqual(plugin.tags(phone, 'put:after'), ['K26:follow']);
});
