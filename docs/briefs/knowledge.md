Goal: complete `design/knowledge.json` for "The Clerk's Hatch": add `mechanic`, `verification` and `actionTags` to every K rule K1 to K47 (PLAN R6), so the contract says how each rule is played and checked. Sized for about 30 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Files you own: `BF/agent-book-game/design/knowledge.json`; `BF/docs/worker-notes/knowledge.md`. Change nothing else (another worker is editing `game/` and `ga.json` right now).

Read first:
- `BF/agent-book-game/design/knowledge.json` (current K1-K47) and `BF/data/knowledge-rules.json` (rule statements and sections).
- The Game-Anything schema for this file: find it with `rg -l "knowledge" BF/node_modules/game-anything/harness/schemas` (or `rg -l "verification" BF/node_modules/game-anything/harness`), and the knowledge part of `BF/node_modules/game-anything/harness/skills/ga-game-design/SKILL.md`. Use only fields and value shapes the schema allows.
- `BF/docs/concept.md` Concept 1 sections 3, 4 and 5 (rooms, the 16 families and their moves, Night Letters) and the shared section (probes, rulings); `BF/data/coverage-map.json` (which step and family uses which rule) and `BF/docs/PLAN.md` section 4 (`actionTags`, `ruling`, `check`).

For each K rule:
- `mechanic`: one plain sentence naming the bench(es) and the move on a thing that the rule decides (for example "S007 messages bench: a tool ribbon must reach the hook of its own call before the send lever works"). A rule with no bench (read only) says which leaflet or Night Letter carries it.
- `verification`: how a check proves the rule is in play: the family's `solve`/`check` against `data/expected/<family>.json`, and the journey or step id where a player meets it.
- `actionTags`: exactly the strings `K<n>:follow` and `K<n>:violate` (the `__GA__` adapter emits these names), unless the schema needs another shape; then follow the schema and note it.
No new rules, no change to rule statements, ids or sources.

Check: `npx ga spec-check agent-book-game --lint` from BF is clean; the file is valid JSON.
Rules: no git commits; no sub-agents; no code under `game/`; one simple command at a time with absolute paths.
Report in 6 lines or fewer: rules filled, schema fields used, lint result, open issues.
