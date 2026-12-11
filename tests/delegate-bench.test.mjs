// The delegate bench plugin (S073): moves, tags, engine build, effects and the one probe. Written, not run (R43).
// Needs `node tools/build-data.mjs` run first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { createGame } = await import('../agent-book-game/game/src/game.js');
const { plugins } = await import('../agent-book-game/game/src/ui/benches/index.js');
const { setStrings } = await import('../agent-book-game/game/src/i18n.js');
setStrings(json('i18n/en.json'));
const plugin = plugins.delegate;
const { effects } = await import('../agent-book-game/game/src/ui/benches/delegate.js');
const fam = await import('../agent-book-game/game/src/engine/families/delegate.js');

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { delegate: json('data/ch2/cases/delegate.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const ids = (g) => g.legal().map((a) => a.id);
const first = () => { const g = make(); g.reset(1, 'S073'); return g; };
const onCase = (id) => { const g = make(); g.reset(1, 'S073'); const c = json('data/ch2/cases/delegate.json').cases.find((x) => x.id === id); g.state.case = c; g.state.build = plugin.init(c); g.state.held = null; return g; };

test('route: pick the parcel, drop it on a door, lift it again; nothing placed is not sent', () => {
  const g = first();
  assert.equal(g.state.case.id, 'iso-payment-callback-search');
  assert.deepEqual(plugin.engineBuild({ case: g.state.case, build: g.state.build }), {});
  assert.ok(ids(g).includes('pick:parcel'));
  assert.ok(!ids(g).includes('route:sub_agent'));
  tap(g, 'pick:parcel');
  assert.deepEqual(ids(g).filter((x) => x.startsWith('route:') || x === 'cancel').sort(), ['cancel', 'route:main_agent', 'route:sub_agent']);
  tap(g, 'route:sub_agent');
  assert.equal(g.state.build.decision, 'sub_agent');
  assert.deepEqual(plugin.tags({ case: g.state.case, build: g.state.build, held: null, fam }, 'send'), ['K47:follow']);
  tap(g, 'lift:parcel');
  assert.equal(g.state.build.decision, null);
  assert.equal(g.state.held.slip, 'parcel');
});

test('brief: the drawer offers every slip kind, also the ones already on the page', () => {
  const g = onCase('brief-no-format');
  const picks = ids(g).filter((x) => x.startsWith('pick:')).sort();
  assert.deepEqual(picks, ['pick:ambiguityHandling', 'pick:constraints', 'pick:goal', 'pick:returnFormat', 'pick:scope', 'pick:stamp']);
});

test('brief: slips go to the tray, the stamp is [], a lifted last slip is unset again, a slip replaces the stamp', () => {
  const g = onCase('brief-no-format');
  const sent = () => plugin.engineBuild({ case: g.state.case, build: g.state.build });
  assert.deepEqual(sent(), {});
  tap(g, 'pick:returnFormat', 'put');
  assert.deepEqual(sent(), { missing: ['returnFormat'] });
  tap(g, 'lift:returnFormat');
  assert.equal(g.state.build.missing, null);
  tap(g, 'pick:stamp', 'put');
  assert.deepEqual(sent(), { missing: [] });
  tap(g, 'pick:goal', 'put');
  assert.deepEqual(sent(), { missing: ['goal'] });
});

test('picking and cancelling change nothing (the probe slip stays); a placed slip is not offered twice', () => {
  const g = onCase('brief-no-format');
  tap(g, 'pick:goal');
  assert.equal(plugin.act({ case: g.state.case, build: g.state.build, held: null }, 'pick:goal'), 'same');
  tap(g, 'put');
  assert.ok(!ids(g).includes('pick:goal'));
  assert.ok(ids(g).includes('lift:goal'));
});

test('ruling lines: each field right or wrong, with what the page had', () => {
  const g = onCase('brief-no-format');
  tap(g, 'pick:goal', 'put', 'pick:returnFormat', 'put');
  const lines = effects({ case: g.state.case, build: g.state.build }, null, []);
  assert.equal(lines.length, 5);
  assert.match(lines[0], /^Goal: added\. It was already there\. Wrong\.$/);
  assert.match(lines[3], /^Return format: added\. It was missing\. Right\.$/);
});

test('one probe per case, only after something is placed; the right build commits with K47:follow', () => {
  const g = onCase('brief-no-format');
  assert.equal(plugin.maxProbes, 1);
  tap(g, 'pick:returnFormat', 'put', 'probe');
  assert.deepEqual(g.state.probe.consequence, { shape: 'brief', fields: 5, of: 5 });
  assert.ok(!ids(g).includes('probe'));
  assert.deepEqual(plugin.tags({ case: g.state.case, build: g.state.build, held: null, fam }, 'send'), ['K47:follow']);
});
