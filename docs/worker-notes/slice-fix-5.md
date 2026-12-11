# slice-fix-5 (worker 51), branch `w/slice-fix-5`

Status: items 1-6 done and looked at (item 6 first-paint and Done tap by cause, not reproduced); item 7 not done; not committed. `tools/check.mjs` 73 files 0 failed; `ga spec-check ... --lint` clean; `check-engine.mjs messages` 0 mismatches; `check-key-points.mjs` 0 problems. About 80 tool calls (over the 45 cap).

## Done
1. [P1] S007 capsule 1. Task line is an action ("Get this list ready, then pull Send.", `bench.task.messages`; `app.js` hatch uses `bench.task.<family>` when a key exists, else the first sentence of the capsule's question). Every move now writes a short line into the hint (`role=status`): pin set/taken out ("Pin set on End. Tap the pin again to take it out."), ribbon wired, slip moved; it clears with a new capsule (`init`). A pinned slip or End slot shows the word "pinned"; the End slot turns amber with a violet outline and a "pinned" tag. A tap on an open hook with no ribbon picked answers in the hint ("Pick a ribbon end first, then tap its hook.") instead of doing nothing. Win ruling: the first block is mint (`.effects.ok`) and says what the move did per original defect ("You pinned End: the result for "get_weather" never came back, ..." / "You rewired the ribbons so each result sits on its own call id." / clean case: "Nothing was wrong ... no pin"), then the key points. New optional plugin function `won(ctx, consequence)` in `benches/messages.js` (listed in no interface doc: `benches/index.js` is not mine, add one line there). Other families keep their `effects` lines, now in the mint style on a win.
2. [P2] Lamps: label on the lamps ("Lamps: a wrong Send dims one", replaces "Lamps"; the "Tube lamp" caption is gone, the tube is `aria-hidden`). First and every burn says plainly: "Wrong Send: one lamp burns out, 2 of 3 still lit. A win now earns as many stars as lamps still lit, and the new capsule keeps them. The room also turns cold: later benches in this room start with one lamp less, until you move to another room." Machine rules unchanged.
3. [P2] Ruling cue: `scrollCue` in `app.js` adds a sticky "More below" pill inside `.sheet.ruling .page`, hidden when the card fits or the end is reached (0 height, no layout shift). A win ruling no longer shows the red band (`ul.effects.ok`, play check: red bands on wins 0 at both sizes; a lose ruling keeps its red lines).
4. [P2] Vocabulary: rail chips read "Leaflet 1", "Bench 5", "Lab 9" (word plus place in the room; `aria-label` "Step 5 of 9: Bench S007, next"); legend removed; question steps get "Question". "Tube lamp" caption dropped. Top bar family stars say "Best" (was "Stars"); bench line says "Capsule stars so far: 3, 2" / "none yet" and "The point comes after all 3 capsules."; probe slip title "Probe: what the Clerk does with this capsule now (1 lamp spent)".
5. [P2] Phone: the End row is sticky at the capsule's bottom (always fully visible, white halo above it); capsule 1 fits without overlap (intro bottom padding 6 px on the phone, hint cut to 3 lines). Rail: the Index chip is hidden on the phone (the top bar has Index), chips are 60 px, the rail opens with the current chip fully in view (`scrollLeft = here.offsetLeft - 12`, clamped at the end: S007 at x 54-114, Lab at the right edge); earlier chips are a swipe back.
6. [P3] Title: "Area 1" / "The Sorting Hall" pill / "The Clerk's Hatch" / small "From the book: Chapter 2" (`title.source`); on 1280x800 the plate is tighter so the button clears the bottom edge. Phone "FILED" stamp moved to the lower right and fades after 0.45 s. First paint: leaflet texts are now loaded ahead (`load`/`warm` in `app.js`: this step and the next two) instead of after Continue, so the late render that left the first phone leaflet blank is gone (cause: `chapter.unit()` fetched only when the leaflet opened). Done tap: besides the preload (the late render replaced the Done button between press and release), a press on Done whose button was replaced before the release now counts as the tap (release within 10 px, 1.5 s). Not reproduced by timing in the play run. Probe: the slip is now amber with a bold title that names the cost; the lamp dims at once (play run: 2 lamps lit after the probe).

## Not done
7. Lab focus (`spec6-labs.md`) and the 320 px Update icon (`spec7-offline.md`): not started.
- `content/ch2-key-points.json`: no wording changes (O-1 left as is).
- S009 (run-loop) was not played by taps: the play run stops when S009 opens (it needs the run-loop dials); S009 only shares the shell (rail, ruling cue), seen in `style-slice-s009-*.png`.

## Files
`game/src/ui/app.js`, `game/src/ui/benches/messages.js`, `game/style.css` (two blocks at the end, "slice-fix-5"), `game/i18n/en.json`, this note. Stills (not in WT): `BF/agent-book-game/qa/shots/slice-fix-5/` (30 files, `--only=slice`). `tools/stills.mjs` unchanged (its slice stills already cover the wrong Send, capsule 1 pinned, rulings 1 and 2, capsule 3 probe).

## Strings (en.json)
Added: `title.source`, `bench.task.messages`, `bench.thenSend`, `bench.hookFirst`, `bench.pinned`, `bench.lampsHelp`, `rail.q`, `rail.kind.q`, `rail.aria`, `ruling.more`, `move.pin|unpin|wire|slip`, `win.clean`, `win.fixed.<5 defects>`, `win.pinned.<5 defects>`. Changed: `title.eyebrow`, `bench.hint`, `bench.starsSoFar|starsNone|pointNote`, `bar.stars`, `rail.r|b|l`, `ruling.burn|cold`, `bench.probeTitle`. Now unused: `bench.tube`, `rail.legend`.

## Play check (script in the worker scratchpad, not in the repo)
Fresh profile, taps only, 390x844 and 1280x800: title, room opening Continue, leaflets S001-S006, S007 wrong Send on the untouched capsule 1 (ruling with the plain lamp text), new capsule solved (pin on End), capsule 2 (ribbons rewired) and capsule 3 (one probe, then clean Send) solved, ruling Continue, S008, stop when S009 opens. 0 console errors at both sizes. `__abg.state()` with `?hook=1`: done S001-S008, best {messages: 2} at both sizes. Win rulings: red bands 0, first line from `won`.

## For other owners
- `benches/index.js` interface comment: add `won(ctx, consequence)?` (win ruling lines).
- Other families have no `bench.task.<family>` line yet: they keep the first sentence of their capsule's question.
- `ruling.burn` now carries the lamp count: any bench that wants its own wording needs its own key.
- Machine: none needed.

## Open
- Phone capsule 2 (five slips): the sticky End row covers the lower part of the last slip at rest (scroll the capsule to see it); the capsule still scrolls by about 40 px.
- Drawn ribbons and part tags are placed at render time; they do not follow the capsule's inner scroll.
- Phone rail: 10 chips cannot fit 390 px; the strip scrolls, earlier chips are off to the left at rest.
- 601-1199 px widths were not looked at.
