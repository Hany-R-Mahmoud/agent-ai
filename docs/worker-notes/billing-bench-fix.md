# Worker notes: billing-bench-fix (S036 bench after engine-fix-a)

Status: done. Not committed. Files: `benches/billing.js`, `benches/billing.css`, `game/i18n/en.json` (`bill.*` and `att.refused.same`, `share.refused.same`, `layout.refused.same`), `tests/billing.test.mjs` (written, `node --check` only), `tools/stills.mjs` (billing block moved into `billingStills`, `--only=billing`), this note. Engine untouched.

## Changed
1. Phone ruling no longer throws: `SHOW.rounding` (`bill.slot.<v>`) and `bill.f.rounding` ("Wheel"). Ruling lines for a phone case: Charged, Wheel, then the exact-sum note.
2. Probe lines: type shows the till's print plus `bill.probe.charge` ("Test ticket through this till: it prints $20.", from `chargeUSD`); threshold shows `bill.probe.threshold` ("Needle at 45%. Against the 60% line: −15 points. Against the 30% line: +15 points."). Signed gaps, no verdict, no `lit`.
3. Odd-seed counter-cases: all four kinds (threshold 0.30/0.60, threshold between, avoided increase, phone with differing orders) render and play through the real game (below). No layout change was needed; phone draws now always have 2 or 3 calls.
4. Gauge middle zone: no longer "Undefined". It reads "30% to 60%" (`bill.band.between`, the range of the zone; the ticks under the gauge already print the lines). The outer zones keep "Declined" and "Refundable". The mode name "Undefined" (`bill.zone.undefined_needs_rule`) is used only in the ruling. Case data has no threshold fields, so the label comes from the ask's lines (30% and 60%, the same in every threshold case).
5. CSS: the needle was a full-height line cut through the zone icon, label and "Here" tag (seen at 1280x800 for a 45% needle). It is now a pin above the zones ending on their top edge, with the value bubble on top.
6. Refusal strings, copied from `pcache.refused.same`: `share.refused.same` ("That copy gives the real run's gauge readings, so the lane will not show it. Change something else. No lamp burnt."), `att.refused.same` ("... the real one's numbers, so the test gauge will not show it ..."), `layout.refused.same` ("That field set gives the real shelf count, so the lane will not show it ...").
7. Strings: added `bill.band.between`, `bill.f.rounding`, `bill.probe.charge`, `bill.probe.threshold`; removed the dead `bill.probe.lit`, `bill.probe.dark`, `bill.probe.print.no_savings_base`, `bill.probe.print.no_conditions_set`.
8. Tests (`tests/billing.test.mjs`, not run): odd seeds now assert the four kinds over 100 odd seeds; `bill-phone-two-calls` with `before` is ok:false (fields `{chargedUSD: true, rounding: false}`, answer rounding `after`); type probe has `chargeUSD` (also fixed L117-118, which engine-fix-a did not list); threshold probe has `likelihoodPercent` and the two gaps. The engine values were checked by a scratch node script (not the suite).

## Play check (`BF/.logs/billing-bench-fix-play.mjs`, log `billing-bench-fix-play.log`, 390x844, `?hook=1`, own server on 5450)
- Fresh profile, S036: type, commission and threshold-60 all right with the key build; the S036 end state is `done` = ["S036"], `best.billing` 2, next step reached (a read step). Probe on the threshold case: "Needle at 60%. Against the 60% line: 0 points. Against the 30% line: +30 points."
- Review draws (`__GA__.reset(seed)`, `finishAll`, `jump('S036')`), seeds 1 (between), 5 (boundary), 9 (avoided), 13 (phone): each rendered `.capsule.bl`, key build rules right. Phone seed 13 with the wheel placed before: ruling "Charged: you set $14, the key has $13. | Wheel: you set Before the adder, the key has After the adder." No throw.
- 0 console errors. The wrong commit that burns a lamp is machine behaviour, not re-run here (the first bench's play check covers it).

## Stills (`BF/agent-book-game/qa/shots/billing-bench-fix/`, `node tools/stills.mjs <dir> 5450 --only=billing`)
Fourteen images (bench, probe, ruling, review-between, review-boundary, review-avoided, review-phone at 390x844 and 1280x800). Opened: bill-probe 390, review-boundary 390 (twice, before and after the needle fix), review-phone 390, review-between 1280 (twice), bill-ruling 1280. Fixed: the needle crossing the zone content. Not opened: bill-bench both sizes, review-avoided both, bill-probe 1280, bill-ruling 390, review-between 390, review-boundary 1280, review-phone 1280. `npx ga shots` and `ga spec-check` were not run (brief does not ask).

## For other owners
- `tests/billing-bench.test.mjs` (not mine): still valid against the new engine (it only places key builds and checks tags).
- `tools/stills.mjs`: the full run now calls `billingStills()` and re-opens the page before the S011 still; `--extra` no longer adds a separate `bill-review` still (the four `bill-review-<kind>` stills always run).
- Engine open item from engine-fix-a still stands: `rounding: before` is wrong even when both orders print the same sum (K26 names the order); the ruling shows it as "Wheel" wrong while "Charged" is right.

## Check
`node tools/check.mjs`: 57 files, 0 failed.
