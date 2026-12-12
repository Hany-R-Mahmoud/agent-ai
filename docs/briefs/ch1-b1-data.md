# Brief: Chapter 1 Stage B1, chapter data pipeline (id `ch1-b1-data`)

Read `docs/briefs/ch1-common.md` first, then `docs/ch1-world-plan.md` sections "Chapter catalog", "Data pipeline" and part 1 of "Verification and work split".

## Goal

Every build tool and the oracle take a chapter from one catalog, Chapter 1's accepted package data is inside BF, and both chapters build. Chapter 2's generated output stays byte-identical.

## Files you own

`agent-book-game/game/data/chapters.json` (new), generated `agent-book-game/game/data/ch1/` and `agent-book-game/game/data/ch2/`, `data/ch1/` (new), `content/ch1/` (new), `agent-book-game/game/assets/book/ch1/` (new), `tools/chapter-inputs.mjs` (new), `tools/build-data.mjs`, `tools/build-book.mjs`, `tools/build-chapter.mjs`, `tools/check-key-points.mjs`, `oracle/run.py`, `oracle/families/sort_bins.py` (new, copied from `PKG/oracle/families/sort_bins.py`), `tools/build-sw.mjs`, `tests/book.test.mjs`, `tests/questions.test.mjs`, `tests/labs.test.mjs`, `tests/offline.test.mjs`, and new `tests/chapters.test.mjs`. Not `agent-book-game/game/sw.js` (the lead rebuilds it at merge).

## Steps

1. Before any change, save a baseline: run `node tools/build-data.mjs` and record a sha256 list of every file under `agent-book-game/game/data/ch2/` into `.logs/ch1-b1-baseline.txt`.
2. Catalog: `chapters.json` with the 10 titles in the plan, ch1 and ch2 `built: true`, others null paths. Validation in the build (unique ids, consecutive numbers, safe relative paths).
3. Copy PKG data into `data/ch1/` as the plan lists (`sections.json`, `knowledge-rules.json`, `coverage-map.json`, `thought-questions.json`, `labs.json`, `cases/`, `expected/`, `book/` with figures, footnotes, licence). Put the 7 SVG figures under `agent-book-game/game/assets/book/ch1/`. Derive `content/ch1/` (key points, rooms, first-pass lists) from the accepted data. Keep every C1 ID and case tag exactly.
4. `tools/chapter-inputs.mjs` with `resolveChapterInputs(root, entry)`; Chapter 2 maps to its current `data/` and `content/` paths and keeps its current checks (83 steps, 42 units, etc.); Chapter 1's checks are its own (16 units, 7 figures, 10 questions, 5 labs, 40 steps).
5. Make `build-data.mjs [chN]`, `build-book.mjs`, `build-chapter.mjs`, `check-key-points.mjs` take the inputs; no-argument runs build all built chapters. Add `summary.json` `{ requiredSteps }` per chapter.
6. `oracle/run.py [--chapter chN] [family ...]` per the plan; `python3 oracle/run.py` must check both chapters (Chapter 2 as before, Chapter 1's 19 cases including `sort-bins`).
7. `build-sw.mjs` precaches the whole `data/` tree, Chapter 1 figures and shipped art; skips art files that don't exist yet. Don't run it to write `sw.js`.
8. Tests: update the four owned test files where their inputs changed; add `tests/chapters.test.mjs` (catalog validation, both chapters' summaries, Chapter 1 counts).

## Done when

- `node tools/build-data.mjs` builds ch1 and ch2; the ch2 sha256 list equals the baseline (print `diff` result).
- `python3 oracle/run.py` passes all cases for both chapters (print its final line).
- `node --test tests/book.test.mjs tests/questions.test.mjs tests/labs.test.mjs tests/offline.test.mjs tests/chapters.test.mjs` passes; `node tools/check.mjs` passes.
