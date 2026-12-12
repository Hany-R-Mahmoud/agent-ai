# Remaining steps: Agent Book game (handoff to another agent)

How this works. You (the agent reading this) do the steps below and write `docs/run-report.md`. Later the owner asks a separate Claude session (the dispatcher) to check your report. That session re-checks every acceptance line itself with git, files and processes, so a step counts as DONE only with evidence it can reproduce.

Start prompt for the owner to give you:
`Use GPT-6.2 Sol at medium as lead and Gemini 4 Hydrogen at extra high on the owner-selected Antigravity instance. Read docs/runbook-remaining.md and resume from the first row that is not DONE in docs/run-report.md. Update the run report after every step.`

## Orchestration

- GPT-6.2 Sol at medium owns sequencing, verification, local commits, the run report and the owner gate.
- Use T3 `delegate_task` with provider instance `antigravity_antigravity_8` (Antigravity 8, selected after the account switch), driver `antigravity`, model `gemini-4-hydrogen`, and `options: {"thought_level":"xhigh"}`. Run at most one assignment at a time.
- Reuse the provider, with a new child run for each assignment. For fresh-eyes checks, give each child only its brief and the required session inputs. Keep results from other reviews and prior implementation context out of the prompt.
- Stage A and the owner feedback record are complete. Resume repairs in B2 from `docs/run-report.md`.

## The project in short
- A static browser game that teaches the book "AI Agents in Depth" (Chapter 2, Context Engineering). Built with the Game-Anything harness (`npx ga ...`, installed inside the build; Node 24). No database, no sign-in.
- Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. It is its own git repo, branch `main`. The game code is in `BF/agent-book-game/`.
- Owner decisions O-1 to O-8 are in `BF/PROGRESS.md` under `## Executor notes`. O-8 (2026-12-12): no more fix rounds in the first verification phase; every open finding is a known problem in `REPORT.md`.

## State when the owner stopped the build (2026-12-12)
- HEAD `c211cdc` (`HANDOVER READY: phase 4`). All specs 1 to 8 are merged. Results: `verify-2b` PASS (check 75/0, units 417/417, e2e 54/54, onboarding and readability PASS, controls NOT_RUN); `art-review-3` FAIL 2.9; `blind-3` no ending; `review` not re-run since `review-2`.
- Uncommitted, kept on purpose: `PROGRESS.md` (Workflow line), `docs/briefs/report-draft.md` (round counts), `docs/verify/2026-12-12-run2.md` (new section "Run 2c": spec FAIL, blind FAIL, art FAIL, ux HUNG and stopped), untracked `agent-book-game/qa/subsets/spec-blind-art-ux/verification.json`, and the two new files `docs/runbook-remaining.md` and `docs/run-report.md`. `.logs/report-verify-2c.log` is git-ignored.
- NOT done: `REPORT.md` does not exist. OWNER GATE 4 is not open. Nothing runs in the background.

## Rules
1. Read `PROGRESS.md` only with search plus offset and limit: `## Next`, `## Executor notes`, `## Appendix D`, `## Prompt findings`. Never read a whole long file.
2. Build-only: local commits in BF. No GitHub, no push, no deploy, no publish. Commit nothing outside BF.
3. Save each delegated assignment in `BF/docs/briefs/<id>.md`. Use T3 worktree isolation for a code-writing assignment. For A3, use the shared checkout and give the writer ownership of `REPORT.md` only. If the selected provider fails to start or complete a required assignment, record the exact error and mark the step BLOCKED.
4. During repairs, run the smallest check that proves each changed behavior. For a visual fix, check the affected screen on desktop and phone. Reuse worker evidence if the lead merges the same code. Rerun for a failure, a material change to the tested behavior, or the final verification pass.
5. Never print process environments: no `pgrep -fl`, no `ps e` (they can print a token). `pgrep -f "<pattern>"` prints PIDs only. Stop only a process you started, by PID. A `ga` run silent for 15 minutes is hung: stop it by PID and record it as hung.
6. Before you stop for any reason, stop every background task and server you started. The only exception: `npx ga serve` at OWNER GATE 4 stays running for the owner.
7. After merging a worker branch: from `BF/agent-book-game/` run `node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`, then commit the regenerated files.
8. If your context gets too large to continue safely, finish the current step, write its row in `docs/run-report.md`, commit, and tell the owner to start a new run with the same prompt. A new run resumes from the first row not marked DONE.
9. Ask the owner nothing except at the gate. Take the plan's default and write it with the reason under "Defaults taken" in the report.
10. Never record an owner verdict the owner did not give. Never pass a gate yourself.

