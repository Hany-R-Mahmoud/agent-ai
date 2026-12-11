// Sequence: unlock order, labs, room lamps, chapter complete, derived points and badges, on the built steps.json.
// Written, not run before P4 (PLAN R43). Needs `node tools/build-data.mjs` to have been run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { nextRequired, isOpen, roomOf, roomLit, chapterComplete, points, badges } from '../agent-book-game/game/src/seq/sequence.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const steps = JSON.parse(readFileSync(join(bf, 'agent-book-game/game/data/ch2/steps.json'), 'utf8'));
const requiredBefore = (id) => steps.slice(0, steps.findIndex((s) => s.step === id)).filter((s) => s.required).map((s) => s.step);
const allRequired = steps.filter((s) => s.required).map((s) => s.step);

test('the data has 83 steps, 73 required', () => {
  assert.equal(steps.length, 83);
  assert.equal(allRequired.length, 73);
});

test('at the start S001 is open and S002 is closed', () => {
  assert.equal(nextRequired(steps, []), 'S001');
  assert.equal(isOpen(steps, [], 'S001'), true);
  assert.equal(isOpen(steps, [], 'S002'), false);
  assert.equal(isOpen(steps, ['S001'], 'S002'), true);
});

test('a step opens only when every required step before it is done', () => {
  assert.equal(isOpen(steps, requiredBefore('S009').slice(1), 'S009'), false); // S001 missing
  assert.equal(isOpen(steps, requiredBefore('S009'), 'S009'), true);
  assert.equal(isOpen(steps, requiredBefore('S009'), 'S010'), false);
  assert.equal(isOpen(steps, ['nope'], 'nope'), false); // unknown id
});

test('a finished step stays open', () => {
  assert.equal(isOpen(steps, ['S005'], 'S005'), true);
});

test('lab S011 opens with S010 and never blocks S012', () => {
  const upToS009 = requiredBefore('S010');
  assert.equal(isOpen(steps, upToS009, 'S010'), true);
  assert.equal(isOpen(steps, upToS009, 'S011'), true);
  assert.equal(isOpen(steps, upToS009, 'S012'), false); // S010 itself is not done yet
  assert.equal(isOpen(steps, requiredBefore('S009'), 'S011'), false); // S010 still closed
  const upToS010 = [...upToS009, 'S010'];
  assert.equal(isOpen(steps, upToS010, 'S012'), true); // S011 not done, still open
  assert.equal(nextRequired(steps, upToS010), 'S012');
});

test('two labs in a row (S051, S052) open with S050', () => {
  const before = requiredBefore('S051'); // ends with S050
  assert.equal(isOpen(steps, before, 'S051'), true);
  assert.equal(isOpen(steps, before, 'S052'), true);
  assert.equal(isOpen(steps, before.slice(0, -1), 'S052'), true); // S050 open, not done: its labs are open too
  assert.equal(isOpen(steps, before.slice(0, -2), 'S052'), false); // S050 itself still closed
});

test('roomOf and roomLit (labs never count)', () => {
  assert.equal(roomOf(steps, 'S011'), 'api');
  assert.equal(roomOf(steps, 'S075'), 'close');
  assert.equal(roomOf(steps, 'S999'), null);
  assert.equal(roomLit(steps, ['S001'], 'entry'), false);
  assert.equal(roomLit(steps, ['S001', 'S002'], 'entry'), true);
  const api = steps.filter((s) => s.room === 'api' && s.required).map((s) => s.step);
  assert.equal(roomLit(steps, api, 'api'), true); // S011 (lab) not done
  assert.equal(roomLit(steps, api.slice(1), 'api'), false);
  assert.equal(roomLit(steps, allRequired, 'nowhere'), false);
});

test('the chapter is complete only when all 73 required steps are done', () => {
  assert.equal(chapterComplete(steps, []), false);
  assert.equal(chapterComplete(steps, allRequired.slice(0, 72)), false);
  assert.equal(chapterComplete(steps, new Set(allRequired)), true);
  assert.equal(nextRequired(steps, allRequired), null);
});

test('points are derived: reading once, a challenge once, an answer of 20 code points once, a lab none', () => {
  const save = { done: ['S001', 'S002', 'S007', 'S007'], answers: {}, labs: ['S011'] };
  assert.equal(points(steps, save), 3);
  assert.equal(points(steps, { ...save, done: ['S001', 'S011'] }), 1); // a lab id in done gives no points
  assert.equal(points(steps, { ...save, answers: { Q1: 'x'.repeat(19) } }), 3);
  assert.equal(points(steps, { ...save, answers: { Q1: 'x'.repeat(20) } }), 4);
  assert.equal(points(steps, { ...save, answers: { Q1: '😀'.repeat(19) } }), 3); // 19 code points, 38 UTF-16 units
  assert.equal(points(steps, { ...save, answers: { Q1: '😀'.repeat(20), Q2: 'y'.repeat(30), Q99: 'z'.repeat(30) } }), 5); // Q99 is no question
  assert.equal(points(steps, { done: allRequired, answers: {}, labs: [] }), 41 + 23);
});

test('badges are the marked labs, in step order', () => {
  assert.deepEqual(badges(steps, { labs: ['S013', 'S011', 'S001'] }), ['S011', 'S013']);
  assert.deepEqual(badges(steps, { labs: [] }), []);
});
