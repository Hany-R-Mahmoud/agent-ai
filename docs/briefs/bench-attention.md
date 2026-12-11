Read `docs/briefs/bench-common.md` in the build folder first; it holds the goal, files, rules and checks. This brief fills it in.

- id: `bench-attention` (WT `BF/.worktrees/bench-attention`, branch `w/bench-attention`); worker number n = 13 (port 5423).
- FAMILY: `attention`. STEPS: S014. FIRST-PASS IDs: `att-missing-today`, `att-mask-1`, `att-sink`.
- CONTRACT: `docs/worker-notes/eng-attn-share.md` (attention part).
- Special: odd review seeds give only the mask counter-case (lead default, kept); render it.
