// fix-play: the index lists question steps as playable, the run-loop ruling says which way a dial is off (never the key),
// the messages bench names the ribbon that now shares a hook, and the save keeps `at.stars` (reload resumes a part-won bench).
// Written, not run. Needs `node tools/build-data.mjs` run first. The reload resume itself lives in game.js (see docs/worker-notes/fix-play.md, "For fix-ga").
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { createGame } = await import('../agent-book-game/game/src/game.js');
const { readSave, writeSave } = await import('../agent-book-game/game/src/save.js');
const { stepState } = await import('../agent-book-game/game/src/ui/index-view.js');
const { plugins } = await import('../agent-book-game/game/src/ui/benches/index.js');
const { effects } = await import('../agent-book-game/game/src/ui/benches/run-loop.js');
const { solve } = await import('../agent-book-game/game/src/engine/families/run-loop.js');
const { setStrings, t } = await import('../agent-book-game/game/src/i18n.js');
setStrings(json('i18n/en.json'));

const c = (f) => json(`data/ch2/${f}`);
const chapter = { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) };
const make = () => { store.clear(); return createGame({ chapter, cases: { messages: c('cases/messages.json'), 'run-loop': c('cases/run-loop.json') }, labs: c('labs.json').labs }); };

test('index: question steps S075 to S083 are built, so they are open or locked, never "soon"', () => {
  const g = make();
  const sv = readSave();
  for (const x of chapter.steps.filter((y) => y.type === 'question')) assert.notEqual(stepState(g, x, sv), 'soon', x.step);
  g.finishAll();
  assert.equal(stepState(g, chapter.steps.find((x) => x.step === 'S075'), readSave()), 'done');
});

test('run-loop ruling: a wrong dial says too high or too low and never prints the key', () => {
  const g = make();
  g.reset(1, 'S009');
  const key = solve(g.state.case);
  const room = key.totalMessages + 2;
  g.act(`dial:totalMessages:${Math.min(5, room)}`); // some value; then force exact values on the build
  g.state.build.modelCalls = key.modelCalls + 1;
  g.state.build.toolMessages = Math.max(0, key.toolMessages - 1);
  g.state.build.totalMessages = key.totalMessages;
  g.state.build.outcome = key.outcome === 'answered' ? 'round_limit' : 'answered';
  const lines = effects({ case: g.state.case, build: g.state.build }, null, []);
  assert.equal(lines.length, 4);
  assert.match(lines[0], /too high/);
  if (key.toolMessages > 0) assert.match(lines[1], /too low/);
  assert.match(lines[2], /Right\./);
  assert.match(lines[3], /does not end that way/);
  assert.ok(!lines.some((l) => /the roll gives/.test(l)));
  g.state.build.modelCalls = null;
  assert.equal(effects({ case: g.state.case, build: g.state.build }, null, [])[0], t('loop.wrongUnset', { field: t('loop.f.modelCalls') }));
});

test('messages bench: a ribbon wired onto an occupied hook names the other ribbon and the free hook', () => {
  const st = chapter.steps.find((x) => x.step === 'S007');
  const cs = c('cases/messages.json').cases.find((x) => x.id === st.firstPass[1]); // capsule 2: two results on swapped ids
  const p = plugins.messages;
  const ctx = { case: cs, build: p.init(cs), held: null };
  const tools = cs.messages.flatMap((m, i) => (m.role === 'tool' ? [i] : []));
  const other = cs.messages[tools[1]].tool_call_id;
  assert.equal(p.act(ctx, `wire:${tools[0]}:${other}`), true);
  assert.deepEqual(ctx.build.wires, { [tools[0]]: other });
  assert.equal(p.act(ctx, `wire:${tools[1]}:${cs.messages[tools[0]].tool_call_id}`), true); // the second move frees the shared hook again
  assert.deepEqual(ctx.build.wires, { [tools[0]]: other, [tools[1]]: cs.messages[tools[0]].tool_call_id });
  assert.match(t('move.wireShared', { slip: 'Slip 4', call: 'get_weather', other: 'Slip 5', free: 'get_current_time' }), /Move the Slip 5 ribbon to get_current_time/);
});

test('save: at.stars is kept only as a list of 1 to 3, and a bad one is dropped', () => {
  make();
  writeSave((cur) => ({ ...cur, at: { step: 'S007', block: 0, stars: [3, 2] } }));
  assert.deepEqual(readSave().at.stars, [3, 2]);
  writeSave((cur) => ({ ...cur, at: { step: 'S007', block: 0, stars: [3, 9] } }));
  assert.equal('stars' in readSave().at, false);
  writeSave((cur) => ({ ...cur, at: { step: 'S007', block: 0 } }));
  assert.deepEqual(readSave().at, { step: 'S007', block: 0 });
});
