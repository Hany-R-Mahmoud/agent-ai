Goal: write the Game-Anything clarify files for the game package `agent-book-game` from the builder package, with no questions, and pass `npx ga spec-check agent-book-game --lint`. Sized for about 40 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Files you own: `BF/agent-book-game/ga.json`, `BF/agent-book-game/requirements.json`, `BF/agent-book-game/design/knowledge.json`, `BF/docs/worker-notes/clarify.md`. Don't edit anything else; if you must, stop and say so.

Spec: `main-prompt.md` at `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/main-prompt.md`, lines 1–50 (Proposal, Context, Owner decisions, Owner exceptions). Read only that range.
Data: `BF/data/owner-words.md` (U1–U23, A1–A3, the Arabic quotes under `[clarify reply]`), `BF/data/knowledge-rules.json` (`goal`, `ruleSources`, `rules`).
Schemas and format: `BF/node_modules/game-anything/harness/kits/schemas/ga.schema.json`, `requirements.schema.json`, `knowledge.schema.json`, and as a shape example `BF/node_modules/game-anything/harness/kits/engine-templates/browser/` (`ga.json`, `requirements.json`). Read the schemas by range; search with Grep.
Follow `BF/docs/PLAN.md` sections 1, 4.

What to write:
1. `ga.json`: `id` `agent-book-game`; `title` a working title `Agent Book` (the real title is chosen at the concept gate; note it in your notes); `version`; `claims` `{"knowledge": true, "agents": false}`; `knowledgeGoal` = `goal` from `data/knowledge-rules.json`, word for word; `platforms` `["desktop", "phone"]`; `orientation` `any`; `i18n` `{"locales": ["en"], "default": "en"}`; any other field the schema requires, with the most neutral valid value (no genre template or style yet: those come after the owner gates — if the schema requires them, say so in your report and leave the field out or use the schema's "none" value).
2. `requirements.json`: `userWords` holds the Arabic quotes of `data/owner-words.md` under `[clarify reply]`, unchanged. One requirement per owner decision D1–D14 (prompt section 1), `source: "user"`, quoting its U line(s); A1–A3 with `assumed: true`; prompt section 2 items 1, 2 and 4 as `user` requirements whose text starts `Owner exception to product rule <n>:` (item 1 and 2: rule 1; item 4: rule 5) quoting the owner words they cite; item 3 as a normal `user` requirement. `ruleSources` from `data/knowledge-rules.json`. No `learningClaim`. One ID per requirement.
3. `design/knowledge.json`: each deciding rule K1–K47 with its source (book lines), accuracy boundary and tempting mistake, in the knowledge schema's format, taken from `data/knowledge-rules.json` without inventing rules.
4. Set `frozen` to `true` where the schema puts it, then run from BF: `npx ga spec-check agent-book-game --lint` with output to `BF/.logs/clarify-lint.log`; print only the last 20 lines. Fix until it passes.

Rules: no git commits; no sub-agents; no test suites, browsers or builds. Read files with Read and search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`/`killall`. If the spec and `data/` disagree, follow `data/` and say so.
Step cap: after about 40 tool calls, stop, write what is done and what remains to `BF/docs/worker-notes/clarify.md`, and report.
Done when: the three files exist and `spec-check --lint` passes.
Report in 12 lines or fewer: done or not, files touched, lint result, open issues (fields the schema needs that only the gates can fill). Details in `BF/docs/worker-notes/clarify.md`.
