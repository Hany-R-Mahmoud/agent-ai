# Brief: Chapter 3 Stage C, integrate the chapter and play the first room (id `ch3-c1-integrate`)

- BF = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game` (you work here, main checkout, alone).
- PKG3 = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/03-agent-book-ch3` (read-only). Read `PKG3/execution-prompt.md` sections 1–2 and `PKG3/STAGE-A-REPORT.md` (its "Build needs" list is your task list).
- Model: Chapter 1 went in the same way. Read `docs/ch1-world-plan.md` (data pipeline part), `docs/ch1-handoff.md`, and see how `data/ch1/`, `content/ch1/`, `game/data/ch1/`, `game/art/ch1-*` and the `ch1` catalog entry are laid out. Shared rules: `docs/briefs/ch1-common.md` (test limits, notes, no commits), except that you own every file you need here.

## Do

1. Copy PKG3 data into `data/ch3/` the way `data/ch1/` holds Chapter 1 (book, cases, expected, sections, rules, coverage map, questions, labs, figures). Write `data/ch3/build-checks.json` from the real counts (`minPoints` 3). Also raise `data/ch1/build-checks.json` `minPoints` to 3 (Chapter 1 now meets it).
2. `content/ch3/`: `key-points.json`, `rooms.json` (5 rooms, `placeholder: true` until the owner art arrives), `first-pass.json`, same shapes as `content/ch1/`.
3. Catalog: `ch3` built, `dataFolder` `data/ch3/`, `openingArt` `art/area-ch3.webp`. The opening and rooms use grey placeholder shapes until the art arrives; a missing image file must never be requested (same rule as the hall art, U26).
4. Figures: the 15 paths from `PKG3/data/book-assets.json` in `game/assets/manifest.json`, like the Chapter 1 figures.
5. `sort-bins`: the Chapter 3 decisions from `PKG3/oracle/families/sort_bins.py` go into the oracle and the browser engine so both decide Chapter 3 cards. Keep each chapter's decisions in its own module or data file; the shared dispatch picks by the case's rules. Shared code names no chapter's IDs (see `game/src/engine/authored.js` `authoredRules`).
6. `pet-shop` replays for Chapter 3 come from the authored pool (like `messages.js` and `run-loop.js` use `authoredRules`), never the Chapter 2 generator.
7. Credits: Chapter 3 changes line in `en.json` like `credits.changes.ch1`.
8. Requirements: add U33 and U34 with the owner's exact words from `docs/ch1-slice-feedback.md` round 3 (they were never added), and one requirement for Chapter 3 (next free R number) citing the execution prompt. `npx ga spec-check agent-book-game --lint` must pass.
9. `node tools/build-data.mjs` (0 problems for all three chapters; Chapter 2 output byte-identical, check with `git status agent-book-game/game/data/ch2`), `python3 oracle/run.py` (all match, Chapter 3 included), `node tools/build-sw.mjs`, `node tools/check.mjs`.
10. Tests for changed files only, plus a Chapter 3 case in `tests/chapters.test.mjs` and `tests/sort-bins.test.mjs`.

## First room

Play `C3-room-memory` from the hall to its room end at 390×844 and 1280×800 with the game's test hooks (as the Chapter 1 slice did), both challenges solved once wrong then right. Screenshots to `/private/tmp/codex-debug-screenshots/ch3-c1/`: hall, chapter opening, one reading page, each bench before and after the answer, room end, at both sizes. List the paths in your reply. Report any blank, clipped or overlapping area you see.

## Reply

12 lines or fewer: files changed (key ones), command result lines, screenshot folder and file names, issues seen.
