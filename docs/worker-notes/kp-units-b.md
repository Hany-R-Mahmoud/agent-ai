# kp-units-b notes (worker 4)

Batch B: the last 17 units of `data/sections.json` without key points (units 26 to 42 of 42; batch A has 9 to 25).

## The nine thought questions (named before writing, `thought-questions`, lines 1113-1123)

1. Q1 (1115): Experiment 2-3 sliding-window log; was truncation the cause of repeated calls; design a state-preserving truncation scheme and its prefix-cache effect.
2. Q2 (1116): Qwen3 chat template and past thinking over hundreds of ReAct rounds; trimming vs passing back vs prefix-binding.
3. Q3 (1117): compress about 150,000 characters of search material into 2,000; what to keep, how to check, how to recover details.
4. Q4 (1118): tool counter misses one call; event logging, aggregate verification, execution-layer checks.
5. Q5 (1119): system prompt maintained by many people; versions, conflicting rules, regression tasks (Experiment 2-4).
6. Q6 (1120): pet shop example; raw records, summary, query routing, when to update the summary.
7. Q7 (1121): a Skill in the catalog the model does not recognize; description, catalog, explicit triggering, evaluation samples.
8. Q8 (1122): a Skill loads but the model skips its verification step; controlled experiment, compare models.
9. Q9 (1123): many, changing tools; positions of fixed definitions, catalog, on-demand results, runtime state.

The six bullets group them in book order (Q1; Q2; Q3 and Q4; Q5 and Q6; Q7 and Q8; Q9). They say what each question asks and give no answers.

## Result

17 units appended to `content/ch2-key-points.json` (units 26 to 42): S047, S049, S050, S053, S054, S057, S058, S059, S062, S063, S064, S066, S069, S071, S072, S074, and `thought-questions`. 98 bullets (6 each except S050 with 4, S053 with 5, S057 with 5). No unit left.

Checker (`.logs/kp-units-b-check.log`): 1 problem, `unit thought-questions: no read step in data/coverage-map.json`. `thought-questions` has only question steps (S075 to S083) and no read step, so the checker rejects any entry for it. I set its `step` to `S075` (first question step) and its lines to [1113, 1123]. `tools/build-data.mjs` exits on any problem, so the lead must either let the checker accept a unit with question steps, or add a read step, or drop the entry, before building. I did not touch the checker or the coverage map (not mine).

## Bullets I was unsure of

- S075 `thought-questions`: six bullets group nine questions (Q3+Q4, Q5+Q6, Q7+Q8 share a bullet); the book lines are the questions themselves.
- S066 bullet 6 and S059 bullet 4: tied to a figure and to the worked example; the example's numbers (450 and 8100) hold only under the example's stated assumptions (100-token status, 10 injections, 1000 cached tokens after it).
- S071 bullet 1: "the people list" comes from the book's research example; the principle is stated for that case.
- S058 bullet 4 (lines 936-955): a plain description of the message-list code block.

## Left out on purpose (cap of 6 bullets per unit)

- Experiments are separate lab steps and have no bullets: Experiments 2-6 and 2-7 (S050 unit), 2-8 (S054), 2-9 (S059), 2-10 and Figure 2-17 (S066).
- S047 (817-836): the writing-skill rule example for long sentences (828), the PPTX Skill example (832), and the Baoyu citation.
- S049: the user typing `/pptx` expands instructions directly (842).
- S050: the Chapter 4 and Chapter 9 pointers (856).
- S054: the ContextDistill-Bench dollar figures (912); the cost of rescanning history (912).
- S058: other-interface and thinking-trimming template details past the second sentence of 930.
- S059: the R=0 variant of the cost example (973).
- S064 (1009-1028): the Dherin et al. paper and the memory/Skills reuse note (1026, after the weights sentence).
- S066: the fixed-token numbers of the experiment (1048-1066) and the footnote.
- S069: the dsh-superagent summary-plus-object-ID example (1082); the retry cap or circuit breaker (1078).
- S071: the progress-document loading by the Harness (1093, last sentences).
- S072: the Chapter 4 and Chapter 10 pointers (1103).
