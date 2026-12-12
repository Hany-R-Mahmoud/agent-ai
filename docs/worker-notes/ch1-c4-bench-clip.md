# Chapter 1 C4 bench clipping

Removed desktop flex shrinking from the work-area frame in `style.css`. The frame now keeps its content height. The desk scrolls as needed with the customer slip directly above the frame. The frame allows scrolling when content exceeds its own dimensions.

Checked every challenge step in both chapters at 1280×800 and 390×844 using Chromium and the `?step=` harness. Reviewed initial screenshots and scrolled views, then re-shot the cases with frame overflow. The customer slip was 10 px above the frame on desktop and 8 px above it on phone.

| Step | 1280×800 before | 390×844 before | After at both sizes |
| --- | --- | --- | --- |
| C1-S003 | ok | ok | ok |
| C1-S005 | ok | ok | ok |
| C1-S011 | Lower messages | 4 px vertical overflow | ok |
| C1-S013 | Test lane and totals | ok | ok |
| C1-S022 | ok | ok | ok |
| C1-S024 | Lower injection tray | ok | ok |
| C1-S025 | ok | ok | ok |
| C1-S027 | ok | ok | ok |
| C1-S031 | Lower counters | ok | ok |
| S007 | Slip text, tool calls, hooks and ribbon | 3 px vertical overflow | ok |
| S009 | Test lane and total messages | ok | ok |
| S014 | Test lane and weights | ok | ok |
| S016 | Test lane | ok | ok |
| S019 | Lower counters | ok | ok |
| S020 | Lower cache strip and controls | 3 px horizontal overflow | ok |
| S021 | Hits controls | ok | ok |
| S023 | Lower cache cards and till | ok | ok |
| S025 | ok | ok | ok |
| S026 | Test lane controls | ok | ok |
| S032 | Lower action controls | ok | ok |
| S034 | Lower procedure and controls | ok | ok |
| S036 | 2 px vertical overflow | ok | ok |
| S040 | Lower cache strip | 3 px horizontal overflow | ok |
| S043 | Lower injection tray | ok | ok |
| S046 | Lower skill cards | ok | ok |
| S048 | Lower draft tray | ok | ok |
| S056 | Lower tally board | ok | ok |
| S061 | Cost controls | ok | ok |
| S065 | Lower wall and answer controls | ok | ok |
| S068 | ok | ok | ok |
| S070 | Lower cards and Probe | ok | ok |
| S073 | Lower doors and Probe | ok | ok |

Captured 64 initial states and re-shot 29 states with overflow. Screenshots and contact sheets are in `/private/tmp/codex-debug-screenshots/ch1-c4/`. Frame and desk measurements, including scroll reach, are in `/private/tmp/codex-ch1-c4-measure.log`. The screenshots cover each bench's initial capsule.

- `node tools/build-sw.mjs` rebuilt the service worker with 253 files.
- `node tools/check.mjs` checked 82 files with zero failures.
- `node --test --test-concurrency=1 tests/*.test.mjs` passed 454 of 454. Log at `.logs/ch1-c4-units.log`.
- `node --test --test-concurrency=1 tests/e2e/j1-first-two-minutes.test.mjs tests/e2e/j9-keyboard.test.mjs tests/e2e/j11-book-hall.test.mjs` passed 9 of 9. Log at `.logs/ch1-c4-e2e.log`.
