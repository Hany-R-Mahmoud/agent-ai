// Pet-shop bench plugin: key moves check against K39 and K40 for every case.
// The chapter loader resolves the shared wall before the bench receives its case.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import plugin from '../agent-book-game/game/src/ui/benches/pet-shop.js';
import * as fam from '../agent-book-game/game/src/engine/families/pet-shop.js';
import { loadChapter } from '../agent-book-game/game/src/seq/chapter.js';

const data = (f) => JSON.parse(fs.readFileSync(new URL(`../agent-book-game/game/data/ch2/${f}`, import.meta.url), 'utf8'));
const wall = data('cases/petshop-cages.json').cages;
const cases = data('cases/pet-shop.json').cases.map((c) => ({ ...c, cages: wall }));
const ctxOf = (c) => ({ case: c, build: plugin.init(c), held: null, fam });
const dialTo = (ctx, f, n) => { for (let i = 0; i < Math.floor(n / 5); i++) plugin.act(ctx, `dial:${f}:5`); for (let i = 0; i < n % 5; i++) plugin.act(ctx, `dial:${f}:1`); };

function playKey(c) {
  const ctx = ctxOf(c);
  const key = fam.solve(c);
  const k = fam.kind(c);
  if (k === 'events') {
    c.events.forEach((_, i) => plugin.act(ctx, `apply:${i}`));
    dialTo(ctx, 'black', key.totals.black);
    dialTo(ctx, 'white', key.totals.white);
  } else {
    plugin.act(ctx, 'pick:runner');
    plugin.act(ctx, `route:${key.route}`);
    if (k === 'single') { plugin.act(ctx, `pick:${key.answer}`); plugin.act(ctx, 'put:answer'); }
    else if (k === 'count') { dialTo(ctx, 'black', key.answer.black); dialTo(ctx, 'white', key.answer.white); }
    else dialTo(ctx, 'count', key.answer);
  }
  return ctx;
}

test('the key build placed by moves checks ok on all eight cases', () => {
  for (const c of cases) assert.equal(fam.check(c, plugin.engineBuild(playKey(c))).ok, true, c.id);
});

test('the chapter loader fetches the shared wall once and gives each pet-shop case its cages', async (t) => {
  const base = 'test/chapter/';
  const fetch = t.mock.method(globalThis, 'fetch', async (url) => ({
    ok: true,
    json: async () => data(url.slice(base.length)),
  }));
  const chapter = await loadChapter(base);
  const loaded = await chapter.cases('pet-shop');
  assert.deepEqual(loaded.cases, cases);
  assert.equal(fetch.mock.calls.filter(({ arguments: [url] }) => url === base + 'cases/petshop-cages.json').length, 1);
});

test('nothing is placed at the start: every field is unset, so the case is wrong', () => {
  for (const c of cases) {
    const ctx = ctxOf(c);
    assert.equal(fam.check(c, plugin.engineBuild(ctx)).ok, false, c.id);
    assert.deepEqual(plugin.tags(ctx, 'send'), [], c.id);
  }
});

test('a drop moves the arrangement, picking only holds', () => {
  const ctx = ctxOf(cases[0]);
  assert.equal(plugin.act(ctx, 'pick:runner'), 'same');
  assert.equal(plugin.act(ctx, 'route:record_index'), true);
  assert.equal(ctx.held, null);
  plugin.act(ctx, 'pick:runner');
  assert.equal(plugin.act(ctx, 'route:record_index'), 'same');
  assert.equal(plugin.act(ctx, 'nonsense'), false);
});

test('tags: the key route follows K39, the wall for a cage lookup does not still follow; apply follows K40 and a recount violates it', () => {
  const single = ctxOf(cases[0]);
  plugin.act(single, 'pick:runner');
  assert.deepEqual(plugin.tags(single, 'route:record_index'), ['K39:follow']);
  assert.deepEqual(plugin.tags(single, 'route:raw_records'), ['K39:violate']);
  const ev = ctxOf(cases.find((c) => c.id === 'pet-events-three-events'));
  assert.deepEqual(plugin.tags(ev, 'recount'), ['K40:violate']);
  ev.build.applied = [true, true, true];
  assert.deepEqual(plugin.tags(ev, 'send'), ['K40:follow']);
});
