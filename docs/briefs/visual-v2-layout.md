# Brief: visual v2, part 1: flat work screens and a bench that fits (id `visual-v2-layout`)

BF main checkout, alone. Absolute paths, no `cd`, one simple command at a time. Never commit. Never touch `data/*/book/` text, `PROGRESS.md` or `REPORT.md`. Debug screenshots only under `/private/tmp/codex-debug-screenshots/`. Stop only your own PIDs; never `pkill` or `killall`. No network. No new images; don't delete any image file. Leave the untracked PNGs in `BF/assets/` alone.

## Why

Three independent reviews (`docs/reviews/visual-2026-12-14-summary.md`, read it first, then the three reports beside it) agree: room art behind the work screens is noise, and the bench top block pushes Send under the rail. Owner decision 2026-12-14: do it. Pictures appear only inside frames (title, chapter opening, room opening, chapter end); every work screen is plain paper. New art (one title image, ten chapter images, one chapter-end image, all 1200×900) comes later; build for that size now.

This supersedes earlier owner words about room art covering 60% of the screen and the lamp glow: `world`, `render` and `anim` will fail; that's accepted. Don't chase them.

## Do

1. **Flat work screens.** Bench, lab, reading, ruling, question, index, room end: plain `#FFFDF5` ground (token from `tokens.css`), no room picture, no scrim, no lamp glow, no margin dots. Remove the now-unused canvas loop in `src/ui/stage.js` (or the whole stage if nothing else needs it) and its harness hooks only if nothing reads them; keep `data-ga-world` working for the harness.
2. **Title.** The title art sits in a framed box: beside the title card on desktop, above it on phone, never behind it. Use `art/key-art.webp` for both sizes for now (stop using `key-art-tall.webp`).
3. **Room openings.** Rooms no longer have their own pictures. A room opening shows the chapter's image (`openingArt` in `data/chapters.json`) in a framed strip in the card, with the room name and Continue. Chapter opening keeps its framed image. Image frames are 4:3 on desktop; on phone a 16:10 crop of the middle (`object-fit: cover`), height capped so the text and Continue show without scrolling. Keep the card close under the top bar (no big blank band above it on phone).
4. **Nothing half-hidden behind sheets.** While a leaflet, question, index or opening sheet is open, don't render the empty grey bench panel (`capsule empty`) and the hatch behind it; a flat surround is enough.
5. **Bench that fits.** On desktop the top block (Clerk window, tube, pipe, lamps, hall map, stars note) is about 40% of the height. Make it one compact status band about 120-140 px tall: the Clerk window (keep the mascot, smaller, still showing the whole bun), the customer slip, lamps and progress in one row. Remove the decorative `.tube` and `.pipe`. The work area gets the rest of the height and scrolls on its own if it must; the hint and Send (and Probe where a bench has one) sit in a footer that never goes under the step rail. Same rule on phone.

## Limits

Every control visible and clickable at 390×844 and 1280×800. Text stays readable. Shared CSS and views only, same look in every chapter. Reduced motion still works. Journeys that assert the old backdrop or layout may need their expectations updated: change an assertion only where the owner's decision changed the behaviour, and list each one in your notes.

## Checks

`node tools/build-data.mjs` if content changed, `node tools/build-sw.mjs`, `node tools/check.mjs`, `node --test --test-concurrency=1 tests/*.test.mjs`, `node --test --test-concurrency=1 tests/e2e/*.test.mjs`, and replays at both sizes: `node tools/play-chapter.mjs ch1`, `ch4`, `ch5`, `ch10` (0 covered, 0 off-screen). Port 8751 for anything you serve.

Screenshots for the lead, at 1280×800 and 390×844, in `/private/tmp/codex-debug-screenshots/v2/`: title, book hall, chapter opening, room opening, reading, a bench in ch1 and ch4, a wrong ruling, lab, question.

## Write

`docs/worker-notes/visual-v2-layout.md`: what changed (files), each test expectation changed and why, check and replay results, screenshot list, what's left.

## Reply

10 lines or fewer.
