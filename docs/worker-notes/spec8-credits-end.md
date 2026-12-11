# spec8-credits-end (Spec 8a)

## Done
- `game/src/ui/credits.js` (new): full page `main.screen.credits > article.sheet.credits`. Book title and author, link to the repo at the pinned commit (`COMMIT`, `REPO` exported), commit id, "Licensed under the Apache License 2.0", the statement of changes, the licence text in a scrolling `pre` (fetched from `LICENSE-book.txt`, 8 s timeout, cached; a failed fetch shows a note and the file link stays), links to both OFL texts, Game-Anything (MIT). Back and Escape call `onClose`.
- `game/src/ui/chapter-end.js` (new): `main.screen.end`: `art/chapter-end.webp` (1200x900, `chapter.alt`), `chapter.title`, `chapter.lead` (73), points (`points.of`), lab badges from `badges()` (or `chapter.noBadges`), `chapter.more`, buttons Index and Credits.
- `game/end.css` (new, linked after `offline.css`): reduced motion honoured (the card pop-in only under `no-preference`).
- `game/LICENSE-book.txt`: exact copy of `data/book/LICENSE-book.txt`.
- `game/src/ui/app.js`: imports; `creditsOpen` + `showCredits`; `render()` shows Credits or the end scene as a whole page (end scene = phase `soon` and `chapterComplete` and the index not open, so closing the index returns to it); title Credits pill (`.credbtn`, top right); a Credits pill appended to the index's `.pacts` row (the "menu": the top bar has only the Index button, and the index already holds Export and Import); `card()` no longer uses `chapter.more` (the end scene shows it).
- `game/i18n/en.json`: `credits.*` and `chapter.*` added (`credits.title`, `chapter.more` unchanged).
- `vercel.json` (WT root): framework null, outputDirectory `agent-book-game/game`, `git.deploymentEnabled` `{"*": false, "main": true}`. Nothing else, no deploy.
- `tools/stills.mjs`: `--only=end` (6 stills x 2 sizes).
- `tests/credits.test.mjs`: statement exact, licence equals the book's, commit matches `data/labs.json`, `vercel.json`, key coverage. Written, not run.

## Checks
- `node tools/check.mjs`: 72 files, 0 failed. `npx ga spec-check ... --lint`: contract well formed.
- Play check `BF/.logs/spec8-credits-end-playcheck.mjs` (port 5458, fresh profile, 1280x800, `?hook=1`): 29 checks pass, no console errors. Credits from the title and from the index (licence text loads and scrolls, link ends in the pinned commit, statement exact, targets >= 44 px, Back and Escape return); `finishAll()` shows the end scene (image, `64 of 73 points`, badges, `chapter.more`), Credits and Back return to it, the index opens from it and Escape returns to the scene.
- Stills (12) in `BF/agent-book-game/qa/shots/spec8-credits-end/style-end-*`; looked at 5 (credits 1280, licence 390, complete 1280 and 390, title 390). No overlap or clipping found.

## For other owners (exact changes)
1. `tools/build-sw.mjs` line 22: add `|| n === 'LICENSE-book.txt'` to the top-level filter, and `tests/offline.test.mjs` line 26 add `'LICENSE-book.txt'` to the list; then run `node tools/build-sw.mjs`. Needed anyway for `end.css`, `credits.js`, `chapter-end.js` and the new i18n strings, and so the licence panel works offline.
2. PLAN section 6 lists security headers in `vercel.json` (CSP, nosniff, Referrer-Policy, content types). The brief says "nothing else", so they are not in the file. Add them in a later pass if wanted.
3. The index "menu" item is appended from `app.js` into `.pacts` (owned by `progress-view.js`); if `index-view.js` ever rebuilds that row, move the Credits pill there.

## Open
- `64 of 73 points` after `finishAll()` is by design (it sets no answers); a real full play with the 9 answers reaches 73.
- The Credits page redraws (scroll resets) if the window is resized while it is open.
- Not checked: Credits in the 390x844 title still beyond one look, and a real play-through to the last step (only `finishAll()`).
