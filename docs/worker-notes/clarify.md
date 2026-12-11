# Worker notes: clarify (P1-a)

Status: done. `spec-check --lint` prints `✓ contract is well formed` (log: `.logs/clarify-lint.log`). `rule-sources.mjs` also passes ("Rule source declarations pass").

## Files written
- `agent-book-game/ga.json`: `id` agent-book-game, `title` `Agent Book` (working title; the real title is chosen at the concept gate), `version` 0.1.0, `entry` `game/index.html` (file does not exist yet), `claims` `{knowledge:true, agents:false}`, `knowledgeGoal` = `goal` of `data/knowledge-rules.json` word for word, `platforms`, `orientation` any, `i18n` `{locales:["en"], default:"en"}`.
- `agent-book-game/requirements.json`: `frozen: true`, `userWords` = `[clarify reply]` + U1..U23 (one per line, `U<n>: ` prefix then the quote exactly as in `data/owner-words.md`; U19 is the English quote; U10 "Option A" and U19 are kept under `[clarify reply]`, not `[options chosen]`), 19 requirements, `ruleSources` from the data, no `learningClaim`.
- `agent-book-game/design/knowledge.json`: `version`, `goal`, `player`, 47 rules K1..K47 copied unchanged from the data (statement, kind, boundary, boundaryNote, misconception, sourceId, section = book lines, dependsOn). No `mechanic`/`verification` yet.
- Generator (not part of the package): `/private/tmp/claude-502/s/151766023809/scratchpad/gen-clarify.mjs`; it copies quotes and rules by script so no Arabic was retyped.

## Requirement map
| ID | Content |
|---|---|
| R1..R12 | D1..D12, `source: user`, `quote` = first U line of the decision, all its U lines quoted in `text` |
| R13, R14 | D13 = A1 and D14 = A2, `source: user`, `assumed: true`, no `quote` (merged: the data lists A1/A2 as the words behind D13/D14, so one ID each, not two) |
| R15 | A3 (20-character minimum), `assumed: true` |
| R16 | Owner exception to product rule 1 (no lesson screens), quote U8 |
| R17 | Owner exception to product rule 1 (no quizzes), quote U13 |
| R18 | Product rule 5 still holds for challenges (normal `user`), quote U1 (U11, U12 in text) |
| R19 | Owner exception to product rule 5 (art), quote U16 (U17 in text) |

Check kinds: `play` for behavior, `visual` for R9 and R19 (grey shapes, figures). No `state` checks: `claims.agents` is false, so no `__GA_AGENTS__` script API.

## Where I followed the data or the schema over the spec
- `ruleSources[].scope`: the data holds a free-text scope; the schema needs `public` or `private`. Set `public` and moved the data text into `summary` ("... Used for: <scope>"). The schema has `additionalProperties: false`, so it could not stay as a separate field.
- A1/A2 merged into R13/R14 (see table); the brief listed D1..D14 and A1..A3 separately, which would have made two rows for one decision.

## Run note
`npx ga spec-check agent-book-game --lint` run from a shell whose cwd is `data/` fails with "requirements.json is missing" (relative path). I ran it with the absolute package path instead; same command otherwise. From BF it works as written.

## Open for the gates (not required by the schema, left out)
- `ga.json`: `genre`, `template`, `style` (pack), `look`, `catalogue`, `tagline`, `minutes`, `cover`, `i18n.dir`, `perf`, `baselines`. Candidates the lead may need: `notext.textDriven` (reading is part of the mechanic), `world.layout`, `ux.*`, `life.*` once the concept is chosen. `title` and `entry` (the file must exist before `ga validate`) also depend on the concept gate and the foundation step.
- `knowledge.json`: `mechanic` and `verification` per rule come after the concept is chosen (the data note says the lead adds them).
- Rules K36 and K39 cite `ai-agent-book-answers` (reference answers), the rest cite `ai-agent-book-ch2`.
