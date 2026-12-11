Read `docs/briefs/bench-common.md` and `docs/briefs/bench-two-part.md` in the build folder first. This brief fills them in.

- id: `bench-status-b` (WT `BF/.worktrees/bench-status-b`, branch `w/bench-status-b`); worker number n = 28 (port 5438).
- FAMILY: `status-bar`, part b (part a, S056, is merged). STEPS: S061 (tag `status-cost`). FIRST-PASS IDs: `status-cost-book`, `status-cost-long-status`, `status-cost-break-even`.
- CONTRACT: `docs/worker-notes/eng-billing-status.md` (status-bar part) and `docs/worker-notes/bench-status-bar.md` (part a). On `status-cost-long-status` replace wins (3420 vs 9500), so the trap is append; any wrong lane is `K38:violate`. Re-run part a's S056 play check after your change.
- LEAD 8 ADD: replace part a's "not built yet" card for the `status-cost` kind with the real bench (no `soon` or lamp-burning Send left on S061), and re-run part a's S056 check. Avoid the global `.pile` and `.hint` classes in `style.css`: scope your CSS under your bench's own class.
