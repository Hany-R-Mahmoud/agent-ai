# Worker notes: eng-cost-prefix (Spec 3-5, engines `prefix-cache` and `cache-cost`)

Status: done. Engines only, no UI. Not committed. `engine/index.js` is not edited: the lead registers `'prefix-cache'` and `'cache-cost'` (`import * as prefixCache from './families/prefix-cache.js'`, same for cache-cost). `tools/check-engine.mjs` runs both families as is.

## Files
- `agent-book-game/game/src/engine/families/prefix-cache.js`: `solve`, `generate`, `ruling`, `consequence`, `check`, `applyBuild`, `refusal`, `actionTags`, plus helpers `boundaries(c)` (token offsets of the new strip's block boundaries, where the scissors snap) and `ruleOf(c)` (K12/K13/K14/K15/K28/K16 behind a case).
- `agent-book-game/game/src/engine/families/cache-cost.js`: `solve`, `generate`, `ruling`, `consequence`, `check`, `actionTags`, plus helper `price(c, stamps)` (the till for any stamp mix). No `refusal`: the bench has three probes, no what-if.
- `tests/prefix-cache.test.mjs`, `tests/cache-cost.test.mjs` (written, not run; `tools/check.mjs` parses them).

## Checks (logs `BF/.logs/eng-cost-prefix-<family>.log`)
- `check-engine.mjs prefix-cache`: answer keys 10/10, oracle seeds 600/600 (tags prefix, tool-loading, kv-work), seed checks ok, 0 mismatches.
- `check-engine.mjs cache-cost`: answer keys 4/4, oracle seeds 200/200, seed checks ok, 0 mismatches.
- `tools/check.mjs`: checked 28 files, 0 failed.
- cache-cost `total` is a float sum. The oracle runs on Python 3.15, whose `sum()` of floats is compensated (Neumaier); the engine's `pySum` repeats those steps so totals match to the last digit. An oracle on Python before 3.12 could differ in the last digit on non-integer totals.

## prefix-cache bench contract (S019 kv-work, S020 prefix, S040 tool-loading)
Strip cases (`previous`, `next`, `blockSize` 1): **build `{seam}`** = token offset of the scissors on the new strip, an integer at a block boundary (`boundaries(c)`). `check` derives reused = seam minus seam mod blockSize, recomputed = total minus reused, and compares all four answer fields; `check(...).fields` says which are right, `.placed` is the player's own four numbers (the ruling's number for a wrong seam). A missing or out-of-range seam is wrong.
kv-work cases (`positions`): **build `{withoutCache, withCache}`**, the two dials (integers; unset is wrong, never default to 0).
- Moves: drag the scissors to a boundary (place/drag); set two dial tiles (place). What-if build adds `copy`.
- What-if (one lamp, UI keeps the lamp rules): strip: `copy` = the new strip altered by one or two moves (edit = bump a block's `version`, reorder = swap two blocks, drop, append/insert a block; blocks are `{id, version, tokens}`); kv-work: `copy` = another position count. `refusal(c, {copy})` -> `'invalid'` (not blocks / not an integer 1 to 100000), `'same'` (equal to the real strip, or the real count), `'near'` (kv-work only: fewer than three positions from the real count, per the concept), else `null`. `consequence(c, {copy})` -> `{refused}` or the copy's own numbers: strip `{firstChangeAtToken, reusedTokens, recomputedTokens, newRequestTokens, matchedBlocks}` (`matchedBlocks` = amber frames, the rest red); kv-work `{positions, withoutCache, withCache}`. `consequence(c, {seam})` (no copy) -> the player's own four numbers, or `null`.
- Tags: `K12:follow|violate` (edit of an early field), `K13` (time stamp at the front, or appended), `K14` (reorder), `K15` (dropped/window), `K28` (tag `tool-loading`), `K16` (kv-work); `ruleOf(c)` picks it from the case. follow = right seam or both dials; violate = seam after the first change ("only the changed block is recomputed"), or `withoutCache` = N squared. A seam too early gives no tag.
- First pass: S019 `kv-work-4`, `kv-work-100`; S020 `cache-time-in-system`, `cache-tools-reordered`, `cache-balance-in-first-message`; S040 `cache-tool-appended-in-session`, `cache-tool-added-to-front-set` (from `game/data/ch2/first-pass.json`).
- Generator: ids `prefix-cache-s<seed>-<tag>`; tags `prefix`, `tool-loading`, `kv-work` (default `prefix`). Odd seed: `prefix` = change at the front (nothing reused) or none (all old tokens reused); `tool-loading` = an early insert on a tiny history (costs little) or an append after a 3,000 to 5,000 token history; `kv-work` = N 50 to 150. Even seed: a plain draw (where front/middle/end/none, kind edit/reorder/drop/append, blocks 10 to 5,000 tokens, a new user block always added at the end). `rules` = `['K12', <cause rule>]` for strips, `['K16']` for kv-work.

## cache-cost bench contract (S023)
**Build `{stamps}`**: an array with one stamp per request in time order, each `'write' | 'read' | 'plain'` (three wax stamps; unset slots count as plain in pricing and as wrong in `check`).
- Moves: drag a stamp onto a request (place). The three probes are `consequence(c, build)`.
- `consequence(c, {stamps})` -> `{perRequest:[{minute, prefix, cost}], total, noCacheTotal, saved, misses, unstamped}`: the till for the stamps as they stand (plain = prefix + new tokens; write = write price, starts the time to live; read = read price while a stored prefix is live, otherwise a miss that pays the write price and writes again; a write stamp while a prefix is live pays the write again). `misses` lists read stamps that found no stored prefix. It never shows the key. `null` when `stamps` is absent. `price(c, stamps)` is the same with a `live` array.
- `check(c, {stamps})` -> `{ok, answer, fields:{stamps:[bool...]}, built}`: ok when every stamp equals the oracle's kind for that request; `built` is the player's till for the ruling.
- Tags: `K18:violate` = a read stamp where no stored prefix is live (first request, or after the time to live); `K19:violate` = a write stamp where one is live; `K18:follow` and `K19:follow` together when the build equals the key.
- First pass: `cost-five-in-ttl`, `cost-single-request`, `cost-gap-over-ttl`.
- Generator: ids `cache-cost-s<seed>-<tag>`, tag default `cache-cost`; read factor 0.1, write factor 1.25, 1.5 or 2.0, time to live 5 or 60, prefix 1,000 to 50,000 (steps of 100), 100 to 500 new tokens, 1 to 6 requests. Odd seed: one request, or a gap longer than the time to live before every request (every request pays the write, saved is negative). Even seed: a plain draw. No request is placed exactly `ttl` minutes after the write.

## Open issues for the lead
1. cache-cost key against the concept and `knowledge.json`: `data/expected/cache-cost.json` has `cost-single-request` as `write` (total 13,000, saved -2,500). `knowledge.json` K19 says a plain stamp there gives `ok:true` and the concept's twist says "plain is right". The data cannot support both. My default follows PLAN section 4 and the key: `check` is ok only when the stamps equal the oracle's kinds, so plain on a one-use prefix is wrong and the ruling's till shows the net loss. If plain should win there, `check` needs a rule the oracle does not have ("plain when the key's `saved` is negative"); say so and it is a few lines.
2. Prefix what-if can leak: a copy that changes a block after the first change has the same four numbers as the real strip, so the lane would show the real answer. The engine refuses only the identical strip (the brief's rule). A stricter `refusal` ('same' when `solve(copy)` equals `solve(c)`) is one line.
3. kv-work is not named by `replay` (only block changes are); the generator varies N only (odd seeds large, N 50 to 150, so N squared tempts).
4. The prefix `blockSize` is always 1 in generated cases (the data's and the oracle's block size); K12's `boundaryNote` says real services differ.
5. `ruling` uses the case's `rules`; data strip cases list all five (K12 to K15, K28), so the ruling slip names five rules for them. `rules` needs K12 to K16, K18, K19, K28 with ranges (greybox.json lacks them).
6. A kv-work what-if lane has no upper bound in the UI sense; the engine accepts 1 to 100000.
