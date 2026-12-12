import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ROOT = new URL('../agent-book-game/', import.meta.url);
const json = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const { createGame } = await import('../agent-book-game/game/src/game.js');
const { setStrings } = await import('../agent-book-game/game/src/i18n.js');
const { tags: keepTags } = await import('../agent-book-game/game/src/ui/benches/compression-keep.js');
const compressionFam = await import('../agent-book-game/game/src/engine/families/compression.js');
const layoutPlug = (await import('../agent-book-game/game/src/ui/benches/layout.js')).default;
const layoutFam = await import('../agent-book-game/game/src/engine/families/layout.js');

setStrings(json('game/i18n/en.json'));

const c = (f) => json(`game/data/ch2/${f}`);
const cases = {
  'prefix-cache': c('cases/prefix-cache.json'),
  'prompt-rules': c('cases/prompt-rules.json'),
  skills: c('cases/skills.json'),
  'status-bar': c('cases/status-bar.json'),
  compression: c('cases/compression.json'),
  'run-loop': c('cases/run-loop.json'),
  attention: c('cases/attention.json'),
  'cache-share': c('cases/cache-share.json'),
  'cache-cost': c('cases/cache-cost.json'),
  injection: c('cases/injection.json'),
  layout: c('cases/layout.json'),
  reasoning: c('cases/reasoning.json'),
  billing: c('cases/billing.json'),
  'pet-shop': c('cases/pet-shop.json'),
  messages: c('cases/messages.json'),
  delegate: c('cases/delegate.json'),
};
const chapter = {
  steps: c('steps.json'),
  rules: c('rules.json'),
  rooms: c('rooms.json'),
  firstPass: c('first-pass.json'),
  keyPoints: c('key-points.json'),
  unit: async () => ({ blocks: [] }),
};

function makeGame() {
  store.clear();
  return createGame({ chapter, cases, labs: c('labs.json').labs });
}

test('controls: pause blocks act without advancing turn, and title/ended refuse pause', () => {
  const g = makeGame();
  assert.equal(g.state.phase, 'title');
  g.setPaused(true);
  assert.equal(g.paused, false);
  assert.equal(g.act('start'), true);
  assert.equal(g.state.phase, 'read');
  const turnBefore = g.state.turn;
  g.setPaused(true);
  assert.equal(g.paused, true);
  assert.equal(g.act('done'), false);
  assert.equal(g.state.turn, turnBefore);
  g.setPaused(false);
  assert.equal(g.paused, false);
  g.finishAll();
  g.setPaused(true);
  assert.equal(g.paused, false);
});

test('episode reset: seed 1 starts on title, seed > 1 runs S001 + 3 benches in scratch memory', () => {
  const g = makeGame();
  g.reset(1, null, { scratch: true, episode: true });
  assert.equal(g.state.phase, 'title');
  assert.equal(g.state.epSteps, null);
  assert.equal(g.progressValue(), 0);

  g.reset(1001, null, { scratch: true, episode: true });
  assert.equal(g.state.step, 'S001');
  assert.equal(g.state.phase, 'read');
  assert.equal(g.state.turn, 0);
  assert.ok(g.state.pressure > 0 && g.state.pressure < 1);
  assert.equal(g.state.epSteps.length, 4);
  assert.equal(g.state.epSteps[0], 'S001');
  assert.equal(new Set(g.state.epSteps.slice(1)).size, 3);
  assert.equal(store.size, 0);

  assert.equal(g.act('done'), true);
  assert.equal(g.state.epIdx, 1);
  assert.equal(g.state.step, g.state.epSteps[1]);
  assert.equal(g.state.phase, 'bench');
});

test('solo reset and snapshot/restore preserve immutable case and exact state', () => {
  const g = makeGame();
  g.reset(1, 'S040');
  assert.equal(g.state.solo, true);
  assert.equal(g.state.epSteps, null);
  const snap0 = g.snapshot();
  const act0 = g.legal().find((a) => !a.idle && a.id !== 'send');
  assert.ok(act0);
  g.act(act0.id);
  const snap1 = g.snapshot();
  assert.notDeepEqual(snap1.turn, snap0.turn);
  g.restore(snap0);
  assert.equal(g.state.turn, snap0.turn);
  assert.equal(g.state.case, snap0.case);
  assert.equal(store.size, 0);
});

test('tags: compression-keep fact join and layout order move score incrementally', () => {
  const factCase = { id: 't-fact', rules: ['K46'], fact: { person: 'Alice', time: 'noon' } };
  const ctxFact = { case: factCase, build: { missing: [] }, held: null, fam: compressionFam };
  assert.deepEqual(keepTags(ctxFact, 'join:action'), ['K46:follow']);
  assert.deepEqual(keepTags(ctxFact, 'join:organization'), ['K46:follow']);
  assert.deepEqual(keepTags(ctxFact, 'join:person'), ['K46:violate']);

  const orderCase = {
    id: 't-order',
    rules: ['K20'],
    scopeOrder: ['global', 'session', 'turn'],
    items: [
      { name: 'last', scope: 'turn' },
      { name: 'first', scope: 'global' },
      { name: 'mid', scope: 'session' },
    ],
  };
  const ctxOrder = { case: orderCase, build: { order: ['last', 'first', 'mid'] }, fam: layoutFam };
  assert.deepEqual(layoutPlug.tags(ctxOrder, 'move:1:0'), ['K20:follow']);
  assert.deepEqual(layoutPlug.tags(ctxOrder, 'move:0:2'), ['K20:follow']);
  assert.deepEqual(layoutPlug.tags(ctxOrder, 'move:1:2'), ['K20:violate']);
});

test('progressValue: failed ruling sits below bench edits so agents do not stall', () => {
  const g = makeGame();
  g.reset(1, 'S043');
  const pBench = g.progressValue();
  assert.equal(g.act('send'), true);
  assert.equal(g.state.phase, 'ruling');
  assert.equal(g.state.result.ok, false);
  const pFail = g.progressValue();
  assert.ok(pFail < pBench, `expected fail ruling (${pFail}) < bench (${pBench})`);
});

test('levels.json: covers all 37 skill rules with valid dependency ordering and turnPressure plan', () => {
  const kn = json('design/knowledge.json');
  const lv = json('design/levels.json');
  assert.ok(lv.turnPressure);
  assert.deepEqual(lv.turnPressure.turnPath, ['turn']);
  assert.deepEqual(lv.turnPressure.pressurePath, ['pressure']);
  assert.equal(lv.turnPressure.checkpoints[0].turn, 0);
  const cps = lv.turnPressure.checkpoints;
  assert.ok(cps.at(-1).intendedDifficulty - cps[0].intendedDifficulty >= 2);

  const firstSeen = {};
  lv.beats.forEach((b, i) => (b.rules || []).forEach((k) => { if (!(k in firstSeen)) firstSeen[k] = { i, kind: b.kind }; }));
  const skills = kn.rules.filter((r) => r.kind === 'skill');
  assert.equal(skills.length, 37);
  for (const r of kn.rules) {
    const f = firstSeen[r.id];
    if (!f) {
      assert.notEqual(r.kind, 'skill', `missing skill rule ${r.id}`);
      continue;
    }
    assert.ok(!['test', 'twist', 'climax'].includes(f.kind), `${r.id} first met in ${f.kind}`);
    for (const d of r.dependsOn || []) {
      if (firstSeen[d]) assert.ok(firstSeen[d].i <= f.i, `${r.id} appears before ${d}`);
    }
  }
});
