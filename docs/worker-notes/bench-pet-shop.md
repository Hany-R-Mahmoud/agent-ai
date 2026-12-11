# Worker notes: bench-pet-shop (S065, K39 + K40)

Status: done, not committed. Branch `w/bench-pet-shop`, port 5428. Contract: `eng-pet-shop.md`.

## Files
- `agent-book-game/game/src/ui/benches/pet-shop.js`, `pet-shop.css` (new; one `<link>` in `game/index.html`; one import and entry in `benches/index.js`).
- `game/i18n/en.json`: 55 new `pet.*` keys.
- `content/ch2-key-points.json`: `rules` entries K39 (5 bullets, L1018, L1020) and K40 (4 bullets, L1018).
- `tools/stills.mjs`: `pet-bench`, `pet-shelf` (phone only), `pet-probe`, `pet-ruling`, `pet-review` (`--extra`).
- `tests/pet-shop-bench.test.mjs` (written, `node --check` only).

## The bench
- Query cases (single, count, new_dimension): tap-pick the runner (`pick:runner`), tap a source (`route:<record_index|summary|raw_records>`), then place the answer: cat tile `pick:black|white` then `put:answer` (single), bead piles on `dial:black|white:n` (count), one number dial `dial:count:n` (new_dimension). Dials start on a dash.
- Events cases: one `apply:<i>` toggle per event (counts as `summaryUpdates`), `recount` (= 0, clears the applied ones), tally beads on the same piles. The ledger card shows the totals before the events and the number of updates made, never the totals after.
- Wall: 10 by 10 cages at 40 px on desktop; on a phone 10 shelf strips of 44 px, each opens a 2 by 5 magnifier at 56 px. Cages are scenery (disc solid = black cat, hollow = white cat, number and aria-label on each); the shelf toggle is local DOM state, not a machine action.
- Probe (1 lamp, `maxProbes: 1`): only the engine `consequence`: reads at the source, or ledger touches / cages walked for a recount, plus "has nothing that answers" when `answered` is false. Probe button is disabled until a route or an update is placed. No refusal (the engine has none).
- Ruling `effects`: each field right or wrong with its K rule (K39 for route and answer, K40 for tally and ledger updates). Key points come from the app ruling view as for the other benches.
- Counter-cases (odd seed): count question and cancelling events both render (stills `pet-review`: `pet-shop-s506992619-review`, cancelling events).

## Checks
- `check.mjs`: checked 47 files, 0 failed. `ga spec-check --lint`: contract well formed. `check-engine.mjs pet-shop`: 0 mismatches.
- `check-key-points.mjs`: 9 problems, all "lines ... outside" for K39 and K40 (see below), nothing else (section, word counts and bullet counts pass).
- Play check (fresh profile, `?hook=1`, jump S065, key build on `pet-cage-37`, `pet-odd-cages`, `pet-events-swap-37`): all right; probe on the wall read 100 and burnt one lamp; a wrong commit burnt another and returned `pet-shop-s547495619-retry` (a count case); playing it right moved to the next first-pass case. After S065 the machine moves on (to S001 on a jumped profile, since nothing earlier is done). 0 console errors. No what-if, so no refused copy to test.
- Stills opened: 3 (desktop bench, phone bench, phone events review). Fixed: runner token squashed on phone (`flex: none`). Not opened for lack of budget: the probe, ruling and shelf stills, and `npx ga shots` (not run). Open them before merge.

## For other owners (exact changes)
1. `tools/check-key-points.mjs` (lead): `parseSection` cannot read `"L1015-1020; reference answer 6"`, so K39 and K40 bullets all report "outside". Fix: `String(section).split(';')[0].split(',')`. Then the check is 0 problems.
2. Machine `game.js` calls engine `check`/`consequence`/`actionTags` without `ctx`, and `chapter.cases('pet-shop')` returns `cagesFile` cases. Workaround in the plugin: a top-level `fetch('data/ch2/cases/petshop-cages.json')` and `init(c)` sets `c.cages` (mutates the pool case once). Cleaner: `chapter.cases` inlines `cagesFile` for this family, or the machine passes `{load}`; then drop the fetch.
3. `build-data.mjs` (lead, at merge): `greybox.json` has to carry K39 and K40 rulings (engine note), regenerate `ch2-key-points` output.
4. PLAN/concept: "The Clerk strip shrinks to 20% on this bench" is not done (the strip is the app shell's, not the bench's).

## Open issues
- Desktop capsule is short at 1280x800: the probe button and note sit below the fold of the capsule (scrolls; the lever stays visible).
- Cages beyond 100 (added cages) have no place on the wall; the event card names them.
