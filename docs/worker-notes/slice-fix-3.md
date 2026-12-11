# slice-fix-3 (worker 41), branch `w/slice-fix-3`

Status: DONE for items 1-5, not committed. `tools/check.mjs` 59 files 0 failed; `ga spec-check ... --lint` clean; `check-engine.mjs messages` 0 mismatches. Over the 45-call cap (about 65), no work left open from the brief.

## What the blind player hit, and the cause
- Capsule 3 (`msg-missing-result`, 4 slips, second call has no tool slip): the engine's `solve` says one defect, `missing_result` at the End gap (index = slip count). The only right build is a pin on End, then Send. The pin rings were 22 px dashed circles with no word, and the hint never named pins, so the move was invisible.

## Done
1. [P1] Pins findable: every slip and the End spot show a pin ring (24 px, solid-looking dashed, 3 px) with the word "pin" under it (`.pinlbl`, `bench.pinLbl`); the End spot has an aria-label "Pin / Take the pin out . End". `bench.hint` now names all moves: "Tap a ribbon end, then its hook. Tap a slip tag, then a gap. Tap a pin ring to mark a slip or End. Then pull Send." (no word on which one a capsule needs; the old "may already be right" line is gone). No worded answer buttons.
2. [P1] Probe for a missing result: "the get_weather hook (call_def456) stands empty" (`probe.pairNone`, replaces `probe.nothing`), tray line reworded without "1 calls" (`probe.tray`). Still no slip number, no verdict, no fix.
3. [P2] Ribbons: ribbon and hook knobs 32 px inside 44 px targets (measured 44x44 at both sizes); each ribbon has its own colour by tool slip (pink, violet, mint: neutral, not correctness), the hook end dot takes the ribbon colour (r 9); a white halo under each ribbon makes a crossing look like a bridge; the id label under the tool slip is a pill with a colour dot ("id call_abc123", 15 px bold; phone 14 px, no dot, one line).
4. [P2] Progress: ticket small line "Customer slip . Capsule n of N" (phone drops "Customer slip"), new `.pnote` line "Stars so far: 3, 3. The point comes when all 3 are checked." on the bench (desktop under the hall map, phone inside the ticket column) and on the ruling (hidden on the ruling that files the bench, which already says "+1 point"). Only when N > 1 and not a review. Header unchanged (it already previews the +1 at the last ruling).
5. [P3] Rail: each chip has aria-label "S007 . Bench . next" and a `title` with the step and kind; one-line legend "R leaflet . B bench . L lab card" at the start of the rail; phone rail scrolls sideways (kept: current step centred by `scrollIntoView`) with 14 px faded edges so a cut chip reads as "more this way". "Chapter 1" in the first leaflet is the book's own sentence (`book/units/intro.json`: "Chapter 1 compared context to ...") and the key point quotes it: kept.
6. kept: O-1 (six leaflets with key points before the first capsule, Done giving the reading point without a check, ruling length from the key points).

## Files
`game/src/ui/app.js` (ticket, `progress()`, ruling note, rail legend and chip names), `game/src/ui/benches/messages.js` (pin label, ribbon colours, halo, probe line), `game/style.css` (one block at the end, "slice-fix-3"), `game/i18n/en.json`, `tools/stills.mjs` (slice stills: capsule 2 ruling, capsule 3 board and probe), this note.

## Strings added or changed (en.json)
Added: `bench.pinLbl`, `bench.starsSoFar`, `bench.starsNone`, `bench.pointNote`, `rail.legend`, `rail.kind.r|b|l`, `probe.pairNone`. Changed: `bench.hint`, `probe.tray`. Removed: `probe.nothing`.

## Look
- Phone: `.hatch.work.note` (multi-capsule benches only: S007 and S009) is 196 px and hides the hall map to pay for the progress note; S007 capsule 1 is 407/403 (4 px inner scroll, five slips show), capsule 3 407/403, with a probe slip 336/326. Rail 782-844.
- Desktop 1280x800: capsule 328/324, hint 196-291, note at y 352, nothing overlaps; probe slip 40-412 x 234-384.
- Stills: `qa/shots/slice-fix-3/style-slice-*` (new: ruling2, cap3, cap3-probe) and `play-<w>-*` from the play run.

## Play check (script in the worker scratchpad, not in the repo)
Fresh profile, taps only, 390x844 and 1280x800: title -> S011 lab card -> S012, one picked-then-cancelled ribbon, one wrong commit at S007, capsules 1-3 solved (ribbons by tapping, End pinned on capsule 3), probe on capsule 3 read, 0 console errors, `__abg.state()` with `?hook=1`: done S001-S010, best {messages: 2, run-loop: 2}. The script derives the wires and pins from the engine, so "solved from what the screen shows" was judged by reading the stills (the hint, the "pin" rings, the empty hook in the probe), not by an unaided player.

## For other owners
- Machine: none needed. A point is still filed at Continue on the last capsule; the header shows +1 only at that ruling (UI preview). If the owner wants it visible earlier, that is a `game.js` change.
- `bench.starsSoFar` / `bench.pointNote` and `.pnote` work for any multi-capsule bench (S009 shows them too).
- Probe wording for other missing-result style defects lives in `probe.*` (messages only).

## Open
- Hall map is hidden on the phone bench for multi-capsule benches (S007, S009). Re-show it if the owner prefers it over the progress note room.
- Ribbon label pill wraps to two lines at 1280 in a 140 px slip ("id" / "call_abc123"), readable, not shortened.
- 601-1199 px widths were not looked at (the new `.pnote` is placed for 1280).
- Keyboard: pin rings are buttons (tab order unchanged); not played by keyboard.
