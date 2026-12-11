Goal: P4 full verification, run once on `main` in the build folder, every check logged, one summary. You check and record; you change no game, test or tool file. Sized for about 40 tool calls.

- Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Work in BF itself (no worktree); ports 5466–5467 only (n = 56), each server stopped by its PID. Logs go to `BF/.logs/verify-1-<check>.log`; print only `tail -n 20` or a grep for failures.
- Run in this order, each once, and record PASS or FAIL with counts:
  1. `node BF/tools/check.mjs`; from BF `npx ga spec-check agent-book-game --lint`.
  2. `node --test BF/tests/` limited to the top-level `*.test.mjs` files (list them with Glob, pass them as arguments): unit tests against `data/expected/`.
  3. `node BF/tools/check-engine.mjs` (every family) and `python3 BF/oracle/run.py`.
  4. `node --test` on every file in `BF/tests/e2e/` (journeys J1–J10 at the sizes each file sets).
  5. `node BF/tools/check-pages.mjs` (read its options first) on all 42 units at 390×844 and 1280×800, then 390×664, 844×390 and 360×640; it writes `docs/verify/pages.md`.
  6. Headers and fetches: start `node BF/tools/serve-headers.mjs 5466`; `curl -sI` the entry HTML, one `.json`, the `.webmanifest`, one `.webp`, one font: each header in `BF/vercel.json` present, status 200, `image/*` for images, the right content types.
  7. From BF `npx ga verify agent-book-game` with output to the log; for each failing check only, `npx ga verify agent-book-game --details` (grep that check). Note which failures are owner exceptions: the four `Owner exception to product rule <n>:` rows in `BF/agent-book-game/requirements.json`.
- A journey that times out under load: re-run that file once alone with a longer timeout on the command line (`--test-timeout`); record it, don't edit configs.
- Write `BF/docs/verify/2026-12-11.md`: one table (check, command, result, counts, log path), then each failure group with the failing test or step, size, the error line and the files most likely at fault (from the stack or the selector), grouped so one fix worker can take one group.
- Rules: no git commits; no sub-agents; no edits outside `docs/verify/` and `.logs/`; no `ga shots`, `ga serve`, `ga session`. One simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Stop only a process you started, by PID; never `pkill` or `killall`.
- Report in 15 lines or fewer: each check PASS or FAIL with counts, the failure groups (one line each), timeouts re-run, the report path.
