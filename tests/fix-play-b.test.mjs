// fix-play-b: the messages bench hint names the End slot and allows "nothing wrong", the Warm Shelf (attention) prompt, dial label and ruling
// agree on the one graded dial, the run-loop flag lamps carry a word, and every locale file has the new strings.
// Written, not run. The layout parts (stable hooks at 1280, ids on one line, slip numbers, the dock, the phone test lane) are checked by the Playwright play check in docs/worker-notes/fix-play-b.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const D = new URL('../agent-book-game/game/', import.meta.url);
const locales = readdirSync(new URL('i18n/', D)).filter((f) => f.endsWith('.json'));
const en = JSON.parse(readFileSync(new URL('i18n/en.json', D), 'utf8'));
const NEW = ['bench.hint', 'bench.hint1', 'att.hint.weights', 'att.f.bead', 'loop.word.answered', 'loop.word.round_limit'];

test('every locale file has the strings this round added or reworded', () => {
  for (const f of locales) {
    const j = JSON.parse(readFileSync(new URL(`i18n/${f}`, D), 'utf8'));
    for (const k of NEW) assert.ok(typeof j[k] === 'string' && j[k].length > 0, `${f} lacks ${k}`);
  }
});

test('capsule 1 hint says the dashed End slot holds the missing result, and takes the call name', () => {
  assert.match(en['bench.hint1'], /dashed End slot/);
  assert.match(en['bench.hint1'], /\{call\}/);
});

test('no messages hint says "look for what is wrong"; a clean capsule is a fair answer', () => {
  for (const k of ['bench.hint', 'bench.hint1']) assert.doesNotMatch(en[k], /look for what is wrong/i);
  assert.match(en['bench.hint'], /All fine\? Pull Send/);
});

test('Warm Shelf weights bench: prompt, dial label and ruling name the same graded dial', () => {
  assert.match(en['att.hint.weights'], /hidden weight/i);
  assert.match(en['att.hint.weights'], /only the hidden weight is graded/);
  assert.doesNotMatch(en['att.hint.weights'], /slide the bead/i);
  assert.match(en['att.f.bead'], /not graded/);
  assert.equal(en['att.f.missing'], 'Hidden weight'); // the ruling line "{what}: you set ..." reads this label
});

test('the end-flag lamps have a visible word and keep their aria-label text', () => {
  assert.ok(en['loop.word.answered'].length <= 7 && en['loop.word.round_limit'].length <= 7);
  assert.ok(en['loop.flag.answered'] && en['loop.flag.round_limit']);
});

test('style.css ends with one fix-play-b block', () => {
  const css = readFileSync(new URL('style.css', D), 'utf8');
  assert.equal(css.split('/* fix-play-b */').length, 2);
  assert.ok(css.indexOf('/* fix-play-b */') > css.indexOf('/* fix-play */'));
});
