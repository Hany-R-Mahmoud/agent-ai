# Page table (tools/check-pages.mjs)

Fixture sheet pages at the viewport sizes below; `tall` = a block taller than its page, alone in a scrolling frame ("fits, framed" = alone and framed but no scroll). `splits` = blocks cut at sentence ends. `chars` = characters a line, measured on desktop. Page counts depend on the machine's math and fallback fonts; these were measured on darwin with Chromium 159.0.8154.6.

| unit | size | pages | tall blocks | splits | footnotes | chars |
| --- | --- | --- | --- | --- | --- | --- |
| intro | 390x844 | 2 | - | 0 | 0 | 41-41 |
| intro | 1280x800 | 2 | - | 0 | 0 | 72-72 |
| implementing-the-agent-s-core-loop-in-code | 390x844 | 5 | code 271-370 | 1 | 0 | 41-41 |
| implementing-the-agent-s-core-loop-in-code | 1280x800 | 5 | code 271-370 | 1 | 0 | 72-72 |
| kv-cache-friendly-context-design | 390x844 | 16 | - | 9 | 3 | 40-41 |
| kv-cache-friendly-context-design | 1280x800 | 11 | - | 6 | 3 | 71-72 |
| context-putting-model-capability-to-work-on-a-specific-task | 390x844 | 7 | - | 2 | 3 | 41-41 |
| context-putting-model-capability-to-work-on-a-specific-task | 1280x800 | 5 | - | 4 | 3 | 72-72 |

No problems.
