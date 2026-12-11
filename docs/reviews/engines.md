# Engine review: 14 newer modules

Scope: `agent-book-game/game/src/engine/families/` at `main` (engine files unchanged since `0a13a0b`; `HEAD` is a docs commit). Read-only. Skipped by order: `generate` kind and variant handling and the odd-seed gate (tag-fix). Counter-case draws were reviewed.

Evidence came from reading every module whole, a throw-away probe script (scratchpad, not in the repo) that imports the modules and prints draws and probe results, and `tools/check-engine.mjs` for `billing`, `cache-cost`, `compression` (all three: 0 mismatches, logs in `BF/.logs/engine-review-<family>.log`). The probe drew seeds 1 to 300 for every tag of every family: 0 draws threw, 0 `solve` calls threw. `check-engine` only runs `solve` and `generate`; it never calls `check`, `refusal`, `consequence` or `actionTags`, so none of the findings below can show up there.

Counts: Blocker 5, Major 5, Minor 13.

## Blockers

### E-01 billing: the wrong rounding wheel passes (wrong verdict)
- Where: `billing.js` `FIELDS.phone` L67, `buildAnswer` L70-75, `check` L78-83; generator `generate` kind 3 L161-164.
- Wrong: phone `check` compares only `chargedUSD`. `rounding: 'before'` (the K26 trap) returns `wrongPerCallRoundingUSD`, and the generator never makes sure it differs from `chargedUSD`. `exactUSD` and `wrongPerCallRoundingUSD`, which the ask also names, are never compared.
- Evidence: even seeds 2 to 600: 63 phone draws, 18 with a single call, 50 of 63 give `check(c, {rounding:'before'}).ok === true` and `actionTags` then says `K26:follow`.
- Fix: `generate` re-draws until `wrongPerCallRoundingUSD !== chargedUSD` (same loop as `generateCost`), and `check` requires `rounding === 'after'` for the phone shape.

### E-02 billing: the K27 probe returns the verdict
- Where: `billing.js` `consequence` L101-104 (`lit`).
- Wrong: for the threshold shape `lit` is `build.mode === solve(c).mode` in every case. One lamp is a right/wrong flag for the placed mode, and it defeats the 0.30 / 0.60 trap.
- Evidence: `{successLikelihood: 0.6}`: refundable `lit:false`, decline `lit:false`, undefined_needs_rule `lit:true`.
- Fix: return the placed till's effect as a quantity (the share against both lines, no flag), or drop the threshold probe.

### E-03 cache-share: a copy can show the real answer
- Where: `cache-share.js` `refusal` L68-72, `consequence` L76-80.
- Wrong: `refusal` only refuses an equal four-field copy. A copy that changes nothing either gauge reads gives both real needles.
- Evidence: seed 1 (cached 664, input 6643, 1 hit, 0 miss, 4 receipts) key `{cachePercent:10, hitPercent:100, requestsWithoutVerdict:3}`. Copy `{requests: 3}` (remove a blank receipt): refusal `null`, consequence `{10, 100, 2}`. Copy `{cachedTokens: +1}`: consequence `{10, 100, 3}`.
- Fix: also return `'same'` when `solve(copy)` has the same `cachePercent` and `hitPercent` as `solve(c)`, and add a near-limit on `cachedTokens` as the other numeric benches have.

### E-04 reasoning: the K22 counter-case probe is the answer
- Where: `reasoning.js` `refusal` L104-108 with `stateOf` L96-100, `consequence` L128-140.
- Wrong: `refusal` compares inputs, not outcomes. Every odd passback seed is DeepSeek with no tools, so any `reasoningPassedBack` change on the copy returns `ignored_by_service`, the real answer. Same hole on edit (`system` vs `tools` copy) and trim.
- Evidence: `reasoning-s1-passback` (key `ignored_by_service`): copy `{reasoningPassedBack:'full'}` gives refusal `null`, consequence `{outcome:'ignored_by_service'}`. Edit `change:'system'` (key all five blocks, `discard_invalidated_and_continue`): copy `{change:'tools'}` returns the identical key. Trim `removed:['T3']` (key `allowed:false`): copy `['T2']` returns `allowed:false`.
- Fix: in `refusal`, return `'same'` when `JSON.stringify(solve(copy)) === JSON.stringify(solve(c))` (invalid check first).

