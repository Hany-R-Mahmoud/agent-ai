# s007-endrow (WT `.worktrees/s007-endrow`, branch `w/s007-endrow`, port 5471)

Status: item 1 (S007 capsule 2 End row) done in CSS; item 2 (S065 at 320x640) measured, cause found, NOT fixed (needs a hatch re-layout in shared `style.css` rules, listed below). `node tools/check.mjs`: checked 75 files, 0 failed. `ga spec-check --lint`: contract is well formed.

## 1. S007 capsule 2, 390x844 (done)

Change: one block appended to `agent-book-game/game/style.css` (end of file, `@media (max-width: 600px)`), scoped with `.slips:has(.endspot)` so only the messages strip (S007, the only user of `.endspot`) changes; the other strip users (S025 layout etc.) and the global `.hint` / `.pile` are untouched:
- `.slip { grid-template-columns: auto 1fr 44px }`: the role chip takes its own width. "assistant" needs 82 px, "user" and "tool" chips are 44 px, so the text column of those slips grows from 144 to about 170 px (slip 2 drops from 3 lines to 2, slip 4 from 2 to 1).
- `.slip-body { padding: 0; line-height: 1.2 }` and `.slip:not(.tol) .slip-body { font-size: var(--fs-sm) }`: the body was a 17 px block with `line-height: normal` around 15 px text, so every line was 22 px, not 18. Same text, 4 px tighter per line.
- The ribbon room (`.slips { padding-right: 56px }`), the 44 px pin and End targets, and the sticky End rule (line 571) are unchanged.

Measured at 390x844, capsule 2 (`msg-swapped-ids`) at rest (scrollTop 0), before and after:
- slips (top-bottom): before 256-308, 312-386, 390-500, 504-570, 574-657; after 256-304, 308-366, 370-476, 480-528, 532-594.
- last slip bottom vs End top: before 657 vs 622 (covered by 35 px); after 594 vs 598 (4 px clear). End is now at its in-flow place (598-642, 44 px high) with 24 px of spare room under it; it stays sticky for any longer strip.
- Capsule 1 (`msg-missing-result`, 4 slips): last slip 566, End 570. Capsule 3 (`msg-ok-before-second-call`, 5 slips): last slip 594, End 598. Both clear at rest. Capsule 2 with its two fixes made: same as capsule 3.
- 1280x800: every slip and End box identical to before (slips 418-632, End 418-632, capsule 324 client / 328 scroll); one still looked at, unchanged.
- 0 console errors at 390x844 and 1280x800 (Playwright, fresh profile, `?hook=1`).
- Not fixed, pre-existing: the capsule always scrolls 4 px at rest because `drawRibbons` (`ui/benches/messages.js`) sets the overlay svg height to the capsule's border box (424) while the padding box is 420. Harmless. A fix would be `svg.over { max-height: 100% }` inside the phone media; left out to keep the diff small.
- Still under 360x640 (capsule 216 px high) the strip scrolls by design; End stays sticky at the bottom there, as before.
- Trade-off: the left edge of the slip text is no longer one straight column (chips of different widths). The chips and pins keep their positions.

## 2. S065 at 320x640 (measured, not fixed)

Measured (Playwright, 320x640, S065 first capsule): page and desk are 320 px wide, no horizontal page scroll. What is clipped is the hatch (`section.hatch.work.note`, `overflow: hidden`): its content is 382 px wide in a 320 px box.
- `.ticket` L150-R382 (text "Which source answers this fastest ..." and the "Capsule stars so far ..." note, `p.pnote`, also L150-R382), `.lamps` L254-R360 (the third lamp is off screen), `.lampcap.l2` L254-R378.
- Cause: the phone hatch rules in `style.css` (`@media (max-width: 600px)` blocks at lines ~420-440 and ~476-486) place everything with fixed pixels for a 390 px screen: `.hatch.work .ticket { left: 150px; width: 232px }` and `.hatch.work.note > .pnote { left: 150px; width: 232px }` (150 + 232 = 382), lamps at `left: 254px` (3 x 30 + 2 x 8 = 106, so R360). It is shared by every bench with a `.hatch.work`, not S065 only; `offline.css` and the S065 bench CSS are not involved. It is not a one or two rule fix: the ticket needs about 162 px (320 - 150 - 8), and at that width its text wraps to 4 lines, which hits `max-height: 100px` / `80px` with `overflow: hidden` and collides with `.pnote` (top 86 px). I tried `width: calc(100% - 158px)` for ticket and pnote, tube 56 px, lamps and `.lampcap.l2` at `left: 214px`: nothing runs off the right edge any more, but the ticket text is cut at the bottom and overlaps the note. So the layout needs more room, not only narrower boxes.
- Proposed fix (owner of the hatch rules in `style.css`, one `@media (max-width: 381px)` block, sized for 320): narrow the clerk window and sill (`.hatch.work .window` 134 -> 100 px wide, `.clerk` 112 -> 84, `.sill` 146 -> 108, all `left: 150px` items -> `left: 112px`), then ticket and pnote `width: calc(100% - 120px)` (about 200 px, three lines as at 390), lamps `left: 112px + tube`, lamp caption width 100 px. Check `.hatch.work.note` height 196 px still holds the 4-line ticket, otherwise raise it to about 216 px (the desk has a few spare px at 320x640). Check 320, 340 and 360 px.
- 390x844 measures clean (only the off-screen tags of the sideways-scrolling rail are outside the viewport, by design, 0 console errors). 360 px was not measured for S065; the hatch needs 382 px, so widths between 320 and 381 are likely clipped too and the proposed block should start at `max-width: 381px`.

## Other

- Needs after merge: `sw.js` regenerated (`style.css` changed; `tools/build-sw.mjs`), as for the last merge.
- No stills flag added: `tools/stills.mjs --only=slice` already writes `slice-cap2` at both sizes. No strings added. No tests added (CSS only).
- Debugging screenshots were kept in the session scratchpad only and deleted; none in `qa/shots`.
- `ga shots` not run (hangs on most runs).
