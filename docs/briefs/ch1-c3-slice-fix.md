# Brief: Chapter 1 Stage C3, slice fix round 1 (id `ch1-c3-slice-fix`)

Read `docs/briefs/ch1-common.md` first, then `docs/ch1-slice-feedback.md` (the owner's exact words U28–U32 and the lead's fix table), `DESIGN.md` (motion section), and `docs/worker-notes/ch1-c2-slice.md`.

The owner played the slice and asked for four changes. Make exactly these; nothing else.

## Fixes

1. **U28, background circles still.** Find the moving background circles/dots (`rg -n "@keyframes|animation" agent-book-game/game/*.css agent-book-game/game/src/ui`, and any JS that moves them). Make them static on every screen of both chapters (remove their animation, keep their look and position). Don't remove other UI feedback motion (button press, card drop) unless it is part of the background.
2. **U29, the Clerk still.** The Clerk's idle motion runs from a `requestAnimationFrame` loop in `agent-book-game/game/src/ui/app.js` (see `PROGRESS.md` Executor notes, Lead 11 default (e)) and possibly CSS. Remove the idle loop and any bob/sway so the Clerk stands still. Keep the Clerk's pose/expression changes on events (e.g. the "!" on a wrong send) if they are a swap, not motion. Remove dead code the loop leaves behind; if a test or the `ga` harness depends on the loop, update that test and note it.
3. **U30, question next to its cards.** In bench screens the customer slip (the question) sits at the top centre while the cards and bins sit at the bottom. Put the slip directly above the work area it asks about, as one connected block (slip, then cards, then bins, then Send), at 1280×800 and 390×844. Do it in the shared bench layout so every bench follows; check C1-S003 and C1-S005, and Chapter 2 benches S007 (`messages`) and one drag bench of your choice, before and after.
4. **U31, navigation back to the hall.** Add a "Book hall" button to the chapter's top bar (next to Pause and Index), visible on every chapter screen at both sizes, that leaves the chapter the same way the chapter-end action does (progress saved, focus back on the chapter's tile). Also: entering a chapter pushes a history entry, and the browser Back button (and Android back gesture) returns to the hall; Forward is not needed. Harness URLs (`?step=`, `?hook=1`, `?fast=1`) must not push history or show the button's effect differently.
5. **Record.** Append U28–U32 verbatim from `docs/ch1-slice-feedback.md` to `agent-book-game/requirements.json` `userWords` (byte check with a script), and add R31 (navigation back to the hall, U31) and R32 (calm screen: no moving background, still Clerk, U28 U29) and R33 (question next to its work area, U30) as `source: "user"` requirements quoting those words. U32 is deferred: no requirement.

## Files you own

`agent-book-game/game/src/ui/*` (any), `agent-book-game/game/*.css`, `agent-book-game/game/src/ui/benches/*.css`, `agent-book-game/game/i18n/en.json`, `agent-book-game/game/src/main.js` (history and hall return only), `agent-book-game/requirements.json`, tests that cover the files you change, and `tests/e2e/j11-book-hall.test.mjs` (add: Book hall button returns to the hall; browser Back returns to the hall).

## Checks at the end, once

`node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`, `node --test --test-concurrency=1 tests/*.test.mjs` (output `.logs/ch1-c3-units.log`), `node --test --test-concurrency=1 tests/e2e/j11-book-hall.test.mjs tests/e2e/j9-keyboard.test.mjs tests/e2e/j1-first-two-minutes.test.mjs` (output `.logs/ch1-c3-e2e.log`). Screenshots to `/private/tmp/codex-debug-screenshots/ch1-c3/`: C1-S003 at both sizes, a Chapter 2 bench at both sizes, a reading page with the top bar at 390, the hall after Back. Look at each.

## Reply

12 lines or fewer: each of the four fixes (what changed, file), the requirement IDs added, unit and journey totals, screenshot folder, anything not done.
