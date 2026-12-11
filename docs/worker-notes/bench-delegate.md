# Worker notes: bench-delegate (S073, family `delegate`, K47)

Status: bench built, play-checked, stills looked at. Not committed. Test written, not run: `tests/delegate-bench.test.mjs` (`node --check` only).

## Files
- `game/src/ui/benches/delegate.js`, `delegate.css` (new, `dg-` classes, tokens only); one `<link>` after `cache-share.css` in `game/index.html`; one import and one entry in `benches/index.js`.
- `game/i18n/en.json`: 63 new `dg.*` keys. `content/ch2-key-points.json`: `rules` entry K47 (6 bullets, lines 1097, 1099, 1101); `node tools/check-key-points.mjs` gives 0 problems. `tools/build-data.mjs` not run (lead regenerates; until then the ruling shows the K47 statement as its one bullet).
- `tools/stills.mjs`: `delegateStills` (also `--only=delegate`): dg-hand, dg-bench, dg-probe, dg-ruling, dg-brief, dg-brief-probe, dg-brief-ruling, dg-review.
- Play and look scripts: `BF/.logs/bench-delegate-playcheck.mjs`, `BF/.logs/bench-delegate-review.mjs`. Stills: `BF/agent-book-game/qa/shots/bench-delegate/` (includes `style-dg-review-reply-*` and `style-dg-review-brief-*`).

## How the bench works
- Build: route `{decision: null|'sub_agent'|'main_agent'}`; brief and reply `{missing: null|field[]}` = the tray of slips to add. `null` = nothing placed (engineBuild sends `{}`, wrong); `[]` = the "As written" stamp (a real answer, right for `brief-complete` and `reply-book-example`); lifting the last slip puts it back to `null`; a slip dropped after the stamp replaces the stamp.
- Route desk: parcel on the floor (weight = a stack of 1 or 5 sheets; two facts "Deliverable: clear/open", "Material: much/little"), main desk left, annex door right. Moves `pick:parcel`, `route:main_agent|sub_agent`, `lift:parcel` (a placed parcel is lifted back into the hand), `cancel`.
- Brief and reply desk: the page as written (only the fields it has, as labelled ruled lines; a blank page when it has none), a drawer holding every slip kind plus the stamp (a slip already on the page is still offered; adding it is a wrong add), the tray "To add". Moves `pick:<field|stamp>`, `put`, `lift:<field|stamp>`, `cancel`. Placed slips show greyed in the drawer.
- `tags`: `send` and `route:*` use `fam.actionTags` for the build as it would sit; slip moves give none (a half-filled tray is not an answer yet).
- `maxProbes: 1`. The probe button is disabled until something is placed (UI side). Probe note: route, what the main context ends up holding and whether the result comes back as asked; brief and reply, "n of m fields" (counts only, no verdict). No what-if, so no refusal.
- `effects` (ruling): route, the parcel's two facts then sent-to right or wrong with where it belongs; brief and reply, one line per field (added or left alone, was it there, right or wrong), or the missing list when nothing was placed.
- `after` keeps capsule scroll and focus (`data-dg` keys) across redraws.

## Checks
- `tools/check.mjs`: 48 files, 0 failed. `ga spec-check .worktrees/bench-delegate/agent-book-game --lint`: contract well formed. `check-engine.mjs delegate`: 8/8 keys, 200/200 seeds, 0 mismatches.
- Play check (fresh profile, save pre-filled with S001 to S072 done, 1280x800, no console errors): run A key builds on `iso-payment-callback-search`, `iso-one-line-fix`, `brief-no-format` (lamps 3 each, `best.delegate` 3), then step S074 opens as a read step, S073 in `done`, no `soon`. Run B: a wrong commit on case 1 (3 lamps to 2, a `delegate-s547495619-retry` case with a new seed), then key builds, S074 opens. The probe is disabled with nothing placed.
- Review draws (key build, ruling all Right): a reply case (`delegate-s507033122-review`, seed even, `replyHas: [unresolvedQuestions]`) and a brief with one field missing (`delegate-s507073625-review`, odd seed); the counter-case route (clear task, little material, kept) is in `style-dg-review-*`.
- Stills opened (1280x800 and 390x844): hand, probe (route), brief probe, brief ruling, route ruling, review route, review reply. Fixed after the first look: the "As written" stamp picked up the global `.stamp` rule (rotated, upper-case), now class `seal`; on phone the route zones were squeezed and the parcel clipped because the grid flexed to zero (now `flex: 1 0 auto`, the capsule scrolls).

## Items for other owners
- Engine, optional: `consequence` is `null` while nothing is placed, but the machine still lets a probe burn a lamp then (via `__GA__` legalActions only; the desk button is disabled). Exact change: add to `engine/families/delegate.js` `export const refusal = (c, build) => (consequence(c, build) ? null : 'unset');` (a refused probe burns no lamp; the bench shows nothing for `state.probe.refused`, so a `dg.refused.unset` string and a line in the desk would also be needed). Tests assert `refusal` is not exported, so change them together.
- Machine: a wrong commit's `retry` draw is any shape (route, brief or reply), so a retry of a route case can come back as a brief. Fine for play, mention for the seal logic.
- Key points: `data/ch2/key-points.json` needs `node tools/build-data.mjs` to pick up the K47 bullets.
- `npx ga shots .worktrees/bench-delegate/agent-book-game` did not finish: twice the headless renderer sat at about 110% CPU for 4 to 8 minutes with no output and I stopped it by PID. A control run on main (`npx ga shots agent-book-game`) did the same for 3 minutes (another worker's `ga shots` on bench-billing showed the same CPU), so it is not this bench; the default path (start, done, open:S001) never reaches S073 anyway. The ga shots images were not opened. Lead: rerun `ga shots` when the machine is quiet.
- Phone: the capsule scrolls (about 500 px of content in 330); the first screen shows the parcel and both doors (route) or the page and the drawer (brief), and the send lever stays reachable.

## Strings added
63 keys with prefix `dg.` (hint, held, parcel and fact words, zones, paper, drawer, tray, slip labels, field names, probe lines, ruling lines).

## Open issues
- The brief's field text is not in the data, so the page shows each present field as a label with two grey bars, not words.
- Drag is not wired (tap-pick then tap-drop only), as the brief allows.
