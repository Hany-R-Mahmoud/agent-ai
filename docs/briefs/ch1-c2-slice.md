# Brief: Chapter 1 Stage C2, first room slice (id `ch1-c2-slice`)

Read `docs/briefs/ch1-common.md` first, then `docs/worker-notes/ch1-b3a-runtime.md`, `docs/worker-notes/ch1-b5-close.md`, `docs/worker-notes/ch1-c1-sort-bins.md`, and the room `C1-room-intake` (steps C1-S001 to C1-S008) in `agent-book-game/game/data/ch1/steps.json` and `rooms.json`.

## Goal

The owner can play, on phone and desktop, from the book hall into Chapter 1 and through the whole first room (`C1-room-intake`: reading, both sort benches C1-S003 and C1-S005, the lab card, room end) and back to the hall, with no broken screen. This is the slice the owner plays next.

## Do

1. Start `npx ga serve agent-book-game` in the background on a free port (output `.logs/ch1-c2-serve.log`), stop it by PID at the end. Play a fresh profile from the hall through C1-S008 at 1280×800 and at 390×844. Screenshot every step (save to `/private/tmp/codex-debug-screenshots/ch1-c2/`) and look at each one.
2. Fix what you find, in the files where the problem is. Known already:
   - Chapter 1 opening at 390×844: the opening card sits at the bottom with a large blank area above it (`/private/tmp/codex-debug-screenshots/ch1-b5/chapter-1-opening.png`). It should sit like Chapter 2's area opening does at that size (compare with Chapter 2's opening via its hall tile).
   - Sort-bins ruling at 1280×800: the pink box repeats the rule statement that the RULE box below already shows (`/private/tmp/codex-debug-screenshots/ch1-c1/1280x800-wrong.png`). The pink box should say only which card goes where and the tempting mistake; the statement stays in the RULE box.
   - Hall at 1280×800: large empty area under the buttons (`/private/tmp/codex-debug-screenshots/ch1-b5/hall-1280x800.png`); balance it with existing spacing tokens, no new art.
   Also check: reading pages show Chapter 1 key points first and the full text one tap away, figures (`fig1-1` in the first unit) load, footnotes open, room name and backdrop placeholder (grey shape, no drawing), the lab card links to the pinned Chapter 1 lab, progress strip labels, room end screen, return to hall shows Chapter 1 progress.
3. Ownership: you may edit any file under `agent-book-game/game/src/ui/`, `agent-book-game/game/*.css`, `agent-book-game/game/src/ui/benches/sort-bins.*`, `agent-book-game/game/i18n/en.json`, `content/ch1/`. Not `game.js`, `save.js`, `transfer.js`, `seq/`, `tools/` or Chapter 2 data; if a fix needs them, describe it in your notes and the reply. Every Chapter 2 screen you touch through shared CSS must look the same as before: screenshot the Chapter 2 equivalent before and after each shared CSS change.
4. Checks at the end, once: `node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`, `node --test --test-concurrency=1 tests/*.test.mjs` (all unit tests; output to `.logs/ch1-c2-units.log`), then `node --test --test-concurrency=1 tests/e2e/j11-book-hall.test.mjs`.

## Reply

12 lines or fewer: done or not, fixes made (one line each), what's still wrong (with screenshot path), unit totals, J11 result. In your notes, list every screenshot path with one line on what it shows.
