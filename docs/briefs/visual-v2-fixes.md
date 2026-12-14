# Brief: visual v2, part 2: component fixes (id `visual-v2-fixes`)

BF main checkout, alone. Absolute paths, no `cd`, one simple command at a time. Never commit. Never touch `data/*/book/` text, `PROGRESS.md` or `REPORT.md`. Debug screenshots only under `/private/tmp/codex-debug-screenshots/v2-fixes/`. Stop only your own PIDs; never `pkill` or `killall`. No network. No new images; don't delete image files. Leave the untracked PNGs in `BF/assets/` alone.

Context: `docs/reviews/visual-2026-12-14-summary.md` and the three reports beside it; part 1 is done (`docs/worker-notes/visual-v2-layout.md`, new `agent-book-game/game/flat.css`). Owner decision 2026-12-14: carry out the shared findings.

## Do

1. **Skills bench (Chapter 4).** Skill IDs and intent IDs clip in narrow tiles at 1280 and 390, and sub-text drops to about 10 px (`src/ui/benches/skills.css`). Let IDs wrap at the dots (`overflow-wrap: anywhere` or a `<wbr>` after each dot), never below 13 px; at most 3 tile columns on desktop and 1 on phone; on phone stack each row (label above its choices).
2. **Top bar on phone.** The room name stays on one line (ellipsis if it must), and points read `0 pts` instead of a bare number. Desktop unchanged.
3. **Book hall.** Remove the blurred `world-map.webp` from behind the chapter grid (`hall.css`); the grid sits on a plain paper tray with the usual outline. On phone, the last visible chapter must not be cut mid-card without a cue: a visible scroll cue or enough bottom space.
4. **Room-end card.** Today it says only "<Room> complete" and Continue. Add the stars earned in that room and the next room's name ("Next: <room>"). Use existing i18n patterns in `en.json`; keep it one compact card.
5. **Chapter index.** The current step shows "Locked"; show "Current" (new i18n key) for the step the player is on.
6. **"More below" cue.** On rulings it can cover the last line of the rule (`.morecue`). Give it its own space so it never sits on text (padding at the end of the scrolling page, or a strip above the controls).
7. **Messages bench labels** ("slip tag", "pin ring", "hook", "ribbon end", "gap") must not overlap card edges or each other at 390 and 1280; keep them, just place them cleanly.
8. **Clean-up.** Remove the hatch, tube and pipe CSS rules in `style.css` that part 1 left unused (check with a search that no view renders those classes).

## Limits

Every control visible and clickable at 390×844 and 1280×800. Shared CSS and views only. Reduced motion still works. Change a test expectation only where the change above alters the behaviour on purpose; list each.

## Checks

`node tools/build-data.mjs` if content or i18n changed, `node tools/build-sw.mjs`, `node tools/check.mjs`, `node --test --test-concurrency=1 tests/*.test.mjs`, `node --test --test-concurrency=1 tests/e2e/*.test.mjs`, replays `node tools/play-chapter.mjs ch1` and `ch4` at both sizes (0 covered, 0 off-screen). Port 8761.

Screenshots at both sizes: skills bench, top bar on a bench (390), book hall, room-end card, index, a ruling with "More below", messages bench.

## Write

`docs/worker-notes/visual-v2-fixes.md`: per item the change (files), test expectations changed, check results, screenshot list.

## Reply

10 lines or fewer.
