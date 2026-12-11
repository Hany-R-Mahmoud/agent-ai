Read `docs/briefs/bench-common.md` in the build folder first; it holds the goal, files, rules and checks. This brief fills it in.

- id: `bench-pet-shop` (WT `BF/.worktrees/bench-pet-shop`, branch `w/bench-pet-shop`); worker number n = 18 (port 5428).
- FAMILY: `pet-shop`. STEPS: S065. FIRST-PASS IDs: `pet-cage-37`, `pet-odd-cages`, `pet-events-swap-37`.
- CONTRACT: `docs/worker-notes/eng-pet-shop.md`.
- Special: runner clock costs are the engine worker's default (index box and ledger 1 read, wall 100); odd seeds give a `count` question or two cancelling events: render both.
