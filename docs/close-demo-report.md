# Close-demo report

Runner (agent and model): Claude Code (Claude Agent SDK), Sonnet 5.5 (`claude-sonnet-5-5`)

Plan: `docs/runbook-close-demo.md`. A step is DONE only with evidence. The dispatcher re-checks each acceptance line itself.

Statuses: TODO, DOING, DONE, BLOCKED.

| ID | Step | Status | Evidence (command, output tail, paths, commit) | Acceptance (what the dispatcher checks) |
|---|---|---|---|---|
| C1 | Preflight and commit | DONE | HEAD `a7c7fdc` on `main`; status before: ` M docs/run-report.md`, `?? docs/close-demo-report.md`, `?? docs/runbook-close-demo.md`; commit `docs: Codex run report and close-demo runbook` (hash in `git log`) | HEAD started at `a7c7fdc`; one docs commit; `git status` clean |
| C2 | Harness changes | DONE | WT `tools/check.mjs`: "checked 77 files, 0 failed" (`.logs/close-wt-check.log`). WT unit: 428 pass, 0 fail (`.logs/close-wt-unit.log`). WT commit `f9d13e9`; BF merged `--no-ff`, no conflicts. | WT check and unit logs in `.logs/close-wt-*.log`; merged only if both passed; otherwise not merged with failures listed |
| C3 | Final check, once each | DONE | Logs: `.logs/close-final-build.log` (data, sw, check: all exit 0), `-unit.log` (428/428), `-e2e.log` (58/58), `-spec.log` (PASS), `-verify.log` (FAIL, see run log for each suite). Each command run once. No regenerated tracked files, no Regenerate commit. | five logs `.logs/close-final-*.log`; each `ga verify` suite listed with its result; no command run twice without a changed input |
| C4 | `REPORT.md` | DONE | First line `Done with deferred blockers: 16` (14 non-PASS `ga verify` suites i18n, copy, firstlook, blind, ux, anim, art, world, life, outcome, difficulty, dominance, groundTruth, spec, plus stale review and art-review; `blind` counted once). `## Gate 4 repairs` added with `d403a3f`, `e2c68ca`, `e014989`, `c1fd231`, `a7c7fdc`, harness `f9d13e9` (merge `7080bdb`). Close-run rows added to the section 2 table; note in section 5. Appendix D rows D-2 to D-17 in `PROGRESS.md`, one per blocker with log path. | first line `Done with deferred blockers: N` equals the blocker list; `## Gate 4 repairs` with commits; Appendix D matches |
| C5 | `PROGRESS.md` | DONE | `## Next` first line: "Chapter 2 demo closed on 2026-12-12. Next: chapter pipeline and new rules (owner)." No line starts with `Waiting on owner:` (one old bullet mentions the phrase inside an instruction; left as is). | `## Next` updated; no `Waiting on owner:` line |
| C6 | `AGENTS.md` `## This build` | DONE | Appended 20 lines; `git diff --stat AGENTS.md`: 20 insertions, 0 deletions. The file already had a `## This build` section, so the new one is titled `## This build (reuse map)` to avoid a duplicate heading. | section at the end, 30 lines or fewer; rest unchanged (`git diff`) |
| C7 | Finish | DONE | `owf.py status` (run on `d90ed00` before this last commit): `| agent-book-game | yes | 8/9 | d90ed00 2026-12-12 | 0 | Done with deferred blockers: 16 | none | none |` (columns: build, workflow, tasks, last commit, uncommitted, report line, database, owner gate). Last commit subject `FINISHED`; `git status --short` empty after it. | `owf.py status` line pasted; last commit `FINISHED`; `git status` clean |

