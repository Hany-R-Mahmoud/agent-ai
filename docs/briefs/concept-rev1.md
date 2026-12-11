Goal: revision round 1 of the game concepts. Revise Concept 1 (The Clerk's Hatch) and Concept 3 (Stack Wharf) in `design/concept.md` so each fixes every reviewer fix and every red-team finding that touches the concept, and both reach the rubric's pass line. Sized for about 35 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Files you own: `BF/agent-book-game/design/concept.md` (edit Concepts 1 and 3 in place; leave Concept 2 as is but mark its heading `(not taken forward)`; keep `## Author's scores` and `## Reviewer scores` unchanged as round-0 history), `BF/docs/worker-notes/concept-rev1.md`.

Read: `BF/agent-book-game/design/concept.md` (the `## Reviewer scores` section first), `BF/docs/red-team.md` (only findings about the concept or the sequence), the rubric in `BF/node_modules/game-anything/harness/skills/ga-game-design/SKILL.md` by range, `main-prompt.md` at `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/main-prompt.md` lines 52–85, and `BF/data/coverage-map.json` for exact step order.

Must hold after the revision:
1. Real decisions (rubric dimension 3): a probe or hint shows a cost or the world's response, never a verdict and never a way to eliminate answers; a stake carried across a room's benches so an early choice changes later requests; a seeded twist per replay (only what each family's `replay` field varies).
2. Sequence: book order from `coverage-map.json`; S007 may come before S006 only with S006 following straight after as its ruling (prompt section 3); show the exact first-two-minutes path with the real line counts; consecutive challenge steps (S019–S021, S025–S026 and any others) shown as they are; each lab card placed after the section that describes it (prompt section 7), never on one shared board.
3. Paged reading fits the screen at 390×844 and 1280×800 (Stack Wharf's sheet ≈ 90 % of the phone height or full screen); every family a move on things, never a pick from listed causes or worded buttons; any partial outcome has a ruling the oracle can reproduce from the K rules.
4. Phone layouts for big boards (for example the 100-cage pet-shop wall as 10 shelves of 10).
5. Grey shapes stand in for images; any cast or scene art is an owner image slot in the manifest (say which slots are added or dropped), never drawn or generated.
6. Name the genre teardown reference the skill asks for, if the skill names one; otherwise say it has none.

Then add `## Round 1 author's notes`: per concept, each fix applied (one line each). Don't score yourself.

Rules: no git commits; no sub-agents; no code; no browsers. Read with Read, search with Grep or `rg`; one simple command at a time with absolute paths. Original concepts only.
Step cap: after about 35 tool calls, stop, write what remains to `BF/docs/worker-notes/concept-rev1.md`, and report.
Report in 10 lines or fewer: fixes applied per concept, anything you could not fix and why.
