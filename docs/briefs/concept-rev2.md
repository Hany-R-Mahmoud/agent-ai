Goal: revision round 2 of Concept 1 (The Clerk's Hatch) only, so it reaches the rubric's pass line (13 of 16, no zero, dimension 3 "real decisions" at 2 or more) in the next independent review. Sized for about 30 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Files you own: Concept 1 and the shared section in `BF/agent-book-game/design/concept.md` (edit in place; don't change Concepts 2 and 3 or any score section); append `## Round 2 author's notes`; `BF/docs/worker-notes/concept-rev2.md`.

Read: `## Reviewer scores, round 1` in `concept.md` first (and `BF/docs/worker-notes/concept-review-r1.md`); Concept 1 and the shared section; the rubric's dimension 3 in `BF/node_modules/game-anything/harness/skills/ga-game-design/SKILL.md` (by range; follow its references for "real decisions" only); `BF/docs/PLAN.md` section 4 bullets `consequence`, `check`, "Stars per challenge"; the cases for the nine named benches in `BF/data/cases/` (run-loop, attention, reasoning `passback` and `prefix-binding`, prefix-cache `kv-work` and `prefix`, cache-share, prompt-rules `rule-scope` and `sop`): read each file's `replay` and asks.

Fix, keeping every hard constraint the round-1 reviewer listed as passing:
1. Real decisions on the nine benches: each must offer a choice with a trade-off, not only computing one right answer. Allowed tools: what to probe and when (a probe shows `consequence`, never the verdict), how many lamps to risk on an early commit, order of work within a room, a stake carried across a room's benches, and a build the player assembles from parts where several builds are possible and the K rules decide which is right. Outcomes must still come only from the K rules (faithful rules): no rule of your own decides an outcome.
2. Passback and prefix-binding: the case data asks about a given state; make the move pose exactly that ask (for example the player marks or cuts the given blocks the rule keeps or drops), so `check` can compare with the answer key.
3. Say what a lamp buys and why a replay is worth doing (stars, best per family, the seeded twist).
4. Use the plan's star model exactly (3 lamps, probes and wrong commits burn one, stars = lamps left at the right commit, at least 1).
5. Drop the "move a capsule in 30 seconds" claim; correct the strict-order reading count to 258 book lines before the first bench (S002–S006), or show the S007-first override with its count.
6. Keep the reading sheet at 80 % of the measured height with the live world strip.

Then add `## Round 2 author's notes`: each fix applied, one line. Don't score yourself.

Rules: no git commits; no sub-agents; no code; no browsers. Read with Read, search with Grep or `rg`; one simple command at a time with absolute paths.
Step cap: about 30 tool calls; then write what remains to your notes and report.
Report in 10 lines or fewer: how each of the nine benches now offers a choice (one short line each), other fixes, anything not fixed.
