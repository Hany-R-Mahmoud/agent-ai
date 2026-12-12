# Brief: Chapter N Stage A, package data (id `chN-stage-a`)

Your call gives N and PKG. You write the chapter's package. Stage A only. The lead reviews against "done when" and may send one fix round.

## Paths

- PKG = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/<NN>-agent-book-chN` (you write here, and scratch under `/private/tmp/chN-stage-a/`)
- MODEL = `PKG/../03-agent-book-ch3` (read-only): the latest finished package. Copy its file shapes, `_writer/` scripts (`gen_ch03.py`, `check_ch03.py`, `build_metadata.py`, `fetch_book.py`) and `oracle/families/` approach.
- BF = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game` (the game; read-only for you).

## Read first

1. `PKG/execution-prompt.md` in full. Section 4 is your checklist.
2. `PKG/PREP.md` (source commit, sections with line ranges, questions, labs, family hints).
3. `MODEL/STAGE-A-REPORT.md` and one of each MODEL data file.
4. `BF/docs/ch1-handoff.md`.
5. The families you plan to use: solver in `BF/oracle/families/<name>.py`, engine in `BF/agent-book-game/game/src/engine/families/<name>.js`, bench in `BF/agent-book-game/game/src/ui/benches/<name>.js`, and the Chapter 2 or 3 cases that use them (`BF/data/cases/`, `BF/data/ch3/cases/`). Available: Chapter 2's 16, `sort-bins`, `rank-list`, and the Chapter 3 modes `chunk-overlap`, `chunk-prefix` (compression) and `knowledge-review` (prompt-rules).

For files over 300 lines, find headings with `rg -n` and read only the range you need.

## Must hold

1. IDs: rules `CN-K01`.., steps `CN-S001`.., rooms `CN-room-<name>`, questions `CN-Q..`, cases `CN-S0xx-1` and replay `-2`, the same zero padding as MODEL.
2. Key points: 3 to 6 per reading unit and per rule, 5 to 6 per answer; each cites its own book lines, at most 20 words, says something the others in its entry don't. Count them with a script.
3. Cases test the rule: hidden facts, the solver decides from the cited rule and raises when it can't; at least 6 items where the family uses cards or items; one misconception item or case; one replay case per challenge step with different items. One solver proof per challenge (scratch copy, misconception reading changes the answer).
4. Variety (owner U36): at least 4 different families; at most 3 `sort-bins` challenges; every room at least 2 challenges (a room of 3 steps or fewer may have 1). About one challenge per 5 steps.
5. Reuse a family or an existing mode wherever its solver decides the case. A new mode of an existing family, or a new family, only when none fits; give the reason in the report. A new mode or family must state the case fields the browser bench needs.
6. Every step in `coverage-map.json` has its family tag and first-pass and replay case IDs.
7. Plain short sentences in everything a player reads. Book text in `data/book/` stays verbatim.
8. Figures: fetch into a fresh folder under `/private/tmp/chN-stage-a/`, check SVGs for `<script>`, `on*=` and outside `href`, then copy; list them in `data/book-assets.json`.
9. `owner-words.md`: MODEL's list as is. `visual-assets-prompt.md`: one area image `area-chN.webp` and one backdrop per room `chN-<room>.webp`, in MODEL's style, no readable text.
10. Generator deterministic (run twice, same hashes). `python3 PKG/_writer/check_chNN.py` ends `N/N match`, exit 0.

## Report

`PKG/STAGE-A-REPORT.md` like MODEL's: files, rooms with steps, challenge table (step, family or mode, rule with lines), new modes or families with reasons and case fields, key-point min/max per kind, check line, solver proofs, hash re-run, "Build needs".

## Done when

Everything above holds and the report is complete. No commits. Final reply, 10 lines or fewer: rooms, steps, challenges per room and family, new modes or families, key-point min/max, check line, build needs.
