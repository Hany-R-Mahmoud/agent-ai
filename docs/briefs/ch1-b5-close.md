# Brief: Chapter 1 Stage B5, journeys and Stage B close checks (id `ch1-b5-close`)

Read `docs/briefs/ch1-common.md` first (its test limits are lifted here only as listed below), then `docs/ch1-world-plan.md` "Verification and work split" (the "Journey edits" paragraph), and the notes `docs/worker-notes/ch1-b3a-runtime.md` and `docs/worker-notes/ch1-b3b-hall.md`.

## Goal

The journeys know about the hall and the v2 save, Chapter 2 still plays, and the book hall is proven at 390 and 1280 px.

## Files you own

`tests/e2e/*.test.mjs` and `tests/e2e/fixtures/*` (edit only what the hall or v2 save changed), new `tests/e2e/j11-book-hall.test.mjs`. Product code: none. If a journey shows a product bug, don't fix it; report it with the failing assertion and the file and line you suspect.

## Steps

1. Update `j1`, `j3`, `j6`, `j7`, `j8`, `j9` as the plan says (hall entry, or a seeded legacy Chapter 2 save where the journey needs Chapter 2 access; keep real play). Check `j2`, `j4`, `j5`, `j10` and `reading-r1` inputs; change only what broke.
2. New `j11-book-hall`: plain boot shows the hall with 10 tiles in order; Chapter 1 open, Chapter 2 locked on a fresh device; Chapter 2 open with a seeded legacy v1 save, and that save's progress shows inside Chapter 2; entering Chapter 1 plays its opening; a seeded complete Chapter 1 save makes Chapter 2 open and Chapter 1 "Done"; `AB1` fixture code imports into Chapter 2; layout at 390×844 and 1280×800 has no horizontal scroll and every tile reachable.
3. Run once, in this order, each with output to `.logs/ch1-b5-*.log`:
   1. `node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`
   2. `node --test --test-concurrency=1 tests/*.test.mjs` (all unit tests)
   3. `node --test --test-concurrency=1 tests/e2e/*.test.mjs` (all journeys, serially)
4. One fix round for test-side failures (your files). Re-run only the failing files.
5. Screenshots: hall at 390×844 and 1280×800, Chapter 1 opening, back at the hall after a seeded Chapter 1 end. Save PNGs to `/private/tmp/codex-debug-screenshots/ch1-b5/` (not in the repo) and look at each one; describe what you see in your notes (overlaps, clipped text, empty areas).

## Done when

Unit and journey totals are in your reply (pass/fail counts per suite), every failure is listed with file, assertion and whether it is a test-side or product-side problem, and the screenshot paths with one line each.
