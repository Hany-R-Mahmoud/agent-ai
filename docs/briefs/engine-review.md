Goal: review the 14 newer engine modules for correctness against the concept and the knowledge rules, read-only. Findings to `docs/reviews/engines.md`. Sized for about 45 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Review the code on `main` in BF at commit `0a13a0b` (read-only). Another worker (`tag-fix`, in `BF/.worktrees/tag-fix`) is changing every engine's `generate` signature at the same time: skip `generate`'s kind and variant handling and the "odd seeds = counter-case only on review" gate — that is theirs. Do review what each counter-case generator draws.

Modules (in `BF/agent-book-game/game/src/engine/families/`): attention, cache-share, cache-cost, prefix-cache, layout, injection, delegate, skills, billing, status-bar, pet-shop, reasoning, compression, prompt-rules. (messages and run-loop were reviewed before.)

Read first: `BF/docs/PLAN.md` §4 Challenges and §6 interpretations (Grep `-n "^### \|^## "` first, then read ranges); `BF/docs/concept.md` rows for each family (families table, probes table, counter-case twist, near-copy limit; Grep `-n` for the family name); `BF/agent-book-game/design/knowledge.json` (each K rule's `mechanic`, `verification`, `actionTags`); the contract notes `BF/docs/worker-notes/eng-*.md`; `BF/tools/check-engine.mjs`. No file read whole over 300 lines: Grep `-n`, then Read with offset and limit.

Check per module:
1. `check`: compares every field the K rule's `verification` names (run-loop is known to skip `roles`: an example of what to look for).
2. `consequence`: only observable quantities, never the verdict, the right answer or a list of faults.
3. `refusal` (where a what-if exists): refuses an invalid copy, the unchanged copy and a copy whose consequence equals the real case's answer; never lets a copy reveal the answer.
4. Counter-case generators: match the concept's twist for that family; every case kind of the family can be drawn somewhere; a counter-case is solvable with the same moves.
5. `actionTags`: the `K<n>:follow`/`K<n>:violate` tags match `design/knowledge.json`; known disagreements between `verification` text and the data (K19 `plain` decoy / F-5, K20, K38, K42, K26 till wording, DeepSeek rulings leading with K21 instead of K22) — confirm each and say which side the data supports.
6. Shared helpers copied between modules (`roundHalfUp` and others): list where.

You may run `node BF/tools/check-engine.mjs <family>` (log to `BF/.logs/engine-review-<family>.log`, print a grep for `mismatch`) and small node one-liners that import a module and print a few draws. Don't edit any file except `BF/docs/reviews/engines.md`.

Write `docs/reviews/engines.md`: per finding — module, function and line, severity (Blocker / Major / Minor), what is wrong, evidence (case id or seed and what it returned), the fix in one or two lines. Strict Blocker: a player gets a wrong verdict, the answer leaks, or a draw throws. End with a one-line verdict.

Rules: no git writes; no sub-agents; no test suites, `ga` commands or browsers. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`, `killall` or kill by name.
Step cap: after about 45 tool calls, stop, write what you have, list modules not finished, and report.
Report in 12 lines or fewer: counts by severity, each Blocker and Major in one line, modules not finished.
