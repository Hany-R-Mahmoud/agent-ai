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

Nothing yet from fix-units. `run-loop.js` was read by fix-units-b: no change needed (see below).

## fix-units-b

Status: DONE. The 10 remaining files pass (logs `BF/.logs/fix-units-b-<file>.log`, all `fail 0`); `node tools/check.mjs` 75 files, 0 failed. Only test files changed: no `game/` or engine file, so the engine and oracle checks were not needed. G3 had no single cause: the reasoning test is stale, the other three fail for three different reasons.

| File:line | Decision | Why |
| --- | --- | --- |
| `tests/reasoning.test.mjs:156` | stale test | `d90f27a` (E-04): `refusal()` compares `solve(copy)` with `solve(c)`. `trim-drop-middle` is allowed:false (key: a gap in the middle), and removing T3,T4 is also a gap, so it is refused `same` (the `engine-fix-b` test line 30 asserts the same for T3 vs T2). Test now asserts refusal `same` and `{refused:'same'}`, and keeps the useful partners: T1,T2,T3 (allowed true) and T1 (allowed true). |
| `tests/cache-share.test.mjs:125` | stale test | `79402bd` (E-03): `refusal()` refuses a copy whose Cache% and Hit% read the same within a tenth. `{requests: 2}` (a blank receipt removed) moves neither gauge. Test asserts `{refused:'same'}` for it and shows the blank-receipt removal beside a moved total (`cachedTokens: 3000, requests: 2` gives 39.6 / 100 / 0). |
| `tests/engine-fix-a.test.mjs:84` | test wrong from the start (never run, R43) | `attention.refusal` keeps the one-row `near` refusal from `142ac31` (`NEAR = 1`; `engine-fix-a.md`: "the old 'near' stays"). The test's matrix copy changed one first-column row and expected null. Test now asserts `near` for that copy and null for a copy two rows apart with another average. No game change. |
| `tests/reasoning-bench.test.mjs:106` | stale test | `de8abcd`: `game.act` answers true for every handled tap, and a plugin 'same' result only keeps the probe slip. Test now checks the slip survives a pin tapped where it already sits, and checks the plugin's own `'same'` through a plugin context. (A second probe is not legal: `maxProbes` and the last-lamp rule, so the slip is kept from the first one.) |
| `tests/cache-cost.test.mjs:64` | stale test | `79402bd` (E-12): the probe no longer lists the faulty stamps, `check().built.misses` keeps them for the ruling (`engine-fix-a` test E-12). Test asserts `misses` is absent from `consequence` and `[2]` on `check(...).built.misses`. The prompt's "domain-fix `18bea36` first-write line" is a different change; it does not affect this test. |
| `tests/prompt-rules.test.mjs:71` | stale test | `18bea36` made an untouched tray lose (the line above it already asserts that); the old line "an unset tray is an empty tray" contradicted it and failed. Replaced by: an untouched tray earns no `follow` tag. Engine `check` has no `touched` field (that flag lives in the bench), `check(file, {})` is false. |
| `tests/billing.test.mjs:62` | test wrong from the start (never run, R43) | The expected list was `['avoided','boundary','between','phone']`, but the test sorts the kinds with `.sort()`, which is alphabetical. All four kinds appear. Expected order fixed; engine and key untouched. |
| `tests/prefix-cache-bench.test.mjs:53` | stale test | `d90f27a` (E-07): a block added at 0 still changes the strip at token 0, like the real strip (`cache-time-in-system`, the time stamp), so the probe is refused `same`, no lamp. Test asserts that, then uses the `undo` tool from `48f4251` (time stamp back to 10:00): `firstChangeAtToken` 6510, one lamp burnt, slip kept by a seam, wiped by a lane edit. |
| `tests/prompt-rules-bench.test.mjs:29` | stale test | `d90f27a` (E-05): rule-scope copies with the real count are refused. The case is a file read (count 1); `copy:kind:modify` also counts 1, so it is refused `same`. Test asserts that, then uses `copy:kind:retry` (file retry applies no card): `{count: 0}`. Rest of the test unchanged. |
| `tests/run-loop-bench.test.mjs:43` | test wrong from the start (never run, R43) | `loop-vancouver` reply 1 has two tags. `less` removes one, and when none is left writes the reply as `'final'` (`run-loop.js` `edit`, unchanged since `9d11104`). The test tapped `less:0` twice and expected one tag left. Test now taps once (one tag), again (`'final'`), and checks the stamped copy behind it keeps two tags. Nothing for fix-play. |

For fix-play: nothing. `run-loop.js` and `messages.js` were not changed.

Observation for the lead: the oracle and answer key never covered refusals (they are game rules), so none of these decisions touched `data/`. Several test files still carry the header "Written, not run (R43)"; the stale-vs-wrong split above is how the first real run exposed them.
