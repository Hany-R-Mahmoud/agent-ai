# Brief: Chapter 3 Stage A, package data writer (id `ch3-stage-a-writer`)

You write the Chapter 3 package of the Agent Book game. Stage A only. The lead reviews your work against the "done when" and may send one fix round.

## Paths

- PKG = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/03-agent-book-ch3` (you write here)
- MODEL = `PKG/../02-agent-book-ch1` (read-only: the model package, closest shape; copy its file shapes, `_writer/` scripts and `oracle/families/sort_bins.py` approach)
- CH2PKG = `PKG/../01-agent-book-game` (read-only)
- BF = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game` (the game; read-only. Never edit, commit or run builds there.)

## Read first

1. `PKG/execution-prompt.md` in full. Section 4 is your checklist: every item, exactly.
2. `PKG/PREP.md` in full (source commit, 25 sections with line ranges, 9 thought questions, 12 experiments, family hints).
3. `MODEL/STAGE-A-REPORT.md`, then one of each MODEL data file for its shape, `MODEL/_writer/gen_ch01.py`, `check_ch01.py`, `build_metadata.py`, `MODEL/oracle/families/sort_bins.py`.
4. `BF/docs/ch1-handoff.md` (what each Chapter 1 repair round taught; ship it right the first time).
5. `BF/oracle/run.py` and the solvers in `BF/oracle/families/` you reuse (`pet-shop`, `run-loop`, `prompt-rules`, `compression`, `cache-share`, `billing`, `sort_bins` ...). The Chapter 1 `sort_bins.py` is in `BF/oracle/families/` too.

For files over 300 lines, find headings with `rg -n` and read only the range you need.

## Must hold (each cost a repair round in Chapter 1)

1. IDs: rules `C3-K01`.., steps `C3-S001`.., rooms `C3-room-<name>`, questions `C3-Q..`, cases named after their step (`C3-S0xx-1`, replay `-2`). Follow MODEL's exact ID form (zero padding) so BF's Chapter 1 loaders accept it.
2. Key points: 3 to 6 per reading unit and per rule, 5 to 6 per thought-question answer. Each cites its own book lines, at most 20 words, and says something the others in its entry don't. Count them with a script before you finish.
3. Cases test the rule: hidden facts, the solver decides from the cited rule's statement and raises when it cannot place an item; at least 6 cards where the family uses cards, at least one bin with two or more; one card on the rule's misconception; one replay case per challenge step with different items. Prove one case per family: change one item to the misconception reading in a scratch copy and show the solver's answer changes. Record it in the report.
4. Every step in `coverage-map.json` has its family tag and its first-pass and replay case IDs.
5. Reuse a family wherever its solver can decide the case. For retrieval scores (BM25, fusion, reranking), first try `cache-share` or `billing` dials; a new family only if neither fits, with its solver in `PKG/oracle/families/` and a written reason in the report. Prefer one general new family.
6. Plain, short sentences in everything a player reads. Book text in `data/book/` stays verbatim.
7. Figures: fetch into a fresh empty folder under `/private/tmp/ch3-fetch/`, check each SVG for `<script>`, `on*=` attributes and outside `href` (fragments only), then copy. List them for the asset manifest.
8. `owner-words.md`: MODEL's list as is.
9. Generator is deterministic (second run, same hashes).

## Report

`PKG/STAGE-A-REPORT.md`, written as you go: files with one line each, rooms with their steps, family per challenge step, any new family with its reason, key-point counts (min and max per kind), the `check_ch03.py` result line, the solver proofs, the deterministic re-run result, open questions, and "Build needs" (anything BF must change; expected: none beyond a new family if you add one).

## Done when

Every item of execution-prompt section 4 exists, `python3 PKG/_writer/check_ch03.py` ends `N/N match` with exit 0, the generator re-run leaves hashes unchanged, and the report is complete.

## Rules

Don't edit BF, MODEL, CH2PKG, `execution-prompt.md` or `PREP.md`. Never invent book content. English only for game text; owner words stay in Arabic. Simple single shell commands; no `pkill`/`killall`; no commits, no push. Final reply, 12 lines or fewer: done or not, file counts, rooms, steps, families used, new family (if any), key-point min/max, check line, open questions.