## The report you write: `docs/run-report.md`
It already has the table. After every step set Status (TODO, DOING, DONE, BLOCKED) and fill Evidence: the exact command, the tail or grep of its output, file paths, the commit hash. Add a line with the time to "Run log". Add problems under "Open problems and blockers". Put your agent and model name on the line `Runner:` at the top.

## Stage A: from now until OWNER GATE 4 is open
- **A1 Preflight.** `git status --short` shows only the six paths listed in "State" above; `git worktree list` shows only `main`; no build process runs. Record the three outputs.
- **A2 Commit the stop state.** Commit the uncommitted files, including `agent-book-game/qa/subsets/spec-blind-art-ux/verification.json`, `docs/runbook-remaining.md` and `docs/run-report.md` (not `shots/`, which is git-ignored). Subject: `verify-2c: run 2c section; report-draft brief round counts; runbook`.
- **A3 Write `REPORT.md`.** Delegate `docs/briefs/gate4-report.md` to Antigravity 3. It follows steps 2 and 3 of `docs/briefs/report-draft.md`. Run 2c is already saved in `docs/verify/2026-12-12-run2.md`. Include its ux HUNG result. The worker edits only `REPORT.md` and runs no Git or Game-Anything commands.
- **A4 Check and commit `REPORT.md`.** The lead uses `docs/briefs/gate4-report-check.md` for the read-only check, then fixes any gaps and commits. First line exactly `Done with deferred blockers: N`. All 8 sections of the brief are present. The known-problems list contains at least these items. Art-review-3 FAIL 2.9, blind-3 no ending, stale `review`, `ga verify` copy, i18n, world, outcome and difficulty FAIL, dominance and groundTruth HUNG, ux HUNG, controls NOT_RUN, the S007 items, and the harness rounds used (G6/G7 3 of 3).
- **A5 Open OWNER GATE 4.** From BF run `npx ga serve agent-book-game` in the background, output to `.logs/gate-feedback.log`. Read the URL and the revision from that log with grep. Add to `PROGRESS.md` the line `Waiting on owner: feedback, <URL>, revision <rev>`. Commit with the subject `OWNER GATE: feedback`. Then stop and show the owner: the URL, the path of `REPORT.md`, and four decisions (accept the plainer S001 key-point wording; whether to add a full-room picture per room so the world and art checks can pass; the R19 licence wording; which known problems to fix after the gate). Leave the server running.

Stage A ends when A1 to A5 are DONE. Stop there. The owner plays the game and writes feedback to `docs/gate4-feedback.md`.

## Stage B: only when `docs/gate4-feedback.md` exists with the owner's words
Read these two files first: `~/.claude/skills/orchestrator-workflow/references/game-mode.md` and `~/.claude/skills/orchestrator-workflow/references/lead.md` (sections "Owner gates", "Checks", "P5 Finish").
- **B1 Record the verdict.** As step 5 of "Owner gates" in `game-mode.md`: the owner's exact words, the build ID from `npx ga build-id agent-book-game`, the requirement IDs. Invent nothing.
- **B2 Fixes the owner asked for.** At most 3 rounds per failure group (O-8 cut only the earlier rounds, not these). Merge per rule 7.
- **B3 Verify the release candidate once.** Run `review`, `art-review`, and `blind` on the same candidate. Each covers distinct evidence: requirements, visuals, and unassisted completion. Use fresh children on the selected provider, one at a time. Prepare and import each with `npx ga session` as specified in `game-mode.md`. Run the journey suite and `npx ga verify agent-book-game` once, with logs in `.logs/`. If the candidate changes, rerun affected checks and refresh any review whose build identity is invalidated.
- **B4 P5 Finish.** Sweep findings and check speed before freezing the B3 candidate. Use B3's reviews and journey results for the design and fresh-eyes evidence. Write `DESIGN.md`, append `## This build` to `AGENTS.md`, and update the first line and evidence in `REPORT.md`. Commit. Skip the Arabic review and Docker steps because the game is English-only and uses no database.
- **B5 Finish check.** `python3 ~/.claude/skills/orchestrator-workflow/scripts/owf.py status <BF>` reports database none, 0 uncommitted files, and the report line `Done with deferred blockers: N`. The last commit has the subject `FINISHED`.

Not your job: the prompt package in the prompts repo (the dispatcher fixes it after `FINISHED`), and token-cost changes.
