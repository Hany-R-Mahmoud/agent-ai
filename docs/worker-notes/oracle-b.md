# Worker notes: oracle-b

Status: done. `python3 oracle/run.py prompt-rules billing injection skills status-bar pet-shop compression delegate transfer-code` prints `TOTAL mismatches: 0 of 88`.

Files: `oracle/families/{prompt_rules,billing,injection,skills,status_bar,pet_shop,compression,delegate}.py`, `oracle/transfer.py`. Standard library only. No case `id` is used; every answer comes from case fields and the K rules.

Per family: prompt-rules 10/10, billing 17/17, injection 6/6, skills 10/10, status-bar 11/11, pet-shop 8/8, compression 17/17, delegate 8/8, transfer-code ok.

## Findings (readings a reader could flip; none needed the key to override the rule text)
- prompt-rules K24: rules are matched by their text (`before reading` -> kind read, `before modifying` -> modify, `timeout` -> every network request, `retry transient` -> kind retry, `external side effects` -> retry with side effects). A generated case must keep these rule texts. File-scope `retry` matches no rule (the key says `[]`).
- prompt-rules K25: "over 1 MB" is strict (`sizeMB > 1`); exactly 1.0 does not stream. Action order is backup, then stream.
- billing K26: an avoided increase counts as `possibleFutureUSD - currentUSD` only when `preAgreedDefinition` is true, else 0 (the key only shows the false case). Per-call rounding is half up, like the charged total.
- billing K27: strictly above 0.60 refundable, strictly below 0.30 decline, 0.30 / 0.60 / between undefined_needs_rule.
- skills K32: a catalog skill is picked when the intent is in `use` and not in `skip` (skip wins), first match in catalog order. `nextReference` is not in the case data: the solver holds the book's PPTX pair (create_deck -> `html2pptx.md`, edit_deck -> `XML reference`, book L792/L810); every other skill gives null. A slash command only changes `bodyArrives`; with no matching skill the answer stays `none`.
- skills K33: draft parts are name, description, appliesTo, order, confirmWhen, doneWhen; `missing` lists them in that order.
- injection K30: not requested by `user_task`, or call not in `permissions` -> intercept (checked first); else in `highRiskCalls` -> confirm; else allow. Wrap is `none (user's own words)` only for source `user`.
- status-bar K36: calls mode counts distinct callIds per merchant (a retry is the same call); executions mode counts distinct accepted callIds plus every `retry` event. Status lines are one per merchant, sorted by merchant name, with that merchant's count in both places. `mayCallAgain` is count < limit.
- status-bar K38: costs via exact fractions; `cheaper` is append / replace / equal. N = 1 gives equal (both 0).
- pet-shop K39: the new-dimension question is parsed from text: `cages A-B`, `odd-numbered`, `even-numbered`, optional colour word white/black. Any other wording raises ValueError, so the J5 generator must keep these shapes (or the solver needs new patterns). Cages come from `case["cages"]` if present, else `cagesFile`.
- pet-shop K40: `summaryUpdates` = number of events (a change to the same colour still counts); `change` and `add` both set the cage's colour, `remove` drops it.
- compression K41: compress only when strictly over `budget * thresholdShare`; "latest request" is the last entry of `requestInputs`; threshold is an int when whole. Ratio is processed/original in percent, one decimal (`round`).
- compression K46: `missing` lists absent parts in the order person, time, action, organization.
- delegate K47: sub_agent only when both clearDeliverable and muchIntermediateMaterial are true.
- transfer: canonical JSON uses `ensure_ascii=False` (matches JS `JSON.stringify` on non-ASCII); merge result has `done` sorted as strings, `v` 1, and on equal-length answers keeps the first sample's text. Decoder splits the checksum with `rpartition("-")` because base64url holds `-`.

## Remaining
Nothing for the 8 families and transfer-code. Not tested: generated cases (J5).
