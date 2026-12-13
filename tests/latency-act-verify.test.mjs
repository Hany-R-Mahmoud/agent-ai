import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as cache from '../agent-book-game/game/src/engine/families/cache-cost.js';
import * as loop from '../agent-book-game/game/src/engine/families/run-loop.js';
import { choices } from '../agent-book-game/game/src/engine/families/cache-cost-latency.js';

const stages = [['a', 500, 'edge'], ['b', 2000, 'backend'], ['c', 800, 'backend']].map(([id, ms, where]) => ({ id, ms, where }));

test('latency serial: backend counts backend stages, heard counts all, longest is the first maximum', () => {
  const c = { mode: 'latency', kind: 'serial', rules: ['X'], stages };
  assert.deepEqual(cache.solve(c), { backendMs: 2800, heardMs: 3300, longest: 'b' });
  assert.equal(cache.check(c, { backendMs: 2800, heardMs: 3300, longest: 'b' }).ok, true);
  assert.equal(cache.check(c, { backendMs: 3300, heardMs: 3300, longest: 'b' }).ok, false);
  assert.ok(choices(c, 'backendMs', null).includes(2800));
  assert.throws(() => cache.solve({ ...c, stages: [stages[0], stages[0]] }), /unique/);
});

test('latency queue and handoff: whole milliseconds, queue is total minus service, routes add the calls', () => {
  const item = (id, serviceMs, utilizationPct) => ({ id, text: id, facts: { serviceMs, utilizationPct } });
  const q = { mode: 'latency', kind: 'queue', items: [item('q1', 1000, 80)] };
  assert.deepEqual(cache.solve(q), { totalMs: { q1: 5000 }, queueMs: { q1: 4000 } });
  assert.throws(() => cache.solve({ ...q, items: [item('q', 1001, 70)] }), /whole/);
  assert.ok(choices(q, 'queueMs', 'q1').includes(4000));
  const h = { mode: 'latency', kind: 'handoff', lfMs: 400, lbMs: 1500, items: ['direct', 'delegated', 'context', 'prefetched'].map((route) => ({ id: route, text: route, facts: { route, toolMs: 800 } })) };
  assert.deepEqual(cache.solve(h), { waitMs: { direct: 1600, delegated: 4600, context: 1200, prefetched: 400 }, slowest: 'delegated' });
  assert.equal(cache.actionTags({ ...h, rules: ['X'] }, { waitMs: {}, slowest: 'x' })[0], 'X:violate');
});

const objects = ['a', 'b', 'c'].map((id) => ({ id, text: id }));
const run = (over) => ({ mode: 'act-verify', rules: ['X'], objects, strategy: 'verify_each', faults: [], signals: [], ...over });

test('act-verify: open loop never looks, verify-each repeats a missed take and checks once', () => {
  const faults = [{ object: 'b', attempt: 1 }];
  assert.deepEqual(loop.solve(run({ strategy: 'open_loop', faults })), { completed: false, calls: 6, stoppedBy: null, final: { a: 'done', b: 'start', c: 'done' } });
  assert.deepEqual(loop.solve(run({ faults })), { completed: true, calls: 8, stoppedBy: null, final: { a: 'done', b: 'done', c: 'done' } });
});

test('act-verify: a stop signal ends the run with no closing check, an info signal changes nothing', () => {
  const signals = [{ after: 2, text: 'noise', signal: 'info' }, { after: 3, text: 'edge', signal: 'out_of_bounds' }];
  const k = loop.solve(run({ signals }));
  assert.deepEqual([k.calls, k.stoppedBy, k.completed], [3, 'out_of_bounds', false]);
  assert.equal(loop.check(run({ signals }), { completed: false, calls: 3, stoppedBy: 'out_of_bounds', final: k.final }).ok, true);
  assert.equal(loop.check(run({ signals }), { completed: false, calls: 3, final: k.final }).ok, false);
  assert.throws(() => loop.solve(run({ strategy: 'x' })), /strategy/);
});
