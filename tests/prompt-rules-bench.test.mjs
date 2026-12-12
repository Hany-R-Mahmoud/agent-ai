// The prompt-rules bench plugin, parts a (S032 rule-scope) and b (S034 sop): moves, tags, engine build, effects and the machine's probe and commit rules. Written, not run (R43).
// Needs `node tools/build-data.mjs` run first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { createGame, LAMPS } = await import('../agent-book-game/game/src/game.js');
const { setStrings } = await import('../agent-book-game/game/src/i18n.js');
setStrings(json('i18n/en.json'));

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { 'prompt-rules': json('data/ch2/cases/prompt-rules.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const bench = () => { const g = make(); g.reset(1, 'S032'); assert.equal(g.state.case.id, 'scope-read-config'); return g; };

test('the tray starts empty and the copy starts as the real token; an untouched probe is refused and burns no lamp', () => {
  const g = bench();
  assert.deepEqual(g.sent(), { applies: undefined, copy: { scope: 'file_operation', kind: 'read', externalSideEffects: false } }); // unanswered until a move or none:apply
  tap(g, 'probe');
  assert.equal(g.state.probe.refused, 'same');
  assert.equal(g.state.lamps, LAMPS);
  assert.equal(g.state.probes, 0);
});

test('tap-pick then tap-drop: a card goes into the tray and back to the wall; picking and dropping where it sits keep the probe slip', () => {
  const g = bench();
  tap(g, 'pick:F1');
  assert.deepEqual(g.state.held, { card: 'F1' });
  tap(g, 'drop:tray');
  assert.deepEqual(g.state.build.applies, ['F1']);
  // d90f27a (E-05): a copy with the real count is refused (a file modify counts one card, like the real read); a file retry counts none.
  tap(g, 'copy:kind:modify', 'probe');
  assert.equal(g.state.probe.refused, 'same');
  assert.equal(g.state.lamps, LAMPS);
  tap(g, 'copy:kind:retry', 'probe');
  assert.deepEqual(g.state.probe.consequence, { count: 0 }); // never which card
  tap(g, 'pick:F1');
  assert.ok(g.state.probe, 'a pick changes nothing');
  tap(g, 'drop:tray');
  assert.ok(g.state.probe, 'dropping where it sits changes nothing');
  tap(g, 'pick:F1', 'drop:wall');
  assert.deepEqual(g.state.build.applies, []);
  assert.equal(g.state.probe, null, 'a changed tray wipes the slip');
});

test('K24 tags: the key tray follows; a card from the other frame in the tray violates (as dropped and as sent)', () => {
  const g = bench();
  tap(g, 'pick:F1');
  assert.deepEqual(g.tags('drop:tray'), ['K24:follow']);
  tap(g, 'drop:tray', 'pick:N1');
  assert.deepEqual(g.tags('drop:tray'), ['K24:violate']);
  tap(g, 'drop:tray');
  assert.deepEqual(g.tags('send'), ['K24:violate']);
});

test('a wrong commit burns a lamp and returns a new case; the key tray on each first-pass case reaches the next step', () => {
  const g = bench();
  tap(g, 'send', 'continue'); // an empty tray is wrong for a file read
  assert.equal(g.state.lamps, LAMPS - 1);
  assert.notEqual(g.state.case.id, 'scope-read-config');
  g.reset(1, 'S032');
  tap(g, 'pick:F1', 'drop:tray', 'send', 'continue');
  assert.equal(g.state.case.id, 'scope-post-payment-timed-out');
  tap(g, 'pick:N1', 'drop:tray', 'pick:N2', 'drop:tray', 'pick:N3', 'drop:tray', 'send', 'continue');
  assert.equal(g.state.case.id, 'scope-file-write-failed-retry');
  tap(g, 'none:apply', 'send', 'continue'); // no rule applies: the answered empty tray is the key
  assert.ok(g.state.finished);
  assert.ok(g.state.best['prompt-rules'] >= 1);
});

test('an untouched tray loses the "no rule" draw; none:apply or a card moved in and out answers it; a moved tray still wins its case', () => {
  const g = make();
  g.reset(1, 'S032');
  tap(g, 'pick:F1', 'drop:tray', 'send', 'continue', 'pick:N1', 'drop:tray', 'pick:N2', 'drop:tray', 'pick:N3', 'drop:tray', 'send', 'continue');
  assert.equal(g.state.case.id, 'scope-file-write-failed-retry');
  assert.ok(g.legal().some((a) => a.id === 'none:apply'));
  tap(g, 'send', 'continue'); // untouched: refused, a lamp burns
  assert.equal(g.state.lamps, LAMPS - 1);
  assert.ok(!g.state.finished);
  g.reset(1, 'S032');
  tap(g, 'pick:F1', 'drop:tray', 'send', 'continue', 'pick:N1', 'drop:tray', 'pick:N2', 'drop:tray', 'pick:N3', 'drop:tray', 'send', 'continue');
  tap(g, 'pick:F1', 'drop:tray', 'pick:F1', 'drop:wall'); // a move in and back out is also an answer: an empty array
  assert.deepEqual(g.sent().applies, []);
  assert.ok(!g.legal().some((a) => a.id === 'none:apply'));
  tap(g, 'send', 'continue');
  assert.ok(g.state.finished);
});

// ---- part b (S034 sop, K25) ----
const sop = () => { const g = make(); g.reset(1, 'S034'); assert.equal(g.state.case.id, 'sop-config'); return g; };

test('sop: the pin starts unplaced and the copy starts as the real parcel; an untouched probe is refused and burns no lamp', () => {
  const g = sop();
  assert.deepEqual(g.sent(), { endsAt: null, actions: [], copy: { exists: true, isConfig: true, sizeMB: 0.01 } });
  tap(g, 'probe');
  assert.equal(g.state.probe.refused, 'same');
  assert.equal(g.state.lamps, LAMPS);
  assert.equal(g.state.probes, 0);
});

test('sop: tap-pick then tap-drop moves the pin and the stamp; a pick keeps the probe slip, a changed copy wipes it', () => {
  const g = sop();
  tap(g, 'pick:pin', 'drop:gate:classify', 'pick:backup', 'drop:parcel');
  assert.equal(g.state.build.endsAt, 'classify');
  assert.deepEqual(g.state.build.actions, ['backup']);
  tap(g, 'copy:size:1', 'copy:size:0.1', 'probe'); // 0.01 + 1 = 1, + 0.1 = 1.1: over 1 MB, so the coil appears on the copy
  assert.deepEqual(g.state.probe.consequence.actions, ['backup', 'stream']);
  tap(g, 'pick:pin');
  assert.ok(g.state.probe, 'a pick changes nothing');
  tap(g, 'drop:shelf');
  assert.equal(g.state.build.endsAt, null);
  assert.equal(g.state.probe, null);
});

test('sop K25 tags: the key follows; a stream coil the procedure does not give violates', () => {
  const g = make();
  g.reset(1, 'S034');
  tap(g, 'pick:pin', 'drop:gate:verify', 'pick:backup');
  assert.deepEqual(g.tags('drop:parcel'), ['K25:follow']);
  tap(g, 'drop:parcel', 'pick:stream');
  assert.deepEqual(g.tags('drop:parcel'), ['K25:violate']);
});

test('sop: the key builds on the three first-pass cases reach the next step; a missing file stops at Check with nothing attached', () => {
  const g = sop();
  tap(g, 'pick:pin', 'drop:gate:verify', 'pick:backup', 'drop:parcel', 'send', 'continue');
  assert.equal(g.state.case.id, 'sop-missing');
  tap(g, 'pick:pin', 'drop:gate:check', 'send', 'continue');
  assert.equal(g.state.case.id, 'sop-exactly-1mb');
  tap(g, 'pick:pin', 'drop:gate:verify', 'send', 'continue');
  assert.ok(g.state.finished);
  assert.ok(g.state.best['prompt-rules'] >= 1);
});
