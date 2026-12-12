# Brief: Chapter 1 Stage E1, end-of-chapter checks (id `ch1-e1-verify`)

Read `docs/briefs/ch1-common.md` (its test limits are lifted here: this is the one end-of-chapter run), `AGENTS.md` "Rules for later chapters" (test budget and the known test-tool behaviour), and `PROGRESS.md` `## Next`.

## Goal

Run every end-of-chapter check once on `main`, record the results, and write the Chapter 1 known-problems list. Don't change product code. A test that hangs or doesn't run is a Game-Anything problem: record it once with its log.

## Run once, in this order (output of each to `.logs/ch1-e1-<name>.log`)

1. `node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`, `python3 oracle/run.py`
2. `node --test --test-concurrency=1 tests/*.test.mjs`
3. `node --test --test-concurrency=1 tests/e2e/*.test.mjs` (all journeys, serially)
4. `npx ga spec-check agent-book-game --lint`
5. `npx ga verify agent-book-game --only <every suite except ux>` (find the suite names in the installed Game-Anything: `npx ga verify --help` or its source). Time limit 30 minutes; if it passes the limit, stop it by PID and record HUNG.
6. Separately: `npx ga verify agent-book-game --only ux` with its own 25-minute limit, same rule.
7. `npx ga build-id agent-book-game`

## Write

1. `docs/verify/2026-12-12-ch1.md`: each command, its pass/fail counts or verdict, the log path, and every failure with its message (one line each).
2. `REPORT.md`: add a "Chapter 1 and the book world" section (keep the Chapter 2 sections as they are): what was built (hall, book save and AB2 code, Chapter 1 with 5 rooms, 40 steps, 9 challenges, 10 questions, 5 labs, owner art), the owner rounds (U24–U34, see `docs/ch1-slice-feedback.md`), the check results from step 1, and "Known problems" with each failure group: what, evidence (log path), and whether it is a product problem or a test-tool problem. Also list the open item U32 (plain hall, deferred by the owner).
3. `PROGRESS.md` Appendix D: one row per open failure group (D-18 onward).

## Reply

12 lines or fewer: totals per command (units, journeys, lint, each verify suite), failure groups with one line each, build id, files written.
