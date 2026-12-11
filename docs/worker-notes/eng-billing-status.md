# Worker notes: eng-billing-status (Spec 3 to 5, engines only)

Status: done. Engine only, no UI. Not committed. `engine/index.js` is not edited: the lead registers `billing` and `status-bar` (`import * as billing from './families/billing.js'`, `import * as statusBar from './families/status-bar.js'`).

## Files
- `agent-book-game/game/src/engine/families/billing.js` (new): `solve`, `generate`, `ruling`, `consequence`, `check`, `buildAnswer`, `actionTags`, `roundHalfUp`.
- `agent-book-game/game/src/engine/families/status-bar.js` (new): `solve`, `generate`, `ruling`, `consequence`, `check`, `buildAnswer`, `actionTags`.
- `tests/billing.test.mjs`, `tests/status-bar.test.mjs` (written, not run; `node --check` only).
- No `refusal` in either family: neither bench has a what-if copy (billing and status-cost are route benches with one probe on the build as placed; call-count is a build bench with three probes). The probe is `consequence(c, build)`; a refused probe (last lamp) is a lamp rule, UI/state.

## Checks (logs `BF/.logs/eng-billing-status-*.log`)
- `check-engine.mjs billing`: answer keys 17/17, oracle seeds 200/200 (tag billing), seed checks ok, 0 mismatches.
- `check-engine.mjs status-bar`: answer keys 11/11, oracle seeds 400/400 (tags call-count, status-cost), seed checks ok, 0 mismatches.
- `tools/check.mjs`: checked 28 files, 0 failed.

## Rounding (R20)
Both families use BigInt integer scaling on the decimal string of the number (`String(x)`), never float arithmetic. billing: commission `roundHalfUp(savings x rate, 2)`; phone minutes sum exact, `chargedUSD` = floor(x + 1/2) on the exact decimal, per-call the same per call, `exactUSD` half-up to 2 places. status-bar K38: both costs share the denominator 10^(decimals of alpha), compared as integers, so `cheaper` and `equal` are exact. Tie tests in `tests/billing.test.mjs` (2.675, 1.005, 0.125, 30 minutes = 1.50).

## Bench contract: billing (S036, K26 and K27)
Case kinds (one per case, by its fields): type (`taskKind`), commission (`oldMonthlyUSD`), avoided (`currentUSD`), phone (`minutes`), threshold (`successLikelihood`). Rules: K26 for the first four, K27 for threshold.

Build object, send a field only after the player placed it (unset is wrong):
- type: `{billingType}`, the till the ticket was routed into: `percentage_based_one_time` (commission till), `fixed_fee`, `prepayment`. Three tills drawn as symbols.
- commission: `{savingsUSD, commissionUSD}`, two dials (numbers).
- avoided: `{countedSavingsUSD}`, one dial (0 or the rise).
- phone: `{rounding: 'after'|'before'}`, the rounding wheel against the adder. `buildAnswer` gives `chargedUSD` = the sum rounded after (key) or the per-call sum (before). A case where both orders print the same (bill-phone-two-calls, bill-phone-one-call) is right either way (same answer).
- threshold: `{mode}`, the marker on the dial zone: `refundable` | `decline` | `undefined_needs_rule` (zones drawn as glyphs).

Moves: route (type), place dials (commission, avoided), place the wheel (phone), place a marker (threshold), then the commit. No worded buttons.

