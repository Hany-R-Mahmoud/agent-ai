# Brief: Chapter 1 Stage B5 fix-round re-run (id `ch1-b5-rerun`)

Read `docs/briefs/ch1-common.md` and `docs/worker-notes/ch1-b5-close.md` (the 14 journey failures).

The lead fixed the common cause: `hall.css` requested the missing `art/world-map.webp`. Now `chapters.json` has `hallArt: null` and `hall.js` sets the background only when listed (commit on `main`, `sw.js` rebuilt).

## Do

1. Re-run only the files that failed, serially, output to `.logs/ch1-b5-rerun.log`:
   `node --test --test-concurrency=1 tests/e2e/j1-first-two-minutes.test.mjs tests/e2e/j3-whole-chapter.test.mjs tests/e2e/j6-thought-question.test.mjs tests/e2e/j7-transfer.test.mjs tests/e2e/j8-offline.test.mjs tests/e2e/j9-keyboard.test.mjs tests/e2e/j10-credits.test.mjs`
2. If any still fail, find the failing request URL or message (add the URL to the failing assertion's message in the test if it isn't printed; that is the only test edit allowed) and report it. Don't change product code.

## Reply

10 lines or fewer: pass/fail totals, each remaining failure with file, line, URL or message, and whether test-side or product-side.
