# slice-fix (worker 36), branch `w/slice-fix`

Status: PARTIAL. Stopped at the tool-call cap after reading and the shell/text edits. Not committed. `tools/check.mjs`: 54 files, 0 failed. Nothing was looked at in a browser yet (no stills, no play run), no CSS written yet.

## Done (code, unseen)
- `i18n/en.json` (new keys sit next to their neighbours, not at the end): `title.how`, `read.before`, `bench.capsule`, `bench.cancelPick`, `bench.probeCost`, `ruling.filed`, `ruling.toRead`, `ruling.toBench`, `ruling.toLab`. Reworded: `bench.hint` (names the taps, says a capsule may already be right), `bench.held.ribbon`, `bench.held.slip`, `bench.cold` ("Cold room: 1 lamp less"), `ruling.burn`, `ruling.cold`, `ruling.stars` ("Stars for this capsule: {n}"), `ruling.retry` ("Try a new capsule"), `ruling.next` ("On to capsule {n} of {total}"), `ruling.finish` ("Finish the chapter", only when nothing follows), `probe.tray`. `bench.probe` and `bench.cancel` are shared by all benches: left as they were.
- `src/ui/app.js` (item 3, 4, part of 1):
  - title card: `p.how` line under the lamps (`title.how`).
  - leaflets before the first bench: `p.before` ("Leaflet k of 6 before the first capsule") inserted after the sheet header, before `reader.layout()`.
  - bench: ticket label reads "Customer slip · Capsule n of N" (only when N > 1); ruling header reads "Ruling · Capsule n of N".
  - header while a bench or ruling is open: stars = max(best, lowest of `caseStars` so far); points = saved points + 1 while the ruling of the last capsule is open and won (the machine files the bench at Continue; the `+1` only shows what Continue will do). `ruling.filed` says so in the verdict.
  - ruling button names where it leads: "On to capsule n of N" / "On to leaflet S008" / "On to bench S009" / "On to lab card S011" / "Try a new capsule" (wrong).
  - `section.hatch` gets class `work` on a bench or ruling (CSS hook for the phone hatch, see below).
  - drag that lands on nothing, started on a ribbon: picks the ribbon (`pick:ribbon:n`) so the hint and the hook targets show. Dragging onto a hook still wires it as before.
- Not yet verified: that the drag pick works in a browser, and the header numbers.

## Remaining (do in this order)
1. `benches/messages.js`: (a) picked ribbon: `data-ga-action='cancel'` on the picked ribbon (tap again to put down) and `aria-pressed`; (b) in `legal()` when a ribbon is held, also list `pick:ribbon:<other>` so tapping another ribbon swaps the pick (else it is a dead control); (c) hooks that can take the ribbon get `data-target='1'`; (d) held hint uses `bench.cancelPick` ("Cancel") on the button; (e) probe button label `bench.probeCost` instead of `bench.probe`; (f) `rid` label stays, see CSS.
2. `game/style.css` (all new rules in one block at the end, with a comment):
   - `.hook[data-target] .knob`: larger (32 px), 3 px dashed outline, amber, pulse under `prefers-reduced-motion: no-preference` only; `.ribbon[data-held]` clearly different (violet-deep plus outline); `.putdown` Cancel at least 44 px.
   - Ribbon end labels (issue 2): `.rid` and `.call .id` on their own line, `font-weight: 700`, `color: var(--fg)`, `overflow-wrap: anywhere`; on the phone drop `.tol .rid { display: inline }` for `display: block`, so "id call_abc123" is never cut off. Crossed ribbons stay uncoloured by correctness (that is the game).
   - Phone (max-width 600px), the board: `.hatch.work { height: ~196px }` with a compact Clerk window (about 130 x 170, `.sill` under it), ticket at left 156 / width 222 / height about 100, tube row at top about 108 (tube about 90 wide, lamps beside it at left about 262, 30 px lamps), captions at top about 150, hall dots at top about 172, `.coldmark` over the lower window. Goal: capsule at least 430 px high so all five slips show without an inner scroll, the lever row (hint | End | Send) always on screen. Make `.lever` 64 px high with the label at `--fs-base`, not `--fs-xs`; hint at most two lines. Check the other phone benches still fit (they only gain room).
   - Keep the rail visible: `.rail` bottom must be inside 844 px (measure `getBoundingClientRect().bottom`); the rail scrolls sideways by design, `scrollIntoView` centres the current tag.
   - New rules: `.plate .how` (title line: `--fs-base`, `max-width: 34ch`, centred, colour `--fg`), `.sheet > p.before` (`--fs-sm`, `--fg-soft` is fine on white, padding like the page, one line), `.hatch.work .ticket small` may wrap on the phone (label is now "Customer slip · Capsule 1 of 3").
   - Probe slip (issue 6): on 601-1199 px the old foot overlay covers the lever side; check it. On the phone it takes a grid row under the capsule (slice-look note); make it collapse after the next tap or sit above the hint row, never over the lever or the hall dots.
