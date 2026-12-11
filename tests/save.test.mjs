// Save: full PLAN section 4 shape plus seals, round trip, corrupt storage, blocked storage, re-read before write, storage event.
// Written, not run before P4 (PLAN R43). A tiny localStorage stub stands in for the browser.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { KEY, readSave, writeSave, union, isSaved, onSaveChange } from '../agent-book-game/game/src/save.js';

let store;
const stub = (over = {}) => {
  store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => void store.set(k, String(v)),
    ...over,
  };
};
beforeEach(() => stub());
afterEach(() => {
  delete globalThis.localStorage;
  delete globalThis.window;
});

const blank = { v: 1, done: [], best: {}, answers: {}, at: { step: null, block: 0 }, reads: {}, reviews: {}, labs: [], seals: {} };

test('an empty store reads as a blank save with every field', () => {
  assert.deepEqual(readSave(), blank);
});

test('round trip keeps every field, seals included', () => {
  const full = {
    v: 1, done: ['S001', 'S007'], best: { messages: 3, 'run-loop': 2 }, answers: { Q1: 'my answer ✓' },
    at: { step: 'S007', block: 4 }, reads: { intro: 2 }, reviews: { S007: 1 }, labs: ['S011'], seals: { messages: 1 },
  };
  assert.equal(writeSave(() => full), true);
  assert.equal(isSaved(), true);
  assert.deepEqual(readSave(), full);
  assert.deepEqual(JSON.parse(store.get(KEY)), full);
});

test('corrupt storage reads as blank and the next write replaces it', () => {
  store.set(KEY, '{not json');
  assert.deepEqual(readSave(), blank);
  assert.equal(writeSave((s) => ({ ...s, done: ['S001'] })), true);
  assert.deepEqual(readSave().done, ['S001']);
  store.set(KEY, JSON.stringify({ v: 2, done: ['S001'] }));
  assert.deepEqual(readSave(), blank); // unknown version
  store.set(KEY, 'null');
  assert.deepEqual(readSave(), blank);
});

test('wrong-typed fields are dropped one by one, the rest survives', () => {
  store.set(KEY, JSON.stringify({ v: 1, done: ['S002', 7, 'S001'], best: { a: 3, b: 'x', c: 1.5 }, answers: { Q1: 5, Q2: 'ok' }, at: 'S1', reads: [], labs: 'S011', seals: { messages: 2 } }));
  assert.deepEqual(readSave(), { ...blank, done: ['S001', 'S002'], best: { a: 3 }, answers: { Q2: 'ok' }, seals: { messages: 2 } });
});

test('blocked storage: read gives blank, write returns false, isSaved goes false then recovers', () => {
  const boom = () => { throw new Error('SecurityError'); };
  stub({ getItem: boom, setItem: boom });
  assert.deepEqual(readSave(), blank);
  assert.equal(isSaved(), false);
  assert.equal(writeSave((s) => s), false);
  stub();
  assert.equal(writeSave((s) => ({ ...s, done: ['S001'] })), true);
  assert.equal(isSaved(), true);
});

test('quota error on write returns false and keeps the old value', () => {
  writeSave((s) => ({ ...s, done: ['S001'] }));
  stub({ setItem: () => { throw new Error('QuotaExceededError'); } });
  store.set(KEY, JSON.stringify({ ...blank, done: ['S001'] }));
  assert.equal(writeSave((s) => ({ ...s, done: ['S001', 'S002'] })), false);
  assert.deepEqual(readSave().done, ['S001']);
});

test('write re-reads first, so another tab\'s progress is not lost', () => {
  writeSave((s) => ({ ...s, done: ['S001'] }));
  store.set(KEY, JSON.stringify({ ...blank, done: ['S001', 'S002'] })); // another tab finished S002
  writeSave((cur) => ({ ...cur, done: union(cur.done, ['S003']) }));
  assert.deepEqual(readSave().done, ['S001', 'S002', 'S003']);
});

test('union is sorted and unique', () => {
  assert.deepEqual(union(['S002', 'S001'], ['S002', 'S003']), ['S001', 'S002', 'S003']);
});

test('onSaveChange fires for this key and a clear, not for other keys, and stops when told', () => {
  const handlers = new Set();
  globalThis.window = { addEventListener: (_, h) => handlers.add(h), removeEventListener: (_, h) => handlers.delete(h) };
  const seen = [];
  const stop = onSaveChange((s) => seen.push(s.done));
  writeSave((s) => ({ ...s, done: ['S001'] }));
  const fire = (key) => handlers.forEach((h) => h({ key }));
  fire('other');
  assert.equal(seen.length, 0);
  fire(KEY);
  fire(null);
  assert.deepEqual(seen, [['S001'], ['S001']]);
  stop();
  assert.equal(handlers.size, 0);
});