## Run log
(local time, one line per event)
- 19:13:11 `ga verify` started; 19:38:18 stopped by PID at the 25-minute limit. Other events are listed without clock times below.
- C1 preflight ok, HEAD a7c7fdc, only expected 3 docs changed; committed 985b61a.
- C2 WT `node tools/check.mjs` (run by absolute path, script resolves its own root): exit 0, "checked 77 files, 0 failed" -> `.logs/close-wt-check.log`.
- C2 WT unit tests (absolute glob, no cd) -> `.logs/close-wt-unit.log`: tests 428, pass 428, fail 0.
- C3.1 build-data, build-sw, check on main: all exit 0 ("sw.js: 206 files, version b8e1f9de7602", "checked 77 files, 0 failed") -> `.logs/close-final-build.log`.
- C3.2 unit on main: 428 pass, 0 fail -> `.logs/close-final-unit.log`.
- C3.3 e2e on main: tests 58, pass 58, fail 0 (169s) -> `.logs/close-final-e2e.log`.
- C3.4 `npx ga spec-check agent-book-game --lint`: exit 0, "contract is well formed" -> `.logs/close-final-spec.log`.
- C3.5 `npx ga verify agent-book-game` started 19:13:11 in background (25-minute limit 19:38:11) -> `.logs/close-final-verify.log`. At 19:38:18 it was still running (`ux` suite, silent); I stopped it by PID (97529 `ga`, 97490 `npm exec`; no pkill). The log was complete right after (exit 1, summary written): `ux` FAIL "suite crashed: page.evaluate: Target page, context or browser has been closed" after 1385529 ms (about 23 min, ending at the same moment as my stop), then `anim`, `art`, `world`, `life` crashed the same way ("browser.newContext: ... closed") within milliseconds, and `difficulty`, `dominance`, `groundTruth` NOT_RUN (0 episodes completed, same message). I read these as: `ux` HUNG, the rest never got a working browser (test-tool problem, rule 5). Not re-run (rule 2). `ga` rewrote `agent-book-game/qa/verification.json` with this run; it is committed with the final commit.
- C3 results: build/sw/check PASS; unit PASS (428/428); e2e PASS (58/58); spec-check PASS; verify PASS: launch, render, input, restart, coreLoop, feel, onboarding, readability, assets; FAIL: i18n, copy, outcome, spec; HUNG: ux; FAIL (browser closed after ux stop): anim, art, world, life; NOT_RUN: firstlook, blind, difficulty, dominance, groundTruth; NOT_APPLICABLE: notext, coverage, determinism, env, mastery. No regenerated tracked files from build-data/build-sw (git status clean after them), so no "Regenerate" commit.
- C7 owf.py status pasted; commit FINISHED last.
- C4 REPORT.md and PROGRESS.md Appendix D done; C5 Next line done; C6 AGENTS.md section appended; C7 next.
- C2 both passed. WT commit `f9d13e9` (excluded node_modules and agent-book-game/qa/subsets/, those stay untracked in WT). BF `git merge --no-ff t3/gate4-harness-r1`: no conflicts, 29 files changed.

## Known problems at close
(one line each, with its log path)
- `ux` HUNG: ran 1385 s, stopped by PID at the 25-minute limit; `.logs/close-final-verify.log`.
- `anim`, `art`, `world`, `life` FAIL and `difficulty`, `dominance`, `groundTruth` NOT_RUN: "Target page, context or browser has been closed" after the `ux` stop (test-tool problem, not re-run); `.logs/close-final-verify.log`.
- `i18n` FAIL: step 3 "Example: lowering $80 a month to $60 ..." clips; `.logs/close-final-verify.log`.
- `copy` FAIL: "A Coding Agent typically needs three kinds of background: ..." above the plain-language limit; `.logs/close-final-verify.log`.
- `outcome` FAIL: "no agent ever lost" (idle 0/6, random 0/40, informed 12/12 won); `.logs/close-final-verify.log`.
- `spec` FAIL: 19 of 19 not assessed (stale `review`); `.logs/close-final-verify.log`.
- `firstlook`, `blind` NOT_RUN: need independent reviewers; `.logs/close-final-verify.log`.
- `review`, `art-review`, `blind-3` stale FAIL, not re-run, owner decision 2026-12-12; `agent-book-game/qa/review.json`, `agent-book-game/qa/art-review.json`, `agent-book-game/qa/playtest-v2.json`.
- Caveat: I cannot tell whether the `ux` browser close was caused by my stop at the limit (same moment) or by `ux` itself.
- Not mine: the leftover t3 worktrees and branches (6 besides WT) were not touched; WT keeps untracked `node_modules` and `agent-book-game/qa/subsets/` (runbook rule 6).
