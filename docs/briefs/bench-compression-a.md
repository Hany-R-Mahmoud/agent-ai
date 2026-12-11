Read `docs/briefs/bench-common.md` and `docs/briefs/bench-two-part.md` in the build folder first. This brief fills them in.

- id: `bench-compression-a` (WT `BF/.worktrees/bench-compression-a`, branch `w/bench-compression-a`); worker number n = 29 (port 5439).
- FAMILY: `compression`, part a. STEPS: S068 (route, tag `compress-trigger`). FIRST-PASS IDs: `trig-90k`, `trig-at-threshold`, `trig-tagged`.
- CONTRACT: `docs/worker-notes/eng-compression.md` (trigger part). No `refusal`. `usage` and `ratio` use handles plus a dial (no gauge in the concept). `trig-cumulative-vs-latest` follows the data.
