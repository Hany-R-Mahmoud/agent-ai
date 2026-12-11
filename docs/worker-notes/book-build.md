# book-build (Spec 1a, book pipeline)

Status: done. `node tools/build-data.mjs` exits 0, 0 problems, 42 unit files + `footnotes.json` + `index.json` in `agent-book-game/game/data/ch2/book/`. `node tools/check.mjs` clean. `tests/book.test.mjs` written, not run (brief).

## Versions (devDependencies, exact)
- `markdown-it` 15.0.3
- `temml` 0.14.1

Install note: `package.json` has `game-anything` as `file:.ga-tmp/install/<hash>.tgz`, and the worktree had no `.ga-tmp`. I copied that one tgz from BF into `WT/.ga-tmp/install/` (git-ignored) so `npm install --prefix WT` could run. WT now has its own git-ignored `node_modules/` (game-anything, markdown-it, temml); other packages (Playwright) still resolve from BF.

## Counts
42 units, 340 blocks: 256 `p`, 49 `li`, 16 `code`, 17 `figure`, 1 `table`, 1 `math` (display), 0 `h`. 87 blocks carry `quote:true`. 30 footnote refs (all 30 notes are referenced). 19 inline formulas plus 1 display (all `<math>`, none on lines 716, 726, 876, 912). Generated book folder is 284 KB.

## Block html shapes (for the renderer, Spec 1b)
Every `html` is one complete element, never inner HTML only (the greybox used inner HTML; real units do not).
- `p`: `<p>…</p>`.
- `li`: a one-item list so the marker and the number survive: `<ul><li>…</li></ul>` or `<ol start="n"><li>…</li></ol>` (no `start` when 1). One block per list item (R14 spirit: the pager can split a list between items).
- `code`: `<pre><code class="language-x">escaped</code></pre>` (no class when the fence has no language).
- `table`: `<table>…</table>` as markdown-it renders it (no `style=`, the book table has no alignment).
- `figure`: `<figure><img src="assets/book/<file>" width height alt="<caption>" loading="lazy"><figcaption><caption></figcaption></figure>`; block also has `w`, `h`. Caption is the book's "Figure 2-n: …" text. `fig2-7` points at `fig2-7.webp`.
- `math`: Temml `<math display="block" class="tml-display">…</math>`.
- Inline math: `<math>…</math>` inside the paragraph. Footnote ref: `<sup class="fn" data-fn="<id>"></sup>` (empty, the pager numbers it per page).
- Block `notes`: footnote ids in order of first appearance in that block, de-duplicated.
- `index.json` `figures` lists asset file names (`fig2-7.webp`), `notes` the unit's ids in order, de-duplicated.
- The unit's own heading line is not a block (the first line of every unit range is its heading); `h` blocks exist in the code but none occur.

## Decisions
- Footnote refs, `$` math and `$$` display math are custom markdown-it rules in `tools/build-book.mjs` (no plugin). `$$` is only supported as its own three-line block (the book's only form).
- Temml adds `style="display:block math;"` to display math. The build removes it (R17). Chromium's default stylesheet for `math[display="block"]` and `math.tml-display { display: block }` in `Temml-Local.css` give the same layout.
- Image width and height: SVG `viewBox`, or WebP header parsed in JS (VP8, VP8L, VP8X). `fig2-7.webp` is 1600 x 2636 (141 KB), made with `cwebp -resize 1600 0`.
- Figure copy and Temml copy are by hand (the script only checks the files). I used one `cp` with several sources for the 14 remaining SVGs and one for the two Temml files, not one `cp` per file, to stay inside the step budget.
- `build-data.mjs`: the book problems are merged into the key-points `problems` list; nothing is written when the list is not empty.

## Tall blocks to expect (pager frames)
- Code: lines 271-370 (98 lines, one block), 109-155 (45 lines), 197-231 (33), 161-189 (27), 677-696 (18).
- Table: lines 474-478 (3 columns, 5 rows; wide text cells at 390 px).
- Figures: fig2-7 (1600 x 2636, portrait), fig2-12 (900 x 932), fig2-17 (900 x 850), fig2-1 (900 x 841), fig2-13 and fig2-14 (790 high), fig2-15 (770), fig2-11 (760).
- Several long single paragraphs (for example 971 with 8 formulas) may need the sentence split.

## Open issues
- Math base font: `Temml-Local.css` uses system math fonts (Cambria Math, STIX Two Math, Noto Sans Math) plus `Temml.woff2`. The npm package ships no Latin Modern woff2, so formula height can differ per machine (R16). If page counts must be stable, the lead needs one math font (for example STIX Two Math, OFL) shipped under `game/fonts/`.
- `Temml-Local.css` has `mask-image: url("data:image/svg+xml,...")` for arrows. The planned CSP `img-src 'self' data:` allows it; if `data:` is ever dropped, extensible arrows (`\xrightarrow`) would lose their head. The chapter's formulas use none.
- Temml sets `class="mathcal"` on `\mathcal` letters; the CSS file covers it.
- `fig2-1.svg` already existed in `assets/book/` and is identical to the book copy.
- Not done / out of scope: `game/assets/manifest.json` rows for the 17 figures (R18, "book content, not art"); nothing in `game/src`, CSS or `index.html` loads the new files yet (Spec 1b).
