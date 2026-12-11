Read `docs/briefs/bench-common.md` in the build folder first; it holds the goal, files, rules and checks. This brief fills it in.

- id: `bench-cache-cost` (WT `BF/.worktrees/bench-cache-cost`, branch `w/bench-cache-cost`); worker number n = 15 (port 5425).
- FAMILY: `cache-cost`. STEPS: S023. FIRST-PASS IDs: `cost-five-in-ttl`, `cost-single-request`, `cost-gap-over-ttl`.
- CONTRACT: `docs/worker-notes/eng-cost-prefix.md` (cache-cost part).
- Special: prompt finding F-5: the answer key wins on `cost-single-request` (key `write`, saved −2,500); the ruling's till shows the net loss.
