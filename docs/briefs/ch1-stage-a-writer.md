# Brief: Chapter 1 Stage A, package data writer

You are the package writer for Chapter 1 of the Agent Book game. Do Stage A only. Another session (the lead) reviews your work against the "done when" below and may send you back for a fix round.

## Paths

- PKG = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/02-agent-book-ch1` (you write here)
- CH2PKG = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game` (read-only: file shapes and style)
- WRITER = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/_writer` (read-only: `gen_ch02.py` is the model for your generator, `WRITER-PROGRESS.md` shows how Chapter 2's writer worked)
- BF = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game` (the game; read-only in this stage. Never edit, commit or run builds there.)

## Read first

1. `PKG/execution-prompt.md` in full (sections 1, 2 and the Stage A row of section 4).
2. `PKG/PREP.md` in full (source commit, section line ranges, family proposal).
3. `CH2PKG/data/README.md`, then one example of each Chapter 2 data file to copy its shape: `sections.json`, `knowledge-rules.json`, `coverage-map.json`, `thought-questions.json`, `labs.json`, `owner-words.md`, a few files under `cases/` and `expected/`, and the `book/` folder listing.
4. `BF/content/rooms.json` (how Chapter 2 grouped steps into rooms) and `BF/oracle/run.py` plus the family solvers in `BF/oracle/families/` you will reuse.
5. `CH2PKG/visual-assets-prompt.md` and the file list of `BF/assets/` (style of image prompts).

For files over 300 lines, find headings with `rg -n` and read only the range you need.

## What to write in PKG/data/

1. `book/`: keep the three files already there. Add the 7 figures (`fig1-1.svg` to `fig1-6.svg` and `n8n-workflow-grayscale.svg` from `book-en/images/revised/`) and the Chapter 1 footnotes, fetched from github.com/bojieli/ai-agent-book at commit `2531d2b58129fb6d625ddcb6f924e068b8fcd076`. Find where Chapter 2's footnotes came from (CH2PKG `data/book/` and `data/README.md`) and do the same for Chapter 1. Add a licence file as Chapter 2 did (Apache-2.0). Download into a fresh empty folder under `/private/tmp/ch1-fetch/` first, check every SVG has no `<script>`, no `on*=` attributes and no external `href` other than fragment links, then copy into `data/book/`.
2. `owner-words.md`: Chapter 2's list from `CH2PKG/data/owner-words.md`, then U24 to U27 copied exactly, character for character, from `PKG/execution-prompt.md` section 1.
3. `sections.json`: the 16 reading units with their line ranges in `book/chapter1.md` (PREP section 1), key points first, same shape as Chapter 2.
4. `knowledge-rules.json`: Chapter 1's deciding rules, each with book lines, accuracy boundary and tempting mistake, same shape as Chapter 2.
5. `coverage-map.json`: every Chapter 1 step in book order, each step tied to its section, rule(s) and challenge family, and grouped into rooms (U25: you decide the rooms from the challenges, as `BF/content/rooms.json` did for Chapter 2). Every one of the 10 thought questions and 5 labs appears at its place in book order.
6. `cases/` and `expected/`: answer-keyed cases for every challenge step, same shape as Chapter 2's for the same family.
7. `thought-questions.json` (10, with the book's answer from `book/reference-answers-ch1.md`) and `labs.json` (5, from `book/chapter1-labs-README.en.md`).

## IDs (must not collide with Chapter 2)

Chapter 2 uses K1 to K47 (rules), S001 to S083 (steps), R1 to R19 (requirements). Use:
- rules `C1-K01`, `C1-K02`, …
- steps `C1-S001`, `C1-S002`, …
- rooms `C1-room-<name>`
- cases named after their step, as Chapter 2 names them, with the `C1-` step ID.
Before you fix the scheme, grep BF's loaders and solvers (`BF/oracle/`, `BF/tools/build-data.mjs`, `BF/game/src/seq/`) for ID patterns such as `S\d{3}` or `K\d+`. If a reused solver rejects the `C1-` form, keep the scheme anyway and list each such place in the report under "Stage B needs" (Stage B changes BF, not you).

## Families

Use PREP section 3 as the starting proposal and confirm each one against the Chapter 1 rules and the existing engine's rule notes. Reuse an existing family whenever its solver can decide the case. A new family only when none fits (the "sort into bins" play is the likely candidate): then write its solver in `PKG/oracle/families/<name>.py` and give the reason in the report. Prefer one general new family over several narrow ones.

## Scripts

- `PKG/_writer/gen_ch01.py`: writes `data/cases/` and `data/expected/`, modelled on `WRITER/gen_ch02.py`. Deterministic: running it twice gives the same files.
- `PKG/_writer/check_ch01.py`: for every file in `data/expected/`, recomputes the answer from its case with the existing solver in `BF/oracle/families/` (import it read-only, with `PKG/data` as the data folder; add BF's `oracle` folder to `sys.path`, don't copy it) or, for a new family, with `PKG/oracle/`. Prints one line per case and a final `N/N match`; exits non-zero on any mismatch.
- Run `python3 -I` is not needed for your own scripts; run them with `python3 <absolute path>`.

## Images

`PKG/visual-assets-prompt.md`: one prompt for each new image, in the style and structure of `CH2PKG/visual-assets-prompt.md` and matching the look of `BF/assets/`: the world map (all 10 chapters by their book titles), the Chapter 1 area, one backdrop per Chapter 1 room, and locked-chapter tiles if the world map needs them. Give each a file name, size and where it shows in the game. Never draw or generate images yourself.

## Report

Write `PKG/STAGE-A-REPORT.md` as you go: each file written with a one-line description, the room list with its steps, the family used per challenge step, any new family with its reason, the `check_ch01.py` result line, open questions, and a "Stage B needs" list (ID patterns, loader assumptions, anything BF must change).

## Done when

Every file above exists, `python3 PKG/_writer/check_ch01.py` ends with `N/N match` and exit 0, `gen_ch01.py` re-run leaves `git status`/file hashes unchanged, and the report is complete.

## Rules

- Never edit BF, CH2PKG, WRITER, `PKG/execution-prompt.md` or `PKG/PREP.md`. Never invent book content: every rule, key point and answer cites `chapter1.md` lines.
- English only for game text. Owner words stay in their original Arabic.
- Simple single shell commands; no `pkill`/`killall`; no commits, no push.
- Final reply, 12 lines or fewer: done or not, files written (counts), rooms count, steps count, families used, new family (if any), check result line, open questions. Details stay in the report.
