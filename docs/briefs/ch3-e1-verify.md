# Brief: Chapter 3 Stage E, end-of-chapter checks (id `ch3-e1-verify`)

BF main checkout, alone. Don't change product code. A suite that hangs or doesn't run is a Game-Anything problem: record it once with its log. If a shell hook blocks output redirection, save logs from the captured output.

## Run once, in this order (logs `.logs/ch3-e1-<name>.log`)

1. `node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`, `python3 oracle/run.py`
2. `node --test --test-concurrency=1 tests/*.test.mjs`
3. `node --test --test-concurrency=1 tests/e2e/*.test.mjs`
4. `npx ga spec-check agent-book-game --lint`
5. `npx ga verify agent-book-game --only launch,restart,input,coreLoop,i18n,onboarding,readability,copy,assets,difficulty,spec` with a 30-minute limit (stop by PID if passed, record HUNG).
6. `npx ga build-id agent-book-game`

Not run, known result (execution prompt section 2 rule 3): `ux`, `dominance`, `groundTruth` (hang on this game); `anim`, `art`, `world`, `render`, `feel`, `outcome` (fail by design).

## If something fails

One fix round per failure group, only for product failures in Chapter 3 data or code (for example `copy` on Chapter 3 key points or slips: shorten them; never change book text in `data/*/book/`). Re-run only the command whose inputs changed. What still fails goes in the report.

## Write

1. `docs/verify/2026-12-12-ch3.md`: each command, its counts or verdict, log path, each failure in one line.
2. `REPORT.md`: a "Chapter 3" section: what was built (5 rooms, 58 steps, 10 challenges, 9 questions, 14 labs, 15 figures), the results, "Not run: known result" with the list above, and "Known problems" (product or test-tool, with log path), including the room art placeholders.
3. `PROGRESS.md` Appendix D: one row per open failure group.

## Reply

12 lines or fewer: totals per command, failure groups, fixes made, build id.
