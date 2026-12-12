# Runbook: close the Chapter 2 demo

Owner decision, 2026-12-12: close the demo with the fewest steps. This file replaces Stage B (B2 to B5) of `docs/runbook-remaining.md`. Write your report in `docs/close-demo-report.md` after every step.

BF = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`
WT = `/Users/hanyramadan/.t3/worktrees/agent-book-game/t3-9eef6765-c15cad1d833003fe` (branch `t3/gate4-harness-r1`, based on `a7c7fdc`)

## Rules

1. Do the work yourself in this session. No subagents, no other providers, no `ga session --run`.
2. Every test command runs once, unless its inputs changed after the run. Send long output to `BF/.logs/close-<name>.log` and read only the tail or a grep for failures.
3. No new review rounds. `review`, `art-review` and `blind` are not re-run. Their last results stay in `REPORT.md` as known problems, marked "not re-run, owner decision 2026-12-12".
4. No fix rounds. If a check fails, record it as a known problem and go on. The one exception is a failure in step C2's unit tests, which decides the merge.
5. A suite that hangs or does not run (HUNG, NOT_RUN) is a test-tool problem. Record it once. Do not change game code to satisfy it.
6. Local commits only on `main`. No push, deploy or publish. Never `pkill` or `killall`. Do not delete worktrees or branches.
7. Simple single commands with absolute paths. No `cd … &&`, loops or `$(…)`.

## Steps

C1. Preflight. In BF: `git status --short`, `git log -1 --format='%h %s'`, `git worktree list`. Expect HEAD `a7c7fdc` and only `docs/run-report.md`, `docs/runbook-close-demo.md` and `docs/close-demo-report.md` changed. Commit those three: `docs: Codex run report and close-demo runbook`.

C2. Harness changes in WT (28 modified files and `tests/gate4-harness.test.mjs`).
1. In WT run `node tools/check.mjs` and `node --test --test-concurrency=1 tests/*.test.mjs`, each once, to `.logs/close-wt-*.log` in BF.
2. Both pass: in WT, `git add -A` except `node_modules` and `agent-book-game/qa/subsets/`, commit `Gate 4 harness round 1: adapter, controls, animation cases, bench layouts`. In BF, `git merge --no-ff t3/gate4-harness-r1`. Conflicts in `agent-book-game/game/sw.js` or other generated files: take either side, then regenerate with `node tools/build-data.mjs` and `node tools/build-sw.mjs`.
3. Either fails: do not merge. Record the failing tests and leave WT as it is.

C3. One final check on `main`, each command once, output to `.logs/close-final-*.log`:
1. `node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`
2. `node --test --test-concurrency=1 tests/*.test.mjs`
3. `node --test --test-concurrency=1 tests/e2e/*.test.mjs`
4. `npx ga spec-check agent-book-game --lint`
5. `npx ga verify agent-book-game` with a 25-minute limit (run it in the background and stop it by its PID if it passes the limit). Record each suite as PASS, FAIL, HUNG or NOT_RUN.
Commit regenerated files if they changed: `Regenerate data and service worker for the demo close`.

C4. Update `REPORT.md`.
1. Count the deferred blockers: every check in C3 that is not PASS, plus `review`, `art-review` and `blind` (stale, FAIL). First line: `Done with deferred blockers: N` with that count.
2. Add a section `## Gate 4 repairs`: one line per merged group with its commit (reading `d403a3f`, rooms `e2c68ca`, benches and modal `e014989`, engine `c1fd231`, delegation `a7c7fdc`, and harness from C2 if merged).
3. Update the checks table with the C3 results. Keep the rest.
4. Copy the blocker list into `PROGRESS.md` `## Appendix D — Deferred blockers`, one line each with its log path.

C5. Update `PROGRESS.md` `## Next`: "Chapter 2 demo closed on <date>. Next: chapter pipeline and new rules (owner)." Remove any `Waiting on owner:` line.

C6. Append `## This build` to the end of `AGENTS.md`, 30 lines or fewer: how to run (`npx ga serve agent-book-game`), the folder map, which parts are reusable for later chapters (step machine, paged reading, save and transfer code, style, harness adapter, bench plugins), and a pointer to `REPORT.md` for known problems. Do not change the rest of `AGENTS.md`.

C7. Finish. Commit everything, then run `python3 /Users/hanyramadan/.claude/skills/orchestrator-workflow/scripts/owf.py status "<BF>"` and paste its line into the report. Last commit subject: `FINISHED`. `git status --short` must be empty.

Not your job: the leftover worktrees, the orchestrator skill, project rules, new chapters.
