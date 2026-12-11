# Worker notes: kp-review-2b

Done: all 17 units of batch B (S047, S049, S050, S053, S054, S057, S058, S059, S062, S063, S064, S066, S069, S071, S072, S074, thought-questions), 98 bullets, each checked against its book lines in `data/book/chapter2.md`.

Result: OK 94, LINES 1, WRONG 0, UNCLEAR 3. Four edits in `content/ch2-key-points.json` (S049 b4, S058 b6, S059 b1 lines, S069 b5). `node tools/check-key-points.mjs`: 0 problems.

Files written: `docs/kp-review-2b.md` (table, coverage, counts, fixes), this file.

Not reached: none.

Open questions for the lead (in the review's coverage section): are Experiments 2-6/2-7 (inside S050 lines), 2-8 (S054), 2-9 (S059), 2-10 (S066) separate challenge steps, so that no bullet is intended? Bullet gaps are listed with lines; I added no bullets because most units are at 6.

Not run: `tools/build-data.mjs` (lead regenerates at merge). No commits.
