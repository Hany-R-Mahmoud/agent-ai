Read `docs/briefs/bench-common.md` and `docs/briefs/bench-two-part.md` in the build folder first. This brief fills them in.

- id: `bench-prompt-b` (WT `BF/.worktrees/bench-prompt-b`, branch `w/bench-prompt-b`); worker number n = 32 (port 5442).
- FAMILY: `prompt-rules`, part b (part a, S032, is merged). STEPS: S034 (tag `sop`, K25). FIRST-PASS IDs: `sop-config`, `sop-missing`, `sop-exactly-1mb`.
- CONTRACT: `docs/worker-notes/eng-prompt-rules.md` (sop part) and `docs/worker-notes/bench-prompt-rules.md` (part a): build `{endsAt: gate, actions: ('backup'|'stream')[], copy?: {exists, isConfig, sizeMB}}`, a stop pin at a gate plus the backup stamp or stream coil; `consequence` walks the copy down the five gates; a copy equal to the real parcel is refused as `same`. The log slip is added by the world at `check`, not placed by the player. Re-run part a's S032 play check after your change.
