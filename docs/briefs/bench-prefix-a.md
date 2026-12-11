Read `docs/briefs/bench-common.md` and `docs/briefs/bench-two-part.md` in the build folder first. This brief fills them in.

- id: `bench-prefix-a` (WT `BF/.worktrees/bench-prefix-a`, branch `w/bench-prefix-a`); worker number n = 23 (port 5433).
- FAMILY: `prefix-cache`, part a. STEPS: S020 (tag `prefix`). FIRST-PASS IDs: `cache-time-in-system`, `cache-tools-reordered`, `cache-balance-in-first-message`.
- CONTRACT: `docs/worker-notes/eng-cost-prefix.md` (prefix-cache part). Part b later adds S019 (`kv-work`) and S040 (`tool-loading`).
- Special: you also own `refusal` in `agent-book-game/game/src/engine/families/prefix-cache.js` (that function only): a what-if copy whose consequence equals the real case's answer is refused (concept line 13: the lane never shows the real state's answer). `check-engine.mjs prefix-cache` must stay 0 mismatches; add a refusal case to `tests/prefix-cache.test.mjs` (written, not run).