### E-05 prompt-rules: the K25 counter-case probe is the answer
- Where: `prompt-rules.js` `refusal` L77-86, `consequence` L122-128.
- Wrong: `refusal` compares the raw tags. For a missing file the answer ignores `isConfig` and `sizeMB`, so flipping either shows the real walk. The same applies to "exactly 1 MB" against any size up to 1 MB, and to rule-scope traps with count 0.
- Evidence: missing-file case: copy `{isConfig: !isConfig}` gives consequence `{steps:['check'], actions:['log_error_and_stop'], endsAt:'check'}`, identical to the key. 1 MB case: copy `{sizeMB:0.5}` returns the key's walk. Rule-scope `file_operation`/`retry`: any copy that keeps `file_operation` gives `count:0`, the empty answer.
- Fix: same as E-04: `'same'` when `solve(copy)` deep-equals `solve(c)` (sop) or the applying sets are equal (rule-scope).

## Major

### E-06 attention: the near-copy limit counts positions, not values
- Where: `attention.js` `refusal` L93-109 (`differing`, `nearOrSame` L86-87), `consequence` L114-122.
- Wrong: a copy two positions apart passes even when its rod sum or first-column average equals the real one (a permutation).
- Evidence: weights `[0.1,0.2,null,0.3,0.1]` (key 0.3), copy `[0.2,0.1,null,0.3,0.1]` with bead 0.3: refusal `null`, consequence `{total:1}`. Matrix with the first column permuted: refusal `null`, `firstColumnAverage` 0.5667 = key. Not Blocker only because the concept has the lane supply a stock row.
- Fix: refuse when `consequence` equals the case's own gauge (sum of known weights, first-column average), or compare sorted values.

### E-07 prefix-cache: a copy that only changes a later block's tokens leaks seam and reused
- Where: `prefix-cache.js` `refusal` L71-76 (the `'same'` test compares all four numbers).
- Wrong: a changed token count after the first change alters `recomputed` and `total` but not `firstChangeAtToken` or `reusedTokens`, so the copy shows the real answer plus a delta the player chose.
- Evidence: `cache-time-in-system` key `{0, 0, 6560, 6560}`; last block +1 token: refusal `null`, consequence `{0, 0, 6561, 6561}`. A version-only change after the seam is refused correctly.
- Fix: refuse a copy whose `firstChangeAtToken` equals the real one (same rule as the kv-work near limit), or restrict the copy to version changes.

### E-08 layout: a different field set with the same product is not refused
- Where: `layout.js` `refusal` L35-47 (L46 compares field sets only).
- Evidence: even-seed variants case with key `prefixVariants:12`: another field set with the same option product gives refusal `null`, `{kind:'variants', shelves:12}`. Common, since options are 2 to 4 per field.
- Fix: return `'same'` when `product(build.before) === product(c.fieldsBeforeSharedContent)`.

### E-09 reasoning: the ruling for DeepSeek and GLM leads with K21
- Where: `reasoning.js` `ruling` L160-170 and `generate` L214 (`rules: ['K21','K22']` for every passback). `data/cases/reasoning.json` has the same order (`think-deepseek-tools-full`, `think-deepseek-chat-full`: `rules ["K21","K22"]`).
- Wrong: `actionTags` L148 already tags DeepSeek, GLM and Claude as K22 (matches `knowledge.json`), but the ruling text and lines start with K21 (Qwen roles). The player reads the wrong statement first.
- Fix: in `ruling` and `generate` use `[protocol === 'qwen3-template' ? 'K21' : 'K22']`; fix the data `rules` the same way (data side is wrong, tags side is right).

### E-10 billing: the K26 type probe prints verdict-shaped labels
- Where: `billing.js` `consequence` L91.
- Wrong: `no_savings_base` and `no_conditions_set` are fault words, `commission_on_savings` and `prepaid_hold` are fit words, and `fixed_fee` always prints `flat_fee`. Probing percentage or prepayment tells the player right or wrong; probing fixed_fee tells nothing.
- Evidence: `cancel_service` (key fixed_fee): percentage `no_savings_base`, fixed_fee `flat_fee`, prepayment `no_conditions_set`. `negotiate_existing_bill_down`: percentage `commission_on_savings`.
- Fix: print the till's amount for the ticket (for example the charge it would make) instead of a label.

