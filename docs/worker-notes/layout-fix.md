# Layout fix: prefix-cache and messages benches (2026-12-13)

Layout only. No engine, case, answer key, book text or generated data touched (only `tools/build-sw.mjs` output).

## Prefix-cache
- 390x844: no overflow any more in any prefix-cache step (Chapter 10's 66px cells fixed it). Nothing changed for phones.
- 1280x800 (real problem): the Last and New capsule strips kept their full width inside a scroll box, so long strips (C4-S018, 7 blocks) slid under the test lane and the test lane strip ran past its card. Fix in `agent-book-game/game/src/ui/benches/prefix-cache.css` (`min-width: 901px` block): strips wrap inside their lane, 66px cells, 48px cut gutters, same as the phone rules.

## Messages
- Cause: at 601px and wider, system, user and tool slips are 66 to 82px wide; the role chip and the 44px pin ring did not fit side by side, so the ring was pushed under the next slip (C5-S072 pin:1, C6-S025 pin:1 and pin:3).
- There is no `messages.css`; the bench styles are in `agent-book-game/game/style.css`. Fix there (block "layout-fix"): narrow slips stack chip over pin at 601px and wider, and the intro slips row is 252px tall at 1200px and wider so the text still fits.

## Replay (play-chapter.mjs, both sizes, 15 steps)
prefix-cache: C1-S031, S019, S020, S040 (ch2), C4-S018, C5-S019, C7-S058, C7-S059, C9-S035, C10-S008. messages: C1-S011, S007 (ch2), C5-S014, C5-S072, C6-S025.
All 0 overflow, 0 off-screen, 0 covered, 0 click fallbacks. Ch2 S019 (kv dials) is not solved by the play tool's search (same before and after, tool limit); its layout checks at the start state are clean at both sizes.
Checks: build-sw, check.mjs (109 files, 0 failed), unit tests 483 pass, journeys j7, j8, j9 pass.

Lead follow-up: after the stack fix, the first-capsule "pin ring" tag sat on the role chip of the narrow slip 2 at desktop widths. `drawParts` in `messages.js` now points it at an assistant slip ring (beside its chip) when one exists. C5-S072 replayed at both sizes: ok; j7-j9 7/7.
