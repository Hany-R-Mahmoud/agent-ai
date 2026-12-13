# close-motion worker notes

## What moves
- Room art backdrop (`game/src/ui/stage.js`, every room and the title): one warm lamp glow near the top centre that breathes on a 6 s cycle (about 15 frames a second, glow strength only; nothing moves). Under `prefers-reduced-motion: reduce` it is drawn once, still.
- Panels (`game/art.css`): every `.sheet` except rulings eases in over 0.3 s (fade and 8 px rise), no loop. Reduced motion: no animation.
- No moving shapes, no Clerk motion.
- Art is more visible: cream scrim over room art 0.64 to 0.5, 2 px blur removed (saturation 0.8 kept).

## Suites (before: `.logs/ch1-e1-verify.log` in the main tree; after: `.logs/motion-verify1.log`, `motion-verify2.log`)
- render: FAIL (phone: nothing moves in 1.5 s) -> PASS (desktop and phone).
- anim: FAIL -> FAIL. All 18 cases still report no action-driven motion by 96 ms and idle/action motion in under half the samples. The probe turns off CSS animation and transitions and counts pixels changing by 18 or more per channel between 32 to 408 ms samples; a 6 s glow or a 0.3 s fade cannot do that. The only way is fast or large motion, which the owner ruled out (U28, U29). One run showed "reduced-motion region keeps moving" in one case; it was a NaN gradient bug from ResizeObserver passing entries as the time, fixed, and the second run has none.
- world: FAIL -> FAIL, unchanged 22% desktop and 13% phone (not re-run after round 1: no layout change). The median includes the opening reading sheets and ruling cards, where the opaque dim layer and sheet cover the whole screen (0%). On bench screens alone, measured: desktop 40 to 55%, phone 15 to 31%. Reaching 60% / 50% would need the dim layer and panels to be see-through or the benches to shrink; both would hurt reading or covered controls. Not done.
- art: FAIL -> FAIL (A8, A9 live art checks; A17 staging evidence missing: informed-149 desktop, real input did not change game state). Not touched: these are about the art checks and staging evidence, not motion.

## Replay
`tools/play-chapter.mjs ch1 --port 8712`, both sizes (390x844, 1280x800): 30 rows, all ok, no covered, off-screen or overflowing controls, no console errors (after the NaN fix). Same as before the change (31 ok lines both times).

## Checks
`node tools/build-sw.mjs`, `node tools/check.mjs`: 109 files, 0 failed. No unit tests touch stage.js or art.css.

## Open
- anim and world cannot pass under the owner's motion limits and with benches uncovered; art A8, A9, A17 need a separate look.
- Measurement note: a world-share check by hand needs a browser context with CSP bypassed (serve-headers blocks injected style).