## Minor

- E-11 cache-cost `check` L68-74 and `actionTags` L85-93 (F-5, kept): key never contains `plain`; `cost-single-request` key is `write` with `saved:-2500`. Data side is the engine. `knowledge.json` K19 `verification` (plain gives ok:true, write is `K19:violate`), the K19 mechanic ("plain wax stamp") and `concept.md` L47 ("where plain is right") disagree; engine gives `['K18:follow','K19:follow']` for write on a single request. Fix the text, not the engine.
- E-12 cache-cost `consequence` L77-81 returns `misses` (`price` L63): the indices of read stamps that found no cache. That is a list of faulty stamps; `perRequest[].cost` already shows it. Drop `misses` from `consequence`, keep it for the ruling.
- E-13 layout `actionTags` L79-80: returns `K20:follow` for a within-scope swap or a duplicated name when the length matches, although `check` is false (by code reading, not run). Fix: follow only when `check(c, build).ok`.
- E-14 compression `generateTrigger` L252 and L256: 11 of 229 threshold draws have `latestRequestInput` above the whole budget (to 120%); usage draws keep the latest request at most 39.2% of budget, so `latestTriggers` is false in 74 of 74 draws and one of the three K42 fields never varies. Fix: cap threshold at 1.0 and let the last request reach above 80% in some usage draws.
- E-15 compression `generateKeep` L282: counter pool includes `compression_fails_repeatedly` (mechanism 5, whole-session compression), against its own comment "not whole-session". Fix: drop it from the counter pool or fix the comment.
- E-16 optional fields: `cache-share.js` L47 compares `requestsWithoutVerdict` only if sent; `compression.js` L109 compares `threshold` only if sent. Both are named by the K rule's `verification`. Fine if the bench never sends them; otherwise add to `fields`.
- E-17 billing `consequence` L94 (via `dec` L17-19): `savingsUSD: NaN` or `'abc'` throws `TypeError: Cannot read properties of null (reading '3')`. Fix: guard with `Number.isFinite`.
- E-18 draw variety: billing odd seeds draw only 0.30 or 0.60 (2 distinct cases in 150 draws), skills `skill-draft` odd seeds draw one identical case, delegate odd `route` one shape, reasoning odd passback three. A replayer learns them. Not a correctness fault.
- E-19 layout `generate` L122-124: counter-case shelf counts reach 12^4 = 20,736; check the dial in the bench reaches it (not verified here).
- E-20 prefix-cache `ruleOf` L98, L102 and `generate` L178-179: the block ids (`system-rules`, `tools`, `history-*`, `note-1`, `user-2`) never match `/time/`, so generated cases never carry K13 and `K13:follow` is never tagged on a draw.
- E-21 `delegate.consequence` L52 shows how many of the five fields are held; with `missing: []` that is the count of missing fields. `injection.consequence` L44-46 returns `askedByUser`, `permitted`, `highRisk`, the three facts K30 decides on. `skills.consequence` L62 `bodyLoads` equals the verdict for the `skill` field (the concept row asks for exactly this). All observable; the first two are close to a verdict, decide on purpose.
- E-22 `status-bar.check` L60 compares costs with exact `JSON.stringify` equality, with no rounding of a slider float as `attention`, `cache-share` and `compression` do. Fine for typed input; add `roundHalfUp` if the dials are sliders.
- E-23 `pet-shop` `check`, `consequence`, `actionTags` take a third `ctx` argument that no other module takes (needed for `cagesFile`). Make sure the machine passes it for every call, or `solve` throws on a `cagesFile` case.

## Check 5: action tags and the known disagreements

`actionTags` match `design/knowledge.json` (K ids and follow/violate meaning) in: attention K11, cache-share K17, prefix-cache K12-K16 and K28, injection K29/K30, delegate K47, skills K31-K33, billing K26/K27, status-bar K35-K38, pet-shop K39/K40, compression K41-K46, prompt-rules K24/K25, layout K20 (except E-13), reasoning K21-K23 (tags only; E-09 is the ruling). cache-cost differs from `knowledge.json` on K19 (E-11).

