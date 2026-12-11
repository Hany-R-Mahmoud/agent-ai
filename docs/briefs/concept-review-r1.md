Goal: re-score the revised Concept 1 (The Clerk's Hatch) and Concept 3 (Stack Wharf) in `design/concept.md` as an independent reviewer on Game-Anything's experience-first rubric (round 1). You haven't seen the author's reasoning: judge only what is written. Sized for about 25 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Files you own: append `## Reviewer scores, round 1` at the end of `BF/agent-book-game/design/concept.md` (append only), and `BF/docs/worker-notes/concept-review-r1.md`.

Read: `BF/agent-book-game/design/concept.md` (the shared section, Concepts 1 and 3, `## Reviewer scores` from round 0 and `## Round 1 author's notes`); the rubric in `BF/node_modules/game-anything/harness/skills/ga-game-design/SKILL.md` (stage 4 and the rubric it points to, by range); `main-prompt.md` at `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/main-prompt.md` lines 26–85; `BF/docs/PLAN.md` section 4 (conventions) only to check feasibility.

Check:
1. Each round-0 fix: applied, partly, or not (one line each).
2. Rubric scores as the rubric says, with a total and the pass line. Look hard at dimension 3 (real decisions), including the nine benches the author says have no probe (run-loop, attention, passback, kv-work, prefix, cache-share, prefix-binding, rule-scope, sop): do they still offer a real decision?
3. Hard constraints: reading inside the world, paged, book order, one sequence (D3–D5); every family a move on things, never a pick from worded buttons (rule 5); questions written then book answer, ungraded; labs optional, each after its section; chapter ends only when all 73 required steps are done; one world that grows by chapter; phone 390×844 and desktop 1280×800 with the reading sheet fitting; grey shapes until owner images; original.
4. Feasibility for a static DOM-first browser game built by workers within the plan.

For each concept give up to 5 remaining fixes (one line each), and say whether it is ready to show the owner at the concept gate. End with your ranking.

Rules: no git commits; no sub-agents; no code. Read with Read and search with Grep or `rg`; one simple command at a time with absolute paths.
Report in 10 lines or fewer: totals vs pass line, ready or not per concept, remaining fixes, ranking.
