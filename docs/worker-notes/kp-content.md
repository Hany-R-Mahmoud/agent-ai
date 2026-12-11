# kp-content notes

Output: `content/ch2-key-points.json`, `tools/check-key-points.mjs`. Check result: `node tools/check-key-points.mjs` gives 0 problems.

## Bullet counts

| Unit / rule | Step | Bullets |
|---|---|---|
| intro | S001 | 6 |
| context-putting-model-capability-to-work-on-a-specific-task | S002 | 6 |
| how-agents-call-llms-the-api-level-context-structure | S003 | 4 |
| the-four-message-roles-in-the-example | S004 | 6 |
| single-turn-request-the-simplest-api-call | S005 | 6 |
| multi-turn-interaction-with-tool-calls-the-core-loop-of-an-a | S006 | 6 |
| implementing-the-agent-s-core-loop-in-code | S008 | 6 |
| how-context-is-composed-at-the-api-level | S010 | 6 |
| K2 | | 6 |
| K4 | | 4 |
| K5 | | 5 |
| K6 | | 4 |
| K7 | | 4 |

No unit or rule has fewer than 3 bullets.

## Bullets I was unsure of

- S001 bullet 6 ("Figure 2-1 shows how the context window is composed"): a pointer to a figure, thin as a point. Kept to reach the line's content.
- S003 (all 4): the unit is a 3-line preview of the section. The bullets list what the section will do, so they are a map of the section and not claims about the topic. This is as close to a real point as the lines allow.
- S004 bullet 6: joins the `tools` field line (54) with the "Harness and runtime decide" line (56). Two close ideas in one bullet; range is 54-56.
- S005 bullet 2: range 74-90 reads the code comments (developer / user input / model), not prose.
- S006 bullet 6: the Responses API point is spread over lines 255-261 (receipt shape in the code line 258, the `call_id` explanation in line 261).
- S008 bullets 2 and 5: range 339-369 comes from loop code comments and the `else` branch; bullet 5 ("not valid JSON produce an error result") rests on lines 358-361 only (the `json.loads` that raises is at line 317, outside).
- S010 bullet 4: written as a rewording ("go first", "only the current state is appended") of line 413, which says the Harness places them at the front and appends only the current state after the history.

## Left out on purpose (cap of 6 bullets per unit)

- S002: the new-engineer example (line 9), the remote-team and Linux kernel example (line 21), and the closing paragraph about the stateless request style (line 37). Lines 29-33 (the ReAct formula) are covered only by the one "next action depends on interaction history" bullet.
- S006: the two-call flow summary (line 101), the weather-and-time independence (line 105), the follow-up about Tokyo (line 251), and the `previous_response_id` and `instructions` details (line 261). The two-call flow is covered indirectly by the cycle bullet.
- S008: the connection setup and default address (line 269), and the three message states (374-403).
- S010: Experiment 2-1 (434-450) is a separate lab step (S011), so it has no bullet here.

## Rules: parts of the statement or misconception the book lines do not support

- K2 misconception ("tool definitions are just more text inside the system message"): the lines 47-54 only say tools are passed in the top-level `tools` field. No bullet states the mistake.
- K4: "not by arrival order" is carried by the line 233 bullet (weather before time). No separate bullet.
- K5: the second half ("a tool message whose id matches no open call is a defect") and the misconception ("the model will wait") are not in lines 195, 357-367, 372. The bullets state only the sending side: all results appended before the second request.
- K6: "instead of running the tool" is not stated in lines 358-361; the bullet says only that invalid JSON produces an error result.
- K7: no separate misconception bullet; the "swap IDs" bullet shows that IDs change what the model reads.

## Checker

`tools/check-key-points.mjs` checks, for the ids present: unknown unit or rule id; unit `step` and `lines` against the coverage-map read step (a unit with no read step is a problem); rule `section` equal to knowledge-rules; 3-6 bullets; text not empty and at most 20 words (split on whitespace); `lines` integers with `from <= to`; each bullet inside its unit's range, or inside one range of the rule's `section`. A bullet must fit inside one range, not span two. Rule section parsing accepts `L52`, `L47-54`, comma lists.

## Remaining

Only the first 8 units and 5 rules were asked for. The other 33 units and the other rules are not written.
