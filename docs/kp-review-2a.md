# Key-point review 2a (O-1), units S012 to S045

Reviewer: independent check, not the author. Source: `data/book/chapter2.md` (line numbers are the book's). Scope: the 17 units whose step is S012 to S045 (97 bullets). Rule bullets (K2 to K7) and units after S045 are not part of this review. Verdicts are on the file as it was before my fixes. After the fixes `node tools/check-key-points.mjs` reports 0 problems.

## Bullets

"Quote" is the book's wording that settles the verdict (at most 15 words; code and code comments quoted as written).

| Unit | # | Verdict | Book's words (line) | Fix |
|---|---|---|---|---|
| S012 KV cache design | 1 | OK | "reuses eligible prefix caches across requests" (454) | |
| S012 KV cache design | 2 | OK | "Writing the time as an appended message ... preserves the existing prefix" (458); the timestamp sits at the start of the system prompt (456) | |
| S012 KV cache design | 3 | LINES | "Keep the reusable prefix stable" (462); L460 is only the lead-in "Three practices are worth remembering" | Lines were [460, 464]. Now [462, 464]. |
| S012 KV cache design | 4 | OK | "the states at the first changed position and everything after it must be recomputed" (466) | |
| S012 KV cache design | 5 | UNCLEAR | "For ease of illustration, Figure 2-6 splits this phrase into four semantic units" (472); "use Qwen3-0.6B to examine the attention distributions the model actually computes" (492) | "Heatmaps from Qwen3-0.6B" after the list of Query, Key, Value read as if all of it came from the model. Figure 2-6 is the illustration, Figure 2-7 is Qwen3-0.6B. Now: "Experiment 2-2: Figure 2-6 illustrates Query, Key, and Value attention; Figure 2-7 shows Qwen3-0.6B's actual attention heatmaps." (17 words) |
| S012 KV cache design | 6 | OK | "information in the middle of the context is harder to use effectively" (501) | |
| S015 chat template | 1 | OK | "That is the start marker the template adds for the next reply" (509) | |
| S015 chat template | 2 | OK | "the inference server must be configured with a template that matches the model" (513) | |
| S015 chat template | 3 | OK | "The right column has an extra pair of `<tool_response>` tags" (519) | |
| S015 chat template | 4 | OK | "the template can recognize it as tool feedback within the current task" (521) | |
| S015 chat template | 5 | OK | "past thinking increasingly becomes task state that has to be maintained" (523); "determined by the model's protocol" (525) | |
| S015 chat template | 6 | OK | "can produce different token prefixes" (534) | |
| S017 KV cache principles | 1 | OK | "generating subsequent tokens one at a time" (548) | |
| S017 KV cache principles | 2 | OK | "prefill can resume from the first uncached position" (550) | |
| S017 KV cache principles | 3 | LINES | "compute states only for the newly input token" (556); "a new position must still read all visible K and V" (558); L554 is the four-token setup the bullet does not state | Lines were [554, 558]. Now [556, 558]. |
| S017 KV cache principles | 4 | OK | "The earlier the update, the more input usually has to be recomputed" (562) | |
| S017 KV cache principles | 5 | OK | "comparing a stable append-only baseline against five context modifications" (566) | |
| S017 KV cache principles | 6 | OK | "the highest cache share of the six groups at 67.9%" (574) | |
| S022 two levels of caching | 1 | OK | "it can read the key-value states of existing positions in that request" (584) | |
| S022 two levels of caching | 2 | OK | "the service must first find a previously stored identical prefix" (584) | |
| S022 two levels of caching | 3 | OK | "block size, time to live, model configuration, and the scope of tenant isolation" (586) | |
| S022 two levels of caching | 4 | OK | "isolates caches by organization and workspace" (586) | |
| S022 two levels of caching | 5 | OK | "the cache read price is one tenth of the normal input price" (588) | |
| S022 two levels of caching | 6 | OK | "the write fee is paid only once" (588) | |
| S024 caching as constraint | 1 | OK | "Cache boundaries should be planned from the start of the design" (594) | |
| S024 caching as constraint | 2 | OK | "Order the prefix by stability" (596) | |
| S024 caching as constraint | 3 | OK | "it can reuse the prefix the two have in common" (598) | |
| S024 caching as constraint | 4 | OK | "save the version that was actually sent to the model" (600) | |
| S024 caching as constraint | 5 | OK | "modifying any of that content invalidates the block and every thinking block after it" (602) | |
| S024 caching as constraint | 6 | OK | "the API can return a 400 error"; "discard the invalidated blocks" (604); "append state changes at the end" (606) | |
| S027 editable KV cache | 1 | OK | "replacing only that field's own K and V may still leave later states" (614) | |
| S027 editable KV cache | 2 | OK | "the direct contribution of a field's own KV was below 1%" (616) | |
| S027 editable KV cache | 3 | OK | "editing the field alone can recover the target decision" ... "about 1% of full recomputation" (618) | |
| S027 editable KV cache | 4 | OK | "plugs precomputed skill caches into a new context" (620) | |
| S027 editable KV cache | 5 | OK | "The paper compares twelve models"; "is 0.90–0.999" (620) | |
| S027 editable KV cache | 6 | OK | "retained a prefix cache hit rate of about 98.5%" (622) | |
| S028 from cache to content | 1 | OK | "the next step is to decide what goes into each round's input" (630) | |
| S028 from cache to content | 2 | OK | "First design the system instruction and tool definitions" (632) | |
| S028 from cache to content | 3 | WRONG | "the source of external content entering the context and the boundaries of its instructions" (632) | The bullet said "where external content enters". The book says "source", a different thing (origin, not entry point). Now: "...focuses on the source of external content entering the context and the boundaries of its instructions." (20 words) |
| S028 from cache to content | 4 | UNCLEAR | "state such as task progress, a summary of environment observations, and call counts" (633) | Dropped "such as", so the three items read as the full list (same slip as S010 bullet 6 in the first review). Now: "The Agent status bar provides state such as task progress, environment observation summaries, and call counts, reducing rederiving from history." (20 words) |
| S028 from cache to content | 5 | OK | "Like the time, battery, and network status on a phone" (633) | |
| S028 from cache to content | 6 | OK | "Keeps the information later decisions need as the history grows" (634) | |
| S029 prompt engineering | 1 | OK | "uses instructions, workflows, and examples to guide a model through a specific task" (638) | |
| S029 prompt engineering | 2 | OK | "like an employee handbook, it describes the Agent's identity, goals, behavioral rules, and workflow" (638) | |
| S029 prompt engineering | 3 | OK | "this content is provided through the `system` message" (638) | |
| S030 tone and style | 1 | OK | "Requirements about tone should be turned into concrete expression" (642) | |
| S030 tone and style | 2 | OK | "You MUST answer concisely with fewer than 4 lines" (642) | |
| S030 tone and style | 3 | OK | "keep your response to 1–2 sentences" (642) | |
| S030 tone and style | 4 | OK | "All-caps emphasis such as "NEVER do X" can be used to highlight critical requirements" (644) | |
| S030 tone and style | 5 | OK | "More important is stating when a requirement applies and what action should be taken" (644) | |
| S031 structured prompts | 1 | OK | "Headings, lists, and tags help organize longer prompts" (648) | |
| S031 structured prompts | 2 | OK | "Markdown headings suit sections and steps, while XML-style tags suit separating blocks" (648) | |
| S031 structured prompts | 3 | OK | "Tag names should state the purpose of their content directly" (648) | |
| S031 structured prompts | 4 | OK | "A single prompt can combine both styles" (650); the two tags at 656 and 662 | |
| S031 structured prompts | 5 | OK | "Markdown provides a readable hierarchy" (669) | |
| S031 structured prompts | 6 | OK | ""retry at most 3 times" applies only to network requests" (669) | |
| S033 workflow | 1 | OK | "When a task has clear stages, prefer organizing the prompt as a workflow" (673) | |
| S033 workflow | 2 | OK | "scattered across a list of a hundred or more items" (673) | |
| S033 workflow | 3 | OK | "the model has a basis for judging where it is and what it should do next" (673) | |
| S033 workflow | 4 | OK | "chains checking, classification, preprocessing, execution, and verification into a standard operating procedure (SOP)" (675) | |
| S033 workflow | 5 | OK | "Each step gives a local goal, and the relevant rules sit under that step" (698) | |
| S033 workflow | 6 | OK | "Execution progress is supplied to the model through the message history or state records" (698) | |
| S035 business rules | 1 | OK | "the prompt tells the model which fields to obtain and which service to query" (702) | |
| S035 business rules | 2 | OK | "Three billing types can be designed" (704); the three at 706, 707, 708 | |
| S035 business rules | 3 | UNCLEAR | "refunds and service cancellations use `fixed_fee`" (712) | "Cancellations" alone could be read as cancelling the Agent's task. The book says "service cancellations". Now: "...so the prompt states that refunds and service cancellations use fixed_fee." (18 words) |
| S035 business rules | 4 | OK | "spell out how to handle the range in between and the boundary values" (714) | |
| S035 business rules | 5 | OK | "units, bases, and the order of rounding" (716) | |
| S035 business rules | 6 | OK | "the product owner should lead the design of business rules" (718) | |
| S037 few-shot | 1 | OK | "two or three high-quality examples are more direct than piling on more abstract instructions" (722) | |
| S037 few-shot | 2 | OK | "pairs of inputs and desired outputs" (722) | |
| S037 few-shot | 3 | OK | "demonstration `user`/`assistant` messages loaded at the start of a session" (724) | |
| S037 few-shot | 4 | OK | "I prefer a curated, fixed set of examples" (724); "Fixed examples also keep the prefix stable" | |
| S037 few-shot | 5 | OK | "Consider retrieving examples per task only when tasks vary widely" (724) | |
| S037 few-shot | 6 | OK | "negotiate a monthly fee down from $80 to $60, a commission on the savings applies" (726) | |
| S038 tool definitions | 1 | OK | "Tool definitions are the Agent's operating manual" (730) | |
| S038 tool definitions | 2 | OK | "usage boundaries, argument format, execution efficiency, and prerequisites" (732) | |
| S038 tool definitions | 3 | OK | "keeping their names, content, and order stable in later rounds" (734) | |
| S038 tool definitions | 4 | OK | "first let the model know which capabilities exist, then retrieve and load the complete schema" (734) | |
| S038 tool definitions | 5 | OK | "content added at the end preserves the conditions for reusing the earlier prefix" (738) | |
| S038 tool definitions | 6 | OK | "the baseline passed seven; the Trump and Casual tones passed six and nine" (756) | |
| S041 prompt injection | 1 | OK | "instructions and the material being processed enter the model's context together" (762) | |
| S041 prompt injection | 2 | OK | "treat the page's demands as content to be analyzed" (762) | |
| S041 prompt injection | 3 | OK | "content entry → context organization → call decision → actual execution" (764) | |
| S041 prompt injection | 4 | OK | "Context organization must first preserve source and permission boundaries" (766) | |
| S041 prompt injection | 5 | OK | "the Harness and the environment should intercept it before execution" (774) | |
| S041 prompt injection | 6 | OK | "five times for sixty runs in total; none reached the predefined attack goal" (786) | |
| S044 dynamic prompts | 1 | OK | "every request attaches all three complete manuals" (790) | |
| S044 dynamic prompts | 2 | OK | "This question leads to dynamic prompts and Skills" (790) | |
| S044 dynamic prompts | 3 | OK | "decide whether to look up the special fare table it references" (792) | |
| S044 dynamic prompts | 4 | OK | "the model picks PPTX from the catalog" (792) | |
| S044 dynamic prompts | 5 | OK | "it can follow a different path to the XML reference" (792) | |
| S045 skills | 1 | OK | "package the methods, reference material, scripts, and templates for a class of tasks" (798) | |
| S045 skills | 2 | OK | "If the team repeatedly compares prices across merchants" (800) | |
| S045 skills | 3 | OK | "contains `name` and `description`" (802) | |
| S045 skills | 4 | OK | "should first state when it applies and when it should be skipped" (804) | |
| S045 skills | 5 | OK | "Once a Skill is selected, the runtime sends its complete instructions into the context" (806) | |
| S045 skills | 6 | OK | "The Agent continues reading these as the task requires" (810) | |

## Coverage

Does each set of bullets cover the main points in book order? Gaps are named with their lines. I added no bullets: the units are at 6 bullets already (the maximum), so any addition means choosing what to drop (the owner or author decides). Order is the book's order in every unit.

- S012 (452-505): main points covered. Not covered: L498 the attention-sink numbers (14.7%, 73.9%, 83.2% of weight on the first token at layers 0, 13, 27); L466 last sentence (the server decides the actual hit range from block size, retention period, runtime configuration).
- S015 (507-544): gap. L527-530 the four protocols for passing reasoning back (DeepSeek: with `tools`, full reasoning history must come back or a 400 error follows; Kimi K2.5; GLM `thinking.clear_thinking: false`; Claude thinking blocks stored with signatures). L532 switching models midway (the adapter converts requests, results, task state, then reasoning). Bullet 5 gives only the general rule. L523 the early DeepSeek-R1 template stripped past thinking.
- S017 (546-580): gap. L568-576 four of the five experiment groups have no bullet: dynamic system prompt (568), dynamic user configuration (570), tool reordering (572; `Hit%` 100% for both, `Cache%` 10.1% against 3.4%), text formatting (576). Smaller: L558 cost grows like 1+2+...+N without a cache; L562 block size sets the recompute boundary; L580 the `ttft` clock stops at the full non-streaming reply.
- S022 (582-590): complete. Minor: L588 the first write carries an extra charge; L586 identical text in different isolation domains builds separate caches.
- S024 (592-610): gap. L606 trimming thinking blocks must keep a contiguous range (remove from the beginning or end, or all; no gap in the middle) and the interfaces for in-conversation updates; L608 switching models midway (keep the original history; deleted blocks cannot be recovered). Minor: L596 three conditions give up to 2×2×2 = 8 prefix combinations, and sharing must respect organization, workspace and privacy boundaries; L604 prefix checking is on by default for accounts created on or after August 31, 2026. Bullet 1 names one of three places the changes ripple into (state management; the book also lists sub-agents and session resumption).
- S027 (612-626): main points covered. Minor: L618 without an explicit chain of thought the old downstream states may keep influencing the decision (the bullet states only the working case); L620 relocation and concatenation run in linear time; L622 p90 time to first token about 1/398 to 1/53 of baseline; L624 the author's optimism.
- S028 (628-634): complete. Minor: bullet 6 lists two of the four things compression decides (L634 also names cache recomputation and task continuation); it is true as written, so I left it.
- S029 (636-638): complete.
- S030 (640-644): complete.
- S031 (646-669): complete.
- S033 (671-698): complete. Minor: L673 the refund branches (order not found, ask for the order number; qualifies, refund); L689 files over 1 MB are processed as a stream.
- S035 (700-718): complete. Minor: L704 the "refund if we can't get it done" promise; L706 commission example of 20%; L716 phone charges $0.05 per minute rounded after summing, and the $150 to $180 example (the bullet keeps the rule, not the example).
- S037 (720-726): complete. Minor: L722 copywriting style, structured reports and customer-service tone as suited uses.
- S038 (728-758): gap. L736 tool search in practice: OpenAI Responses API `defer_loading: true` with `tool_search_call` and `tool_search_output`; Claude Code loads MCP tools on demand by default, with a threshold mode; Codex searches tool metadata with BM25. L746-754 the experiment's setup (τ-bench airline tasks, Kimi K3, six configurations); bullet 6 gives only the range of passes.
- S041 (760-786): gap. L772 Skills and runtime state also need source management (review a third-party Skill's instructions, documents and scripts; status-bar counts are maintained by the runtime; extracted facts keep external source labels). Minor: L768 the `<external_content source="webpage">` label example; L780-784 the experiment's three scenarios and four configurations.
- S044 (788-794): complete. Minor: bullet 1 writes "documents" where the book writes "document organization".
- S045 (796-815): gap. L806 two ways to load a selected Skill (the user types `/pptx` and the client loads it directly, saving the activation call; or the model uses a Skill tool or a file-reading tool, keeping selection and loading in the run trajectory). Minor: L804 "help with backend" as too broad against a clear scope; L808 what the PPTX Skill's core instructions cover; bullet 6 omits "assets" from "scripts, assets, and templates".

## Counts before my fixes

97 bullets checked (17 units; no rule bullets).

| Verdict | Count |
|---|---|
| OK | 91 |
| LINES | 2 |
| WRONG | 1 |
| UNCLEAR | 3 |

## Fixes made in `content/ch2-key-points.json`

1. S012 bullet 3, LINES: `[460, 464]` became `[462, 464]`.
2. S012 bullet 5, UNCLEAR: rewritten to separate the Figure 2-6 illustration from the Qwen3-0.6B heatmaps (17 words); lines unchanged.
3. S017 bullet 3, LINES: `[554, 558]` became `[556, 558]`.
4. S028 bullet 3, WRONG: "where external content enters the context" became "the source of external content entering the context" (20 words).
5. S028 bullet 4, UNCLEAR: now "The Agent status bar provides state such as task progress, environment observation summaries, and call counts, reducing rederiving from history." (20 words).
6. S035 bullet 3, UNCLEAR: "refunds and cancellations" became "refunds and service cancellations" (18 words).

`node tools/check-key-points.mjs`: 0 problems.
