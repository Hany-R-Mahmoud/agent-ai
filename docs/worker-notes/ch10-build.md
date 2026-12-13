# Chapter 10 build and play (ch10-build)

Branch ch10-build, worktree agent-book-game-ch10-wt. Package 10-agent-book-ch10. No new modes: every family reused (sort-bins, prefix-cache, delegate, run-loop incl. act-verify, prompt-rules knowledge-review and reward-check, retry-ledger, injection).

- Data: `data/ch10/` (package copy plus `build-checks.json`: 50 units, 35 notes, 11 figures, 11 questions, 6 labs, 81 steps, 75 required, 14 challenges). `content/ch10/` generated from the package cited points (key-points, 6 placeholder rooms, first-pass). Catalog `ch10` built, `art/area-ch10.webp` (file absent). 11 SVGs in `game/assets/book/ch10/`, manifest, notices, `credits.changes.ch10`, requirement R45.
- sort-bins: `sort-bins-ch10.js`, `sort_bins_ch10.py` (C10-K02, K10, K40), dispatch lines in `sort-bins.js` and `sort_bins.py` (merge with Chapter 9 lines).
- Shared fixes: `prefix-cache.css` phone cells 54px to 66px ("system writing" was clipped); `chapter-end.js` hides "More chapters come later." for the last catalog chapter (`lastChapter` option from `main.js` through `app.js`).
- Tests: `chapters.test.mjs` (Chapter 10 added; ch9 stays unbuilt), j11 (ch10 open, `titles[8]` Coming later). Unit 482/482, oracle 0 of 338, check 108 files, build-data 0 problems.
- Play (port 5893, both sizes): 14 benches wrong then right then replay ok, five room ends, chapter end, credits, hall. Shots in /private/tmp/codex-debug-screenshots/ch10-build/.
- Open: room-end card at 390 blank above the card while art is placeholder (as Chapters 7 and 8). The Fault Desk (last room) goes straight to the chapter end, no room-end card.
