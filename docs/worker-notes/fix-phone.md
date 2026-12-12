# fix-phone (WT `.worktrees/fix-phone`, branch `w/fix-phone`, port 5480)

Status: items 1, 2 and the 44 px ribbon ends done in CSS and measured; dock right-edge peek, the Lamps caption on very long tickets and a full 83-step sweep are open (see the end).

## Changes (all CSS, no JS)
`agent-book-game/game/style.css`
- Phone `.hatch.work` (bench band) rewritten with relative units. The Clerk window is one column `--col: clamp(84px, calc(71vw - 143px), 134px)` (134 at 390 as before, 112 at 360, 84 at 320). The band is a grid (`padding-left: calc(var(--col) + 16px)`), height `auto` with a min of window + 22 px. Ticket, progress note, tube, lamps, caption, hall map are in flow (`position: static`), ordered tube, lamps (same row), caption, hall map. No fixed px left/width for them any more, so nothing runs off the right edge at 320 or 360 and nothing can touch (the ticket is no longer cut or overlapped by the note). The old fixed rules (`left:150px; width:232px`, lamps `left:254px`, `.note` tops, caption 124 px) are gone.
- Rail (dock) on a phone: `scroll-snap-type: x mandatory`, `scroll-padding-left: 12px`, chips snap at their left edge, and a trailing `::after` spacer lets the last chip scroll to the left edge. `app.js` already sets `scrollLeft = here.offsetLeft - 12`, which is now exactly a snap point, so the left edge never cuts a chip. Mask fade at the left is 12 px (the padding).
- Bar: at <= 380 px the "points" unit is visually hidden, at <= 340 px the "Best" label too (still read by screen readers), so the room pill ("Press and Annex") is whole at 360 and 320 (it truncated to "Pres..." at 320).
- `.hook .knob, .ribbon .knob` 44 x 44 on a phone (were 32; the buttons were already 44).
`agent-book-game/game/src/ui/benches/prompt-rules.css` (S034, phone block): parcel padding and slot trimmed, shelf caption visually hidden (section keeps its aria-label), gate rows 44 px with no gap. All five gates are above the fold at 390 x 844 (gate 5 bottom 695, capsule bottom 706; before 745).

## Measured (Playwright, fresh profile, `?hook=1`, script in my scratchpad)
- 23 bench steps x 390x844, 360x740, 320x640: 0 hatch clips, 0 overlaps, 0 cut text, 0 targets under 44 px (ribbons, hooks, pins, grab, End, lever), 0 console errors. Before: 900+ findings (hatch clip at 320 and 360, ticket cut and overlapping the note at all three sizes).
- 1280x800 (S007, S034, S065, S073): hatch 340 px, ticket box and bar unchanged; only the old desktop pipe/tube overlap (by design).
- Hatch height now follows content: 193-203 px at 390 (was 196), 203-221 at 360 and 320 for the shown steps; long asks grow it (S019 about 290 at 320).
- Stills (looked at 3 of 16): `BF/agent-book-game/qa/shots/fix-phone/{S007,S034,S065,S073}-{390x844,360x740,320x640,1280x800}.png`.

## Open
- Dock: at the right edge a half chip still shows as a peek ("Leaflet" cut at 320). The left edge is clean now. If the owner wants no cut chip at all, size the tags to a whole number of chips per width (for example `width: calc((100% - 24px) / 5)` with 4 at <= 340 px).
- At 320x640 a long ask (S019, S068) makes the band 290-310 px and the desk 230 px; the stage scrolls. A shorter Clerk or hiding the progress note at <= 340 px would give the room back.
- S034 at 360x740 and 320x640 still scrolls (stage 351 and 250 px high): the fifth gate needs a scroll there.
- Not run: stills of the other 19 bench steps, lab and read hatches (the generic phone `.ticket { left: 204px; width: 172px }`, `.tube`, `.lamps` rules at style.css lines 185-193 are still fixed px for 390; the lab hatch at 320 is likely clipped by the same cause). Next worker: apply the same `--col` approach to `.hatch.lab` / bare `.hatch`.
- Pre-existing (not mine): 1280 hatch pipe overlaps tube by design.

## For other owners
- None needed (no JS, test or data change). `sw.js` must be regenerated on merge (CSS files changed), as in earlier rounds.
