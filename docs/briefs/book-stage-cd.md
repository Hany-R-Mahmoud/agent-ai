# Brief: Chapter N Stages C and D, build and play the chapter (id `chN-build`)

Your call gives N and PKG. BF = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`, main checkout, alone. Shared rules: `docs/briefs/ch1-common.md` (notes in `docs/worker-notes/chN-build.md`, no commits). PKG is read-only; its `STAGE-A-REPORT.md` "Build needs" and challenge table are your task list.

Model: Chapter 3 went in this way. Read `docs/worker-notes/ch3-c1-integrate.md`, `ch3-v2-build.md` (the brief in `docs/briefs/`), `ch3-v4-style.md`, and look at `data/ch3/`, `content/ch3/`, `game/data/ch3/`.

## Build

1. Copy PKG data into `data/chN/` like `data/ch3/`; write `data/chN/build-checks.json` from the real counts (`minPoints` 3, `figureCredit` like ch3). `content/chN/`: `key-points.json`, `rooms.json` (`placeholder: true`; owner art comes later), `first-pass.json`.
2. Catalog: `chN` built, `dataFolder` `data/chN/`, `openingArt` `art/area-chN.webp`. A missing image file must never be requested.
3. Figures in `game/assets/manifest.json`; credits come from `build-checks.json` `figureCredit` (check the Credits page lists Chapter N) and add Chapter N to `THIRD_PARTY_NOTICES.md`.
4. Per-chapter rules modules like `sort-bins-ch3.js` / `sort_bins_ch3.py` for any family that keeps per-chapter decisions. New modes or a new family: oracle solver, engine, bench `.js` + `.css` registered in `index.js`. Shared code names no chapter's IDs. Authored replays via `authoredRules`. Chapter 1, 2 and 3 output stays byte-identical (`git status agent-book-game/game/data/ch1 .../ch2 .../ch3` shows nothing from you).
5. Every new control uses the game's look from the start: card or pill styles, solid desk panel under all bench text (U33, U34), selected state beyond color, focus ring, labels for icon buttons, everything reachable at 390×844 and 1280×800 (see `ui/benches/rank-list.css`, `sort-bins.css`).
6. Chapter N credits line in `en.json` like `credits.changes.ch3`; one requirement for Chapter N (next free R number) citing the execution prompt; `npx ga spec-check agent-book-game --lint` passes.
7. `node tools/build-data.mjs` (0 problems, every chapter), `python3 oracle/run.py` (all match), `node tools/build-sw.mjs`, `node tools/check.mjs`, unit tests for changed and new files (add Chapter N to `tests/chapters.test.mjs`, tests for new modes).

## Play (Stage C then D)

With the test hooks, at 390×844 and 1280×800: the first room from the hall to its room end (Stage C), then every other room to its room end and the chapter end with credits and the way back to the hall (Stage D). Every bench: one wrong Send, then right; replay once. Every question shows its answer; every lab card opens and closes; reading reaches the last page before Done counts (R4). Fix what breaks or reads badly (blank, clipped, overlapping, unreachable, repeated text, wrong numbering), one round per problem. If you change shared UI, replay one Chapter 2 bench and one Chapter 3 bench at both sizes.

Screenshots `/private/tmp/codex-debug-screenshots/chN-build/`: `<size>-hall.png`, `<size>-opening.png`, `<size>-reading.png`, `<size>-<step>-before.png` and `-after.png` for every bench, `<size>-chapter-end.png`. Stop every server and browser you start.

## Reply

12 lines or fewer: rooms played to end at both sizes (yes or no each), families per room, files changed (key ones), command result lines, problems fixed, still open.
