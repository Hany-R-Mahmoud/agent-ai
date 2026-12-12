# Brief: Chapter 3 challenge variety, game side (id `ch3-v2-build`)

BF main checkout. Shared rules: `docs/briefs/ch1-common.md` (test limits, notes, no commits). Owner request U36 (`docs/ch1-slice-feedback.md` round 5).

PKG3 (read-only) = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/03-agent-book-ch3`. Its `STAGE-A-REPORT.md` "Build needs" and challenge table are your task list. The package now has 10 challenges in 6 families: `sort-bins` 3, `compression` 2 (`chunk-overlap`, `chunk-prefix`), `rank-list` 1 (new), `pet-shop` 2, `prompt-rules` 1 (`knowledge-review` SOP), `run-loop` 1.

## Parallel worker

`ch3-f1-checks` works in BF at the same time and owns `style.css`, `content/ch2-key-points.json`, `docs/verify/`, `REPORT.md`, `PROGRESS.md` and `agent-book-game/qa/`. Don't edit those. Put new styles in the bench's own `.css` file (`ui/benches/<family>.css`), as the other benches do. `sw.js` and generated `game/data/` are rebuilt by whoever runs the build last; that is fine.

## Do

1. Copy the updated PKG3 data into `data/ch3/` (cases, expected, coverage map, rules, sections, questions) and update `content/ch3/` (`first-pass.json`, `key-points.json` if changed), the way `ch3-c1-integrate` did (`docs/worker-notes/ch3-c1-integrate.md`).
2. `rank-list`: Python solver in `oracle/families/rank_list.py` (from PKG3), engine `game/src/engine/families/rank-list.js`, bench `game/src/ui/benches/rank-list.js` + `.css`, registered in `index.js`. The player arranges the merged list with pointer drag and with keyboard (move up and down buttons or arrow keys, visible focus), sees both source lists and the stated rule, and Sends. Wrong order gives a ruling that shows where the order breaks; replay uses the authored pool.
3. `compression`: add the `chunk-overlap` and `chunk-prefix` modes as the report describes; `prompt-rules`: add the `knowledge-review` SOP mode. Port the package solvers into the existing oracle files and engines. Chapter 2 modes and their output stay byte-identical (`git status agent-book-game/game/data/ch2` shows nothing from you).
4. Authored replays: `pet-shop` replay scoped to each step's own cases; `run-loop`, `rank-list`, `compression` and `prompt-rules` replays from the authored pool via `authoredRules` (`engine/authored.js`). Shared code names no chapter's IDs.
5. Requirements: one requirement for U36 (owner's exact words from round 5) and the `rank-list` family; give its reason in `docs/PLAN.md` (rule 2 of "Rules for later chapters").
6. `node tools/build-data.mjs` (0 problems, three chapters), `python3 oracle/run.py` (all match), `node tools/build-sw.mjs`, `node tools/check.mjs`, unit tests for the changed and new files (add `tests/rank-list.test.mjs`, extend `tests/compression.test.mjs` and the prompt-rules tests), `npx ga spec-check agent-book-game --lint`.
7. Play each changed challenge step (C3-S027 and every step whose family changed; the report's table lists them) at 390×844 and 1280×800: one wrong Send, then right; replay once. Screenshots to `/private/tmp/codex-debug-screenshots/ch3-v2/`, one before and one after per bench and size. Replay one Chapter 2 `compression` and one `prompt-rules` bench at both sizes to show they still work.

## Reply

12 lines or fewer: families per room now, files changed (key ones), command result lines, benches played (yes or no each), issues left.
