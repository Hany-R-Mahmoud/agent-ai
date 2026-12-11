# seq-ui (worker 11, Spec 2c: chapter UI)

Status: done, checks clean. Not committed. `tests/seq-ui.test.mjs` written, not run (R43).

## Files
- `game/src/ui/index-view.js` (new): the chapter index sheet plus shared helpers (`stepState`, `starRun`, `familyName`, `pointsOf`, `maxPoints`, `sealsOfRoom`).
- `game/src/ui/room-open.js` (new): `openingFor(chapter, state)` and `roomOpening(...)`.
- `game/src/ui/app.js`: new top bar (`bar()`), index entry on the bar and the rail, overlays (opening, then index, then leaflet or ruling), review text in the ruling, Esc handling.
- `game/src/game.js`: seals, `counter` and `sealed` on the state, `openStep(id)`. `game/style.css` (one appended block), `game/i18n/en.json` (new keys), `tools/stills-seq.mjs`, `tests/seq-ui.test.mjs`. `save.js` and `seq/` unchanged (`seals` and `points` were already there).

## Views
- Index: opens from the top bar `Index` button or the rail's last tag (not while a leaflet or ruling sheet is open: the world is inert under it, close it first). Esc or Back closes. 83 rows in room order; each shows id, heading, kind (Read, Bench, Question, Lab), state, family stars from `best[family]` (benches), `Reviews: n` (benches: `reviews[step]`; leaflets: `reads[unit] - 1`). States: Done (in `done`, or a lab marked "I ran it"), Open, Locked, Not built yet (bench with no plugin in `benches/index.js`, and every question step, since the machine shows the `soon` card for both). Done and Open rows are buttons (44 px+); the others are plain rows. Room header: lamp (lit when every required step is done, pip when any family of the room has a seal), `n of m done`, `Seals: n`. Top: required steps done, points of 73, and the chapter-complete banner at 73 of 73 required.
- Top bar: room name, family tag on bench steps (family name, three stars from `best`, brass seal count), `Review` mark in review mode, points (derived), `Index`. On a phone the title and the family name and the word "points" are visually hidden (still read by screen readers).
- Room opening: first time a room's first step opens (`rooms.json` `art`, `alt=""`, room name, step count, one Continue; Esc also continues). Derived: shown while that first step is not in `done`; a module `Set` keeps it from showing twice in one visit. Not shown in a `?step=` run or when resuming mid-page (`block > 0`). A reload on an unfinished first step shows it again (no Save field, by design).
- Review: finished leaflet reopens from page 1 (`reads` +1 at Done); finished bench replays one `generate(seed, 'review')` case, `reviews` +1 at the last Continue, no points, `best` untouched. Ruling shows `review.right` / `review.wrong` instead of stars and the cold-mark text.

## game.js changes (two lines)
`startCase(c, counter)` records whether the replay seed is odd; a right first send on an odd replay case sets `sealed`, and `finish` writes `seals[family] += 1` with the replay count. New `openStep(id)` opens any done or open step (index); `legal()`, the plugin interface and `withoutNotifications` are unchanged.

## Checks
- `tools/check.mjs` clean; `ga spec-check --lint` clean; `ga shots`: `path-000.png` (title), `path-006.png` (S001 reopened as review).
- `.logs/seq-ui-playcheck.mjs` (Playwright, fresh profile): opening shown at start; S001 Done: index S001 done, S002 open, S003 locked; `finishAll()`: 83 done, 8 lamps lit, chapter complete, 64 of 73 points (finishAll saves no answers); S007 replayed twice: `reviews.S007` 2, `best.messages` 3 unchanged, `done` 83, one seal (replay 1 odd, replay 2 even, no seal); reload keeps all; no console errors.
- Stills `agent-book-game/qa/shots/seq-ui/seq-{index,index-top,index-done,open-entry,open-api,review,topbar}-{1280x800,390x844}-en.png`, all opened.

## Open issues
- The messages `generate(seed)` does not use seed parity, so for S007 a "counter-case" is odd by seed only; the seal logic is right but the twist needs each family's engine to follow the parity rule (run-loop already does).
- A seal needs a right first send on an odd replay case; a wrong send then a right one gives none (flippable in `send()`).
- Points chip reads "1 points" at one point (no plural helper). Question steps stay "Not built yet" until Spec 6.
- The seal pip on the hall-map lamp shows on desktop only (the hall map is hidden on a phone); the index shows it everywhere.
- Strings added: `index.title|open|rail|back|kind.*|state.*|stars|reviews|roomDone|lampLit|lampDark|seals|progress|complete`, `review.tag|note|right|wrong`, `roomOpen.eyebrow|count|continue`, `points.unit|of`.
