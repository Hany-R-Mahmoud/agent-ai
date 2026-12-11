// Engine contract generate(seed, kind, variant): kind = the step's `tag` in steps.json, variant = 'review' | 'retry' | undefined.
// For every challenge step, retry and review draws come out as the step's own case kind (seeds 1 to 6); a retry is never a counter-case. Written, not run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const steps = JSON.parse(readFileSync(join(bf, 'agent-book-game/game/data/ch2/steps.json'), 'utf8')).filter((s) => s.type === 'challenge');
const engines = {};
for (const family of new Set(steps.map((s) => s.family))) engines[family] = await import(`../agent-book-game/game/src/engine/families/${family}.js`);
const noId = ({ id, ...rest }) => rest;

for (const st of steps) {
  test(`${st.step} (${st.family}/${st.tag ?? 'default'}): retry and review draws are the step's kind; a retry is never a counter-case`, () => {
    const { generate } = engines[st.family];
    for (let seed = 1; seed <= 6; seed++) {
      const kind = st.tag ?? generate(seed).tag; // a step with no tag draws the engine's default kind
      const retry = generate(seed, st.tag, 'retry');
      const review = generate(seed, st.tag, 'review');
      assert.equal(retry.tag, kind, `retry seed ${seed}`);
      assert.equal(review.tag, kind, `review seed ${seed}`);
      assert.match(retry.id, /-retry$/);
      assert.match(review.id, /-review$/);
      if (seed % 2 === 0) assert.deepEqual(noId(retry), noId(review), `even seed ${seed}: a plain draw in both variants`);
    }
    // an odd seed is the counter-case in a review only; a plain draw may still match it by chance, so look at 20 odd seeds, not one
    const odds = Array.from({ length: 20 }, (_, i) => 2 * i + 1);
    assert.ok(odds.some((seed) => !isDeepStrictEqual(noId(generate(seed, st.tag, 'retry')), noId(generate(seed, st.tag, 'review')))), 'a retry on an odd seed must not be the counter-case');
  });
}
