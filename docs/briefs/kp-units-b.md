Goal (Spec 1, O-1 content): write key points for the last 17 reading units that still have none, in book order (batch B; batch A takes the first 17 in another worktree). Content only. Sized for about 40 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. You work in the worktree WT = `BF/.worktrees/kp-units-b` (branch `w/kp-units-b`); every path below is inside WT. Worker number 4.

Read first: `WT/docs/PLAN.md` section 4 "Key points first" (O-1); `WT/docs/worker-notes/kp-content.md` (format, rules, the checker); `WT/docs/kp-review.md` (the review's three findings, so you don't repeat them); `WT/content/ch2-key-points.json` (the 8 units already done, as the model); `WT/tools/check-key-points.mjs`; `WT/data/sections.json`. Read the book `WT/data/book/chapter2.md` only by each unit's line range.

Your units: list the units of `data/sections.json` in order and take the last 17 that have no entry in `content/ch2-key-points.json` `units` (the first 17 belong to batch A; don't write those). `thought-questions` (lines 1113–1123) is yours: its bullets introduce the nine questions without answering them. Name them in your notes before you start.

Files you own: `content/ch2-key-points.json` (append unit entries only; don't change existing entries or the `rules` list); `docs/worker-notes/kp-units-b.md`. Don't edit anything else.

Do, per unit: 3 to 6 short bullets written from the book's own words for that unit, each with the book `lines` it rests on (inside the unit's range), no new claims, no examples or numbers the book doesn't give, plain English, at most about 25 words each. Cover the unit's main points in book order. Where the unit holds a figure, a table or a long code block, one bullet says what it shows, tied to its lines.

Check before you report: `node BF/.worktrees/kp-units-b/tools/check-key-points.mjs` → 0 problems (log `BF/.logs/kp-units-b-check.log`, `tail -n 20`). Then re-read three of your units' bullets against their lines and fix any bullet that says more than its lines.

Rules: no git commits; no sub-agents. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`, `killall` or kill by name.
Step cap: after about 40 tool calls, stop starting new work, write which units are done and which remain to your notes, and report.
Done when: 17 new units (yours only) (or every one you reached) have 3–6 bullets with lines, and the checker reports 0 problems.
Report in 8 lines or fewer: units done (IDs), bullets count, checker result, units left, doubts.
