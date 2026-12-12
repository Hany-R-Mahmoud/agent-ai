# Chapter 1 Stage D1: Loop Workshop and Route Office

Messages and Run Loop now draw retries and reviews from the step's authored cases when the pool carries the Chapter 1 rules. The same seed draws the same case after reload. A draw can repeat one of the two authored cases. Messages cites C1-K06 and C1-K19 on both correct and incorrect rulings. Chapter 2 still uses its existing generators and rules.

## Changes for the lead

- `data/ch1/coverage-map.json`: for C1-S011 change `"tag": null` to `"tag": "messages"`; for C1-S013 use `"tag": "run-loop"`. Regenerate Chapter 1 data with `node tools/build-data.mjs ch1`. The null tags are accepted today because both engines and build validation fall back to the family. Explicit tags match all four authored case records.
- `agent-book-game/game/src/ui/app.js`: replace the C1-S008-only `endIntake` and hardcoded `C1-room-intake` completion lookup with the completed room. Use the shared completion screen after the final lab C1-S015 and after filing the final capsule of C1-S022. Give both screens the existing Book hall and Continue actions. Both rooms currently advance straight into the next room without their completion screen.
- `content/ch1/key-points.json`: keep one copy of each repeated rule point for C1-K07 and C1-K12. The rulings currently render each statement twice in its RULE box. Rebuild Chapter 1 data.
- `agent-book-game/game/src/ui/app.js`: in `customerSlip`, prefer the authored ask for C1-S011 before checking the family task key. The current generic Messages line replaces the conversion question.
- Rebuild the shared service worker with `node tools/build-sw.mjs` after integration.

## Checks

At 1280×800 and 390×844, direct entry to C1-S011, C1-S013 and C1-S022 reached an incorrect ruling, lost one lamp, offered a retry and accepted both winning capsules. A 390×844 pass from the hall opened both rooms, won all six capsules, and reached Inspection Station. Opened the C1-S009 full text and checked that all four lab links from these rooms use the pinned commit. External labs were not run.

`node tools/check.mjs` checked 82 files with zero failures. `node --test tests/messages.test.mjs tests/run-loop.test.mjs tests/run-loop-bench.test.mjs` passed 17 tests. `git diff --check` passed. Chapter 2 S007 and S009 before and after captures are in `/private/tmp/codex-debug-screenshots/ch1-d1-loop-routes/`.

Installed `ga serve` rejected `--port` as an unknown flag. The default server ran on 24448 in a task terminal session. The automatic approval hook rejected redirecting server output to the requested log file.
