# slice-look (worker 33), branch `w/slice-look`

Status: looked at S001 to S011 at 390x844 and 1280x800, fixed what a player trips on, checks clean. Not committed. Server port 5443 (stopped by the scripts).

## Stills looked at
`agent-book-game/qa/shots/slice-look/style-*`: title, S001 key points, S002 full, S008 full (page 1 and the code-frame page 3, new `reading-s008-code`), leaflet label, S007 bench, S007 probe slip, S007 ruling, S009 bench, probe and ruling, S011 lab, index over sheet, hall map (both sizes; hall map and index at 390 only as fresh runs). Fixes were re-measured with `m-*` shots from a scratchpad script (not in the repo).

## Fixes
- a. S009 phone: dials are one row each (label left in two lines, five 44 px buttons right), roll slips put the number beside the chips, strip and capsule padding trimmed. First screen now holds the roll, the three dials and the Ending flag (flag ends at y 695 of a 702 box), with the lever row and hint under the capsule as before. The test lane is below the fold in the same scroll; a soft bottom edge on the capsule says "more below". Chosen: compact first screen, not a tab and not a sticky row (the lever already sits outside the capsule). `run-loop.css` only, no rule change.
- b. 1280: the messages probe slip now sits in the hatch's empty lower strip beside the Clerk (`bottom: calc(100% + 2px)` of the desk, left 396, width up to 690, from 1200 px up; it covers only the hall map, which is decoration). The capsule and the ribbon strands stay clear. Between 601 and 1199 px the old foot overlay stays.
- c. Phone title: the card now starts right under the hatch art (`top: max(44%, 85vw + 10px)`, art fills about 85% of the width in height), title 64 px with `max-width: 340px`, gap 16; on screens under 700 px high the title stays 52 px. No band at 390x844, 360x640, 430x932.
- d. Focus: the global `:focus-visible` ring (3px violet-deep) shows on every stop of a Tab walk of S007 and S009 (45 stops each, none without ring, none off-screen). Added ring rules for `.slip[data-live]`, `.slip[data-held]`, `.tag.here`, `.irow.here`, which had their own outline. Reduced motion: every animation and transition was already inside `no-preference` blocks; added a `prefers-reduced-motion: reduce` guard that zeroes animation, transition and smooth scroll. Checked: `.plate` animation none, `.go` transition 0s.
- e. `art/slots.css` was not dead: it held the Clerk and title-image placement. Those three rules (plus the phone overrides) moved to the end of `style.css`, the file and its `<link>` are gone. `--slot` token removed from `tokens.css` (nothing used it); the tokens header comment no longer names slots.css.
- Lab card: Continue is now the violet forward pill (`.pill.fwd`), the other two stay white.
- `tools/stills.mjs`: new still `reading-s008-code`.

## Checks
`tools/check.mjs` 45 files, 0 failed. `ga spec-check <wt>/agent-book-game --lint`: contract well formed (run with an absolute path; a relative path fails from a folder that is not BF). Playwright, fresh profile, 390x844, taps only: S001 to S012 (key builds on S007 and S009, three first-pass cases each, Continue on the S011 lab card), 0 console errors. Keyboard only at 1280x800 on S007: Probe (slip shown), ribbon, hook, lever all reached and used, ruling opened, 0 errors. Reduced-motion emulation as above.
`ga shots`: see the report line (log `BF/.logs/slice-look-shots.log`).

## For other owners
- Phone probe slip (messages): it takes a grid row under the capsule (about 145 px) and squeezes the capsule to about 190 px while it shows; the capsule scrolls, nothing is lost. A bench-owner choice (collapse after a few seconds or overlay) is open.
- `attention.css` and later bench CSS: per-bench `:focus-visible` overrides should keep the 3 px violet-deep outline.
- A lab does not enter `done` (`labs` stays empty after Continue); by design (seq-core-fix).

## Open
- Not opened: S002 and S008 stills at 1280 beyond page 1 and the hall-seal and index-over-sheet stills at 1280 (the stills notes report no overlap and no text under 14 px).
- Phone S009 first screen has no room for the test lane; players find it by scrolling (soft edge cue only, no label).
