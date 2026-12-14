# close-clerk-world worker notes

## Changed
- `agent-book-game/game/src/ui/app.js`: `nod()` sets `data-nod="a|b"` on the root on every act (`onAct`) and on the Done stamp (`triggerLanded`); cleared after 300 ms. The existing `__GA_LIFE__` revision/pose witness is untouched.
- `agent-book-game/game/art.css`: keyframes `clerknod-a/b` (rotate -2.5deg, scale 1.025 at 40%, back to rest; 250 ms, ease-out) on `[data-nod] .clerk` (covers `img.clerk` and `figure.clerkrule .clerk`), reduced motion: none. The `.rail` strip is now transparent (tabs keep their own opaque fill).
- `agent-book-game/game/tokens.css`: `--dim` alpha 0.82 -> 0.45, so the dim layer is not counted as a panel by `world`.
- `sw.js` regenerated.

## Clerk reaction
250 ms tilt (-2.5 deg, 2.5% scale, origin at the feet) that settles, one per press. No idle loop. Two alternating keyframe names restart it on a press during a nod.
Do not use `Element.animate()` or a requestAnimationFrame class toggle: the `ga` agent wrap replaces `animate` with an unsupported stub and the `world` suite then hangs the page (renderer at 100% CPU, killed after 20 min; tried twice). CSS keyframes are safe.

## World numbers (median of the suite's 4 shots, `world`)
- before: desktop 22%, phone 13%. after: desktop 49%, phone 19%. Still FAIL (need 60 / 50).
- The dim change was the big gain. Per screen kind after (ch1, own measure with the suite's `frameMetrics`): desktop read sheet 62-70%, bench 40-58%, question sheet 20%, lab 69%; phone read sheet 1%, bench 13-41%, question 20%, lab 65%.
- Not done (limits win): narrower sheets (reading pages are paged to the sheet), shorter phone sheets (phone reading would need many more pages), see-through panels. Benches stay opaque so text stays readable; reaching 50% on phone needs the bench panel itself to shrink.

## Suites (`.logs/ccw-verify1.log`, one run)
world FAIL 49/19. art FAIL: A8, A9 live checks; A17 staging evidence missing (informed-149 desktop, "real input did not change game state"; same as before, the harness pointer press did not change state, so the nod is not what blocks it). readability PASS, i18n PASS, render PASS.
Not done: extra side lamps for A8 (no budget left); no second fix round.

## Replay and checks
- `play-chapter.mjs ch1` and `ch5` (default both sizes; the brief's `--sizes` takes a value, bare `--sizes` crashes): ch1 30 rows ok, ch5 all rows ok, 0 covered, 0 off-screen.
- `node tools/build-sw.mjs`, `node tools/check.mjs` (109 files, 0 failed). No unit test covers the changed files.
- Journeys j1, j7, j8, j9, j10 serially: 10 pass, 0 fail.

## Still failing
world (49 / 19), art A8, A9, A17. A8 idea left: two side lamp glows on the room art with the same 6 s breath in `ui/stage.js`.
