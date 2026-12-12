// The compression bench plugin, part a (S068): moves, engine build, tags and effects per case shape. Written, not run (R43).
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

test('a fresh build is unset: no handle placed, no dial value, no tile in the total', () => {
  assert.deepEqual(plugin.engineBuild(play(byId('trig-90k'), [])), {});
  assert.deepEqual(plugin.engineBuild(play(byId('trig-cumulative-vs-latest'), [])), {});
  assert.deepEqual(plugin.engineBuild(play(byId('ratio-citations'), [])), {});
});

test('threshold: hold on 90,000 is right and tagged follow; pull is wrong and tagged violate; the same stop twice is a no-op', () => {
  const c = byId('trig-90k');
  const hold = play(c, ['handle:press:hold']);
  assert.equal(fam.check(c, plugin.engineBuild(hold)).ok, true);
  assert.deepEqual(plugin.tags(hold, 'send'), ['K41:follow']);
  const pull = play(c, ['handle:press:pull']);
  assert.deepEqual(plugin.tags(pull, 'send'), ['K41:violate']);
  assert.equal(plugin.act(hold, 'handle:press:hold'), 'same');
  assert.equal(plugin.act(hold, 'handle:press:pull'), true);
});

test('usage: tiles add to the running total; handles judge the right quantity (K42)', () => {
  const c = byId('trig-cumulative-vs-latest');
  // The answer key (data/expected/compression.json): 150,000 cumulative is over the 102,400 line (pull), the latest 60,000 is not (hold).
  const right = play(c, ['tile:0', 'tile:1', 'tile:2', 'handle:total:pull', 'handle:latest:hold']);
  assert.equal(plugin.engineBuild(right).cumulative, 150000);
  assert.equal(fam.check(c, plugin.engineBuild(right)).ok, true);
  const wrong = play(c, ['tile:0', 'tile:1', 'tile:2', 'handle:total:hold', 'handle:latest:hold']);
  assert.deepEqual(plugin.tags(wrong, 'send'), ['K42:violate']);
  plugin.act(right, 'tile:1'); // tap again takes the tile out
  assert.equal(plugin.engineBuild(right).cumulative, 100000);
});

test('tagged: a tagged jar in the press bounces and tags K41 violate; the untagged three are right', () => {
  const c = byId('trig-tagged');
  const right = play(c, ['jar:r1', 'jar:r3', 'jar:r5']);
  assert.equal(fam.check(c, plugin.engineBuild(right)).ok, true);
  assert.deepEqual(plugin.tags(right, 'send'), ['K41:follow']);
  const bad = play(c, ['jar:r1', 'jar:r2']);
  assert.deepEqual(plugin.tags(bad, 'send'), ['K41:violate']);
  assert.deepEqual(fam.consequence(c, plugin.engineBuild(bad)).bounced, ['r2']);
});

test('ratio: the dial starts unset, steps by tenths, clamps at 0 and 100 and reads at one decimal', () => {
  const c = byId('ratio-citations');
  const ctx = play(c, ['dial:1', 'dial:1', 'dial:1', 'dial:1', 'dial:0.1']);
  assert.equal(ctx.build.ratioPercent, 4.1);
  assert.equal(fam.check(c, plugin.engineBuild(ctx)).ok, true);
  assert.equal(play(c, ['dial:-10']).build.ratioPercent, 0);
  assert.equal(plugin.act(play(c, ['dial:-1']), 'dial:-1'), 'same');
});

test('effects: probe lines show observable numbers only; ruling lists each field with its K rule', () => {
  const c = byId('trig-90k');
  const ctx = play(c, ['handle:press:pull']);
  const probe = plugin.effects(ctx, fam.consequence(c, plugin.engineBuild(ctx)));
  assert.match(probe.join(' '), /90,000 tokens, 70\.3%/);
  assert.doesNotMatch(probe.join(' '), /key|right|wrong/i);
  const ruling = plugin.effects(ctx, null, []);
  assert.match(ruling[0], /you set pull, the key is hold \(K41\)/);
});

// Stale-test update: compression part b (S070, f271108) made the keep kinds playable; the plugin routes them to compression-keep.js (full cover in compression-keep-bench.test.mjs).
test('part b kinds are routed to the keep module: 7 puts and 12 picks, an unsorted build, one ruling line per item', () => {
  const c = byId('keep-sort');
  const ctx = { case: c, build: plugin.init(c) };
  const moves = plugin.legal(ctx).map((a) => a.id);
  assert.equal(moves.filter((id) => id.startsWith('put:')).length, 7);
  assert.equal(moves.filter((id) => id.startsWith('pick:')).length, c.items.length - 1); // the item in hand is not picked again
  assert.equal(moves.length, 19);
  assert.deepEqual(plugin.engineBuild(ctx), { actions: {} });
  assert.equal(fam.check(c, plugin.engineBuild(ctx)).ok, false);
  const ruling = plugin.effects(ctx, null, []);
  assert.equal(ruling.length, c.items.length);
  assert.ok(ruling.every((l) => /K4[34]/.test(l)));
});
