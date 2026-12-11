Read `docs/briefs/bench-common.md` and `docs/briefs/bench-two-part.md` in the build folder first. This brief fills them in.

- id: `bench-prompt-a` (WT `BF/.worktrees/bench-prompt-a`, branch `w/bench-prompt-a`); worker number n = 31 (port 5441).
- FAMILY: `prompt-rules`, part a. STEPS: S032 (tag `rule-scope`, K24). FIRST-PASS IDs: `scope-read-config`, `scope-post-payment-timed-out`, `scope-file-write-failed-retry`.
- CONTRACT: `docs/worker-notes/eng-prompt-rules.md` (rule-scope part): build `{applies: ruleId[], copy?: {scope, kind, externalSideEffects}}`, rule cards into the tray, what-if copy changes the token's scope, kind or side-effects flag; `consequence` only `{count}`; a copy equal to the real action is refused as `same`. K24 lines are in `rules.json` (L648-669).
- Note (lead 6): a `tag-fix` worker is changing `generate(seed, kind, variant)` and the machine's retry/review calls at the same time. If your wrong-commit retry draw throws or comes out as the other case kind, that is theirs: record it in your notes, skip that check, and go on.
