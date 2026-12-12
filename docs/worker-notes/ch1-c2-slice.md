# Chapter 1 first room slice

Played from fresh local progress in the book hall through C1-S008 at 390×844 and 1280×800. Both routes completed all four sorting capsules, reached the Intake Desk completion screen, and returned to the Chapter 1 tile with 7/35 required steps complete. The optional lab links to `chapter1/learning-from-experience` at commit `2531d2b58129fb6d625ddcb6f924e068b8fcd076`. Checked its destination without running the external lab. The strip identified the lab as step 8 of 8. Figure 1–1 loaded in the agent parts unit (C1-S002). The intro unit has no figure. Note 1 opened at both sizes.

The Chapter 1 phone opening now starts at about the same height as Chapter 2. The Chapter 2 opening looked the same in the before and after screenshots. The desktop hall is shared across chapters, so the requested centering also changes the hall when Chapter 2 is unlocked. No Chapter 2 data changed.

The room completion screen uses the existing lab Continue action to advance and save before going back to the hall or continuing to the next room. This keeps the change in the UI. The wrong-placement box names the card, the correct bin and the misconception. The rule remains in its own box.

## Checks

- `node tools/build-data.mjs` passed with zero problems in both chapters.
- `node tools/build-sw.mjs` generated the service worker with 253 files.
- `node tools/check.mjs` checked 82 files with zero failures.
- `node --test --test-concurrency=1 --test-reporter=spec --test-reporter-destination=.logs/ch1-c2-units.log tests/*.test.mjs` passed 453 of 454. The assertion at `tests/sort-bins.test.mjs:35` still requires the rule statement inside the placement explanation. The brief moves that statement to the rule box and keeps test edits outside this slice's ownership.
- `node --test --test-concurrency=1 tests/e2e/j11-book-hall.test.mjs` passed all 5.
- `git diff --check` passed. The local Vercel Git deployment config already permits only main. The live project setting was not checked.
- The Game-Anything server started on port 24448 and stopped by PID 84464. Its captured output is in `.logs/ch1-c2-serve.log`.

## Screenshots reviewed

- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S001.png` — Intro leaflet showing key points first.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S002.png` — Agent parts leaflet showing key points first.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S002-book.png` — Full text after opening Book.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S002-figure.png` — Figure 1–1 loaded in the full text.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S002-footnote.png` — Note 1 open over the full text.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S003.png` — Agent parts sorting bench with four labeled bins.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S003-ruling-1.png` — First agent parts capsule accepted.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S003-ruling-2.png` — Second agent parts capsule accepted and bench filed.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S003-wrong.png` — Wrong placement guidance in pink, with the governing statement in the separate rule box.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S004.png` — Observation and action leaflet showing key points.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S005.png` — Observation and action sorting bench with two labeled bins.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S005-ruling-1.png` — First observation and action capsule accepted.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S005-ruling-2.png` — Second observation and action capsule accepted and bench filed.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S006.png` — Tools leaflet showing key points.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S007.png` — Model leaflet showing key points.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-C1-S008.png` — Learning from Experience lab card and the current step on the progress strip.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-hall.png` — Fresh book hall, with Chapter 1 open and Chapter 2 locked.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-hall-progress.png` — Chapter 1 tile showing 7 of 35 required steps complete.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-opening.png` — Chapter 1 opening, with its grey placeholder and Continue.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-room.png` — Intake Desk opening, with its grey placeholder and eight-step count.
- `/private/tmp/codex-debug-screenshots/ch1-c2/1280-room-end.png` — Intake Desk completion with hall and continue buttons.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S001.png` — Intro leaflet showing key points first.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S001-book.png` — Intro full text after opening Book.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S002.png` — Agent parts leaflet showing key points first.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S002-book.png` — Full text after opening Book.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S002-figure.png` — Figure 1–1 loaded in the full text.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S002-footnote.png` — Note 1 open over the full text.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S003.png` — Agent parts sorting bench with four labeled bins.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S003-ruling-1.png` — First agent parts capsule accepted.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S003-ruling-2.png` — Second agent parts capsule accepted and bench filed.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S004.png` — Observation and action leaflet showing key points.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S005.png` — Observation and action sorting bench with two labeled bins.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S005-ruling-1.png` — First observation and action capsule accepted.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S005-ruling-2.png` — Second observation and action capsule accepted and bench filed.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S006.png` — Tools leaflet showing key points.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S007.png` — Model leaflet showing key points.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-C1-S008.png` — Learning from Experience lab card and the current step on the progress strip.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-hall.png` — Fresh book hall, with Chapter 1 open and Chapter 2 locked.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-hall-progress.png` — Chapter 1 tile showing 7 of 35 required steps complete.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-opening.png` — Chapter 1 opening, with its grey placeholder and Continue.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-room.png` — Intake Desk opening, with its grey placeholder and eight-step count.
- `/private/tmp/codex-debug-screenshots/ch1-c2/390-room-end.png` — Intake Desk completion with hall and continue buttons.
- `/private/tmp/codex-debug-screenshots/ch1-c2/ch1-opening-390-before.png` — Chapter 1 phone opening before the position fix.
- `/private/tmp/codex-debug-screenshots/ch1-c2/ch2-opening-390-after.png` — Chapter 2 phone opening after the shared CSS changes.
- `/private/tmp/codex-debug-screenshots/ch1-c2/ch2-opening-390-before.png` — Chapter 2 phone opening before the shared CSS changes.
- `/private/tmp/codex-debug-screenshots/ch1-c2/hall-ch2-unlocked-after.png` — Desktop hall with Chapter 2 open, after centering.
- `/private/tmp/codex-debug-screenshots/ch1-c2/hall-ch2-unlocked-before.png` — Desktop hall with Chapter 2 open, before centering.
