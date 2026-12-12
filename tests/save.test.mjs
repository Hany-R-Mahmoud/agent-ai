// Save: full PLAN section 4 shape plus seals, round trip, corrupt storage, blocked storage, re-read before write, storage event.
// Written, not run before P4 (PLAN R43). A tiny localStorage stub stands in for the browser.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KEY, BOOK_KEY, bookSaveIssue, chapterStore, readBookSave, writeBookSave, readSave, writeSave, union, isSaved, onSaveChange } from '../agent-book-game/game/src/save.js';
import { mergeBook } from '../agent-book-game/game/src/seq/transfer.js';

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
  assert.deepEqual(JSON.parse(store.get(BOOK_KEY)), { v: 2, chapters: { ch2: full } });
});

test('invalid legacy records read as blank and the next write preserves them', () => {
  store.set(KEY, '{not json');
  assert.deepEqual(readSave(), blank);
  store.set(KEY, JSON.stringify({ v: 2, done: ['S001'] }));
  assert.deepEqual(readSave(), blank); // unknown version
  store.set(KEY, 'null');
  assert.deepEqual(readSave(), blank);
  assert.equal(writeSave((s) => ({ ...s, done: ['S001'] })), true);
  assert.deepEqual(readSave().done, ['S001']);
  assert.equal(store.get(KEY), 'null');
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
  store.set(BOOK_KEY, JSON.stringify({ v: 2, chapters: { ch2: { ...blank, done: ['S001', 'S002'] }, ch9: blank } })); // another tab finished S002
  writeSave((cur) => ({ ...cur, done: union(cur.done, ['S003']) }));
  assert.deepEqual(readSave().done, ['S001', 'S002', 'S003']);
  assert.deepEqual(readBookSave().chapters.ch9, blank);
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
  fire(BOOK_KEY);
  fire(null);
  assert.deepEqual(seen, [['S001'], ['S001'], ['S001']]);
  stop();
  assert.equal(handlers.size, 0);
});

test('legacy resume migrates on the next successful write, preserving both keys', () => {
  const raw = readFileSync(new URL('./fixtures/legacy-ch2-save.json', import.meta.url), 'utf8');
  const legacy = JSON.parse(raw);
  store.set(KEY, raw);
  assert.deepEqual(readBookSave(), { v: 2, chapters: { ch2: legacy } });
  assert.equal(store.has(BOOK_KEY), false);
  assert.equal(chapterStore('ch1').writeSave((save) => save), true);
  assert.deepEqual(JSON.parse(store.get(BOOK_KEY)).chapters, { ch2: legacy, ch1: blank });
  assert.equal(store.get(KEY), raw);
});

test('corrupt v2 falls back and is retained until explicit replacement', () => {
  store.set(KEY, '{"v":1}');
  store.set(BOOK_KEY, 'broken');
  assert.deepEqual(readBookSave().chapters, { ch2: blank });
  assert.equal(bookSaveIssue(), 'corrupt');
  assert.equal(writeSave(() => blank), false);
  assert.equal(store.get(BOOK_KEY), 'broken');
  assert.equal(writeBookSave((book) => book, { replaceCorrupt: true }), true);
  assert.equal(bookSaveIssue(), null);
});

test('future saves are read-only even during explicit recovery', () => {
  const raw = '{"v":3,"chapters":{}}';
  store.set(BOOK_KEY, raw);
  assert.deepEqual(readBookSave().chapters, {});
  assert.equal(bookSaveIssue(), 'future');
  assert.equal(isSaved(), false);
  assert.equal(writeBookSave(() => assert.fail('called updater'), { replaceCorrupt: true }), false);
  assert.equal(store.get(BOOK_KEY), raw);
});

test('absent storage gives a sparse blank book and an unsaved write', () => {
  globalThis.localStorage = null;
  assert.deepEqual(readBookSave(), { v: 2, chapters: {} });
  assert.equal(writeSave(() => blank), false);
  assert.equal(isSaved(), false);
});

test('an invalid import leaves the stored book untouched', () => {
  const raw = '{"v":2,"chapters":{"ch2":{"v":1}}}';
  store.set(BOOK_KEY, raw);
  const invalid = { v: 2, chapters: { ch1: { done: [], best: {}, answers: {} }, ch2: { done: [1] } } };
  assert.equal(writeBookSave((book) => mergeBook(book, invalid)), false);
  assert.equal(store.get(BOOK_KEY), raw);
});

test('scratch isolates each game instance and leaves storage untouched', () => {
  const game = chapterStore('ch2');
  game.scratch(true, { ...blank, at: { ...blank.at, stars: [2] } });
  game.readSave().at.stars.push(1);
  game.writeSave((save) => ({ ...save, done: ['S002'] }));
  assert.deepEqual(game.readSave().at.stars, [2]);
  assert.equal(game.isScratch(), true);
  assert.equal(game.isSaved(), true);
  assert.deepEqual(readSave(), blank);
  assert.equal(store.size, 0);
  game.scratch(false);
  assert.deepEqual(game.readSave(), blank);
});
