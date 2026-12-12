// Gate 4 reading/text regressions (unit/content): S001 approved wording, ruling separator, topic-based next labels, rail/index strings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const readJson = (rel) => JSON.parse(readFileSync(new URL(rel, root), 'utf8'));

test('S001 key points use the exact owner-approved plain wording in content and built game data', () => {
  const expected = [
    'Chapter 1 compared context to an Agent\'s "current field of view for decision-making".',
    'Every choice the model makes rests on what it knows at that moment.',
    'Context engineering means choosing, ordering and updating that information.',
    'It covers system rules, tool lists, user requests, past messages and task state.',
    'Before each model call, the Harness packs the task background and latest progress into one input.',
    'Figure 2-1 shows how the context window is composed.',
  ];
  const src = readJson('content/ch2-key-points.json').units.find((u) => u.id === 'intro');
  const built = readJson('agent-book-game/game/data/ch2/key-points.json').units.intro;
  assert.deepEqual(src.points.map((p) => p.text), expected);
  assert.deepEqual(built.points.map((p) => p.text), expected);
});

test('ruling separator and next-step / reopen labels avoid exposing internal step IDs', () => {
  const en = readJson('agent-book-game/game/i18n/en.json');
  assert.equal(en['ruling.stars'], 'Stars for this capsule: {n}.');
  for (const key of ['ruling.toRead', 'ruling.toBench', 'ruling.toLab', 'read.open', 'question.open']) {
    assert.ok(en[key].includes('{title}'), `${key} should interpolate {title}`);
    assert.ok(!en[key].includes('{step}'), `${key} should not expose internal {step}`);
  }
  assert.ok(en['rail.prev'] && en['rail.nextSteps']);
  assert.ok(en['index.roomState.done'] && en['index.roomState.open'] && en['index.roomState.locked']);
});