3. `tools/stills.mjs`: add slice stills (S003 leaflet, S007 probe without `--extra`, S008, S011 lab) after the `ruling` still, then run `node tools/stills.mjs BF/agent-book-game/qa/shots/slice-fix 5446` and Read title, S003, S007 bench, probe, ruling, S008, S011 at both sizes.
4. Checks from the brief: `node tools/check.mjs`, `npx ga spec-check <abs wt>/agent-book-game --lint`, `node tools/check-engine.mjs messages` (0 mismatches), and one fresh-profile Playwright run at 390x844 and 1280x800, taps only, title to S012, with one wrong commit and one picked-then-cancelled ribbon at S007, 0 console errors, `done`/`best` read from `__abg.state()` with `?hook=1`.

## For other owners
- Ruling wording that is data, not UI: "The two messages.append calls" and the rule bullet "Swap the two call IDs..." (describes the mistake, not the fix) come from `data/ch2/book/units/implementing-the-agent-s-core-loop-in-code.json` and the key-point data (`kp-*`). Not touched here (`data/` is not mine).
- Machine: nothing needed. The header preview of the point (+1) is UI only; if the owner wants the point filed at the ruling instead of at Continue, `next()` in `game.js` would have to call `finish` on a won last case in `send()`.
- `bench.probe`/`bench.cancel` are shared by every bench; the "costs 1 lamp" wording is a new key `bench.probeCost` used by messages only. Other bench owners can adopt it.

## Open
- Issues 1 (instruction, pick state, targets, cancel), 2, 5, 6 are only half done or not started; 3, 4, 7 are done in code but unseen.

## Worker 2 (worker 37): items 1-7 done, looked at, played
Status: DONE for the slice-fix brief, not committed. `tools/check.mjs` 54 files 0 failed; `ga spec-check ... --lint` clean; `check-engine.mjs messages` 0 mismatches.
- `benches/messages.js`: picked ribbon is `data-held` + `aria-pressed` and its own tap puts it down (`cancel`); tapping another ribbon while one is held swaps the pick (`legal()` lists `pick:ribbon:<other>`); every hook gets `data-target` while a ribbon is held; the held hint's button reads `bench.cancelPick`; probe button reads `bench.probeCost`.
- `style.css` (one block at the end, "slice-fix"): hook targets (32 px knob, 3 px dashed ring, pulse only under no-preference), picked ribbon (violet-deep, 3 px ring), Cancel 44 px with 3 px border; `.rid` and `.call .id` bold `--fg`, `.rid` on its own line (phone too); title `.how`, leaflet `.before`; phone board `.hatch.work` 190 px (compact Clerk window, ticket 232 wide, tube + lamps one row, caption row, hall dots, `.coldmark` over the window), lever label `--fs-base`, 64 px lever; probe slip: phone = grid row above the hint row (capsule scrolls inside), 601 px and up = over the Clerk's window (x 40-412), clear of hint, hall map, ribbons and lever.
- Phone 390x844 S007: capsule 413/409 (4 px inner scroll), all five slips and both ribbons show, rail 782-844, lever 306,710-382,774 (76 x 64). With a probe slip the capsule drops to about 270 px and scrolls inside.
- `tools/stills.mjs`: `sliceStills` (title, S003, S007 bench, picked ribbon, probe, wrong-commit ruling, S008, S009, S011), run after the `ruling` still and alone with `--only=slice`. Notes lines give capsule, lever, rail, hint, hall map and probe slip boxes.
- Play run (script in the worker scratchpad, not in the repo): fresh profile, taps only, 390x844 and 1280x800: title -> S011 lab card -> S012, one picked-then-cancelled ribbon and one wrong commit at S007, 0 console errors, `?hook=1` state: done S001-S010, best {messages: 2, run-loop: 2}.
- Stills in `agent-book-game/qa/shots/slice-fix/style-slice-*`.
## Open (worker 2)
- Phone probe slip stays until the capsule changes; it does not collapse on the next tap (no game action for that). The capsule scrolls inside while it shows.
- 601-1199 px widths: the probe slip uses the same Clerk-window spot; not looked at in a browser (only 1280 and 390 were).
- `.hatch.work` compact layout applies to every phone bench; S009 was looked at (fine, coldmark moved over the window), other benches were not.
- Last two CSS lines (lever art 3 px up, coldmark box) were looked at for the coldmark only; the lever-art nudge was not re-shot.
- Assistant call names such as `get_current_time` can still wrap inside their box on the phone (never cut off).
