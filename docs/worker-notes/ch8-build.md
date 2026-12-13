# Chapter 8 build and play (ch8-build)

Branch ch8-build, worktree agent-book-game-ch8-wt. Stage A package 08-agent-book-ch8.

- Data: `data/ch8/` (package copy plus `build-checks.json`: 45 units, 41 notes, 18 figures, 13 questions, 18 labs, 88 steps, 70 required, 12 challenges). `content/ch8/` (key-points.json converted from the package cited points, five placeholder rooms, first-pass). Catalog `ch8` built, `art/area-ch8.webp` (file not present). 18 SVGs in `game/assets/book/ch8/`, manifest, notices, `credits.changes.ch8`, requirement R43.
- sort-bins: `sort-bins-ch8.js`, `sort_bins_ch8.py` (three rule keys).
- New mode cache-cost `rl-numbers` (kinds passk, clip, group, path): oracle `cache_cost_rl.py`, engine `cache-cost-rl.js` (exact BigInt fractions, `check` builds the row list once), bench `ui/benches/cache-cost-rl.js` and `.css` (`rl-`, tap pills plus tick rows, controls `set:<field>:<id>:<value>` and `tick:<field>:<id>`), i18n `rln.*`. Probes off.
- New modes prompt-rules `reward-check` and `first-break`: oracle `prompt_rules_reward.py`, engine `prompt-rules-reward.js`, bench `prompt-rules-reward.js` and `.css` (`pw-`, controls `choose:<id>:<value>` and `tick:<id>`), i18n `prw.*`. Generic (rewards and fixers come from the case): Chapters 9 and 10 can reuse `reward-check`. Do not name a tick action `mark:`: `game.js` owns that kind (lab mark).
- Shared edits are dispatch lines only: `cache-cost.js` engine and bench, `prompt-rules.js` engine and bench, `sort-bins.js` engine, `sort_bins.py`, `cache_cost.py`, `prompt_rules.py`, `index.html` (two stylesheets).
- Tests: `tests/rl-reward.test.mjs` (new), `chapters.test.mjs` (Chapter 8 built, `chapterInputs('ch9')` throws, art index 8), j11 (Chapter 8 open, `titles[8]` "Coming later"). Unit 481/481, j11 7/7, oracle 0 of 310, check 107 files 0 failed, spec-check passes, build-data 0 problems, Chapters 1-7 output unchanged.
- Play (`tools/play-chapter.mjs ch8`, port 5693, 390x844 and 1280x800): all 12 benches ruled wrong then right then replay ok; five room ends, chapter end, credits, hall. No console errors or covered controls. Fixed while playing: repeated ask line in the new benches, "1 tries", tall tick pill at 1280.
- Open: room-end screen at 390 is blank above the card while art is placeholder (same as Chapter 7).
