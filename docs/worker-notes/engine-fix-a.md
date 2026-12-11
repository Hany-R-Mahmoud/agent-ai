# Worker notes: engine-fix-a (engine review E-01 to E-19, five families)

Status: done. Engines only; benches, data and design untouched. Not committed. Files: `billing.js`, `cache-share.js`, `attention.js`, `layout.js`, `cache-cost.js` (engine `families/`), `tests/engine-fix-a.test.mjs` (written, `node --check` only), this note.
Checks: `check.mjs` 55 files 0 failed; `check-engine.mjs` billing, cache-share, attention, layout, cache-cost each 0 mismatches (logs `BF/.logs/engine-fix-a-<family>.log`); before/after probes in `BF/.logs/engine-fix-a-verify.log`.

## Fixed
- E-01 billing phone: `check` now also compares `rounding` (`fields: {chargedUSD, rounding}`, answer carries `rounding: 'after'`); `buildAnswer` returns `rounding`; `generate` redraws phone minutes (40 tries) until the two orders differ. Evidence: two-calls with `before` was ok:true and `K26:follow`, now ok:false and `K26:violate`; even seeds 2 to 600: 50 of 63 phone draws had equal orders, now 0 of 63. Side effect: a phone draw now always has 2 or 3 calls (a lone call can never differ). `solve` unchanged.
- E-02 billing threshold probe: no `lit`. Returns `{mode, likelihoodPercent, gapToRefundableLine, gapToDeclineLine}` (points, signed, same for every placed zone).
- E-10 billing type probe: `print` is now the till's own mechanism (`commission_on_savings`, `flat_fee`, `prepaid_hold`), the same on every ticket; `no_savings_base` and `no_conditions_set` are gone. New field `chargeUSD` on a stock ticket: commission till 20 on a negotiated bill else 0; fixed fee 25; prepayment 25 on the conditions ticket else 0 (the 20 and 25 are probe constants in `TILLS`).
- E-17 billing commission probe: `Number.isFinite` guard, returns null (was a TypeError for NaN, 'abc', Infinity).
- E-18 billing odd seeds: one of four counter-cases (threshold exactly 0.30/0.60, threshold 31 to 59, avoided increase, phone with differing orders). 52 distinct cases in 75 odd seeds, was 2.
- E-03 cache-share `refusal`: 'same' when both gauges (Cache%, Hit%) read within one tenth of the real ones (the rounded readings; this is also the near-limit on cachedTokens). Seed 1: copy `{requests: 3}` and `{cachedTokens: +1}` were shown with the real needles, now refused; `{cachedTokens: 1328}` (Cache% 20) still shown.
- E-06 attention `refusal`: 'same' when the copy's known-weight sum (2 places) or first-column average (4 places) equals the case's; the old 'near' (one position apart) stays. The permuted row and permuted matrix from the review are now refused.
- E-08 layout `refusal`: 'same' when `product(build.before)` equals the key's product, whichever fields make it. `[language, region]` against real `[os, mode]` (both 6) was shown, now refused.
- E-13 layout `actionTags`: order case gives `K20:follow` only when `check(...).ok`; a within-scope swap now returns `[]` (was follow, check false).
- E-12 cache-cost `consequence`: `misses` dropped; `check().built` still has it for the ruling. The cache-cost bench does not read `misses`.

## Not changed, noted
- E-16: `cache-share` bench never sends `requestsWithoutVerdict` (grep: none in `ui/benches/cache-share.js`), so the engine still compares it only when sent. K17 `verification` names it; add it to `fields` if a bench starts to send it.
- E-19 layout: largest counter-case key 17,424 (seeds 1 to 4000, 3,006 variants draws; options per field 6 to 12 on odd seeds, 2 to 4 on even; at most 12^4 = 20,736 for a probe with all fields before). Data cases largest 24. The bench dial has five wheels (`PLACES [4,3,2,1,0]`, up to 99,999): reaches it.

## Refusals: no new reason string
All refusals reuse existing strings (`en.json`): `share.refused.same` L323 ("That is still the real run. Slide the cached tokens or restamp a receipt first."), `att.refused.same` L239 ("That copy is still the real one. Change it first."), `layout.refused.same` L424 ("The test lane still matches the case. Move a field first."). Players now meet 'same' for: a cache-share copy whose Cache% and Hit% read the same (within a tenth), an attention copy with the same rod sum or first-column average, a layout field set with the same shelf count. The three texts read slightly off for a copy that differs but reads the same; `pcache.refused.same` L509 ("That copy gives the real strip's numbers, so the lane will not show it") is the wording to copy.

## Bench follow-ups (engine shapes changed; benches not edited by order)
1. billing bench (`ui/benches/billing.js`): `check().fields` now has `rounding` for phone, so `SHOW.rounding` (use `bill.slot.<v>`) and `bill.f.rounding` in `en.json` are needed or the phone ruling throws (`SHOW[f]` undefined, L90). `answer.rounding` is `'after'`.
2. billing probe lines (L73-80): type should also show `k.chargeUSD` with `money()`; threshold no longer has `k.lit`, show `likelihoodPercent` and the two gaps (the `bill.probe.lit/dark` strings are dead).
3. `en.json` `bill.probe.print.no_savings_base` and `no_conditions_set` are no longer produced.

## Existing tests that now fail (tests/billing.test.mjs, not mine to edit)
L62-69 (odd seeds are all 0.30/0.60), L96 (`bill-phone-two-calls` with `before` is ok:true), L119 (`no_savings_base`), L121-123 (phone probe has no change but threshold probe `lit`). `tests/engine-fix-a.test.mjs` holds the replacements.

## Open
- The `rounding` rule makes `before` wrong even where both orders print the same (K26 names the order). The notes in `eng-billing-status.md` L35 say the opposite for `bill-phone-two-calls`; the review (E-01) and the brief decide it.
- E-14 and others are outside this brief.
