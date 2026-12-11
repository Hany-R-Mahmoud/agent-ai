# spec6-labs (Spec 6b: the lab cards)

Status: done, checks clean. Not committed. `tests/labs.test.mjs` written, not run (R43).

## Files
- `agent-book-game/game/src/ui/lab-card.js` (new): `labCard(game, st, stars)` and `loadLabStars()`. The lab block of `card()` in `app.js` is now one line (`return labCard(game, st, labStars)`) plus the import and a top-level `await loadLabStars()`; nothing else in `app.js` changed.
- `agent-book-game/game/lab.css` (new) and one `<link>` after `offline.css` in `index.html`.
- `content/lab-stars.json` (new): `{"2-1": {"stars": 1, "line": 434}, ...}`; `tools/build-data.mjs` (lab part) checks it against `data/book/chapter2.md` (the line must be that lab's `> **Experiment 2-1 ★...:` line with the same number of stars; exit 1 and no files otherwise) and writes `game/data/ch2/lab-stars.json`. `data/labs.json` and `build-chapter.mjs` are untouched.
- `game/i18n/en.json`: `lab.*` keys. `tools/stills.mjs`: `--only=labs`. `tests/labs.test.mjs`.

## Card
Lab title, "Book rating" with the book's stars (text stars like the question slip, `role=img`, "Book rating: n of 3 stars"; these are the book's difficulty marks, not earned stars), the note, a badge row, then Open lab (new tab, `rel="noopener"`, `aria-label` "Open lab {id} in a new tab"), I ran it (toggle, `aria-pressed`, saved in `labs`) and Next. Lab 2-7 (`url` null): no link, note `lab.nocode`, mark reads "I did it". The mark goes through the existing `mark` move in `game.js`: it writes `labs` only, `done` and points stay the same; the badge ("Badge earned") shows while marked. After the mark the card is redrawn, so `lab-card.js` puts focus back on the mark button.
Stars from the book (all 10 found, none missing): 2-1 1, 2-2 1, 2-3 2, 2-4 2, 2-5 2, 2-6 2, 2-7 2, 2-8 2, 2-9 2, 2-10 3 (book lines 434, 470, 564, 744, 778, 858, 868, 894, 975, 1044).
Placement: no change needed. Steps S011, S013, S018, S039, S042, S051, S052, S055, S060, S067 already follow the read step whose book lines hold the experiment (checked against `coverage-map.json` order and the lines; `tests/labs.test.mjs` repeats the check). S051 and S052 (2-6, 2-7) sit in a row behind S050.

## Checks
- `tools/check.mjs`: 71 files, 0 failed. `ga spec-check --lint`: clean. `node tools/build-data.mjs`: 0 problems, only the new `lab-stars.json` appeared in `game/data/ch2/`.
- Play check (Playwright, 390x844, `?hook=1`, scratch save): S011 card has the pinned link (`.../tree/2531d2b.../chapter2/local_llm_serving`, `target=_blank`, `rel=noopener`); I ran it -> `labs=["S011"]`, badge shown, points 0 -> 0, `done` unchanged; second tap clears it; Next leaves the card (a lab is not done); S052: no link, note shown. No console or page errors.
- Stills `qa/shots/spec6-labs/` (`node tools/stills.mjs <out> 5455 --only=labs`): S011, S011 marked, S052, S052 marked, S067 at 390x844 and 1280x800 (10 files). First pass clipped the card at 1280x800 (desk is about 330 px tall; a 3-line title pushed the buttons under the rail): fixed with a wider card (`min(760px, 100%)`), a 26 px title and the badge on the stars row. Phone: the longest title with the badge fits above the rail.

## For other owners
- Rebuild `game/sw.js` after merge (`node tools/build-sw.mjs`): new files `lab.css`, `src/ui/lab-card.js`, `data/ch2/lab-stars.json` join the precache list.
- Lab step opens leave focus on the page body (no `.sheet` on a card, `render()` in `app.js` focuses only sheet controls). Not changed (outside my lines); the fix is a `.stepcard .fwd` fallback in the focus line of `render()`.

## Strings added (en.json)
`lab.nocode`, `lab.rating`, `lab.stars`, `lab.markNo`, `lab.badge`, `lab.linkAria`; changed `lab.note` (adds "gives no points") and `lab.continue` ("Continue" -> "Next", under eight letters). `lab.link` and `lab.mark` unchanged.

## Open issues
- None known. The 10 labs share the card; labs 2-2 and 2-8 point at the same folder (`attention_visualization`), as in `data/labs.json`.
