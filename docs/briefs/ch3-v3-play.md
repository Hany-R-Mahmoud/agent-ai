# Brief: Chapter 3 variety, part 2: play, fix, and the pet-shop clip (id `ch3-v3-play`)

BF main checkout, alone. Shared rules: `docs/briefs/ch1-common.md` (test limits, notes, no commits). Part 1 (`docs/briefs/ch3-v2-build.md`, commit "Chapter 3 variety (U36), part 1") built the `rank-list` family, the `compression` modes `chunk-overlap` and `chunk-prefix`, the `prompt-rules` mode `knowledge-review` and the authored replays. Its checks pass: build-data 0 problems, oracle 190/190 (ch3 20/20), check 87/0, 43 focused tests, spec lint. Its worker stopped before any browser play.

## 1. Play (brief `ch3-v2-build.md` item 7)

At 390×844 and 1280×800, with the test hooks: C3-S027 (`rank-list`), both `compression` steps, the `prompt-rules` step, both `pet-shop` steps (the challenge table is in the Chapter 3 package `STAGE-A-REPORT.md`; step IDs also in `data/ch3/coverage-map.json`). For each: one wrong Send, then right; replay once. Keyboard-only once for `rank-list` (move items, Send). Then one Chapter 2 `compression` bench and one Chapter 2 `prompt-rules` bench at both sizes. Fix what breaks, one round per problem. Screenshots `/private/tmp/codex-debug-screenshots/ch3-v3/`, one before and one after per bench and size.

## 2. `i18n` clip on the Chapter 2 `pet-shop` bench

From `agent-book-game/qa/subsets/i18n/verification.json`: desktop step 148 "“White cats” clips, dial:black:-5/-1/1/5 is obstructed"; phone step 148 "“Shelf 7: cages 61 to 70” clips", "“Shelf 8: cages 71 to 80” clips". Fix the layout in `ui/benches/pet-shop.css` (and its `.js` only if needed) so labels show in full and no dial button is covered, at both sizes. Then `npx ga verify agent-book-game --only i18n` once. If it then reports a different bench, fix that one too (one round), and record what remains.

## After

`node tools/build-sw.mjs`, `node tools/check.mjs`, tests for changed files. Update `docs/verify/2026-12-12-ch3.md`, `REPORT.md` "Chapter 3" and `PROGRESS.md` Appendix D (rows D-2x for i18n). Stop every server and browser you started, by PID or `agent-browser close`.

## Reply

12 lines or fewer: benches played (yes or no each, both sizes), problems fixed, `i18n` result line, files changed, still open.
