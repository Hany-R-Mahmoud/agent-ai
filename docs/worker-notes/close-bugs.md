# close-bugs worker notes

## 1. Title screen: Book hall covers Credits
- Cause: with `?chapter=` the Book hall button sits in `.chapter-navigation` (top bar, `justify-content: end`) and Credits is `.credbtn` at top-right; both at the right edge.
- Change: `agent-book-game/game/end.css`, one rule `.title .chapter-navigation { justify-content: start; }`. Book hall moves top-left; plain title (no `?chapter=`) has neither button there and is unchanged.
- Check: Playwright probe at 390x844 and 1280x800 for ch4 and ch1: both buttons visible, non-overlapping, elementFromPoint hits each. Screenshot looked right. `j10-credits`, `j11-book-hall`, `j1`, `j2` pass.

## 2. Rank list `rank:E:2` (D-32)
- Cause: tool. `legal()` offers any jump (item to any position); the bench draws only adjacent up/down arrows (jumps are drag moves via `rankDrag`). The tool looks for `[data-ga-action="rank:E:2"]` and finds none.
- Change: `tools/play-chapter.mjs` `act()`: for `rank:<item>:<pos>` with no element, click the item's up/down arrow until it reaches the position. Bench untouched.
- Check: `node tools/play-chapter.mjs ch5 --only C5-S023 --port 8711`: ok at both sizes, no "no element", replay ok.

## 3. Chapter 2 S019 (KV dials)
- Cause: tool. The search in `searchInPage` took the first single move that improved the score; the dials step +1, +10, +100, +1000, so it always picked +1 and ran out of its 60 rounds (score 0.0001).
- Change: `tools/play-chapter.mjs`: take the best-scoring single move instead of the first improving one.
- Check: `node tools/play-chapter.mjs ch2 --only S019 --port 8711`: ok at both sizes (wrong ruled wrong, right accepted, replay ok).

## 4. Click latency (D-21)
- Cause: `feel` samples each action kind 3 times on one page, restoring a snapshot between trials. U18 slow kind was `done` on a reading page: `fileIt()` in `src/ui/app.js` keeps `stamping = true` for 700 ms after a press. A restore or jump re-renders and drops the stamp, but the flag stayed set, so the next press did nothing (trial 2: no feedback, counted as over 350 ms) and the next one waited for the old timer (185 ms). In play this is the same defect: a press right after a re-render could be ignored.
- Change: `agent-book-game/game/src/ui/app.js`: `if (stamping && root.querySelector('.stamp')) return;`. (I tried shortening the stamp's start scale in `style.css`; it did nothing and is reverted.)
- Check: `npx ga verify agent-book-game --only feel`: before 198.2 / 182.5 / 182.8 ms FAIL; after 27.9 ms PASS across 117 trials (log `.logs/close-bugs-feel3.log`; earlier runs `.logs/close-bugs-feel1.log`, `-feel2.log`).

## Checks
`node tools/build-sw.mjs`, `node tools/check.mjs` (109 files, 0 failed), `node --test --test-concurrency=1 tests/*.test.mjs` (483 pass), journeys j1, j2, j10, j11 (pass). `agent-book-game/qa/subsets/feel/` and `qa/verification.json` were rewritten by the feel runs.
