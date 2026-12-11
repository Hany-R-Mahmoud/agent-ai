Read `docs/briefs/bench-common.md` and `docs/briefs/bench-two-part.md` in the build folder first. This brief fills them in.

- id: `bench-prefix-b` (WT `BF/.worktrees/bench-prefix-b`, branch `w/bench-prefix-b`); worker number n = 24 (port 5434).
- FAMILY: `prefix-cache`, part b (part a, S020, is merged). STEPS: S019 (tag `kv-work`) and S040 (tag `tool-loading`). FIRST-PASS IDs: S019 `kv-work-4`, `kv-work-100`; S040 `cache-tool-appended-in-session`, `cache-tool-added-to-front-set`.
- CONTRACT: `docs/worker-notes/eng-cost-prefix.md` (prefix-cache part) and `docs/worker-notes/bench-prefix-cache.md` (part a). Re-run part a's S020 play check after your change. If both kinds exceed your cap, finish S019 first and list S040 as remaining.
