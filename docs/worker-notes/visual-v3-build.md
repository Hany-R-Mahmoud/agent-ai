# Visual v3 build: worker notes

Items 1, 2, 3, 6 (ruling), 7 (rail). Items 4 and 5 not built, as briefed. Nothing committed.
All paths under `agent-book-game/game/` unless noted.

## What changed

1. Top bar (`src/ui/app.js` `bar()`, `flat.css`, `style.css`): wordmark, room name, family tag, review mark and points are plain text (wordmark gets a "/" after it). Room name has `flex: 1 1 auto; min-width: 0`. Pause, Index, Book hall are `barBtn()` buttons: glyph span (`.ico`, hidden on desktop) plus word span (`.blbl`), `aria-label` = old word. At max-width 600px: one row of room name, `N pts`, then three 44x44 icon buttons; wordmark and family tag are visually hidden. Old bar pill rules and the stacked size rules in `style.css` were deleted; the bar block now lives in `flat.css`. "Async Task Desk" and "Tool Shelf" show whole at 390.
2. Clerk shoulders: both sheets keep their pixels and cell geometry. In each 360 px cell the fade ramp (rows ~288 to 324) was undone (alpha divided by the row's ramp value) and every row below row 308 was cleared, so the bottom is a hard cut with normal antialiasing. Colours were already unpremultiplied, so no green fringe. Face position unchanged. Script and sources: scratchpad `hardcut.py` (not in repo). `art.css` re-seated: window `bottom: -15.5%` (desktop), `-14.4%` (phone); ruling portrait `-13%`; wrong-ruling tilt adds `margin-bottom: -5px`; the win pose lost its `translateY(-6px)` (it lifted the cut off the sill).
3. Message part tags: `drawParts`, `.parts`, `.ptag*` and every `.capsule.intro` rule removed (`messages.js`, `style.css`, `flat.css`). New `div.parts-key` as first child of the capsule: five swatches (slip tag, pin ring, hook, ribbon end, gap) with the `bench.part.*` names. Shown on the first capsule (not review) until the first move; `button.putdown.partsbtn[aria-pressed]` "Name the parts" (key `bench.partsBtn`) sits inside the hint next to Probe and toggles it on any capsule (`keep.parts`, survives re-renders). The button is inside `.hint`, so the `.deskfoot` list in `app.js` needed no change. Because the old intro rules also set slip height, `flat.css` now has `.slips { height: auto; min-height: 204px }` above 600px so slip text is not clipped.
6. Ruling card (`rulingSheet()`, `art.css`): order is `h2` (with `.clerkrule` beside it, row 1 only), `ul.effects`, `p.verdict`, rules, book. Verdict text unchanged. Empty effects list is omitted (already was).
7. Rail: `span.railbar[role=progressbar]` first in `nav.rail`, fill via `::after` width `calc(var(--done) * 100%)`, `--done` set with `style.setProperty`; `aria-valuenow`/`valuemax`, label key `rail.progress` "Room progress". `.sheet.kp/.book/.qsheet/.index` now have `bottom: calc(var(--rail-h) + 6px)`; ruling max-height subtracts the rail. `--rail-h` set per phone size to match the real rail heights (52, 50).

## Files

`art.css`, `flat.css`, `style.css`, `i18n/en.json` (`bench.partsBtn`, `rail.progress`), `src/ui/app.js`, `src/ui/benches/messages.js`, `art/clerk-directions.webp`, `art/clerk-reactions.webp`, `sw.js` (rebuilt).

## Checks

- `node tools/build-sw.mjs`: 871 files. `node tools/check.mjs`: 109 files, 0 failed.
- `node --test --test-concurrency=1 tests/*.test.mjs`: 483 pass, 0 fail.
- `node --test --test-concurrency=1 tests/e2e/*.test.mjs`: 65 pass, 0 fail.
- `play-chapter.mjs ch4`: 28 rows, 0 not ok, covered 0, off-screen 0, overflow 0, console errors 0.
- `play-chapter.mjs ch6`: 38 rows, 0 not ok, covered 0, off-screen 0, overflow 0, console errors 0.

## Kept screenshots (`/private/tmp/codex-debug-screenshots/v3-build/`)

- `390x844-C6-S025-before.png`: phone bar ("Async Task Desk" whole, `0 pts`, three icon buttons), first capsule with legend, rail strip.
- `1280x800-C6-S025-before.png`: desktop bar, legend, "Name the parts" button, rail strip.
- `390x844-C4-S003-wrong.png`, `1280x800-C4-S003-wrong.png`: wrong ruling (pink), phone and desktop, sheet stops above the rail.
- `390x844-C6-S025-after.png`, `1280x800-C6-S025-after.png`: right ruling (mint) with the Clerk cut in window and portrait.
- `ch4-summary.json`, `ch6-summary.json`.

## Left or unsure

- I did not take a 1024 px screenshot; the window and portrait sizes are the same as at 1280, so headroom should match, but it is not seen.
- On a phone the hint now wraps Probe and "Name the parts" on two rows, so the capsule has about 50 px less height there.
- The cut is at row 308 of 360, so a little less jacket shows than before; if the owner wants more shoulder, raise the cut and re-seat with the same percentages (`-14.4%` is 0.144 of the image side).
- Dead rules for `.window` in `style.css` (old room window) were left alone.
