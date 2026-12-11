# Worker notes: kp-review-2a

Status: done. All 17 units of batch A (S012, S015, S017, S022, S024, S027, S028, S029, S030, S031, S033, S035, S037, S038, S041, S044, S045) reviewed; 97 bullets.

- Review: `docs/kp-review-2a.md`.
- Verdicts before fixes: 91 OK, 2 LINES, 1 WRONG, 3 UNCLEAR.
- Fixes (6) are in `content/ch2-key-points.json`: S012 b3, S012 b5, S017 b3, S028 b3, S028 b4, S035 b3.
- Checker `node tools/check-key-points.mjs`: 0 problems after the fixes.
- Units not reached: none.
- Coverage gaps left for the owner or author (no bullet slot free): S015 L527-532, S017 L568-576, S024 L606-608, S038 L736, S041 L772, S045 L806.
- Did not run `tools/build-data.mjs` (the lead regenerates at merge). No commits.
