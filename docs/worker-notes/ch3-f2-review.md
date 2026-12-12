# ch3-f2-review

R4: `game.js` keeps `s.endSeen` per step (reset in `open`, set by `markEnd` when the pager reaches its last page, by `setPages`, and by `reading.js` for units with no key points, which open on the pager). `legal()` offers Done on the key-points sheet only if `endSeen`, a replay (`review` or step already done), or a scratch episode (`epSteps`, the agent harness, no player credit). Otherwise the sheet's right-hand button opens the book (`full`). Shared code names no chapter.
Tests: `tests/read-helper.mjs` (`readDone`) used by seq-play, seq-core-fix and seq-ui tests; new R4 test in seq-play. Journeys j1, j6, j7, j8, j9 use `readToEnd` from `tests/e2e/fixtures/book-hall.mjs` (j9 pages with clicks, then Tab and Enter on Done).

R30: `credits.js` lists each built chapter's figure count and credit (reads `data/chapters.json` and each `book/index.json`; the credit is the `figureCredit` that `build-book.mjs` copies from `build-checks.json`, with the book credit as fallback for Chapter 2). New strings `credits.figuresHead` and `credits.figuresLine`. `THIRD_PARTY_NOTICES.md` gets a Chapter 1 (7) and Chapter 3 (15) section.

R34: requirements.json text now says "entering an unfinished chapter for the first time"; quote untouched. `ga spec-check --lint` passes.

Results: build-data 0 problems, build-sw 329 files, check.mjs 87 checked 0 failed, 44 unit tests pass, journeys j1 j6 j10 (5 pass) and j7 j8 j9 (7 pass). Not run: j2, j3, j4, j5, j11, reading-r1 (not touched).
