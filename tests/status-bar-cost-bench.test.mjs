// Status-bar bench plugin, part b (S061 status-cost, written, not run): nothing is placed at the start (dials unset, no lane), the key build
// placed through the plugin's own moves checks ok on the three first-pass cases and on generated draws (odd seeds: append wins), pick and cancel only
// hold, a dial at its floor is 'same', the replace lane on the long-status case is right and the append lane is K38:violate, and the probe is
// null until a lane is placed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import plugin, { kindOf } from '../agent-book-game/game/src/ui/benches/status-bar.js';
import * as fam from '../agent-book-game/game/src/engine/families/status-bar.js';

const cases = JSON.parse(fs.readFileSync(new URL('../agent-book-game/game/data/ch2/cases/status-bar.json', import.meta.url), 'utf8')).cases.filter((c) => c.tag === 'status-cost');
const ctxOf = (c) => ({ case: c, build: plugin.init(c), held: null, fam });
const UNITS = [10000, 1000, 100, 10, 1];

function setDial(ctx, f, v) {
  let whole = Math.floor(v + 1e-9);
  // Test-helper fix (the old loop never took a unit off `whole`, so 8,100 stepped 8 x 1k + 81 x 100 + ...): each step size takes its share, the rest goes on.
  for (const u of UNITS) {
    const n = Math.floor(whole / u);
    for (let i = 0; i < n; i += 1) plugin.act(ctx, `dial:${f}:${u}`);
    whole -= n * u;
  }
  const fr = Math.round((v - Math.floor(v + 1e-9)) * 100);
  for (let i = 0; i < Math.round(fr / 5); i += 1) plugin.act(ctx, `dial:${f}:0.05`);
  if (ctx.build[f] === null) { plugin.act(ctx, `dial:${f}:1`); plugin.act(ctx, `dial:${f}:-1`); } // 0 is a real answer (R = 0 makes replacing free), but an untouched dial is unset
}

function playKey(c) {
  const ctx = ctxOf(c);
  const k = fam.solve(c);
  plugin.act(ctx, 'pick:chip');
  plugin.act(ctx, `put:${k.cheaper}`);
  setDial(ctx, 'replaceCost', k.replaceCost);
  setDial(ctx, 'appendCost', k.appendCost);
  return ctx;
}

test('status-cost kind is told apart by its fields', () => {
  for (const c of cases) assert.equal(kindOf(c), 'cost');
});

test('nothing is placed at the start and the probe is null', () => {
  for (const c of cases) {
    const ctx = ctxOf(c);
    assert.deepEqual(ctx.build, { cheaper: null, replaceCost: null, appendCost: null });
    assert.deepEqual(plugin.engineBuild(ctx), {});
    assert.equal(fam.consequence(c, plugin.engineBuild(ctx)), null);
    assert.equal(fam.check(c, plugin.engineBuild(ctx)).ok, false);
  }
});

test('the key build checks ok on every first-pass case and on generated draws', () => {
  const draws = Array.from({ length: 40 }, (_, i) => fam.generate(1000 + i, 'status-cost', 'review'));
  for (const c of [...cases, ...draws]) {
    const ctx = playKey(c);
    const r = fam.check(c, plugin.engineBuild(ctx));
    assert.equal(r.ok, true, `${c.id}: ${JSON.stringify(r.fields)}`);
    assert.deepEqual(plugin.tags(ctx, 'send'), ['K38:follow']);
  }
});

test('pick and cancel only hold; a dial at its floor and a repeated drop are same', () => {
  const ctx = ctxOf(cases[0]);
  assert.equal(plugin.act(ctx, 'pick:chip'), 'same');
  assert.deepEqual(ctx.held, { tool: 'chip' });
  assert.equal(plugin.act(ctx, 'cancel'), 'same');
  assert.equal(ctx.held, null);
  plugin.act(ctx, 'pick:chip');
  assert.equal(plugin.act(ctx, 'put:append'), true);
  plugin.act(ctx, 'pick:chip');
  assert.equal(plugin.act(ctx, 'put:append'), 'same');
  assert.equal(plugin.act(ctx, 'dial:replaceCost:1'), true);
  assert.equal(plugin.act(ctx, 'dial:replaceCost:-1'), true); // back to 0, a real answer
  assert.equal(plugin.act(ctx, 'dial:replaceCost:-1'), 'same');
  assert.equal(plugin.act(ctx, 'nope'), false);
});

test('long status: replace is right, append is the K38 trap', () => {
  const c = cases.find((x) => x.id === 'status-cost-long-status');
  assert.equal(fam.solve(c).cheaper, 'replace');
  const ctx = playKey(c);
  assert.equal(plugin.legal({ ...ctx, held: null }).some((a) => a.id === 'pick:chip'), true);
  plugin.act(ctx, 'pick:chip');
  plugin.act(ctx, 'put:append');
  assert.deepEqual(plugin.tags(ctx, 'send'), ['K38:violate']);
  assert.deepEqual(fam.consequence(c, plugin.engineBuild(ctx)), { lane: 'append', cost: 9500 });
});

test('break-even: the pivot is the key and gives no probe', () => {
  const c = cases.find((x) => x.id === 'status-cost-break-even');
  const ctx = playKey(c);
  assert.equal(ctx.build.cheaper, 'equal');
  assert.equal(fam.consequence(c, plugin.engineBuild(ctx)), null);
});

test('one probe only for a cost case, three for call-count', () => {
  assert.equal(plugin.maxProbes({ case: cases[0] }), 1);
  assert.equal(plugin.maxProbes({ case: { events: [] } }), 3);
});