Engine calls: `check(c, build)` -> `{ok, answer, fields}` (fields = the asked fields only: type `billingType`; commission both; avoided one; phone `chargedUSD`; threshold `mode`; `exactUSD` and `wrongPerCallRoundingUSD` are shown by the ruling, not placed). `buildAnswer(c, build)` -> the answer the placement gives. `consequence(c, build)` (the one probe, "what the chosen till prints"): type `{till, print}` with print `commission_on_savings` | `no_savings_base` | `flat_fee` | `prepaid_hold` | `no_conditions_set` (only the routed till); commission `{savingsUSD, commissionUSD}` of the placed savings dial; avoided `{preAgreedDefinition}` (the ticket's clause lamp); phone `{rounding, exactUSD, printedUSD}`; threshold `{mode, lit}` (the chosen zone's lamp for this ticket's needle). `null` when nothing placed. `ruling(c, answer, rules)` needs `rules.K26`/`K27` with `{statement, ranges}` (section L704-716 + L726; L714).

What-if: none. Probe: one lamp, shown above, never another till and never the key.

K action tags (`actionTags(c, build)`): right build -> `K26:follow` or `K27:follow`. Violate: type routed to the commission till on a ticket that is not a negotiated bill; avoided with a counted figure above the key (the increase counted as savings); phone wheel `before` (per-call rounding) when it changes the charge (on bill-phone-two-calls and bill-phone-one-call both orders print the same, so `before` is right there and gets `follow`); threshold: a decided zone (`refundable`/`decline`) on a ticket whose key is undefined (exactly 0.30 or 0.60 or between). Other wrong builds carry no tag.

First-pass S036: `bill-type-negotiate-80-to-60` (type), `bill-commission` (commission), `bill-threshold-60` (threshold, the K27 trap). Step IDs: S036 only.

Generator: `generate(seed, tag)`, id `billing-s<seed>` plus `-<tag>`, tag default `billing`, `synthetic` true. Odd seed (counter-case): threshold at exactly 0.30 or 0.60. Even seed: a plain draw of one of five kinds (task kind; commission with bills 40 to 200 at the book's 20%; avoided increase with a pre-agreed flag false; phone 1 to 3 calls of 1 to 180 minutes at $0.05; threshold at any whole percent except 30 and 60). The case kind changes with the seed, so the UI must build the bench from the case's fields, not from the step.

## Bench contract: status-bar (S056 call-count, S061 status-cost; K35 to K38)
Case kinds by fields: call-count (`events`, rules K35 and K36), TODO stamp (`status`, K37, review draws only), status-cost (`statusTokens`, K38). Generator tags: `call-count` (also gives K37 cases on some even seeds) and `status-cost`.

Build object:
- call-count: `{dockets: [ {peg, merged} | null ]}`, one entry per `c.events[i]` (same index). `peg` = the merchant peg the docket was dropped on; `merged` = true when it was dropped onto the earlier docket of the same call id (a duplicate notice, or a retry when calls count), false when it stands as its own docket (a first notice, or a retry with its own execution tag when executions count). Pegs show `counts` = non-merged dockets per peg; `buildAnswer` returns `{counts, statusLines, mayCallAgain}` from them. A merchant with no placed docket is missing from `counts` (wrong).
- TODO stamp: `{valid: boolean}`, the board accepting (true) or refusing (false) the stamped docket status (accept and refuse sockets, glyphs).
- status-cost: `{cheaper: 'replace'|'append'|'equal', replaceCost, appendCost}`: the status chip dropped into the old spot (`replace`), on the tail (`append`) or on the scale's pivot (`equal`, for the break-even case), plus the two cost dials (the case's S, N, alpha, R are set and shown on dials by the bench).

Moves: place a docket on a peg, drop it onto its call's docket to merge (or give a retry its own execution tag = leave it unmerged), drag the chip to a lane or the pivot, set the cost dials, commit. TODO: stamp then accept or refuse.

Engine calls: `check(c, build)` -> `{ok, answer, fields}` (fields = the answer's keys). `consequence(c, build)` -> call-count: the board for the pegs as placed (`{counts, statusLines, mayCallAgain}`, three probes allowed); status-cost: `{lane, cost}` of the lane the chip sits in (one probe; `equal` or no lane gives null); TODO and nothing placed give `null`. `ruling` needs `rules.K35..K38`; default rule ids by kind when the case has none.

What-if: none (no copy), so no `refusal`.

K action tags: right build -> follow of every rule the case names (`K35:follow`, `K36:follow`; `K37:follow`; `K38:follow`). Violate: call-count: a docket on another merchant's peg `K35:violate`; a duplicate counted, a retry merged when executions count, or a retry counted when calls count `K36:violate` (both can come together); TODO: `valid: true` on an invalid word `K37:violate`; status-cost: the chip in the wrong lane `K38:violate`.

First-pass: S056 `count-book-xfinity`, `count-duplicate-notice`, `count-retry-counts-executions`; S061 `status-cost-book`, `status-cost-long-status`, `status-cost-break-even`.

Generator: `generate(seed, tag)`, id `status-bar-s<seed>` plus `-<tag>`, tag default `call-count`, `synthetic` true. call-count: 1 to 3 merchants from Xfinity, Comcast, Verizon, Spectrum, AT&T; 2 to 5 calls; duplicate notices and retries by chance; basis `calls` or `executions` by chance; limit 3 (the ask text says three). Odd seed (counter-case): always a duplicate notice on c1 and a retry on c2. Even seed: a plain draw, one in five a K37 TODO stamp (valid or one of six invalid words). status-cost: S 20 to 1,000, N 2 to 30, alpha 0.05 to 0.5 in steps of 0.05, R 0 to 5,000. Odd seed: append wins (drawn until `append < replace`, book numbers as fallback). Even seed: a plain draw.

## Open issues
- `design/knowledge.json` K38 `verification` says `status-cost-long-status` "with replacing chosen by habit gives ok:false". The data says replace wins there (3420 against 9500), so replace is right and append (the book example's lesson) is the trap. The engine tags the wrong lane either way as `K38:violate`. Lead: fix the verification line or tell me to tag differently. The concept row for S061 ("replacing flips with a long status") agrees with the data.
- `knowledge.json` K26 verification says `bill-avoided-increase` "routed to the commission till"; the engine takes a dial (`countedSavingsUSD`) instead of a till, same meaning (the rise counted as savings). Say so if the UI wants a till route there.
- Concept replay twist for status-cost is "append wins" while the first pass already holds the book case where append wins; counter-case is then a plain win for the book's lesson, not a flip. Followed the concept as written.
- Billing review draws change the kind of case with the seed, and the concept twist (boundaries 0.30 and 0.60) makes every odd seed a threshold. A review step on S036 needs all five bench layouts (till, two dials, one dial, wheel, marker).
- Concept: the call-count probe (3 lamps, "gate state for the dockets as placed") returns the full board, so a right build probed is a right answer; the lamp is the price. Billing probes show only the chosen till or dial.
- `ctx` unused by both `solve`s (kept for the contract). Oracle mirrors of `consequence`, `check` and `actionTags` are not written (concept open item for the oracle owner).
- The tests are written, not run; `check-engine` covers keys and 200 seeds only.
