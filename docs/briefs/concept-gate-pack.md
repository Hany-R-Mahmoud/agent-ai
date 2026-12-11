Goal: land the round-2 reviewer's remaining fixes in Concept 1 (The Clerk's Hatch), then write a short gate pack for the owner. Sized for about 30 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Files you own: Concept 1 and the shared section of `BF/agent-book-game/design/concept.md` (edit in place; Concept 3 only to strike text the shared section now contradicts, such as "253" and "no probe"; never change a score section); new `BF/docs/gate-1-concept.md`; `BF/docs/worker-notes/concept-gate-pack.md`.

Read: `## Reviewer scores, round 2` in `concept.md` and `BF/docs/worker-notes/concept-review-r2.md`; Concept 1 and the shared section; `BF/docs/PLAN.md` section 4 (`consequence`, `check`, stars, Save) and section 6 (I-14, I-15, I-16); the case files the fixes need in `BF/data/cases/` and their keys in `BF/data/expected/` (by range).

Part 1, fixes in the concept (all outcomes still from the K rules only):
1. First-pass list (PLAN I-15): for each of the 23 challenge steps in `BF/data/coverage-map.json`, list the up to 3 case ids the first pass plays, in order, including the book's example and at least one trap case (the K rule's tempting mistake) where the tag has one. Put it as one table in the shared section. Fix the "traps included" claim to match.
2. Lamps and stars over up to 3 cases, exactly as PLAN I-15 says; the seal uses `seals`, not `reviews`.
3. Data-state gaps: prefix-binding shows `prefixMismatchBehavior` on the rack; cache-share what-ifs use only what its case data holds (no per-receipt tokens); a per-protocol passback what-if menu.
4. Limit the near-copy leak on numeric what-ifs (kv-work, run-loop, hidden weight): for example one what-if per case, or what-ifs only on a value the answer doesn't follow from by subtraction.
5. Phone layout of the test lane; the desktop reading sheet height; strike the stale free-order text (consecutive benches keep book order, I-16).
6. Keep "S007 before S006" as an open owner choice with both counts (strict 258 book lines before the first bench; override 93).

Part 2, `docs/gate-1-concept.md`, at most 80 lines, plain words, for the owner (an adult new to agent engineering; reads English):
- One paragraph each for The Clerk's Hatch (recommended) and Stack Wharf (runner-up): pitch, how reading looks in the world, what a challenge feels like, the first two minutes, phone and desktop.
- Their reviewer scores (round 0, 1, 2 for Hatch; round 0, 1 for Wharf) in one small table, and one line on why Hatch leads.
- Decisions the owner makes at this gate, numbered: (1) which concept; (2) S007 before S006 or strict book order, with both counts; (3) the game's title (offer 3 short candidates from the concept, no real product names); (4) image slots the concept adds or drops (for example `cast-clerk.webp`), with sizes, given that every image comes from the owner and grey shapes stand in until then.
- The path of the full concept file.

Rules: no git commits; no sub-agents; no code; no browsers. Read with Read, search with Grep or `rg`; one simple command at a time with absolute paths.
Report in 8 lines or fewer: fixes applied, gate pack path, open issues.
