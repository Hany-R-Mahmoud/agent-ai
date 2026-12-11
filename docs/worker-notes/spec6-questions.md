# spec6-questions (worker 43, Spec 6a: thought questions S075-S083)

Status: done, checks clean. Not committed. `tests/questions.test.mjs` written, not run (R43).

## What plays now
- S075 opens on the `thought-questions` unit (PLAN I-1) as key points then paged reading (phase `read`, `state.intro`); Done goes to Q1 (phase `question`), counts a read in `reads['thought-questions']`. A reload on S075 with block 0 and a read on file skips the opening pages. Reopening S075 shows them again.
- `question` phase for S075-S083: slip sheet (`ui/question.js`, `.sheet.qsheet`, Playful Geometric) with question html, stars, text area, Save. Save is legal only at `[...text.trim()].length >= 20` (`enough()` in `game.js`); below that `question.min` shows. Save writes the trimmed text to `answers[Q]` through `persist({answer})`, adds the step to `done`, opens the book's answer. The point is derived from `answers`, so a second save adds none.
- Book's answer: beside the slip at 900 px and up (1280: two columns in a 1080 px sheet), stacked below on a phone; heading `question.reveal`. Opens on `keyPoints.answers?.[id]?.points` (a `Full` pill toggles to the full text and back, `state.full`); without key points it opens on the full text. Full text = `referenceAnswer` rendered by the book pipeline's markdown-it (same `makeMd`), stored as html.
- Reopen (rail, index, `open:<step>`): saved text in the text area, book's answer open, `review` true. Save again updates `answers`, no new point. Next on a reopened question adds one to `reviews[step]` (once per pass), then walks to the next required step.
- Related units: pills "Read again" under the slip; `open:<unitId>` opens that unit's read step from page 1 with `state.ret` = the question step; its Done counts the read and returns to the question (draft kept in `state.drafts`).
- After the last question (S083) `goOn` finds no required step left: the `soon` card with `chapter.more` (Spec 8 owns the end scene). No lab follows the questions in the coverage map.
- `__GA__`: question phase legal = `type` (writes a 20+ code point sample), `save` (only at 20+), `reveal` and `continue` (after a save or on a reopened answer), `open:<unitId>` per related unit, the room's `open:<step>`, one `idle`. Intro phase uses the leaflet moves. `status()` is `won` after Save on a first pass (done and not review). `__abg.state()` now has a read-only `answers` view (getter on the state) plus `drafts`, `revealed`, `full`, `intro`, `ret`.
- No grading anywhere. Buttons: Save, Next, Full, Points, close; related links are the unit headings (wrapping pills).

## Files
- `game/src/game.js` (question phase, `enough`, `setDraft`, `draftOf`, `setQuestions`), `game/src/ui/app.js` (question routing: import, `questions` fetch, sheet branch, focus, Esc, resize guard while typing, desk button text), `game/src/ui/question.js`, `game/question.css` (+ one `<link>` last in `index.html`), `game/i18n/en.json`.
- `tools/build-book.mjs` (`buildQuestions()`), `tools/build-data.mjs` (writes `game/data/ch2/questions.json`, new generated file), `tools/stills.mjs` (`--only=questions`; port is the second argument: `node tools/stills.mjs <out> 5453 --only=questions`).
- `tests/questions.test.mjs`.

## Strings added (`en.json`)
`question.slip`, `question.no`, `question.stars`, `question.field`, `question.save`, `question.next`, `question.full`, `question.fullAria`, `question.related`, `question.open`. Locked `question.min` and `question.reveal` were already in the file and are used as given. Existing keys reused: `read.close`, `kp.points`, `kp.pointsAria`.

## Checks
- `tools/check.mjs`: 63 files, 0 failed. `ga spec-check --lint`: clean. `check-key-points.mjs`: 0 problems. `build-data.mjs`: 0 problems, only `questions.json` is new.
- Play check (Playwright, 1280x800, seeded save with S001-S074 done, `?hook=1`, `__abg.jump('S075')`): S075 paged (key points, book, 2 next taps, Done), 19 code points keeps Save off with `question.min` shown, 20 emoji enables Save, Q1-Q9 saved and each shows the book's answer, S083 Next ends on the `soon` card with `done` 83 and `answers` Q1-Q9, reopen S076 shows its text and the book's answer, re-save keeps points at 73, a related link opens S015 and its Done returns to S076 with the edited text, 0 console errors.
- Stills `qa/shots/spec6-questions/` at 390x844 and 1280x800: `q-open` (S075 key points), `q-q1-empty`, `q-q1-19`, `q-q1-saved`, `q-q1-reopen`. Fixed during the look: a global `.slip` class (messages bench) broke my layout, renamed to `.qslip`; the question text inherited a large h2 size; textarea made shorter so the related links come into view on desktop.

## Items for other owners
- Key-points worker: `keyPoints.answers` does not exist yet. `tools/check-key-points.mjs` and `tools/build-data.mjs` must emit `answers: {Q1: {points: [{text, lines}]}}` into `key-points.json` (the sheet reads `chapter.keyPoints.answers?.[id]?.points`, `text` only). Until then every answer opens on the full text.
- Lead / app owner: `main.js` and `ga-adapter.js` untouched. `mount()` calls `game.setQuestions()` itself; a failed `questions.json` fetch leaves the slip unreachable (desk button opens nothing), so the file must stay in the service worker precache (build lists real files, so it is included).
- `style.css` has a global `.slip` (bench slips); any later question class must not reuse it.
- Phone keyboard: the sheet scrolls and the `resize` redraw is skipped while the text area has focus; not tested with a real keyboard (needs a device). Save sits right under the text area, the Next button is a footer that only shows after a save.
- `state.intro` / reading `read.before` counter skip S075 (not in the first-leaflets list), so no "n left" line there.

## Open issues
- Review pass count: one `reviews[step]` per Next on a reopened question; a reopen closed through the rail counts nothing.
- A saved answer edited below 20 code points keeps the book's answer open and the old saved text; Save stays off until 20 again.
