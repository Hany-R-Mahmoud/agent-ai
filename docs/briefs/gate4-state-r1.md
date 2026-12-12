# Gate 4 challenge state and engine fixes, round 1

Use the fresh T3 worktree. Own the engine, game state, serialized save, transfer and related challenge data and tests. Keep rule citations and test expectations aligned with the chapter and oracle.

1. Reproduce loss of per-step lamps after a page reload. Restore lamps and unfinished capsule progress with old saves, ordinary resume, retry and transfer behavior covered. Check how state is parked when leaving a bench and how scratch saves stay isolated.
2. Work through the engine and play gaps in REPORT.md section 5: deduplicate identical half-up rounding safely, add intended draw and counter-case variety, check pet-shop costs against the source and load its wall from chapter cases, make a valid no-route refusal actionable in injection, add attention's extra-row what-if, and give skills cases distinct reference folders where the book supports it.
3. Run the smallest relevant existing tests and affected engine-oracle comparisons, or add a focused regression where the issue would otherwise be missed. Cover backward compatibility for progress saves. Report exact commands, evidence, source limitations, and any open problem. Stop test processes and leave changes for lead review.
