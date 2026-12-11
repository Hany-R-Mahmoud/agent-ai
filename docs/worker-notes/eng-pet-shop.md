# Worker notes: eng-pet-shop (engine `pet-shop`)

Status: engine done, engine only, no UI. Not committed. `engine/index.js` is not edited: the lead registers it (`import * as petShop from './families/pet-shop.js'`).

## Files
- `agent-book-game/game/src/engine/families/pet-shop.js` (new).
- `tests/pet-shop.test.mjs` (written, not run; `node --check` only).

## Checks
- `check-engine.mjs pet-shop` (log `BF/.logs/eng-pet-shop-pet-shop.log`): answer keys 8/8, oracle seeds 200/200 (tag `pet-shop`), seed checks ok, 0 mismatches.
- `tools/check.mjs`: checked 33 files, 0 failed.
- PLAN I-9 covers this family; no new I-line needed.
- `rules` for `ruling`: `K39` (L1015-1020; reference answer 6), `K40` (L1018) as `{statement, ranges}`; `game/data/greybox.json` has to carry them.

## pet-shop (S065, K39 + K40, route bench, 1 probe)
Two case shapes under one tag, told apart by `kind(c)`: `single`, `count`, `new_dimension` (query cases, rule K39) and `events` (rule K40). Real cases point at a wall with `cagesFile`; generated cases carry the 100 `cages` inline. Functions that read the wall take an optional last argument `ctx` (`{load}`); or call `resolve(c, ctx)` once and keep the result (cages inline, no `ctx` needed after).

Build object:
- Query case: `{route, answer}`. `route` is the source the runner token was sent to: `'record_index'` (index card box), `'summary'` (totals ledger), `'raw_records'` (the wall). `answer`: a colour (`'black'`/`'white'`) for `single`, the two bead piles `{black, white}` for `count`, a number on a dial for `new_dimension`. Either part unset is wrong.
- Events case: `{totals: {black, white}, summaryUpdates}`. `totals` = the tally beads placed; `summaryUpdates` = how many of the events the player applied to the ledger one by one (each add, remove or change = one update); `0` = the player recounted the wall instead. Unset is wrong.

Moves: **route** (drag or tap-pick the runner token, tap-drop on index box, ledger or wall); **place** the answer (colour tile, bead piles, number tile); on events **apply** each event to the ledger (one per event, counted as `summaryUpdates`) and **place** tally beads, or **recount** the wall (`summaryUpdates: 0`). Lever = commit.

Engine calls:
- `check(c, build, ctx?)` -> `{ok, answer, fields}`; `fields` = `{route, answer}` or `{totals, summaryUpdates}`.
- `consequence(c, build, ctx?)` (the one probe, the runner's clock for the route as sent): query -> `{kind:'query', route, reads, answered}`; `reads` = cards or cages the runner touches, `answered` = the source can answer this question at all. Events -> `{kind:'events', touches}`; `touches` = `summaryUpdates` ledger touches, or the cages left on the wall when it is `0` (a recount). `null` when no route (query) or no integer `summaryUpdates` (events). Never the value, the right route or the right totals.
- `actionTags(c, build, ctx?)`: query: `K39:follow` when `build.route` is the key's, `K39:violate` otherwise (for example the ledger for a new dimension), `[]` when no route. Events: `K40:follow` when `summaryUpdates` equals the number of events, `K40:violate` when it is any other integer (recount = 0), `[]` when unset. The tags say nothing of the answer part, `check` does.
- `ruling(c, answer, rules)`: ids from `c.rules`, else `K40` for events and `K39` otherwise; `example` true for `synthetic` (all generated cases) or `Note`.
- Helpers: `kind(c)`, `resolve(c, ctx)`, `questionText(c)` (the question card: the data only holds text for `new_dimension`; `single` -> "What colour is the cat in cage N?", `count` -> "How many cats of each colour are there?", events -> `c.ask`), `ROUTES`.
- No `refusal`: pet-shop has no what-if copy (route bench: one probe, always below the number of targets). The UI refuses a probe only on the last lamp.

First pass (S065): `pet-cage-37`, `pet-odd-cages`, `pet-events-swap-37` (as in `game/data/ch2/first-pass.json`). Per-case K tags: index, raw wall, event update. The other five cases (`pet-cage-5`, `pet-totals`, `pet-white-in-first-twenty`, `pet-events-add-and-remove`, `pet-events-three-events`) come in review.

Generator: `pet-shop-s<seed>[-<tag>]`, tag default `pet-shop`, `synthetic`. 100 cages kept, exactly 10 white (the book's 90/10) at shuffled places. Even seeds: a plain draw of one of single (cage 1-100), count, new_dimension (the shapes `cages A-B`, `odd-numbered` or `even-numbered`, optional `white` or `black`), events (1 to 3: change flips the colour, add uses cage 101 and up, remove names a live cage). Odd seeds (counter-case): a `count` question (the ledger answers it, the wall is the tempting source) or two events that cancel out (add then remove cage 101, change a cage and change it back, or remove a cage and add it back): the totals stay 90/10 and `summaryUpdates` is still 2.

Not supported by case data (my default):
- "The runner's clock" has no costs in the data. Default: the index box answers one cage in 1 read, the ledger answers totals in 1 read, the wall answers any question but costs every cage (100). A source that cannot answer still costs its 1 read and shows `answered:false`. This makes the key route the only cheapest source that can answer (a test checks it on the 8 cases and 100 seeds). An index scan for a total or a range is not offered.
- "Events that move the fastest source": the oracle has no case that mixes a question with events, so the counter-case is the cancelling events and the totals question above, not a question after events.
- Events clock: one ledger touch per update; a recount costs the cages on the wall after the events.
- The phone shelf magnifier and the 10 by 10 wall are UI; `cages` rows carry `{cage, cat}` only.
- knowledge.json K40 verification ("pet-events-three-events with the whole wall recounted gives ok:false") holds: recount gives `summaryUpdates: 0`, key is 3.

## Open issues
- Oracle mirrors of `consequence` and `check` are still open (concept open item for the oracle owner).
- `ctx` as an optional last argument on `check`, `consequence` and `actionTags` is a small step away from the shared `(c, build)` signature; the lead may prefer to always pass a resolved case.
