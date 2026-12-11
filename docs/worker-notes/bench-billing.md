# Worker notes: bench-billing (S036, K26 + K27)

Status: done, not committed. Branch `w/bench-billing`, port 5430 (server stopped). Contract: `eng-billing-status.md` (billing part).

## Files
- `agent-book-game/game/src/ui/benches/billing.js`, `billing.css` (new; one `<link>` in `game/index.html`; one import and entry in `benches/index.js`).
- `game/i18n/en.json`: 63 new `bill.*` keys.
- `content/ch2-key-points.json`: `rules` entries K26 (6 bullets, L706-726) and K27 (4 bullets, L714).
- `tools/stills.mjs`: `bill-bench`, `bill-probe`, `bill-ruling`, `bill-review` (`--extra`).
- `tests/billing-bench.test.mjs` (written; I ran this one file once with `node --test`: 4 pass).

## The bench
The layout is chosen from the case's fields (`kindOf`, same split as the engine), so a review draw of any kind renders. Every layout has the ticket card (what the case says: task, bill figures, calls, likelihood; the question itself stays on the shell's customer slip), the work area, the probe bar, the lever.
- type: tap-pick the ticket (`pick:piece`), tap a till (`put:percentage_based_one_time|fixed_fee|prepayment`). Tills are symbols (percent, banknote, padlock) with a name.
- commission: dials `dial:savingsUSD:n` (steps -10, -1, +1, +10) and `dial:commissionUSD:n` (-10, -1, -0.1, +0.1, +1, +10). Start on a dash; 0 is a placed answer.
- avoided: one dial `dial:countedSavingsUSD:n`. The ticket shows the bill now, the possible rise and the pre-agreed definition (none).
- phone: calls list, tap-pick the rounding wheel, tap `put:before` (before the adder) or `put:after`.
- threshold: gauge with three zones as wide as their ranges (0-30, 30-60, 60-100), a needle at the ticket's likelihood, tap-pick the marker, tap `put:decline|undefined_needs_rule|refundable`. The needle is placed by CSSOM in `after()` (no style attribute).
- Probe (1 lamp, `maxProbes: 1`): the engine `consequence` only: what the chosen till prints; the commission printed for the placed savings; the clause lamp; the exact and printed sum for the wheel position; the lamp of the chosen zone. Button is disabled until something is placed. No refusal (the engine has none, so no refused copy to test).
- Ruling `effects`: each asked field right or wrong with its K rule; phone adds the exact sum and the per-call sum. Tags: `send`, dials and drops give the K26 or K27 tag of the arrangement; pick and cancel give none.

## Checks
- `tools/check.mjs`: checked 49 files, 0 failed. `ga spec-check --lint`: contract well formed. `check-engine.mjs billing`: 0 mismatches. `check-key-points.mjs`: 0 problems.
- Play check (`.logs/bench-billing-play.mjs`, Playwright, fresh profile, `?hook=1`, jump S036, at 390x844 and at 1280x800): wrong commit (fixed-fee till for the negotiated bill) burnt a lamp (3 to 2) and returned `billing-s547495619-retry` (a threshold case); key build on the retry, `bill-commission` (savings 20, commission 4; one probe, lamps 3 to 2) and `bill-threshold-60` (undefined): all right; `done` = ["S036"], `best.billing` = 2 (read from `__abg.state()`); the machine moved on to a read step. 0 console errors in both runs.
- Phone and avoided layouts are not reachable on the first pass and the retry draw was a threshold, so the moves are covered by the unit test (key build on 30 generated draws of all five kinds). Their render was checked in the browser at 390x844 with a fake game object swapped for the live desk (`.logs/bench-billing-kinds.mjs`, phone with the wheel in hand and avoided; 0 console errors; both opened, no overlap or clipping). The commission layout was opened in the play check (first screenshot, before the dial fix). Not checked in a live click-through: the phone and avoided moves in the browser.
- `npx ga shots .worktrees/bench-billing/agent-book-game` was started (log `.logs/bench-billing-shots.log`) and had not finished when I reported; its images were not opened.
- Stills in `agent-book-game/qa/shots/bench-billing/`: opened `style-bill-bench` at 390 (twice, before and after a fix), `style-bill-review` at 390 (threshold gauge), `style-bill-probe` at 1280. Fixed: the ticket repeated the question already on the customer slip (removed); the commission dial read-out sat on its own row for all dials (savings now one row, commission two rows: read-out then six steps). Not opened for lack of budget: bill-ruling at both sizes, bill-probe at 390, bill-bench at 1280, bill-review at 1280, the `ga shots` images.

## For other owners (exact changes)
1. Phone, avoided and commission kinds only appear on review draws of even seeds past the first pass; the concept twist makes every odd seed (counter-case) a threshold. A review step on S036 therefore shows the other four kinds only on even seeds. Lead: if the review should cover all kinds, the engine `generate` needs to rotate the kind on odd seeds too.
2. `design/knowledge.json` K26 `verification` says `bill-avoided-increase` routed to the commission till; the bench takes a dial (`countedSavingsUSD`), as the engine notes already say.
3. `build-data.mjs` (lead, at merge): regenerate `ch2-key-points` output so K26 and K27 reach the ruling.

## Open issues
- Phone first screen: the capsule scrolls (probe sits under the fold for the commission case with two dials); the lever stays visible.
- The gauge middle zone is labelled "Undefined" (the book's word for the between range): it names the existence of the zone, not which values land there (30% and 60% sit on its edges, the player must decide).
- A dial changed to the same value (a press at the floor or ceiling) returns `'same'`, so the probe slip stays.
