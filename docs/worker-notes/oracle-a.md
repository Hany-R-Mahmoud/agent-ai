# Worker notes: oracle-a

Status: done. `python3 oracle/run.py messages run-loop attention prefix-cache cache-share cache-cost layout reasoning` prints `TOTAL mismatches: 0 of 63` (messages 10, run-loop 7, attention 5, prefix-cache 10, cache-share 3, cache-cost 4, layout 5, reasoning 19).

Files: `oracle/families/{messages,run_loop,attention,prefix_cache,cache_share,cache_cost,layout,reasoning}.py` plus empty `__init__.py`. Standard library only. No answers copied from `data/expected/`, no branching on case `id`. Each solver picks its sub-kind by the keys present in the case (for example `weights` / `query` / `matrix` in attention).

Prompt vs key: no disagreement found. Every key follows from a literal reading of the K rules.

## Interpretations a reader could flip (J5 and the JS port should share them)

messages (K4-K7)
- A defect index is the index of the offending message. `missing_result` has index = the index of the message that closed the turn without answering (the next non-tool message), or `len(messages)` at the end of the list. One entry per missing call (two missing calls give two identical entries).
- A tool message is judged against calls of the latest assistant message that are still open. A result with no open call (before the call, duplicate, wrong id) is `unknown_call_id`.
- `id_swap`: the matched call's name differs from the tool message's `result_of` (K7). `result_of == "error"` is never an id_swap.
- `bad_arguments_not_reported`: call arguments are not valid JSON and the result's `result_of` is not `"error"`. Index is the tool message. The error result is recognised by `result_of == "error"` only, not by the content.
- `system_not_first`: any system message at an index other than 0. A list with no system message is not defective. Defects are sorted by index.

run-loop (K8): replies after `maxRounds` are ignored; if the script ends without `"final"` before the limit, the outcome is still `round_limit` (cannot happen in the data).

attention (K11): `missing` = 1 - sum of known weights, rounded to 2 places. `firstColumnAverage` is rounded to 4 places (the key shows 0.7; the data never needs more). A generated matrix whose average needs more than 4 digits would differ from a port that rounds differently.

prefix-cache (K12, K16): blocks are compared as (id, version, tokens). If one list is a prefix of the other, the first change is at the end of the shorter one. `reusedTokens` rounds the first change down to a multiple of `blockSize` (all cases use 1). K16: without cache N(N+1)/2, with cache N.

cache-share (K17): Hit% = hits / (hits + misses); when there are no verdicts at all `hitPercent` is left out. `requestsWithoutVerdict` is given only when the case has `requests`.

cache-cost (K19): a request at least `timeToLiveMinutes` after the last write pays the write again (exactly ttl counts as expired; no case sits on the edge). Costs are plain float math, unrounded, so a port using the same operation order matches exactly. `saved` = noCacheTotal - total (negative for a single request).

layout (K20): stable sort by `scopeOrder` rank; variants = product of option counts of the listed fields (empty list gives 1).

reasoning (K21-K23)
- GLM: only `clearThinking: false` is described in the rule. `clearThinking: true` is treated as "ok" whatever is passed back (the data has no such case).
- DeepSeek without tools is `ignored_by_service` whatever is passed back; with tools only `"full"` is ok (the `only_for_replies_with_tool_calls` and `missing` values give `error_400`).
- Prefix-binding: the number of messages is read from the layout text (`m1..m5`) and the number of trim blocks from the ask text (`T1..T5`). Block Ti follows message mi, so editing `mk` invalidates Tk onward; `system` and `tools` invalidate all; `append` none. With nothing invalidated the result is `ok` even if the behavior is `error`.
- Trim allowed when the kept blocks form one contiguous run (empty counts as allowed).

## Remaining
Nothing for these 8 families. `oracle/run.py` needed no change.
