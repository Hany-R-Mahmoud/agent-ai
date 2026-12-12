# fix-phone-b (WT `.worktrees/fix-phone-b`, branch `w/fix-phone-b`, port 5486)

Status: goals 1, 3 and 5 done, goal 2 swept with three CSS fixes, goal 4 not reachable by CSS alone (note). `tools/check.mjs` clean (75 files), `ga spec-check --lint` clean, 0 console errors. No JS, data or test change.

## Changes (CSS only)
`game/style.css`
- Phone block (about lines 185-195): every `.hatch` (bench, lab, bare) now uses the `--col` grid that round 1 built for `.hatch.work`. `.window`, `.sill`, `.pile`, `.hatch .window .clerk`, `.hatch .ticket`, `.hatch .hallmap` use `--col` or flow in the grid. The old fixed px rules (ticket `left:204px; width:172px`, tube, lampcap, lamps, coldmark at 204 px) are gone. `.hatch.work` keeps only `align-content: start` plus its own ticket/note/tube/lamps order. A bare or lab hatch is now 130 px (320), 166 (360), 193 (390) high; it was 294.
- Dock: right fade widened from 14 to 30 px (`.rail` mask), so a chip cut at the right edge fades out and reads as a scroll cue (left edge still snaps clean). Whole-chip sizing was not chosen (needs a per-width chip count).
- Deleted the dead `.endspot .cuetxt` and `.endspot[data-cue]` rules (Grep of `game/` found no JS, HTML or other CSS use).
`game/src/ui/benches/status-bar.css`: S061 at 320, the six `.sc-step` buttons were 41 x 44; gap 0 at <= 340 px gives 44.
`game/src/ui/benches/layout.css`: S025 phone strip got `flex: none`. Before, at 360x740 and 320x640 the strip shrank inside the scrolling capsule and clipped slips 4-7; now the capsule scrolls to them.

## Sweep (Playwright, fresh profile, `?hook=1`, 390x844, 360x740, 320x640)
Script: scratchpad only (not in the repo). It checks clip by a hidden ancestor, off-screen, cut text, targets < 43.5 px, text over text and control over control (only parts visible inside their scroll boxes), the dock's right edge.
Steps: all 23 bench steps, S011 lab, S002 leaflet, S075 and S079 questions, the index, the chapter end, the bare hatch. Stills: `agent-book-game/qa/shots/fix-phone-b/<step>-<w>x<h>.png` (looked at S011, S025, S020, S003 sheet at 320).
Before my edits the lab hatch at 320 and 360 clipped its ticket (`ticket.say` right edge past the band); after: 0.

## Open items by step and size
- S020, S040 (all three sizes): in the prefix-cache strip, the cut-edge marker `.pc-cut.edge` overlaps the block name and token count ("Tools", "History", "System rules"). The block labels sit under the dashed edge button; looks intended (edge drawn over the boundary) but text is covered. Owner: prefix-cache.css (not looked at further: step cap).
- S007 (390, 360): first-capsule tags "ribbon end" and "gap" (`.ptag`) sit over the hook knob. S007 (360, 320): the sticky End row covers a slip's text while the capsule is scrolled (by design: it is sticky).
- S065 at 320: `.ps-runner` touches the `.ps-note` line.
- S019 and S068 at 320: band 275 px (S019) with long asks (goal 4). A CSS-only cut is not possible without shrinking the Clerk below 84 px or hiding the ask. Suggest, For app.js owner: show the task text in the ticket only (drop the second line `Capsule stars so far` at <= 340 px by not rendering `.pnote`).
- S034 at 360 and 320: gate 5 still needs a scroll (stage 351 and 250 px high); the parcel is already trimmed. No CSS change found that fits.
- Dock chips: the one cut at the right edge is now faded, not hard-cut. 48 pages report it by design.
- S011 at 320: `pill.fwd` touches the Lab chip in the dock (1 finding).

## For other owners
- `sw.js` must be regenerated on merge (CSS files changed).
- For app.js: see S019/S068 above (optional).
