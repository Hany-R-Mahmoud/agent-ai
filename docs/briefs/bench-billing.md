Read `docs/briefs/bench-common.md` in the build folder first; it holds the goal, files, rules and checks. This brief fills it in.

- id: `bench-billing` (WT `BF/.worktrees/bench-billing`, branch `w/bench-billing`); worker number n = 20 (port 5430).
- FAMILY: `billing`. STEPS: S036. FIRST-PASS IDs: `bill-type-negotiate-80-to-60`, `bill-commission`, `bill-threshold-60`.
- CONTRACT: `docs/worker-notes/eng-billing-status.md` (billing part).
- Special: review seeds change the case kind, so the bench draws all five layouts (till, two dials, one dial, wheel, marker). K26's `bill-avoided-increase` is a dial (`countedSavingsUSD`). If five layouts exceed your cap, build the three first-pass layouts first, then the rest, and list what remains.
