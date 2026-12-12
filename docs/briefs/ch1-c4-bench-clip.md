# Brief: Chapter 1 Stage C4, bench clipping after the U30 layout (id `ch1-c4-bench-clip`)

Read `docs/briefs/ch1-common.md`, `docs/ch1-slice-feedback.md` (U30) and `docs/worker-notes/ch1-c3-slice-fix.md`. The C3 changes are uncommitted in the checkout; build on them.

## Problem

C3 moved the customer slip into the flow directly above the bench work area (U30, owner's request; keep that). At 1280×800 this pushed the work area down and its frame now clips the bench content in Chapter 2:
- `/private/tmp/codex-debug-screenshots/ch1-c3/after-1280-S007.png`: the messages slips are cut off at the bottom (Slip 2 text, Slip 3 tool calls, the hooks and ribbon are hidden). Compare `before-1280-S007.png`, where everything showed.
- `/private/tmp/codex-debug-screenshots/ch1-c3/after-1280-S009.png`: the run-loop Test lane and the TOTAL MESSAGES counter are cut off.
390×844 looks right (the page scrolls).

## Goal

At 1280×800 and 390×844, on every bench of both chapters: the slip sits directly above its work area (U30), and no bench content is clipped or hidden. A player can see and reach every control without the content being cut by its frame.

## How (choose the smallest that works)

Make room at desktop size instead of clipping, for example: let the bench stage grow and the page scroll vertically when content is taller than the viewport (as at 390), and/or tighten the top band (Clerk card, hall map, stars line) so more height goes to the work area. Don't shrink bench content text below the existing type scale. Don't move the slip back to the top centre.

## Files you own

`agent-book-game/game/style.css`, `agent-book-game/game/art.css`, `agent-book-game/game/src/ui/app.js`, `agent-book-game/game/src/ui/stage.js`, bench `.css` files under `agent-book-game/game/src/ui/benches/` (layout only).

## Check

1. Screenshot every Chapter 2 bench step and both Chapter 1 sort benches at 1280×800 and 390×844, using the `?step=` harness URL (`npx ga serve agent-book-game` on a free port in the background; stop it by PID after). Save to `/private/tmp/codex-debug-screenshots/ch1-c4/`. Look at every image: list in your notes each step with "ok" or what is clipped. Then fix and re-shoot only the failing ones.
2. Also in the browser at each size, for each bench: compare the work-area frame's `scrollHeight` with its `clientHeight` (and `scrollWidth`/`clientWidth`) with a small script; report any frame where the content is larger and not reachable by scrolling.
3. Once at the end: `node tools/build-sw.mjs`, `node tools/check.mjs`, `node --test --test-concurrency=1 tests/*.test.mjs` (output `.logs/ch1-c4-units.log`), `node --test --test-concurrency=1 tests/e2e/j1-first-two-minutes.test.mjs tests/e2e/j9-keyboard.test.mjs tests/e2e/j11-book-hall.test.mjs` (output `.logs/ch1-c4-e2e.log`).

## Reply

10 lines or fewer: what changed, bench steps checked (count) and any still clipped, unit and journey totals.
