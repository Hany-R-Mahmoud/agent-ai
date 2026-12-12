# Brief: Chapter 1 Stage B0, book world design (read-only)

You write the technical plan for Stage B. You don't change code. The lead reviews the plan, then gives each part to an implementation worker.

## Paths

- BF = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game` (the game, its own git repo; Chapter 2 closed at `187e2f2`)
- PKG = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/02-agent-book-ch1` (Chapter 1 package, accepted; read-only)

## Read

1. `PKG/execution-prompt.md` sections 2 to 4, and `PKG/STAGE-A-REPORT.md` ("Stage B needs").
2. `BF/AGENTS.md` (reuse map, rules for later chapters), `BF/DESIGN.md` headings only.
3. The code that assumes one chapter, found by reading: `BF/tools/build-data.mjs`, `BF/tools/build-book.mjs`, `BF/tools/build-chapter.mjs`, `BF/tools/check-key-points.mjs`, `BF/tools/check.mjs`, `BF/tools/build-sw.mjs`, `BF/oracle/run.py`, `BF/agent-book-game/game/src/main.js`, `game.js`, `save.js`, `seq/sequence.js`, `seq/chapter.js`, `seq/transfer.js`, `ga-adapter.js`, the screen that shows the title/area/chapter end in `game/src/ui/`, `BF/content/rooms.json`, `BF/agent-book-game/ga.json`, `BF/agent-book-game/requirements.json` and `design/knowledge.json` (structure only), and the unit tests that cover save, transfer and sequence in `BF/tests/`.
For any file over 300 lines, find the parts with `rg -n` and read ranges only.

## Decisions already taken (don't reopen)

1. One world, the "book hall": a screen listing all 10 chapters in book order by their book titles (take the 10 English titles from where `PKG/visual-assets-prompt.md` got them; cite the source). Built chapters (1 and 2) open; unbuilt ones show their title and a lock, nothing else.
2. A chapter opens when the one before it is complete. Chapter 1 is always open. Chapter 2 is open if Chapter 1 is complete or if the device already has Chapter 2 progress (any old save or `AB1` code) — the owner's progress keeps it open.
3. Chapter end leads back to the hall; entering a chapter plays its opening (Chapter 2's existing area opening; Chapter 1 gets the same kind of opening with a grey placeholder until the owner's image arrives).
4. Whole-book progress (chapters done, steps done) saved per device in local storage; one transfer code carries the whole book. Old Chapter 2 saves load unchanged into Chapter 2; old `AB1` codes still import into Chapter 2.
5. Adding a later chapter = adding its data folder and its entry in one chapter list file, nothing else.
6. Chapter 2's IDs stay as they are (K1–K47, S001–S083, R1–R19). Chapter 1 uses `C1-K..`, `C1-S..`, `C1-Q..`, `C1-room-..`.
7. Reuse first: the step machine, reading, save, transfer, style and adapter change only as far as the world needs.

## Write `BF/docs/ch1-world-plan.md`

1. Current state: for each single-chapter assumption, file and line, one line each.
2. Chapter list file: path, shape (id, number, title, built, data folder, opening art slot), and who reads it.
3. Data pipeline: how `build-data.mjs`, `build-book.mjs`, `check-key-points.mjs`, `oracle/run.py` take a chapter (argument or loop over the chapter list), where Chapter 1 package data is copied into BF (source folders under `BF/data/` and `BF/content/` per chapter, keeping Chapter 2's current paths working or moving them with every reference updated), and the generated output per chapter (`game/data/ch1/`, `game/data/ch2/`).
4. Save: new storage shape (book-level object with per-chapter state), the key name, the version number, the migration from the current shape with an exact example, and what happens on a corrupt or future-version save.
5. Transfer: new code format for the whole book (prefix, fields, checksum as now), decoding of old `AB1` into Chapter 2, size limit if any, exact examples.
6. Runtime: how `main.js`/`game.js` start at the hall, enter a chapter, load its data, return at chapter end; how the step machine gets the current chapter; the `ga-adapter.js` and `ga.json` impact (harness episodes must still reach Chapter 2 benches).
7. Hall screen: layout at 390 and 1280 px using existing tokens and components (`DESIGN.md`), states (open, locked, done with step count), focus and keyboard, the grey placeholder for the hall art until `PKG/visual-assets-prompt.md` images arrive.
8. Requirements: new requirement IDs for the world and Chapter 1 (not R1–R19), owner words U24–U27 in `userWords` (exact text from `PKG/data/owner-words.md`), Chapter 2 owner exceptions repeated for Chapter 1; `design/knowledge.json` entries for `C1-K..` rules with sources; what `npx ga spec-check agent-book-game --lint` needs.
9. Tests: which existing unit tests and journeys change, and the new tests (migration from an old save fixture, `AB1` import, new code round trip, progression lock rules, hall render). Name every file.
10. Work split for Stage B: 3 to 5 parts, each with goal, files owned (no overlap between parts that run in parallel), order, contracts between parts (function signatures, data shapes), and the check each part runs (only tests for its changed files).
11. Risks and open questions, one line each, with your default.

Keep the plan under 300 lines. Quote file paths exactly.

## Rules

Read-only except `BF/docs/ch1-world-plan.md`. No commits, no builds, no servers, no test runs. Simple single shell commands. Final reply, 10 lines or fewer: done or not, plan path and line count, number of parts, top 3 risks.
