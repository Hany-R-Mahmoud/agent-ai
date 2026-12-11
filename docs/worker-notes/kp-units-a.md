# kp-units-a notes (worker 3)

Output: `content/ch2-key-points.json` (17 unit entries appended after S010; existing entries and `rules` untouched). Check: `node tools/check-key-points.mjs` gives 0 problems (log `BF/.logs/kp-units-a-check.log`). The checker caps a bullet at 20 words (the brief said about 25); I kept every bullet at 20 or fewer.

## My 17 units (first 17 in `data/sections.json` order with no entry; `thought-questions` is not in range)

| Step | Unit id | Lines | Bullets |
|---|---|---|---|
| S012 | kv-cache-friendly-context-design | 452-505 | 6 |
| S015 | from-api-messages-to-model-tokens-chat-template | 507-544 | 6 |
| S017 | principles-and-constraints-of-kv-cache | 546-580 | 6 |
| S022 | kv-cache-and-prompt-cache-two-levels-of-caching | 582-590 | 6 |
| S024 | caching-as-an-architectural-constraint | 592-610 | 6 |
| S027 | research-extension-editable-and-composable-kv-cache | 612-626 | 6 |
| S028 | from-cache-mechanics-to-designing-context-content | 628-634 | 6 |
| S029 | prompt-engineering-optimizing-the-system-prompt | 636-638 | 3 |
| S030 | tone-and-style-how-to-address-the-user | 640-644 | 5 |
| S031 | structured-prompts-hierarchy-and-content-boundaries | 646-669 | 6 |
| S033 | organizing-rules-as-a-workflow | 671-698 | 6 |
| S035 | refining-business-rules-spelling-out-product-conventions | 700-718 | 6 |
| S037 | few-shot-examples-showing-the-desired-behavior | 720-726 | 6 |
| S038 | designing-tool-definitions | 728-758 | 6 |
| S041 | prompt-injection-the-core-threat-to-context-security | 760-786 | 6 |
| S044 | dynamic-prompts-and-agent-skills | 788-794 | 5 |
| S045 | skills-composable-units-of-domain-capability | 796-815 | 6 |

All 17 done: 97 bullets. No unit reached is left. The next unit without key points after these is S047 (how-to-write-a-usable-skill) and on; `thought-questions` still waits for Spec 6.

## Bullets I was unsure of

- S012 bullet 5 (lines 470-494): points at Experiment 2-2 and Figures 2-6 and 2-7. A pointer to what the figures show, thin as a claim.
- S012 bullet 2: the book says "a service that reuses KV across identical prefixes"; the bullet carries it as "With prefix reuse".
- S015 bullet 4 (519-521): the book says the template "can recognize" a tool result and "may treat" a user message as a new query; the bullet keeps only "reads as" and "may alter retained reasoning" to stay within 20 words.
- S017 bullet 3 (554-558): joins the line 556 point (only the new token is computed) with the line 558 point (all visible K and V are still read). Two ideas in one bullet.
- S027 bullet 3 (618): the book scopes the 1% result to "the 8B-model tasks tested" with an explicit chain of thought; the bullet says "In 8B tests ... with explicit chain of thought".
- S024 bullet 5 (602): "For Claude models with prefix binding" stands for the book's "models that support prefix binding, such as Claude Fable 5.1 and Claude Opus 5.5".
- S038 bullet 6 (744-756): says the passes "ranged from six to nine"; the book gives the six counts one by one (7, 6, 9, 8, 9, 8).

## Left out on purpose (cap of 6 bullets per unit)

- S012: Experiment 2-2 details (Q/K/V table, the three steps, 0.55 weight, attention sink figures 14.7/73.9/83.2/28.0%, the reasoning and answer regions); line 466's cache block size and retention remark.
- S015: the four vendor examples for passing reasoning back (527-530: DeepSeek, Kimi, GLM, Claude), model switching (532), the DeepSeek-R1 template detail.
- S017: the four-token walk-through example (554 is the start of it), the 1+2+...+N growth, the 2,000-token example; Experiment 2-3 groups (dynamic system prompt, dynamic user configuration, tool reordering with Hit% versus Cache%, text formatting) and the TTFT note (580).
- S022: none of significance.
- S024: the 2x2x2 = 8 prefix combinations (596); the Claude preserved-thinking details in 604-608 beyond the failed-check bullet (account date, `prefix_mismatch_behavior`, trimming thinking blocks in a contiguous range, switching models).
- S027: the author's closing optimism (624) and the p90 time-to-first-token ratio (622).
- S029-S030: nothing left out.
- S031: nothing left out.
- S033: nothing left out beyond the SOP code detail.
- S035: the three billing types are named in one bullet; the 20% example, the Netflix and clothes examples, and the $0.05 per minute example are left out.
- S038: the OpenAI, Claude Code and Codex tool-search details (736); the four example guidance texts (732); Experiment 2-4 per-configuration pass counts (756).
- S041: skills and runtime-state source management (772); Experiment 2-5 scenario details (782, 784).
- S045: the PPTX Skill walk-through (808), the `/pptx` command versus Skill-tool loading (806).

## Re-read check

Re-read against their lines: S012, S024, S027 bullets (and S015 bullet 4, S017 bullets 3 and 4). Four bullets said more than their lines and were fixed: S012 b2 (restored the prefix-reuse condition), S015 b4 (dropped "is tool feedback" to "reads as"), S024 b6 ("invalidated" blocks), S027 b3 (added "full"). Checker after fixes: 0 problems.
