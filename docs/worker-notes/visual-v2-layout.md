# Worker notes: visual-v2-layout (visual v2, part 1)

## What changed
- `agent-book-game/game/flat.css` (new, linked last in `index.html`): status band, bench work area and footer, ruling sheet position, framed title, framed opening image. `--band-h` (126 px desktop, 100 px phone) is defined at its top.
- `src/ui/stage.js` deleted (canvas art, scrim, margin dots, lamp glow). `data-ga-world` is kept on the title and room screens; `data-room-art` stays on the title only. `data-ga-art-stage` stays on the chapter-end screen (nothing in the repo reads it).
- `src/ui/app.js`: no stage. Title is `div.titlewrap` with a framed `art/key-art.webp` (both sizes) and the card. `hatch()` is now `band()`: Clerk window (`.cwin`), customer slip (`.slipnote`, moved out of the desk), progress note, lamps, hall map. Tube, pipe, sill and pile are gone. The work desk is split into `.deskwork` (scrolls) and `.deskfoot` (hint, Probe, probe slip, Send). While a leaflet, question, index or opening sheet is open (`bare`), only the bar and the rail are drawn, and the dim layer is skipped. The empty `capsule.empty` is gone.
- `src/ui/room-open.js`: `roomOpening(..., { art })`; a room opening shows the chapter's `openingArt`. `src/main.js` passes `openingArt: entry.openingArt` to `mount` (both call sites).
- `art.css`: `.window` renamed `.cwin` (sed). `style.css`: five ruling-sheet position rules deleted (now in `flat.css`). Rail is flat paper with a hairline.

## Test expectations changed
- `tests/e2e/j1-first-two-minutes.test.mjs`: `.hatch .lamps` is now `.band .blamps` (class rename only, same lamp count assertion).
- `tests/offline.test.mjs`: `index.html` link order now ends `drag.css`, `flat.css` (new stylesheet).

## Checks
- `node tools/build-sw.mjs`, `node tools/check.mjs` (109 files, 0 failed).
- `node --test --test-concurrency=1 tests/*.test.mjs`: all pass after the offline test fix (log `.logs/v2-unit.log`, first run had the one offline failure).
- `node --test --test-concurrency=1 tests/e2e/*.test.mjs`: 65 pass, 0 fail (`.logs/v2-e2e.log`).
- `node tools/play-chapter.mjs ch1|ch4|ch5|ch10 --port 8751`: every row ok, 0 covered, 0 off-screen, 0 overflow, 0 console errors, both sizes (`.logs/v2-play-*.log`, summaries in `/private/tmp/codex-debug-screenshots/<ch>-build/`).

## Screenshots (`/private/tmp/codex-debug-screenshots/v2/`, `1280x800-` and `390x844-` prefix)
title, hall, chapter-opening, room-opening, reading, bench-ch1-sort, bench-ch1-messages, wrong-ruling, lab, question, bench-ch4-skills. Before shots: `v2-before/`.

## Left / not done
- Dead rules remain in `style.css` (old `.hatch`, `.window`, `.tube`, `.pipe`, `.lamps`, `.hallmap`, `.ticket`, `.desk > ...` and their media blocks). Nothing renders them; delete in a cleanup pass.
- `world`, `render`, `anim` will fail (accepted). Book hall blurred map, skills tiles clipped on phone, top-bar pills, room-end card content: not touched (not in this brief).
- Room images (`area-*`, `ch*-*.webp`) are still precached by `sw.js` but no longer shown except area images in openings.
- Tablet widths (601 to 899) hide the lamp caption; checked only at 1280x800 and 390x844 by eye.
