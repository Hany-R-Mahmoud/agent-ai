// The compression bench plugin, part b (S070): moves, engine build, tags and effects for keep, layer and fact cases. Written, not run (R43).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const { plugins } = await import('../agent-book-game/game/src/ui/benches/index.js');
const { setStrings } = await import('../agent-book-game/game/src/i18n.js');
const fam = await import('../agent-book-game/game/src/engine/families/compression.js');
setStrings(json('i18n/en.json'));

const plugin = plugins.compression;
const cases = json('data/ch2/cases/compression.json').cases;
const byId = (id) => cases.find((c) => c.id === id);
const play = (c, ids) => {
  const ctx = { case: c, build: plugin.init(c), held: null, fam };
  for (const id of ids) plugin.act(ctx, id);
  return ctx;
};

test('probes: three on a keep, layer or fact case, one on a trigger case', () => {
  assert.equal(plugin.maxProbes({ case: byId('keep-sort') }), 3);
  assert.equal(plugin.maxProbes({ case: byId('layer-2mb-log') }), 3);
  assert.equal(plugin.maxProbes({ case: byId('trig-90k') }), 1);
});

test('keep: the first waiting item is in hand; a put sorts it, a pick and a cancel change nothing', () => {
  const c = byId('keep-sort');
  const ctx = play(c, []);
  assert.deepEqual(plugin.engineBuild(ctx), { actions: {} });
  assert.equal(plugin.legal(ctx).filter((a) => a.id.startsWith('put:')).length, 7);
  assert.equal(plugin.act(ctx, 'put:keep_stable'), true);
  assert.equal(ctx.build.actions.system_instruction, 'keep_stable');
  assert.equal(plugin.act(ctx, 'pick:decision'), 'same');
  assert.deepEqual(ctx.held, { item: 'decision' });
  assert.equal(plugin.act(ctx, 'put:preserve'), true);
  assert.equal(ctx.build.actions.decision, 'preserve');
  assert.equal(ctx.held, null);
  assert.equal(plugin.act(ctx, 'pick:decision'), 'same');
  assert.equal(plugin.act(ctx, 'put:preserve'), 'same'); // same place again: nothing moved
  assert.equal(plugin.act(ctx, 'cancel'), 'same');
});

test('keep: the key sort is right with both rules followed; a binned citation and a split pair violate', () => {
  const c = byId('keep-sort');
  const key = fam.solve(c).actions;
  const right = play(c, c.items.map((i) => `put:${key[i]}`));
  assert.equal(fam.check(c, plugin.engineBuild(right)).ok, true);
  assert.deepEqual(plugin.tags(right, 'send').sort(), ['K43:follow', 'K44:follow']);
  const wrong = play(c, c.items.map((i) => `put:${i === 'citation' || i === 'recent_tool_call_with_result' ? 'drop' : key[i]}`));
  assert.deepEqual(plugin.tags(wrong, 'send').sort(), ['K43:follow', 'K43:violate', 'K44:follow', 'K44:violate']);
  const lines = plugin.effects(wrong, fam.consequence(c, plugin.engineBuild(wrong)), []);
  assert.equal(lines.length, c.items.length);
  assert.equal(lines.filter((l) => /you set/.test(l)).length, 2);
});

test('keep: the probe shows counts by effect and no verdict', () => {
  const c = byId('keep-sort');
  const ctx = play(c, ['put:keep_stable', 'put:drop']);
  const lines = plugin.effects(ctx, fam.consequence(c, plugin.engineBuild(ctx)));
  assert.equal(lines.length, 3);
  assert.match(lines[0], /1 of 13/);
  assert.ok(lines.every((l) => !/right|wrong|key/i.test(l)));
});

test('layer: the card starts in the tray; a slot places it; the pin is only the right build on the repeated-failure case', () => {
  const c = byId('layer-2mb-log');
  assert.deepEqual(plugin.engineBuild(play(c, [])), {});
  const right = play(c, ['slot:1']);
  assert.equal(fam.check(c, plugin.engineBuild(right)).ok, true);
  assert.deepEqual(plugin.tags(right, 'send'), ['K45:follow']);
  assert.equal(plugin.act(right, 'slot:1'), 'same');
  const pinned = play(c, ['slot:1', 'pin']);
  assert.equal(fam.check(c, plugin.engineBuild(pinned)).ok, false); // `also` on any other case is wrong
  const fail = byId('layer-keeps-failing');
  assert.equal(fam.check(fail, plugin.engineBuild(play(fail, ['slot:5', 'pin']))).ok, true);
  assert.equal(fam.check(fail, plugin.engineBuild(play(fail, ['slot:5']))).ok, false);
  assert.deepEqual(plugin.tags(play(c, ['slot:5']), 'send'), ['K45:violate']);
});

test('fact: a fragment needs its missing tiles; a whole fact needs none', () => {
  const frag = byId('fact-fragment');
  assert.equal(fam.check(frag, plugin.engineBuild(play(frag, []))).ok, false);
  const right = play(frag, ['join:time', 'join:organization']);
  assert.equal(fam.check(frag, plugin.engineBuild(right)).ok, true);
  assert.deepEqual(plugin.tags(right, 'send'), ['K46:follow']);
  assert.deepEqual(plugin.tags(play(frag, ['join:time']), 'send'), ['K46:violate']);
  assert.equal(plugin.act(right, 'join:time'), true);
  assert.deepEqual(ctxMissing(right), ['organization']);
  const whole = byId('fact-whole');
  assert.equal(fam.check(whole, plugin.engineBuild(play(whole, []))).ok, true);
});
const ctxMissing = (ctx) => ctx.build.missing;

test('every first-pass and review draw of the keep bench has legal moves and a probe', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const c = fam.generate(seed, 'compress-keep');
    const ctx = play(c, []);
    assert.ok(plugin.legal(ctx).length > 0, c.id);
    assert.ok(plugin.effects(ctx, fam.consequence(c, plugin.engineBuild(ctx))).length > 0, c.id);
  }
});
