Read `docs/briefs/bench-common.md` and `docs/briefs/bench-two-part.md` in the build folder first. This brief fills them in.

- id: `bench-reasoning-b` (WT `BF/.worktrees/bench-reasoning-b`, branch `w/bench-reasoning-b`); worker number n = 22 (port 5432).
- FAMILY: `reasoning`, part b (part a, S016, is merged). STEPS: S026 (edit pins / trim tray). FIRST-PASS IDs: `bind-edit-system`, `bind-edit-m3`, `trim-drop-middle`.
- CONTRACT: `docs/worker-notes/eng-reasoning.md` (prefix-binding part) and `docs/worker-notes/bench-reasoning.md` (part a). Odd-seed trim counter-case is an `append` edit or an allowed start trim (oracle wins over the concept). Re-run part a's S016 play check after your change.
