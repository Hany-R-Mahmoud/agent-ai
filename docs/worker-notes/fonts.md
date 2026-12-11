# Fonts worker notes

Task: bundle Outfit and Plus Jakarta Sans in the game (owner decision O-3).

## Packages (npm, downloaded with `npm pack`, not installed; `package.json` and lock file untouched)
- `@fontsource/outfit` 5.3.1
- `@fontsource/plus-jakarta-sans` 5.3.1
- Tarballs and extracted copies: `.ga-tmp/fonts-dl/` (git-ignored scratch).

## Files in `agent-book-game/game/fonts/`
Latin subset, normal style, woff2 only.

| File | Bytes |
|------|-------|
| outfit-latin-700-normal.woff2 | 14060 |
| outfit-latin-800-normal.woff2 | 14048 |
| plus-jakarta-sans-latin-400-normal.woff2 | 11816 |
| plus-jakarta-sans-latin-500-normal.woff2 | 12312 |
| plus-jakarta-sans-latin-600-normal.woff2 | 12188 |
| plus-jakarta-sans-latin-700-normal.woff2 | 12244 |
| fonts.css | 2352 |
| OFL-Outfit.txt | 4387 |
| OFL-PlusJakartaSans.txt | 4534 |

Font files total 76668 bytes (about 75 KB), well under the 250 KB budget.

## Weights chosen
The Playful Geometric prompt names Outfit 700 and 800 for headings and Plus Jakarta Sans 400 and 500 for body. It also uses bold (700) on button text and bold labels, so Plus Jakarta Sans 700 is included. Plus Jakarta Sans 600 is not named in the prompt; it is included because the brief expected it (about 12 KB). Outfit 500 and italics are not used, so not shipped.

## Licences
Both packages' `LICENSE` files contain the full SIL Open Font License 1.1 text (93 lines each, with the project copyright line on top). Copied as `OFL-Outfit.txt` and `OFL-PlusJakartaSans.txt`.

## fonts.css
One `@font-face` per file, `font-display: swap`, relative `url("./<file>.woff2") format("woff2")`, no network URLs. The per-weight CSS in the 5.3.1 packages has no `unicode-range`, so the `latin` range is taken from each package's `unicode.json` (identical in both packages) and written on every face.

Link it from the page with `<link rel="stylesheet" href="./fonts/fonts.css">` (path relative to `game/`), or `@import`.

## CSS font stacks for the restyle worker
- Headings: `"Outfit", system-ui, sans-serif` (weights 700, 800)
- Body: `"Plus Jakarta Sans", system-ui, sans-serif` (weights 400, 500, 600, 700)

## Open issues
- Not checked in a browser (brief forbids it); file paths and CSS syntax were not rendered.
- The game's build or serve step must copy or serve `game/fonts/` next to the page. Nothing else under `game/` was edited, so no page links `fonts.css` yet.
