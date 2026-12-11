// seq-ui-fix: act return values, the probe slip text, the counter-case draw, the K8 key points, unused strings. Written, not run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/', import.meta.url);
const read = (rel, base = D) => readFileSync(new URL(rel, base), 'utf8');
const strings = JSON.parse(read('i18n/en.json'));

const { plugins } = await import('../agent-book-game/game/src/ui/benches/index.js');
const { setStrings } = await import('../agent-book-game/game/src/i18n.js');
const { generate, solve, consequence } = await import('../agent-book-game/game/src/engine/families/messages.js');
setStrings(strings);

const msgCtx = (seed = 2) => {
  const c = generate(seed);
  return { case: c, build: plugins.messages.init(c), held: null };
};

test('pick and cancel return "same", moves true, unknown ids false (messages and run-loop)', () => {
  const m = msgCtx();
  assert.equal(plugins.messages.act(m, 'pick:slip:1'), 'same');
  assert.equal(plugins.messages.act(m, 'cancel'), 'same');
  assert.equal(plugins.messages.act(m, 'pin:0'), true);
  assert.equal(plugins.messages.act(m, 'move:0:1'), true);
  assert.equal(plugins.messages.act(m, 'nope'), false);
  const rl = { case: { modelReplies: ['final'] }, build: plugins['run-loop'].init({ modelReplies: ['final'] }), held: null };
  assert.equal(plugins['run-loop'].act(rl, 'pick:cut'), 'same');
  assert.equal(plugins['run-loop'].act(rl, 'cancel'), 'same');
  assert.equal(plugins['run-loop'].act(rl, 'dial:modelCalls:1'), true);
  assert.equal(plugins['run-loop'].act(rl, 'nope'), false);
});

test('the messages probe slip names no slip and never says clean', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const ctx = msgCtx(seed);
    const lines = plugins.messages.effects(ctx, consequence(ctx.case, ctx.build));
    const text = lines.join(' ');
    assert.doesNotMatch(text, /slip \d|clean/i);
    assert.equal(lines.length, 2);
  }
});

test('odd seeds draw the counter-case (ready, looks faulty), even seeds a plain draw', () => {
  for (let seed = 1; seed <= 40; seed += 2) {
    const c = generate(seed, 'messages', 'review'); // generate(seed, tag, variant): 'review' is the variant, not the tag
    assert.equal(solve(c).ready, true);
    assert.ok(c.messages.some((m) => m.result_of === 'error'));
  }
  assert.deepEqual(generate(2, 'messages', 'review'), generate(2, 'messages', 'review'));
});

test('K8 key points: 3 to 6 bullets, at most 20 words, each tied to book lines', () => {
  const k8 = JSON.parse(readFileSync(new URL('../content/ch2-key-points.json', import.meta.url), 'utf8')).rules.find((r) => r.id === 'K8');
  assert.ok(k8.points.length >= 3 && k8.points.length <= 6);
  for (const p of k8.points) {
    assert.ok(p.text.split(/\s+/).length <= 20);
    assert.ok(p.lines[0] === 249 || (p.lines[0] >= 339 && p.lines[1] <= 369));
  }
});

test('rail.skip and done.* are gone; the points unit has a singular', () => {
  assert.ok(!('rail.skip' in strings));
  assert.ok(!Object.keys(strings).some((k) => k.startsWith('done.')));
  assert.equal(strings['points.unitOne'], 'point');
});
