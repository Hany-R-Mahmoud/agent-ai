# pager (Spec 1b, reading sheet pager)

Status: done for the four checked units. `node tools/check-pages.mjs --units intro,implementing-the-agent-s-core-loop-in-code,kv-cache-friendly-context-design,context-putting-model-capability-to-work-on-a-specific-task --sizes 390x844,1280x800` passes (8 runs, 0 problems); `node tools/check.mjs` clean (22 files). Not run on all 42 units (P4).

## Files
- `agent-book-game/game/src/book/pager.js`: pure `pack(pieces, {boxH, gap, noteBase, noteH, split})` and `sentenceCuts(text, blocked)`. Self-test of both at the top of `tools/check-pages.mjs`.
- `agent-book-game/game/src/ui/reading.js`: rewritten full-text view (key-points view unchanged). `agent-book-game/game/book.css` (new) and two `<link>` lines in `index.html` (`fonts/temml/Temml-Local.css`, `book.css`; the book worker shipped no `temml.css`).
- `tests/e2e/fixtures/reader.html` + `reader.js`: dev page, `?unit=<id>[&page=n][&block=n][&jump=<line>]`. Viewport is the page box (set it in the browser); there is no `w=` parameter.
- `tools/check-pages.mjs`: own static server (default port 5416), writes `docs/verify/pages.md`. Stills: `agent-book-game/qa/shots/pager/`.

## Contract
- `readingSheet(game, unit, {room, points, jump, notes, onClose})` returns the sheet element; it also carries `.el` (itself) and `.layout` because `app.js` reads `reader.el` and `reader.layout()`.
- After each page render: `game.atBlock?.(firstBlockOnPage)`. Open position: `jump` (first layout only) > the page on show (re-layout) > `game.state.page` when the box is unchanged since the last paint of this game and unit (the app rebuilds the sheet on every `emit`) > `game.state.block` (fresh open, resume) > `state.page`. The "last paint" memory is a module `WeakMap` keyed by `game`.
- `notes`: id -> html (`data/ch2/book/footnotes.json`). Refs whose id has no note are left empty and not counted.
- Sheet gets class `.sheet.book` (full text) or `.sheet.kp` (key points). Phone sheet is 91% high like the key points.

## Behaviour
- Pieces: title, then one per block. `p` and `li` may split at a sentence end (`. ? !` + space + capital, not in code, links, math, `<pre>`, not after e.g./vs./etc., single letters); the tail of a list item has no marker (`.cont`). Largest head that fits is taken.
- Notes: numbered per page in order of first ref; note area costs `noteBase + sum(noteH)` per page; tap on a number opens the note in a popover (Esc or outside tap closes).
- Frames (`tabindex=0`, `role=region`, label): code, table, formula, and any block alone and taller than the page (`.blk.tall`, shrinks to the page, scrolls inside, `overscroll-behavior: contain`). A figure gets an explicit pixel size (page width, page height minus caption, gap, padding), so it always fits and never scrolls; tap or Enter opens the lightbox (`<dialog>`, Esc or X, focus returns to the image).
- Keys: ArrowLeft/Right turn pages from anywhere in the open sheet except a focused frame that can scroll sideways; Esc closes (first the note popover). Swipe: touch and pen only (a mouse drag selects text), not when it starts in a scrolling frame. Re-page on any change of the page box (ResizeObserver) keeping the page of the first block.
- The leaflet label uses `game.state.step` (lead note after the seq-play merge); the fixture takes `?step=`, default S001.
- Tick dots show only up to 5 pages (more would collide with the buttons at 390 px).

## Measured (this machine, macOS, Chromium via Playwright, system math fonts; they can differ elsewhere)
| unit | 390x844 | 1280x800 | tall (alone, scrolls in frame) |
| --- | --- | --- | --- |
| intro | 2 | 2 | none (figure on its own page, fits) |
| implementing-the-agent-s-core-loop-in-code | 5 | 5 | code 271-370 |
| kv-cache-friendly-context-design | 16 | 11 | none: table 474-478 fits; fig2-7 is scaled to the page (about 300 px wide on desktop), full size in the lightbox |
| context-putting-model-capability-to-work-on-a-specific-task | 7 | 5 | none (display math fits) |
Characters per line on desktop: 71-72 (phone 40-41). Full table with splits and notes: `docs/verify/pages.md`.

## Strings needed in `i18n/en.json` (the fixture supplies them; until added, labels show the key)
`read.code` "Code", `read.table` "Table", `read.formula` "Formula", `read.frame` "Scrolling text", `read.zoom` "Open full size: {caption}", `read.notes` "Notes", `read.note` "Note {n}". Existing and used: `read.next`, `read.back`, `read.done`, `read.page`, `read.close`, `read.leaflet`, `kp.*`.

## Open issues / not verified
- `game.js` (not mine) stores `at: {step, block: s.page}`; it must store `state.block` from `atBlock` for R22 resume. `seq-play` must pass `notes`.
- Not run: 390x664, 844x390, 360x640 (landscape CSS added, untested); real touch devices and Safari (swipe tested with synthetic touch pointer events); the note popover and the lightbox were not exercised by `check-pages` (code written, no automated check).
- Math base font differs per machine (R16), so page counts of units with formulas can differ.
- Long pages of a single short paragraph before a tall code frame leave white space by design (a tall block sits alone).
- `check-pages` needs Playwright from `BF/node_modules` (resolved by parent directories).
