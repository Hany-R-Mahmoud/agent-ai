# Gate 4 verification harness fixes, round 1

Use the fresh T3 worktree. Own the game's Game-Anything adapter, harness configuration and focused tests. The published Game-Anything package is a dependency. Diagnose defects in its installed code with evidence. Keep any fix that belongs outside this game's checkout as a documented dependency issue.

1. Reproduce controls missing start, pause and reset, seed-one fast-start divergence, and the UX, dominance, ground truth and shots hangs. Keep the existing ordinary start behavior. Bound the diagnostics and report the last meaningful output for any timeout. Preserve deterministic saves and scenario isolation.
2. Reproduce outcome and difficulty failures. Review episode and scenario selection, action policies, progress and counters before changing actual difficulty. Require the improved measurements to reflect real player behavior. Preserve the book's deciding rules, valid play paths and strict check thresholds.
3. In UX, cover U7 and U28 on rendered views. Keep declared features and evidence accurate. Leave stale review, firstlook, final blind and final art evidence for fresh reviewers. Do not write a pass for a skipped check.
4. Run focused failure groups, save exact commands and output, and report findings as fixed, reproduced or unresolved. Stop processes you start. No push or deployment. Leave changes for lead review.