| Disagreement | `verification` / concept text says | Data says | Side the data supports |
|---|---|---|---|
| K19 `plain` decoy, F-5 | single request plain gives ok:true; write is a violation | `cost-single-request` key `write`, `saved:-2500`; `bench-cache-cost.md` L27 keeps it | engine and data; fix `knowledge.json` K19 and `concept.md` L47 |
| K20 | `layout-variants-book-three-before` "gives ok:false" | key `prefixVariants: 8`, so answering 8 is ok:true; any other count is the violation (`layout.js` L75) | engine and data |
| K23 | `check` fields "(invalidated, outcome, allowed)" | edit key is `{invalidated, result}`; trim `{allowed}` | engine and data (wording only) |
| K26 till wording | `bill-avoided-increase` "routed to the commission till" | key `{countedSavingsUSD: 0}`; no till field in that shape (`billing.js` L66-67) | engine and data (wording only) |
| K32 | "broad 'help with backend' spine" | `skill-api-design-chat` catalog has four skills, no broad spine; the trap is the skip match (`discuss_api_design`) | engine and data |
| K38 | `status-cost-long-status` replace-by-habit is a violation | key `cheaper: replace` (3420 vs 9500); the habit trap fails on `status-cost-book` (append 450 vs replace 8100) | engine and data (`status-bar.js` L47, L101) |
| K40 | `check` fields "(route, answer)" | event cases use `{totals, summaryUpdates}` | engine and data |
| K42 | `check` fields "(threshold, compress)" | usage key `{cumulative, cumulativeTriggers, latestTriggers}`, ratio `{ratioPercent}` | engine and data |
| prefix-binding twist | `concept.md` L49 "a cut from the start (all lost)" | trim from the start keeps one run: `allowed:true` (K23 follow `trim-drop-first-two`) | engine and data |
| DeepSeek rulings | K22 is the DeepSeek rule | data `rules ["K21","K22"]` | tags side (K22); data order is wrong, see E-09 |

## Check 6: helpers copied between modules

- `roundHalfUp`: identical in `attention.js` L13, `cache-share.js` L9, `compression.js` L40; a different implementation in `billing.js` L33 (via `dec`).
- `pySum` (compensated sum): `attention.js` L30, `cache-cost.js` L7.
- `needle` (round a slider to one decimal): `cache-share.js` L38, `compression.js` L104.
- `ruling`: the same body in all 14 (and `messages`, `run-loop`); only the default ids differ.
- Equality helpers, three behaviors: `same` (`layout.js` L24, JSON), `same` with `sortKeys` (`status-bar.js` L58-60), `SAME` deep (`pet-shop.js` L68); `sameSet` differs between `reasoning.js` L110 (sorted, deduplicated) and `prompt-rules.js` L52 (length plus includes).
- Fisher-Yates: `pet-shop.js` L128 (`shuffled`), `compression.js` L223 (`shuffle`).
- `isNum` (`attention.js` L85) and `isCount` (`cache-share.js` L52) are small twins.
- Fix: one `engine/util.js` with `roundHalfUp`, `pySum`, `needle`, `shuffle`, and a `makeRuling(defaultIds)` factory. The E-01 to E-05 refusal fix is also one shared helper: `refuseEqual(c, copy)` comparing `solve` outputs.

## Not finished or not verified

- No module was left unread. Depth differs: `injection`, `delegate`, `skills`, `status-bar`, `pet-shop` got a full read and the draw and throw probe, no targeted probe beyond that.
- `check-engine` run for 3 of 14 families (billing, cache-cost, compression). The other 11 were not re-run.
- Nothing in the UI layer was read, so the bench-side moves in E-03 to E-08 (which copies a lane can build) are taken from the concept text.

Verdict: Block. The engines solve correctly (0 mismatches where run, 0 throws over 300 seeds per tag), but five probes or checks give the answer or the wrong verdict (E-01 to E-05), all fixable with one shared `refuseEqual` helper plus two billing edits.
