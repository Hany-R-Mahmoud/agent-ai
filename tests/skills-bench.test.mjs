// The skills bench plugin, part a (S046 skill-routing): moves, tags, engine build, effects and the one probe. Written, not run (R43).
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
const plugin = plugins.skills;
const { effects } = await import('../agent-book-game/game/src/ui/benches/skills.js');
const fam = await import('../agent-book-game/game/src/engine/families/skills.js');

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { skills: json('data/ch2/cases/skills.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const ids = (g) => g.legal().map((a) => a.id);
const first = () => { const g = make(); g.reset(1, 'S046'); return g; };
const eb = (g) => plugin.engineBuild({ case: g.state.case, build: g.state.build });
const tagsOf = (g, id) => plugin.tags({ case: g.state.case, build: g.state.build, held: g.state.held, fam }, id);

test('nothing starts placed: the engine build is empty and wrong, the probe has nothing to show', () => {
  const g = first();
  assert.equal(g.state.case.id, 'skill-new-deck');
  assert.deepEqual(eb(g), {});
  assert.equal(fam.check(g.state.case, eb(g)).ok, false);
  assert.equal(fam.consequence(g.state.case, eb(g)), null);
  assert.deepEqual(ids(g).filter((x) => x.startsWith('pick:')).sort(), ['pick:body', 'pick:errand', 'pick:thread']);
});

test('errand: pick, drop on a spine, lift again; only the held item has targets', () => {
  const g = first();
  tap(g, 'pick:errand');
  assert.ok(ids(g).includes('skill:pptx') && ids(g).includes('skill:pile') && ids(g).includes('cancel'));
  assert.ok(!ids(g).some((x) => x.startsWith('carry:') || x.startsWith('thread:')));
  tap(g, 'skill:pptx');
  assert.equal(g.state.build.skill, 'pptx');
  assert.equal(g.state.held, null);
  tap(g, 'lift:errand');
  assert.equal(g.state.build.skill, undefined);
  assert.equal(g.state.held.item, 'errand');
});

test('the pile is a real answer (null) and the right one when no spine fits', () => {
  const g = make();
  g.reset(1, 'S046');
  const c = json('data/ch2/cases/skills.json').cases.find((x) => x.id === 'skill-api-design-chat');
  g.state.case = c; g.state.build = plugin.init(c); g.state.held = null;
  tap(g, 'pick:errand', 'skill:pile', 'pick:body', 'carry:shelf', 'pick:thread', 'thread:none');
  assert.deepEqual(eb(g), { skill: null, bodyArrives: 'none', nextReference: null });
  assert.equal(fam.check(c, eb(g)).ok, true);
  assert.deepEqual(tagsOf(g, 'send'), ['K32:follow', 'K31:follow']);
});

test('carriers map to the three bodyArrives values; a reference to the wrong folder is a K31 violation', () => {
  const g = first();
  tap(g, 'pick:errand', 'skill:pptx', 'pick:body', 'carry:clip');
  assert.equal(g.state.build.bodyArrives, 'client_expands_body_directly');
  tap(g, 'lift:body', 'carry:hand');
  assert.equal(g.state.build.bodyArrives, 'model_loads_body_via_skill_or_read_tool');
  tap(g, 'pick:thread');
  assert.deepEqual(tagsOf(g, 'thread:xml'), ['K31:violate']);
  assert.deepEqual(tagsOf(g, 'thread:html2pptx'), ['K31:follow']);
  tap(g, 'thread:xml');
  assert.deepEqual(tagsOf(g, 'send'), ['K32:follow', 'K31:violate']);
});

test('pick and cancel change nothing (the probe slip stays); a placement wipes it', () => {
  const g = first();
  tap(g, 'pick:errand', 'skill:pptx', 'probe');
  assert.ok(g.state.probe.consequence);
  tap(g, 'pick:body', 'cancel');
  assert.ok(g.state.probe);
  tap(g, 'pick:body', 'carry:hand');
  assert.equal(g.state.probe, null);
});

test('probe line and ruling effects: the probe shows only whether the spine opens, the ruling lists each field', () => {
  const g = first();
  tap(g, 'pick:errand', 'skill:api-integration-tests', 'probe');
  assert.match(effects({ case: g.state.case, build: g.state.build }, g.state.probe.consequence)[0], /stays shut/);
  const lines = effects({ case: g.state.case, build: g.state.build }, null, []);
  assert.equal(lines.length, 4);
  assert.match(lines[1], /Wrong, the key is pptx/);
  assert.match(lines[2], /not placed/);
  assert.match(lines[3], /K31/);
});

test('a review draw solves with the key build', () => {
  const c = fam.generate(3, 'skill-routing', 'review');
  const key = fam.solve(c);
  assert.equal(fam.check(c, key).ok, true);
});

// Part b (S048 skill-draft, K33): the drawer holds every strip kind; build {missing: null|part[]}, `[]` is the "as drafted" stamp.
// The nth first-pass case of S048 (0 complete, 1 vague description, 2 no done check): the earlier ones are played with the key build.
const draftAt = (n) => {
  const g = make();
  g.reset(1, 'S048');
  for (let i = 0; i < n; i += 1) {
    const m = fam.solve(g.state.case).missing;
    tap(g, ...(m.length ? m.flatMap((p) => [`pick:${p}`, 'put']) : ['pick:stamp', 'put']), 'send', 'continue');
  }
  return g;
};

test('draft: nothing starts placed, the drawer holds every part and the stamp, also the parts already on the card', () => {
  const g = draftAt(1);
  assert.deepEqual(g.state.build, { missing: null });
  assert.deepEqual(plugin.engineBuild({ case: g.state.case, build: g.state.build }), {});
  assert.equal(ids(g).filter((x) => x.startsWith('pick:')).length, 7);
});

test('draft: pick, put on the card, lift again; the stamp is a real answer and a strip after it replaces it', () => {
  const g = draftAt(1);
  tap(g, 'pick:description', 'put');
  assert.deepEqual(g.state.build.missing, ['description']);
  assert.equal(fam.check(g.state.case, plugin.engineBuild({ case: g.state.case, build: g.state.build })).ok, true);
  tap(g, 'lift:description');
  assert.equal(g.state.build.missing, null);
  tap(g, 'pick:stamp', 'put');
  assert.deepEqual(g.state.build.missing, []);
  tap(g, 'pick:order', 'put');
  assert.deepEqual(g.state.build.missing, ['order']);
});

test('draft: three probes, the probe shows how far each errand gets, never the verdict; a placed strip wipes it', () => {
  const g = draftAt(2);
  assert.equal(plugin.maxProbes({ case: g.state.case }), 3);
  assert.equal(plugin.maxProbes({ case: first().state.case }), 1);
  tap(g, 'probe');
  const lines = effects({ case: g.state.case, build: g.state.build }, g.state.probe.consequence);
  assert.equal(lines.length, 3);
  assert.match(lines[0], /3 of 3/);
  tap(g, 'pick:confirmWhen');
  assert.ok(g.state.probe, 'a pick keeps the probe slip');
  tap(g, 'put');
  assert.equal(g.state.probe, null);
});

test('draft: the ruling lists each part right or wrong with K33; a strip for a part already there is a wrong add', () => {
  const g = draftAt(1);
  tap(g, 'pick:name', 'put', 'pick:description', 'put');
  const lines = effects({ case: g.state.case, build: g.state.build }, null, []);
  assert.equal(lines.length, 6);
  assert.match(lines[0], /K33.*added.*already there.*Wrong/);
  assert.match(lines[1], /added.*missing.*Right/);
  assert.deepEqual(tagsOf(g, 'send'), ['K33:violate']);
});
