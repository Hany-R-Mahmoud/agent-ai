# fix-play-b (blind-driven play fix, round 2 of 3)

Step numbering: the blind player's "bench 5" is S007 (messages family) and "bench 7" is S009 (run-loop). The brief's "S009 capsules 1-3 / bench 5" items are the S007 messages bench; its "run loop" items are S009. The messages bench has no CSS file of its own: its rules are in `game/style.css`, so its fixes sit in the one `/* fix-play-b */` block at the end.

## Done
1. Capsule 1 hint (`bench.hint1`): "The dashed End slot holds the missing {call} result: pin it there." `{call}` is the call name of the first empty result slot (messages.js passes it).
2. Layout stable at 1280: the move made the empty End slot show an id, so its width went 96 -> 148 px and every hook and ribbon shifted 20-50 px. Now the End slot is one width (148 px) at >= 601 px. Measured hooks/ribbons before and after the first move (shared-hook case): identical.
3. Capsule 3 / "nothing wrong": `bench.hint` now reads "Wrong? ... Cannot fix it? Pin it (a ring, or End). All fine? Pull Send." and "Look for what is wrong" is gone from `bench.hint1`.
4. Bench ids and names: no mid-word break (tool names wrap only after an underscore, via `<wbr>`), id pills are one line (`white-space: nowrap`, `wbr` removed from `idTag`), slips re-weighted (sys 1.15, usr 1, ast 2.6, tool 1.25) so the pills fit at 1280; pills 12 px (`--fs-xs` minus 2). The "Hangs here too" tag (`.bumpt`) is now inside its card (static), not on the card's edge. First-capsule part tags sit 4-6 px further from the part they label.
5. Warm Shelf (attention, weights kind): prompt "Set the hidden weight so the row sums to 1. To check first, put a bead on the test row and Probe: only the hidden weight is graded."; the test dial is labelled "Test bead (not graded)"; ruling unchanged (grades the hidden weight). Engine untouched. Dock: `.rail > .tag:not(.idx)` now `flex: 0 1 74px; min-width: 48px` at >= 601 px, so 17 steps fit and the Index button shows (rail scroll 1280/1280, Index at 1210-1268).
6. Run loop: each end-flag lamp shows its word (Done, Capped) beside the icon, plus the old tooltip and aria-label. Phone: the test lane now follows the roll (it was ordered after the dials, which was also against the DOM order); test lane starts at y 360 of 844 and is in the first screen.
7. Slip numbers: desktop shows "Slip N" on the first line of each card; phone shows it inside the role chip (two lines). `aria-hidden`, since the button's aria-label already has it.

## Not done
8. Lamps kept across reload: needs `game.js` (not mine). For the owner of game.js: in `persist()` (line ~53) write `at.lamps` next to `at.stars` while `s.lamps < LAMPS - s.stake`; pass it through `open(..., { lamps })` at the resume call (line ~144) and set `s.lamps = Math.min(LAMPS - s.stake, lamps)` after line 98; let `save.js` (line ~21 comment, same place as `at.stars`) accept `at.lamps` as an integer 0-3. Then a wrong Send then reload keeps the lost lamp. Not run: the wrong Send then reload play check (only a plain reload page load was opened).
- No stills flag added to `tools/stills.mjs` (not owned); stills came from `scratchpad/play.mjs` and were deleted.
- `ga spec-check ... --lint` not run.

## Open / for others
- Phone run loop: roll, test lane, then dials; the third dial is cut at the fold and the flag sits below it (a scroll cue shows). Putting the lane first trades which part is below the fold; the capsule cannot hold all of it at 390x844 without the hatch giving height (fix-look-b / fix-onboard own that).
- Phone: the "Hangs here too" tag adds about 14 px to its slip, so that slip's ribbon end moves down 14 px (hooks and the other ribbon stay). 1280 is stable.
- 1280 capsule is 11 px wider than before (content minimum); the Send lever moved right with it, nothing clips.

## Check
Playwright (fresh profile, `?hook=1`), 1280x800 and 390x844: S007 capsules 1-3, S009, S014 (first case = weights kind); no console errors; `node tools/check.mjs`: "checked 75 files, 0 failed". Stills looked at: 3 before, 4 after (S007 cap2 moved 1280, S014 1280, S007 cap1 390, S009 390).

## Strings
Reworded: `bench.hint`, `bench.hint1`, `att.hint.weights`, `att.f.bead`. Added: `loop.word.answered`, `loop.word.round_limit`. Only `i18n/en.json` exists. No Appendix B string touched.
