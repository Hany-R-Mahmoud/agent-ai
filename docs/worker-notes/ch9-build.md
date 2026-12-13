# Chapter 9 build and play (ch9-build)

Branch ch9-build, worktree agent-book-game-ch9-wt. Stage A package 09-agent-book-ch9. No new modes or families.

- Data: `data/ch9/` (package copy plus `build-checks.json`: 35 units, 29 notes, 5 figures, 7 questions, 11 labs, 65 steps, 54 required, 12 challenges). `content/ch9/` (key-points converted from the package cited points, five placeholder rooms, first-pass). Catalog `ch9` built, `art/area-ch9.webp` (file not present). 5 SVGs in `game/assets/book/ch9/`, manifest, notices, `credits.changes.ch9`, requirement R44.
- sort-bins: `sort-bins-ch9.js`, `sort_bins_ch9.py` (three rule keys). Dispatch lines in `sort-bins.js` and `sort_bins.py`.
- Generic fix: skills bench shows `sk.intent.<id>` from the case; added the 18 Chapter 9 intent labels to `en.json` (raw keys showed before).
- Tests: `chapters.test.mjs` (Chapter 9 built, `chapterInputs('ch10')` throws, art index 9), j11 (Chapter 9 open, `titles[9]` "Coming later"; not run). Unit 482/482, oracle 0 of 334, check 108 files 0 failed, spec-check passes, build-data 0 problems, Chapters 1-8 output unchanged.
- Play (`tools/play-chapter.mjs ch9`, port 5793, 390x844 and 1280x800): all 12 benches ruled wrong then right then replay ok; five room ends, chapter end, credits, hall.
- Open: capsule overflow flag at 390 on prefix-cache S035 (inner scroll, controls reachable); room-end blank above card while art is placeholder (as Chapters 7, 8).
