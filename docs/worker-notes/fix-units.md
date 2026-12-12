# fix-units (fix round 1, groups G1 to G5)

Status: PARTIAL. 5 of the 15 failing test files are fixed and pass (32 tests, `BF/.logs/fix-units-done-5.log`); `node tools/check.mjs` clean (75 files, 0 failed). Only test files were changed so far; no `game/` or engine file was touched, so the engine and oracle checks (rows 3a, 3b) are not needed yet. The step cap was reached; the rest goes to a fresh worker.

The verify report lists 17 failing tests in "14 files"; counting the file names it names gives 15 (billing, cache-cost, cache-share, compression-bench, credits, engine-fix-a, offline, prefix-cache-bench, prompt-rules, prompt-rules-bench, reasoning, reasoning-bench, run-loop-bench, status-bar-bench, status-bar-cost-bench).

## Done (decision for each)

| File:line | Decision | Why |
| --- | --- | --- |
| `tests/credits.test.mjs:33` vercel.json | stale test | pack-fix `bd15c94` added the `headers` array. Test now keeps the three old fields and asserts the three header blocks (CSP, nosniff, no-referrer, json and webmanifest content types). |
| `tests/offline.test.mjs:54` stylesheet order | stale test | drag-kit `b5ce914` made `drag.css` the last link. Test now asserts `drag.css` is last and `offline.css` comes after style, tokens, book, question, transfer and every bench sheet. |
| `tests/compression-bench.test.mjs:79` part b | stale test | compression part b (S070, `f271108`) made keep, layer and fact playable (routed to `compression-keep.js`). Test now asserts 7 puts, 12 picks, an unsorted `{actions: {}}` build, a failing check and one K43/K44 ruling line per item. Full cover stays in `compression-keep-bench.test.mjs`. |
| `tests/compression-bench.test.mjs:39` K42 usage | test was wrong from the start (never run, R43) | The answer key (`data/expected/compression.json`, `trig-cumulative-vs-latest`) says `cumulativeTriggers: true`, `latestTriggers: false`. Game and oracle agree; the test built total=hold as the key. Test now uses total:pull, latest:hold as right and total:hold as the K42 trap. No game change. |
| `tests/status-bar-bench.test.mjs:105` part b | stale test | status-bar part b (S061, `d993dde`) gave the cost kind moves. Test asserts `pick:chip` plus 24 dial steps when idle, and three lanes and cancel while the chip is held. |
| `tests/status-bar-bench.test.mjs:77` K36 tag | test was wrong from the start | Case `count-duplicate-notice` (c1, c1, c2, all Xfinity): with c2 still unplaced, an unmerged duplicate reads Xfinity 2, which equals the key, so `check` is ok and the tag is follow. The key is the board, so the engine is right. Test now places c2 first (board reads 3, key 2: `K36:violate`) and then expects follow for `merge:0`. Observation for the lead: a half-placed build can read ok by coincidence; fixing that would mean comparing dockets, not the board, which the answer key does not ask for. |
| `tests/status-bar-cost-bench.test.mjs:47` key build | test helper bug | `setDial` never took a step size off `whole` (8,100 stepped 8 x 1k then 81 x 100), and it never set a 0 answer (R = 0). Fixed in the helper only; assertions unchanged. |

## Remaining (not started)

Use the log `BF/.logs/verify-1-unit.log` (search for the test name) for the error text. G3 is one root cause to find first.

- G3 `tests/reasoning.test.mjs:156`, `tests/cache-share.test.mjs:125`, `tests/reasoning-bench.test.mjs:106`, `tests/engine-fix-a.test.mjs:84`: `refusal()` in `game/src/engine/families/reasoning.js` (and cache-share, attention) returns `same`. Engine commit `d90f27a` "refusals compare consequences (E-04, E-05, E-07)" changed this on purpose, so the four tests are probably stale; confirm against `docs/PLAN.md` section 4 and `data/expected/`. A what-if on a copy that yields the same consequence as the case (E-04/E-05) is refused as `same`; check that `{copy:{removed:['T3','T4']}}` really equals the case consequence. Decide per test, cite `d90f27a`.
- G4 `tests/cache-cost.test.mjs:64` (K18/K19 returns undefined, expected `[2]`; see domain-fix `18bea36` "cache-cost first-write line"), `tests/prompt-rules.test.mjs:71` (domain-fix `18bea36`: "prompt-rules untouched tray loses"; bench-fix `48f4251` added the `touched` flag and `none:apply`), `tests/billing.test.mjs:62` (odd-seed kind order is avoided, between, boundary, phone; check the engine key in `data/expected/billing.json` and the oracle, rows 3a and 3b, before choosing).
- G5 `tests/prefix-cache-bench.test.mjs:53` (3 !== 2, S020 undo op in `48f4251`), `tests/prompt-rules-bench.test.mjs:29` (undefined, `none:apply` in `48f4251`), `tests/run-loop-bench.test.mjs:43` (undefined !== 1; `run-loop.js` belongs to fix-play: put any change under "For fix-play" below, do not edit it).
- After each fix run that file once with `node --test <file>` to `BF/.logs/fix-units-<file>.log`. If `game/src/engine/**` changes, run `node tools/check-engine.mjs <family>` for each changed family and `python3 oracle/run.py`. Finish with `node tools/check.mjs`.

## For fix-play

Nothing yet (`messages.js` and `run-loop.js` not examined).
