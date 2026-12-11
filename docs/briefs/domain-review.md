Goal: P4 domain review. Check every deciding rule of the knowledge claim on the built game (the normal case, the boundary and a tempting mistake), write `qa/ground-truth.json`, and settle the open rule questions below with evidence. Sized for about 45 tool calls; you judge and record, you don't change engines or UI.

- Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. WT = `BF/.worktrees/domain-review` (branch `w/domain-review`); n = 53, static server on port 5463 only, stopped by its PID.
- Read first: `BF/node_modules/game-anything/harness/skills/ga-domain/SKILL.md` and its `references/verification.md` (the `qa/ground-truth.json` format and what counts as a case); `WT/agent-book-game/design/knowledge.json` (K1–K47: `rule`, `source`, `mechanic`, `verification`, `actionTags`); `WT/data/knowledge-rules.json`; the families under `WT/agent-book-game/game/src/engine/families/`; `WT/data/expected/`; the book lines each rule cites in `WT/data/sections.json` (Grep, never whole). PLAN §4 and §6 (Grep `-n "^## \|^### "` in `WT/docs/PLAN.md`). No file read whole over 300 lines.
- Files owned: `WT/agent-book-game/qa/ground-truth.json` (new), the `verification` text only of K entries in `WT/agent-book-game/design/knowledge.json` (make each match the data and the built behaviour; never change `rule` or `source`), `WT/docs/worker-notes/domain-review.md`. Nothing else.
- Method per deciding rule: pick three cases from the engine with the oracle as the referee (`python3 WT/oracle/run.py` and `node WT/tools/check-engine.mjs <family>`; seeds via the family's `generate`): normal, boundary, and the tempting mistake a learner would make. For each, record what the game rules and what the book says, with book line numbers. A case where the game rules against the book is a finding.
- Settle each, PASS or FINDING with evidence and the exact smallest fix (file, line, change) in your notes:
  1. K19 / prompt finding F-5: single request with a cache write; the `plain` decoy and the till wording.
  2. `verification` lines that disagree with the data: K19, K20, K23, K26 (till wording), K32, K38, K40, K42; rewrite them to match.
  3. run-loop `check` ignores `roles`.
  4. prompt-rules: an empty tray wins "no rule" draws on a lazy send.
  5. compression `tagged`: an empty press wins an all-tagged even draw.
  6. billing `rounding: before` ruled wrong when both orders print the same sum.
  7. S020 `cache-time-in-system` (seam 0) has no probe-able copy.
  8. S040 ruling leads with K12 (K28 collapsed).
  9. K36 has no key points (its section has no `L` range).
  10. status-bar probe can burn a lamp on a TODO case.
  11. skills draft gets 2 probes in practice (the machine keeps the last lamp).
- To see a rule on the build, use `?hook=1` and `__abg.jump(step)` on your own static server (Playwright, fresh profile, 1280×800); a few screenshots only where a ruling's wording is the question; delete them after.
- Check before you report: `qa/ground-truth.json` parses and has three cases per deciding rule; from BF `npx ga spec-check .worktrees/domain-review/agent-book-game --lint` clean; `node WT/tools/check.mjs` clean.
- Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga shots`, `ga serve`. Read with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/domain-review-<step>.log`, print `tail -n 20` only. Stop only a process you started, by PID; never `pkill` or `killall`.
- Step cap: after about 45 tool calls, write what is done and what remains to your notes, and report.
- Report in 12 lines or fewer: rules checked and cases written, findings (count, one line each with its fix owner: engine, ruling text, key points, knowledge), K `verification` lines changed, open issues.
