# Brief: Chapter N Stage E, end-of-chapter checks (id `chN-e1-verify`)

Your call gives N. BF main checkout, alone. Don't change product code except in the one fix round below. A suite that hangs or doesn't run is a Game-Anything problem: record it once with its log. If a shell hook blocks output redirection, save logs from the captured output.

## Run once, in this order (logs `.logs/chN-e1-<name>.log`)

1. `node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`, `python3 oracle/run.py`
2. `node --test --test-concurrency=1 tests/*.test.mjs`
3. `node --test --test-concurrency=1 tests/e2e/*.test.mjs`
4. `npx ga spec-check agent-book-game --lint`
5. `npx ga verify agent-book-game --only launch,restart,input,coreLoop,i18n,onboarding,readability,copy,assets,difficulty` with a 30-minute limit (stop by PID if passed, record HUNG).
6. `npx ga build-id agent-book-game`

Not run, known result: `ux`, `dominance`, `groundTruth` (hang on this game); `anim`, `art`, `world`, `render`, `feel`, `outcome` (fail by design); `spec` (needs an independent full-game review, which runs only when the owner asks; the last one is in `agent-book-game/qa/sessions/`).

## One fix round

Only for product failures (a Chapter N key point or slip too long for `copy`: shorten it; a clip for `i18n`: fix the layout; a failing test or journey caused by Chapter N). Never change book text in `data/*/book/`. Re-run only the command whose inputs changed. What still fails goes in the report.

## Write

1. `docs/verify/<today>-chN.md`: each command, counts or verdict, log path, each failure in one line.
2. `REPORT.md`: a "Chapter N" section like "Chapter 3": what was built (rooms, steps, challenges per family, questions, labs, figures), the results, "Not run: known result", "Known problems" (product or test-tool, with log path), room art placeholders.
3. `PROGRESS.md` Appendix D: one row per open failure group.

## Reply

10 lines or fewer: totals per command, failure groups, fixes made, build id.
