# Key-point review, batch B (O-1)

Reviewer: independent check, not the author. Units S047 to S074 and `thought-questions` (maps to S075) in `content/ch2-key-points.json`. Source: `data/book/chapter2.md` (line numbers are the book's). Method and table shape follow `docs/kp-review.md`. Verdicts are on the file as it was before my fixes. After the fixes `node tools/check-key-points.mjs` reports 0 problems.

## Bullets

"Book's words" is the wording that settles the verdict (at most 15 words; code and code comments quoted as written). Where a quote is trimmed, it is trimmed from a longer sentence on the same line.

| Unit | # | Verdict | Book's words (line) | Fix |
|---|---|---|---|---|
| S047 usable skill | 1 | OK | "which tasks it applies to, in what order to proceed, which situations require confirmation" (819) | |
| S047 usable skill | 2 | OK | "organize the content into four parts" (821); the four names at 823-826 | |
| S047 usable skill | 3 | OK | "Rules can be written in terms of "scope, action, exception, verification."" (828) | |
| S047 usable skill | 4 | OK | "pick three to five original articles"; "Distill recurring revisions into rules" (830) | |
| S047 usable skill | 5 | OK | "Each Skill can be tested, updated, and versioned independently" (832) | |
| S047 usable skill | 6 | OK | "prefer patterns the model has already been trained on and adapted to" (834) | |
| S049 skills in context | 1 | OK | "The context cost of Skills has two parts: the catalog and the body." (840) | |
| S049 skills in context | 2 | OK | "The specification requires on-demand loading" (840); roles, wrapping, updates "implemented by the Harness" | |
| S049 skills in context | 3 | OK | "as a `user` message at the point of invocation" (842) | |
| S049 skills in context | 4 | UNCLEAR | "one message arrangement when the model triggers a Skill on its own" (842) | The bullet dropped "one arrangement", so it reads as the only way. The book gives others right after (dedicated tool, plain file read, user types `/pptx`). Now: "Figure 2-12 shows one arrangement: the model triggers a Skill, receives the tool response, then reads the appended Skill body." (20 words) |
| S049 skills in context | 5 | OK | "explicitly selected Skills are added through user context fragments" (846) | |
| S049 skills in context | 6 | OK | "Appending new content at the point of invocation keeps earlier messages stable" (848) | |
| S050 skills and tools | 1 | OK | "task knowledge and operating workflows, while tools handle reading, execution, and retrieving results" (854) | |
| S050 skills and tools | 2 | OK | "the same file-reading tool can read a presentation guide or a set of coding standards" (854) | |
| S050 skills and tools | 3 | OK | "explains when to call them, how to combine them, and how to check the results" (856) | |
| S050 skills and tools | 4 | OK | "Both need to limit the amount of always-present information and find a suitable position" (856) | |
| S053 status bar | 1 | OK | "assemble counts like these, along with progress and items awaiting confirmation, into a summary" (876) | |
| S053 status bar | 2 | OK | "every dial-out uses up one unit of quota; even though only two calls connected" (876); the book prefaces it "Under this example's rules" | |
| S053 status bar | 3 | OK | "so a person can grasp the current state at a glance" (880), then "plays a similar role" | |
| S053 status bar | 4 | OK | "it can relay the negotiated price to the user and ask whether to accept it" (880) | |
| S053 status bar | 5 | OK | "attach the summary when returning a tool result, or append a separate status message" (880) | |
| S054 raw to state | 1 | OK | "tell the merchants apart, and compute the running total" (884) | |
| S054 raw to state | 2 | OK | "The program maintains the call count"; "the execution layer checks subsequent dial-out requests against the count" (886) | |
| S054 raw to state | 3 | OK | "organizing ahead of time the state that later decisions need repeatedly" (888) | |
| S054 raw to state | 4 | OK | "a companion "distillation layer": raw records make it easy to trace back" (890); "distilled state is ready for direct use" | |
| S054 raw to state | 5 | OK | "Concentrating the latest goals, constraints, and progress toward the end" (892) | |
| S054 raw to state | 6 | OK | "frontier models can cut their thinking volume, latency, and query cost by roughly an order of magnitude" (912) | |
| S057 composition | 1 | OK | "answering "what needs to be done," "what just happened," and "what the current state is."" (918) | |
| S057 composition | 2 | OK | "records the goal, the steps, and their completion" (920) | |
| S057 composition | 3 | OK | "such as the time, the geographic location, and the interval since the last reply" (922) | |
| S057 composition | 4 | OK | "provides the current time, the working directory, tool call counts, and anomaly alerts" (924) | |
| S057 composition | 5 | OK | "written into the history according to their own update patterns" (926) | |
| S058 position | 1 | OK | "appends a `user` message at the end of the message list to carry the status summary" (930) | |
| S058 position | 2 | OK | "or supply the status along with the corresponding tool result" (930) | |
| S058 position | 3 | OK | "Only by keeping the original request can the Agent ... check two things at once" (932) | |
| S058 position | 4 | OK | "Written out as a message list, the sequence in the figure looks like this" (936); the code is 938-955 | |
| S058 position | 5 | OK | "while still tracing specific records through the earlier call IDs" (957) | |
| S058 position | 6 | UNCLEAR | "the basic condition for prefix reuse is still met" (959) | "so prefix reuse holds" claims more than the book: the earlier tokens stay unchanged, which is only the basic condition. Now: "Appending leaves earlier tokens unchanged, so prefix reuse stays possible; handling the old status trades context use against cache cost." (20 words) |
| S059 two implementations | 1 | LINES | "there are two common ways to do it" (963); the two are named at 965 "Replace each round" and 967 "Append persistently" | Lines were [963, 963], which do not name the two ways. Now [963, 967]. |
| S059 two implementations | 2 | OK | "removing A cause those messages to lose their original prefix match" (965); "Old statuses gradually take up context" (967) | |
| S059 two implementations | 3 | OK | "keeping the old status may be cheaper than recomputing a long suffix" (969) | |
| S059 two implementations | 4 | OK | "additional cost equivalent to 450 normal input tokens" ... "8100 normal input tokens" (973) | |
| S059 two implementations | 5 | OK | "a single incorrect "already called three times" can change subsequent actions" (991) | |
| S059 two implementations | 6 | OK | "determines which questions can be answered directly and when the Agent has to go back" (993) | |
| S062 compression strategies | 1 | OK | "ten long web pages, and the window has room for only two more documents" (997) | |
| S062 compression strategies | 2 | OK | "Start by asking what the model still needs to do in the next round" (997) | |
| S062 compression strategies | 3 | OK | "if it must compare two quotes, keep the quotes, their validity conditions, and their sources" (997) | |
| S062 compression strategies | 4 | OK | "keep the locations from which the original text can be retrieved" (997) | |
| S062 compression strategies | 5 | OK | "turned out to be irrelevant can be archived, freeing space for new input and output" (997) | |
| S062 compression strategies | 6 | OK | "how much space is freed, and ... how much it will cost to get it back" (997) | |
| S063 three purposes | 1 | OK | "long web pages and large files can occupy a substantial share of the space" (1001) | |
| S063 three purposes | 2 | OK | "The Harness has to reserve budget for subsequent input, model output, and tool interactions" (1001) | |
| S063 three purposes | 3 | OK | "Organizing them into "A and B confirmed; C still lacks evidence"" (1003) | |
| S063 three purposes | 4 | OK | "preserve the relationships among facts, their sources, and the unresolved questions" (1003) | |
| S063 three purposes | 5 | OK | "when they believe the window is about to run out, wrap up prematurely" (1005) | |
| S063 three purposes | 6 | OK | "this behavior could persist even after compression, so it adopted structured handoff records" (1005) | |
| S064 repeated computation | 1 | OK | "Both organize scattered information ahead of time so later decisions can use it directly" (1011) | |
| S064 repeated computation | 2 | OK | "requires locating the corresponding record" ... "compute and save "90 black cats, 10 white cats" up front" (1018) | |
| S064 repeated computation | 3 | OK | "What goes into a summary should depend on the task" (1020) | |
| S064 repeated computation | 4 | OK | "the model misses key facts, reworks problems already solved, or applies outdated state" (1022) | |
| S064 repeated computation | 5 | OK | "knowledge that is already used repeatedly should be organized proactively" (1024) | |
| S064 repeated computation | 6 | OK | "the model's weights stay fixed, and examples influence the output through the current input" (1026) | |
| S066 compression vs cache | 1 | OK | "the benefit of compression has to be weighed against the cost of rebuilding the cache" (1032) | |
| S066 compression vs cache | 2 | OK | "keep the still-applicable system instruction and tool definitions stable. They sit at the front" (1034) | |
| S066 compression vs cache | 3 | OK | "The cache before the replacement point can still be reused" (1034); the book adds "at and after" the point is recomputed | |
| S066 compression vs cache | 4 | OK | "Compress history in batches where possible, rather than rewriting the same stretch of prefix" (1036); "remain paired" | |
| S066 compression vs cache | 5 | OK | "past thinking is bound to the prefix that was in place when it was generated" (1038) | |
| S066 compression vs cache | 6 | OK | "only 10.9% of the original, yet the main Agent's cumulative token usage is the highest" (1040); 276,608 is the top figure at 1050 | |
| S069 layered compression | 1 | OK | "the context keeps a summary preview and a way to read the rest" (1074) | |
| S069 layered compression | 2 | OK | "first confirm whether later tasks and citations still depend on it" (1075) | |
| S069 layered compression | 3 | OK | "The client must configure the trigger conditions and handle the editing information" (1076) | |
| S069 layered compression | 4 | OK | "Record the goal, actions, results, and unfinished items by round or task stage" (1077) | |
| S069 layered compression | 5 | UNCLEAR | "organize the current goal, constraints, confirmed facts, key decisions, and next steps" (1078) | The bullet dropped "confirmed" and "key", so any fact or decision reads as in scope. Now: "Whole-session compression, when cleanup falls short, writes goal, constraints, confirmed facts, key decisions, and next steps into a handoff summary." (20 words) |
| S069 layered compression | 6 | OK | "entry control reduces one-off large outputs, local cleanup controls day-to-day growth" (1080) | |
| S071 design principles | 1 | OK | "navigation bars, ads, and duplicate content can be removed" (1088); "usually be kept verbatim" | |
| S071 design principles | 2 | OK | "the person, the time, the action, and the organization together make up a single fact" (1089) | |
| S071 design principles | 3 | OK | ""Find the list of founders" requires complete coverage of the people" (1090) | |
| S071 design principles | 4 | OK | "requires understanding the task, eliminating duplication, and preserving conditions and exceptions" (1091) | |
| S071 design principles | 5 | OK | "prefer a model whose comprehension is close to that of the main model" (1091) | |
| S071 design principles | 6 | OK | "Long tasks should update a progress document periodically" (1093); the four items in quotes | |
| S072 sub-agent isolation | 1 | OK | "clear deliverable boundaries"; "a lot of intermediate material, I prefer sub-agent isolation" (1097) | |
| S072 sub-agent isolation | 2 | OK | "isolating it up front reduces its ongoing interference with the main task" (1097) | |
| S072 sub-agent isolation | 3 | OK | "returns conclusions, the locations of supporting evidence, and unresolved questions" (1097) | |
| S072 sub-agent isolation | 4 | OK | "return the function name, its module, its call sites, and the basis for its conclusion" (1099) | |
| S072 sub-agent isolation | 5 | OK | "the constraints to follow, the return format, and how to handle ambiguities" (1101) | |
| S072 sub-agent isolation | 6 | OK | "the main Agent's existing prefix can still be reused" (1101) | |
| S074 chapter summary | 1 | OK | "matched to the dial-out operation through its call ID" (1107) | |
| S074 chapter summary | 2 | OK | "updates the count of calls used to three and lists the terms not yet settled" (1107) | |
| S074 chapter summary | 3 | OK | "the relevant Skill is loaded only when a particular piece of business needs" (1107) | |
| S074 chapter summary | 4 | OK | "the results can be capped in length, the finished parts condensed into summaries with sources" (1109) | |
| S074 chapter summary | 5 | OK | "the assistant taking the next request may never see it" (1111) | |
| S074 chapter summary | 6 | OK | "Chapter 3 discusses cross-task user memory and shared knowledge bases" (1111) | |
| thought-questions | 1 | OK | "To determine whether the repeated calls were caused by history truncation" (1115) | |
| thought-questions | 2 | OK | "Compare trimming past thinking, passing it back, and prefix-binding protocols" (1116) | |
| thought-questions | 3 | OK | "compress about 150,000 characters of search material into 2,000 characters" (1117); "misses one call" (1118) | |
| thought-questions | 4 | OK | "how would you manage versions, check for conflicting rules" (1119); "the query routing" (1120) | |
| thought-questions | 5 | OK | "does not recognize that it applies" (1121); "skips its verification step" (1122) | |
| thought-questions | 6 | OK | "positions of fixed definitions, the tool catalog, on-demand loading results, and runtime state" (1123) | |

## Coverage

Does each set of bullets cover the main points in book order? Gaps are named with their lines. I did not add bullets for them: every unit is at 6 bullets (S050, S053, S057 have room for one or two), so an addition in the others means choosing what to drop (the owner or author decides). Order is correct in every unit.

- S047 (817-836): complete. Minor: L819 "pair the key judgments with examples"; L832 the pip or npm style package ecosystem.
- S049 (838-850): L842 the three variants (dedicated activation tool: the tool response confirms and the Harness injects the body; plain file read: the body is in the tool result; user types `/pptx`: the client expands it, no activation call) and L848 (catalog processed on first entry, first body load adds computation, loaded instructions stay in history and are updated by the runtime's strategy) have no bullet. The bullet-4 fix keeps the "one arrangement" qualifier so the variants are not denied.
- S050 (852-872): the unit's lines include Experiments 2-6 and 2-7 (858-872, Kimi Code with the PPTX Skill; a writing Skill from your own articles); no bullet. If those are separate challenge steps, this is intended; please confirm. Minor: L854 a general-purpose executor runs the scripts; L856 pointers to Chapters 4 and 9.
- S053 (874-880): L876 the opening request ("Can you call them one more time?"), the 45-minute wait and the $59 per month price are only partly carried (bullet 4 has "the negotiated price"). Otherwise complete.
- S054 (882-914): L912 the cost figures (about $35.46 down to $3.51 per thousand queries for Claude 4 Sonnet) and "once the summary fields are fixed, a query needs to read only those few fields"; L888 "finding a single record and computing a total are two different jobs"; L890 counts, limits and completion status suit code, while semantic items are extracted item by item, then aggregated and verified; Experiment 2-8 (894-910, Qwen3-0.6B, Group A against Group B, 2 of 3 against 3 of 3 explicit refusals) has no bullet.
- S057 (916-926): complete. Minor: L924 an alert about repeated calls prompts the model to examine failures, and the remaining budget helps decide whether to keep searching.
- S058 (928-959): L930 last sentence (a template that trims past reasoning by the real user query: supply the status with tool results so reasoning is kept) is only half covered by bullet 2. Otherwise complete.
- S059 (961-993): Experiment 2-9 (975-989, five status-bar techniques and the Kimi K3 comparison) has no bullet. L973 the example's inputs (100-token status, 10 injections, cache reads at one tenth, 1000 reprocessed tokens) and its end ("so appending is cheaper"; with R=0 replacing saves the 450). Bullet 4's numbers are exact but depend on those inputs. L965 the old status can be fetched from the run log; L967 each status needs a clear time or version, and Claude Code's file-change reminders as an example; L991 the model extracts items one by one and code aggregates them; L993 "already called three times" cannot answer what the representative promised on the second call.
- S062 (995-997): complete (one paragraph, six bullets).
- S063 (999-1007): complete. Minor: the names of the second and third purposes (L1003 "Organizing the knowledge later decisions need", L1005 "Sustaining progress on long tasks") appear in no bullet, so the "three purposes" are only implicit.
- S064 (1009-1028): L1022 last sentence (Context Rot shows as worse task performance; a request over the capacity limit is a window overflow, a different thing); L1024 what a search task and a programming task can save; L1026 the Dherin et al. low-rank weight-update explanation and reusing experience as memories, examples, or Skills.
- S066 (1030-1068): L1038 the remedy for prefix-bound thinking (summarize and clear the affected old thinking, or use server-supported compaction or context editing); L1036 the timing inputs (window usage, expected remaining rounds, task stage); L1040 "track which material was compressed and in how many rounds it was sent". Experiment 2-10 (1044-1068: six strategies, Kimi K3, 128,000-token budget, the Pamela Vagata contradiction) has no bullet beyond the Figure 2-16 numbers in bullet 6; please confirm the experiment is a separate step. Thought question 3 uses the 150,000 to 2,000 figure from Strategy 4 (1054).
- S069 (1070-1082): L1078 the retry cap or circuit breaker for repeated compression failures; L1082 the dsh-superagent detail (a summary plus an object ID, details read later through the ID); L1074 a preview, once in the history, stays stable and detail is appended; L1072 the five kinds suit different frequencies of use and retention periods.
- S071 (1084-1093): L1088 "when facts are disputed, the differences among the evidence matter too" and "usually kept verbatim"; L1090 retrieval emphasizes coverage, analysis relationships and evidence, creative work details and examples; L1091 if the compressor drops conditions, even the strongest main model can hardly recover them.
- S072 (1095-1103): complete. Minor: L1099 the main Agent alone might read a dozen or more files; L1103 pointers to Chapters 4 and 10.
- S074 (1105-1111): complete. Minor: L1107 "every field has a known origin, and it is clear which content will change with the next call".
- thought-questions (1113-1123): all nine questions are covered by topic. Parts of single questions are left out: Q1 "explain its effect on prefix caching" and "what did each of the five tool calls do"; Q3 how to check the summary is sufficient and recover omitted details; Q5 regression tasks; Q2 "explain how the Harness should adapt".

## Counts before my fixes

98 bullets checked in 17 units (S047, S049, S050, S053, S054, S057, S058, S059, S062, S063, S064, S066, S069, S071, S072, S074, thought-questions).

| Verdict | Count |
|---|---|
| OK | 94 |
| LINES | 1 |
| WRONG | 0 |
| UNCLEAR | 3 |

## Fixes made in `content/ch2-key-points.json`

1. S049 bullet 4, UNCLEAR: now "Figure 2-12 shows one arrangement: the model triggers a Skill, receives the tool response, then reads the appended Skill body." (20 words, lines unchanged).
2. S058 bullet 6, UNCLEAR: "so prefix reuse holds" became "so prefix reuse stays possible" (20 words, lines unchanged).
3. S059 bullet 1, LINES: `[963, 963]` became `[963, 967]`.
4. S069 bullet 5, UNCLEAR: "facts, decisions" became "confirmed facts, key decisions" (20 words, lines unchanged).

`node tools/check-key-points.mjs`: 0 problems.
