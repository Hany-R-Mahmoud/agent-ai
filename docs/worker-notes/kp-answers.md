# kp-answers notes

Output: `answers` object in `content/ch2-key-points.json` (Q1 to Q9), checker extended, `build-data.mjs` emits `answers` into `agent-book-game/game/data/ch2/key-points.json` (shape `answers.Qn = {lines, points: [{text, lines}]}`, read as `keyPoints.answers?.[questionId]?.points`). Checks: `node tools/check-key-points.mjs` gives 0 problems; `node tools/build-data.mjs` runs clean (0 problems, 9 answers written). Only `key-points.json` changed under `game/data/ch2/`.

## Lines and bullet counts

Lines are in `data/book/reference-answers-ch2.md`. Each answer's range is its `>` blockquote lines.

| Answer | Range | Bullets |
|---|---|---|
| Q1 | 5-7 | 6 |
| Q2 | 11 | 6 |
| Q3 | 15 | 5 |
| Q4 | 19-21 | 6 |
| Q5 | 25 | 6 |
| Q6 | 29 | 6 |
| Q7 | 33 | 6 |
| Q8 | 37 | 6 |
| Q9 | 41 | 6 |

Seven of nine answers are one line, so those bullets all carry the same `lines` (the whole answer line). Only Q1 (5, 7) and Q4 (19, 21) have bullets on different lines.

## Checker

`tools/check-key-points.mjs` now also checks `answers`: every id in `data/thought-questions.json` present; unknown id; `lines` equal to the answer's blockquote range derived from `reference-answers-ch2.md` (heading `**n. (`, then its `>` lines) and inside the file; 3-6 bullets; text not empty and at most 20 words; each bullet `lines` integers, `from <= to`, inside the range. Units and rules are checked as before.

## Left out (cap of 6 bullets)

- Q1: the sentence that only the final three-sentence summary is still missing; that one reply can request several tools, so five call records do not map one by one to five requests.
- Q2, Q3, Q5, Q6, Q7, Q9: nothing left out.
- Q4: the example paragraph (line 21, duplicate "A accepted" notification merged by call identifier; a genuine retry gets its own execution identifier); "text of unknown origin should be treated as material awaiting verification" (line 19); that code-only extraction reduces missed and double counts.
- Q8: the cache detail is one bullet: appended once and left in place, or appended each round (new copy computed, original prefix can still hit), against moved to the latest round. The conditions for a hit (server holds a valid cache; prefix, chunking, and cache boundaries meet the hit conditions) are not stated. That each model uses the message protocol it supports is not stated. The "three consecutive requests" check is not named.

## Bullets I was unsure of

- Q4 bullet 1: "Prefer code for call counts; if the model must extract events, it does so one at a time; code aggregates." Compressed from "When the model must extract events from unstructured records, have it extract them one at a time and let code do the aggregation"; "unstructured records" is dropped for the word limit.
- Q8 bullet 3: lines say "give the model either X or Y and compare whether the model initiates verification"; the bullet keeps the X-versus-Y comparison and drops the "initiates verification" outcome (bullet 4 covers the completion judgment only).
- Q8 bullet 6: three cache cases folded into one; "can leave ... reusable" stands for the two appending cases.
- Q1 bullet 2: "The record lacks each round's complete messages" rewords "saves the tool calls but not the complete messages sent to the model in each round".

## Re-read pass

Each bullet was read against its line once. Fixed: Q1 bullet 5 now says "system instructions and tool definitions" (the book names both); Q4 bullet 1 keeps the book's condition ("if the model must extract events"); Q4 bullet 6 is the repair step instead of the example; Q8 bullet 6 says "can leave" because the book gives a condition; Q9 last bullet no longer starts with "Their".

## For other owners

Nothing needed in the game: `src/ui/app.js` line 192 already passes `chapter.keyPoints.answers?.[q.id]?.points` to `questionSheet`, and `chapter.js` passes `key-points.json` through whole. Only the shape comment at `chapter.js` line 27 (`{v, units, rules}`) does not list `answers`; the chapter-code owner can add it. Not looked at in a browser (content brief).
