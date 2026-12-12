// Status-bar bench plugin, part a (written, not run): the key build placed through the plugin's own moves checks ok on every call-count case and on
// generated draws (odd seeds carry a duplicate and a retry), nothing is placed at the start, pick and cancel only hold, a merge needs its root first
// and follows it when it moves, a TODO stamp takes accept or refuse, and the K35 and K36 tags.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import plugin, { kindOf } from '../agent-book-game/game/src/ui/benches/status-bar.js';
import * as fam from '../agent-book-game/game/src/engine/families/status-bar.js';

const cases = JSON.parse(fs.readFileSync(new URL('../agent-book-game/game/data/ch2/cases/status-bar.json', import.meta.url), 'utf8')).cases;
const ctxOf = (c) => ({ case: c, build: plugin.init(c), held: null, fam });

// The key: a standalone docket on its merchant's peg, a duplicate (or a retry when calls count) merged into the first docket of its call id.
function playKey(c) {
  const ctx = ctxOf(c);
  const seen = new Map();
  c.events.forEach((e, i) => {
    const root = seen.get(`${e.merchant}/${e.callId}`) ?? null;
    if (root === null) seen.set(`${e.merchant}/${e.callId}`, i);
    plugin.act(ctx, `pick:${i}`);
    plugin.act(ctx, (e.event === 'retry' ? c.budgetCounts === 'calls' : root !== null) && root !== null ? `merge:${root}` : `put:${e.merchant}`);
  });
  return ctx;
}

test('nothing is placed at the start', () => {
  const ctx = ctxOf(cases[0]);
  assert.ok(ctx.build.dockets.every((d) => d === null));
  assert.equal(fam.consequence(cases[0], plugin.engineBuild(ctx)), null);
  assert.equal(fam.check(cases[0], plugin.engineBuild(ctx)).ok, false);
});

test('the key build is ok on every first-pass and every call-count case, and on 40 generated draws', () => {
  const draws = Array.from({ length: 40 }, (_, n) => fam.generate(n + 1, 'call-count')).filter((c) => kindOf(c) === 'count');
  for (const c of [...cases.filter((x) => kindOf(x) === 'count'), ...draws]) {
    const ctx = playKey(c);
    assert.equal(fam.check(c, plugin.engineBuild(ctx)).ok, true, c.id);
    assert.ok(fam.actionTags(c, plugin.engineBuild(ctx)).every((x) => x.endsWith(':follow')), c.id);
  }
});

test('pick and cancel hold without changing the arrangement; a drop changes it once', () => {
  const c = cases[0];
  const ctx = ctxOf(c);
  assert.equal(plugin.act(ctx, 'pick:0'), 'same');
  assert.deepEqual(ctx.held, { i: 0 });
  assert.equal(plugin.act(ctx, 'cancel'), 'same');
  plugin.act(ctx, 'pick:0');
  assert.equal(plugin.act(ctx, 'put:Xfinity'), true);
  plugin.act(ctx, 'pick:0');
  assert.equal(plugin.act(ctx, 'put:Xfinity'), 'same');
  assert.equal(plugin.act(ctx, 'dial:x:1'), false);
});

test('a merge needs its root placed, and follows it when the root moves or goes', () => {
  const c = cases.find((x) => x.id === 'count-duplicate-notice'); // c1 c1 c2, all Xfinity
  const ctx = ctxOf(c);
  plugin.act(ctx, 'pick:1');
  assert.ok(!plugin.legal(ctx).some((a) => a.id.startsWith('merge:')));
  plugin.act(ctx, 'cancel');
  plugin.act(ctx, 'pick:0');
  plugin.act(ctx, 'put:Xfinity');
  plugin.act(ctx, 'pick:1');
  assert.ok(plugin.legal(ctx).some((a) => a.id === 'merge:0'));
  plugin.act(ctx, 'merge:0');
  assert.deepEqual(ctx.build.dockets[1], { peg: 'Xfinity', merged: true });
  plugin.act(ctx, 'pick:0');
  plugin.act(ctx, 'merge:0'); // not a target of itself: nothing changes
  assert.deepEqual(ctx.build.dockets[0], { peg: 'Xfinity', merged: false });
  const moved = { case: { ...c, events: c.events.map((e, i) => (i < 2 ? { ...e } : e)) }, build: structuredClone(ctx.build), held: null, fam };
  moved.build.dockets[0] = null;
  plugin.act(moved, 'pick:2');
  plugin.act(moved, 'put:Xfinity'); // any placement settles: the merged docket has no root left and goes back to the spike
  assert.equal(moved.build.dockets[1], null);
});

