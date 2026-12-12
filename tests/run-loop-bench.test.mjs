// The run-loop bench plugin (S009): moves, tags, engine build, effects and the machine's probe and commit rules. Written, not run (R43).
// Needs `node tools/build-data.mjs` run first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { createGame, LAMPS } = await import('../agent-book-game/game/src/game.js');
const { plugins } = await import('../agent-book-game/game/src/ui/benches/index.js');
const { setStrings } = await import('../agent-book-game/game/src/i18n.js');
setStrings(json('i18n/en.json'));
const plugin = plugins['run-loop'];
const { effects } = await import('../agent-book-game/game/src/ui/benches/run-loop.js');

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const loadGame = () => createGame({ chapter: chapter(), cases: { 'run-loop': json('data/ch2/cases/run-loop.json'), messages: json('data/ch2/cases/messages.json') }, labs: json('data/ch2/labs.json').labs });
const make = () => { store.clear(); return loadGame(); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const bench = (case_id) => { const g = make(); g.reset(1, 'S009'); assert.equal(g.state.case.id, 'loop-vancouver'); return g; };

test('dials start unset (never 0), a placed 0 is sent, an unset dial is not', () => {
  const g = bench();
  assert.deepEqual(g.sent(), { copy: g.state.case.modelReplies });
  tap(g, 'dial:toolMessages:-1');
  assert.equal(g.state.build.toolMessages, 0);
  assert.equal(g.sent().toolMessages, 0);
  assert.equal(g.sent().modelCalls, undefined);
  tap(g, 'dial:modelCalls:5', 'dial:modelCalls:1');
  assert.equal(g.state.build.modelCalls, 6);
});

test('K8 tags: a dial above eight violates, the key build follows', () => {
  const g = bench();
  tap(g, 'dial:modelCalls:5');
  assert.deepEqual(g.tags('dial:modelCalls:5'), ['K8:violate']); // 10 is past the cap of eight
  g.reset(1, 'S009');
  tap(g, 'dial:modelCalls:1', 'dial:modelCalls:1', 'dial:toolMessages:1', 'dial:toolMessages:1', 'dial:totalMessages:5', 'dial:totalMessages:1', 'flag:answered');
  assert.deepEqual(g.tags('send'), ['K8:follow']);
});

test('lane tools stay in hand, edit the copy only, and give no K tag', () => {
  const g = bench();
  const real = JSON.stringify(g.state.case.modelReplies);
  tap(g, 'pick:stamp', 'stamp:0', 'stamp:0');
  assert.equal(g.state.held.tool, 'stamp');
  assert.equal(g.state.build.copy.length, 4);
  assert.deepEqual(g.tags('stamp:0'), []);
  // the real reply 1 has two tags: one `less` leaves one, a second leaves none, which the lane writes as the final reply (run-loop.js `edit`, 9d11104; the test counted one tag after two taps)
  tap(g, 'pick:less', 'less:0');
  assert.equal(g.state.build.copy[0].tool_calls.length, 1);
  tap(g, 'less:0');
  assert.equal(g.state.build.copy[0], 'final');
  assert.equal(g.state.build.copy[1].tool_calls.length, 2); // the stamped copies behind it are untouched
  assert.equal(JSON.stringify(g.state.case.modelReplies), real);
  tap(g, 'cancel');
  assert.equal(g.state.held, null);
});

test('a copy within two replies is refused and burns no lamp; three or more replies away runs and costs one', () => {
  const g = bench();
  tap(g, 'probe');
  assert.equal(g.state.probe.refused, 'same');
  assert.equal(g.state.lamps, LAMPS);
  tap(g, 'pick:stamp', 'stamp:0', 'stamp:0'); // two replies longer
  tap(g, 'probe');
  assert.equal(g.state.probe.refused, 'near');
  assert.equal(g.state.lamps, LAMPS);
  tap(g, 'stamp:0'); // three longer
  tap(g, 'probe');
  assert.equal(g.state.lamps, LAMPS - 1);
  assert.equal(g.state.probe.consequence.replies, 5);
  assert.equal(g.legal().some((a) => a.id === 'probe'), false); // maxProbes 1
});

test('a wrong commit burns a lamp, lights the mark and returns a new seed; the ruling lists every field against K8', () => {
  const g = bench();
  tap(g, 'send');
  assert.equal(g.state.result.ok, false);
  assert.equal(g.state.lamps, LAMPS - 1);
  assert.equal(g.state.result.ruling.rules[0], 'K8');
  assert.deepEqual(g.state.result.ruling.lines, [[249, 249], [339, 369]]);
  const lines = effects({ case: g.state.case, build: g.state.build }, g.state.result.consequence, []);
  assert.equal(lines.length, 4);
  tap(g, 'continue');
  assert.match(g.state.case.id, /retry/);
});

test('resuming after a failed send keeps the spent lamp and uses the same retry capsule', () => {
  store.clear();
  store.set('agent-book-game:v1', JSON.stringify({ v: 1, at: { step: 'S009', block: 0 } }));
  const game = loadGame();
  assert.equal(game.state.lamps, LAMPS);
  tap(game, 'send');
  const reloaded = loadGame();
  assert.equal(reloaded.state.phase, 'bench');
  assert.equal(reloaded.state.lamps, LAMPS - 1);
  assert.equal(reloaded.state.cold, 'api');
  tap(game, 'continue');
  assert.equal(reloaded.state.case.id, game.state.case.id);
  assert.equal(loadGame().state.case.id, game.state.case.id);
});
