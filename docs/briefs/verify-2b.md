Goal: re-check on `main` the parts that changed since run 2 (`fix-look-b`, `fix-play-b`, `fix-onboard`: `style.css`, `messages.js`, `run-loop.js`, `ga-adapter.js`). You check and record; you change no game, test or tool file. Sized for about 30 tool calls.

- Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Work in BF itself (no worktree); port 5495 only (n = 85) if a check needs one you start. Logs go to `BF/.logs/verify-2b-<check>.log`; print only `tail -n 20` or a grep for failures.
- Read first: the table and the `ga verify` lines of `BF/docs/verify/2026-12-12-run2.md` (run 2: commands that worked, what hung). Two review workers run at the same time on ports 5490–5491, in `BF/agent-book-game/qa/sessions/` and `BF/.ga-tmp/ga-blind-*`: don't touch those.
- Run, in this order, each to its own log:
  1. `node BF/tools/check.mjs`.
  2. `node --test` on every top-level `BF/tests/*.test.mjs` file (list them with Glob, pass them as arguments), including the new `BF/tests/fix-play-b.test.mjs`.
  3. `node --test --test-concurrency=1` on the 10 `BF/tests/e2e/j*.test.mjs` files (they use their own ports 5464, 5465, 5470).
  4. From BF, `npx ga verify agent-book-game --only <checks> --details`, one group per command: (a) `onboarding,controls`; (b) `readability`. Start each in the background and note its PID; if a group prints nothing new for 15 minutes, stop it by PID and record it as hung with the last log line.
- A test that times out under load: re-run it once alone with a longer timeout on the command line; record it, don't change the config.
- Note which failures are owner exceptions: the rows in `BF/agent-book-game/requirements.json` that start `Owner exception to product rule <n>:` (R16, R17, R19).
- Append to `BF/docs/verify/2026-12-12-run2.md` a section `## Run 2b (after fix-look-b, fix-play-b, fix-onboard)`: a line per check (PASS with counts, FAIL, NOT_RUN, hung) with its log path, then each failure with the items it names (test names, requirement IDs, texts under 18 px with their screen and size, onboarding action counts) and the files most likely at fault.
- Rules: no git commands; no sub-agents; no edits outside `docs/verify/` and `.logs/` (the tool writes its own `qa/verification.json` and `qa/subsets/`); no `ga shots`, `ga serve`, `ga session`. One simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Stop only a process you started, by PID; never `pkill` or `killall`. To find a PID use `pgrep -f "<pattern>"` (PIDs only); never `pgrep -fl` or `ps e`.
- Report in 10 lines or fewer: each check's result on one line with counts and failing items, hung groups, the report path.
