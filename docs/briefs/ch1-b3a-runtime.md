# Brief: Chapter 1 Stage B3a, world runtime (id `ch1-b3a-runtime`)

Read `docs/briefs/ch1-common.md` first, then `docs/ch1-world-plan.md` sections "Browser runtime and hall" and part 3 of "Verification and work split", and the notes `docs/worker-notes/ch1-b1-data.md` and `docs/worker-notes/ch1-b2-save.md` (contracts already merged: `game/data/chapters.json`, `game/data/chN/summary.json`, `save.js` `chapterStore`, `readBookSave`, `writeBookSave`, `onBookSaveChange`, `bookSaveIssue`, `transfer.js` `encodeBook`, `decodeBook`, `mergeBook`).

A second worker (`ch1-b3b-hall`) builds the hall screen at the same time. You call it through this contract and don't edit its files:

```js
// agent-book-game/game/src/ui/hall.js
export function mountHall(root, { catalog, statuses, issue, onEnter, onTransfer, onCredits, onRecover, focusChapter }) → { update(statuses, issue), destroy() }
// statuses: { [chapterId]: { open, done, completedSteps, requiredSteps, unavailable } }
// issue: null | 'corrupt' | 'future'  (from bookSaveIssue())
```

## Goal

The game starts at the hall, enters a chapter, plays it with its own save, and returns to the hall at chapter end. Chapter 2 plays exactly as before once entered.

## Files you own

`agent-book-game/game/src/main.js`, `game.js`, `ga-adapter.js`, `seq/chapter.js`, new `seq/world.js`, and under `agent-book-game/game/src/ui/`: `app.js`, `room-open.js`, `chapter-end.js`, `progress.js`, `lab-card.js`, `question.js`, the transfer UI file (find it with `rg -n "decode\(" agent-book-game/game/src/ui`); `agent-book-game/ga.json`; tests `tests/seq.test.mjs`, `tests/seq-play.test.mjs`, `tests/seq-core-fix.test.mjs`, `tests/seq-ui.test.mjs`, `tests/seq-ui-fix.test.mjs`, `tests/gate4-harness.test.mjs`, new `tests/world.test.mjs`.

## Steps

1. `seq/world.js`: `chapterStatus(entry, catalog, summaries, book)` and `loadCatalog()`, `loadSummaries(catalog)` per the plan (only built chapters open; ch1 always; chN needs ch(N-1) complete; ch2 also open when `book.chapters.ch2` exists; complete chapters stay open; unknown summary gives `unavailable`).
2. `main.js`: load strings and catalog, mount the hall with statuses, `enterChapter(id)` (recheck access, load that chapter's data, labs, notes, questions and the cases its steps use, create the game with `chapterStore(id)`), and back to the hall on chapter end. Guard overlapping entries.
3. Chapter-aware loaders: `seq/chapter.js`, `question.js`, `lab-card.js`, `app.js` notes fetch use the active chapter's base, not a Chapter 2 default.
4. Opening: entering a chapter from the hall plays its area opening (Chapter 2's existing one; Chapter 1 uses the same component with a grey placeholder block where `art/area-ch1.webp` would be, title and text from chapter data). Chapter end gets a "Book hall" action that tears down the chapter (subscriptions, listeners) and returns focus to the chapter's tile.
5. Transfer UI: export with `encodeBook(readBookSave())`, import with `decodeBook` then `mergeBook` and one `writeBookSave`. Preview shows counts per chapter. Old `AB1` codes import into Chapter 2.
6. Harness: `?step=`, `?hook=1`, `?fast=1` keep working without the hall and default to Chapter 2; `?chapter=ch1` selects Chapter 1. `__GA__` API unchanged. Keep `ga.json` pointing harness runs at Chapter 2.
7. Tests: `tests/world.test.mjs` for status rules (locked, unbuilt, unlock after required steps, ch2 legacy access, done counts, unavailable). Update only the fixtures of the listed seq/harness tests that broke from the new injection; don't weaken assertions.

## Done when

`node --test` on your listed test files passes (they may import `hall.js`; if it doesn't exist yet when you test, stub it in the test, not in the source); `node tools/check.mjs` passes; `node tools/build-data.mjs` still succeeds. In your notes, list each manual path you could not test in a browser.