test('tags: a wrong peg is K35, a duplicate counted is K36, the key build follows', () => {
  const c = cases.find((x) => x.id === 'count-two-merchants');
  const ctx = ctxOf(c);
  plugin.act(ctx, 'pick:0');
  assert.deepEqual(plugin.tags(ctx, 'put:Verizon'), ['K35:violate']);
  const d = cases.find((x) => x.id === 'count-duplicate-notice');
  const dup = ctxOf(d);
  plugin.act(dup, 'pick:0'); plugin.act(dup, 'put:Xfinity');
  plugin.act(dup, 'pick:2'); plugin.act(dup, 'put:Xfinity'); // c2 placed: [Xfinity, -, Xfinity]
  plugin.act(dup, 'pick:1');
  // The check reads the board, not the pegs one by one: with c2 still on the spike the unmerged duplicate would read Xfinity 2, which is the key, so it is only
  // wrong once c2 is placed too (Xfinity 3, key 2). The answer key (data/expected/status-bar.json) is the board, so the engine tag follows it.
  assert.deepEqual(plugin.tags(dup, 'put:Xfinity'), ['K36:violate']);
  assert.deepEqual(plugin.tags(dup, 'merge:0'), ['K35:follow', 'K36:follow']);
  assert.deepEqual(plugin.tags(playKey(d), 'send'), ['K35:follow', 'K36:follow']);
});

test('a TODO stamp: pick, then accept or refuse; the ruling line names K37 when wrong', () => {
  const todo = { id: 'todo-x', tag: 'call-count', rules: ['K37'], ask: 'Is this a valid TODO status?', status: 'blocked' };
  assert.equal(kindOf(todo), 'todo');
  const ctx = ctxOf(todo);
  assert.deepEqual(plugin.legal(ctx).map((a) => a.id), ['pick:0']);
  plugin.act(ctx, 'pick:0');
  assert.deepEqual(plugin.legal(ctx).map((a) => a.id), ['put:accept', 'put:refuse', 'cancel']);
  assert.equal(plugin.act(ctx, 'put:accept'), true);
  assert.deepEqual(plugin.tags(ctx, 'send'), ['K37:violate']);
  plugin.act(ctx, 'pick:0');
  plugin.act(ctx, 'put:refuse');
  assert.equal(fam.check(todo, plugin.engineBuild(ctx)).ok, true);
});

// Stale-test update: status-bar part b (S061, d993dde) gave the cost kind moves; the plugin hands them over to status-bar-cost.js (full cover in status-bar-cost-bench.test.mjs).
test('status-cost (part b) has moves: pick the chip or step a dial, then three lanes and a cancel while it is held', () => {
  const cost = cases.find((x) => kindOf(x) === 'cost');
  const ids = (ctx) => plugin.legal(ctx).map((a) => a.id);
  const idle = ids(ctxOf(cost));
  assert.equal(idle[0], 'pick:chip');
  assert.equal(idle.length, 1 + 2 * 6 * 2); // both dials, six steps each way
  assert.ok(idle.includes('dial:replaceCost:-10000') && idle.includes('dial:appendCost:0.05'));
  const held = ctxOf(cost);
  plugin.act(held, 'pick:chip');
  assert.deepEqual(ids(held).filter((id) => !id.startsWith('dial:')), ['put:replace', 'put:append', 'put:equal', 'cancel']);
});
