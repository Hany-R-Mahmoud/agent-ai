# Third-Party and Owner Asset Notices

The MIT License in `LICENSE` covers the game's own code and the content written for the game (challenges, cases and rulings). It does not cover the book text, figures and reference answers (Apache-2.0, section 1), the artwork, illustrations, icons and screenshots (owner, all rights reserved, section 2), or the fonts and Temml (their own licences, section 3).

The owner-delivered artwork and landing images are held by the project owner, all rights reserved, and used in this game with the owner's permission (`scope: public` in `agent-book-game/game/assets/manifest.json` under `LicenseRef-Owner-Authorized`). That permission covers this game only; it is not a licence to reuse the artwork elsewhere. The book text and figures keep their upstream Apache-2.0 licence (section 1) and the fonts keep theirs (section 3).

## 1. Book Text, Reference Answers, and Chapter 2 Figures (`Apache-2.0`)

- **Work**: *AI Agent Book* — Chapter 2 ("Context Engineering"), Chapter 2 reference answers, and Figures `2-1` through `2-17`.
- **Author / Source**: Bojie Li (`https://github.com/bojieli/ai-agent-book/tree/2531d2b58129fb6d625ddcb6f924e068b8fcd076`, pinned commit `2531d2b58129fb6d625ddcb6f924e068b8fcd076`).
- **Upstream License**: Apache License 2.0 (full text shipped locally in `agent-book-game/game/LICENSE-book.txt`).
- **Local Modifications / Provenance**:
  - `agent-book-game/game/data/ch2/book/` & `questions.json`: Chapter 2 Markdown text and reference answers split/parsed into paged reading units and question answers with footnote/math markup cleaned for local static rendering.
  - `agent-book-game/game/assets/book/fig2-1.svg` .. `fig2-6.svg`, `fig2-8.svg` .. `fig2-17.svg` (16 files): copied unchanged from upstream Chapter 2 figures.
  - `agent-book-game/game/assets/book/fig2-7.webp` (1 file): converted and resized (`1600×2636`) from the upstream Chapter 2 figure (see `docs/worker-notes/book-build.md`).
  - `agent-book-game/game/assets/manifest.json` records every book figure (all chapters) as reused material: `kind: "reuse"`, `license: "Apache-2.0"`, `author: "Bojie Li"`, with the pinned source URL. The project owner holds no rights in these figures.
  - Key points are short summaries written from each chapter. Challenges, cases and rulings are new material based on the chapters. The playable Credits screen states these changes for each chapter.

### Chapter 1 and Chapter 3 figures (`Apache-2.0`)

- **Work**: *AI Agent Book* by Bojie Li, same source, pinned commit and Apache License 2.0 as above. Figure credit line shown in the reading pages and the playable Credits (from each chapter's `data/chN/build-checks.json` `figureCredit`): `Bojie Li, AI Agent book, Apache-2.0 (2531d2b58129fb6d625ddcb6f924e068b8fcd076)`.
- **Chapter 1 (7 figures)**: `agent-book-game/game/assets/book/ch1/fig1-1.svg` .. `fig1-6.svg` and `n8n-workflow-grayscale.svg`, taken from the upstream Chapter 1 figures.
- **Chapter 3 (15 figures)**: `agent-book-game/game/assets/book/ch3/fig3-1.svg` .. `fig3-15.svg`, taken from the upstream Chapter 3 figures.
- **Chapter 4 (4 figures)**: `agent-book-game/game/assets/book/ch4/fig4-1.svg` .. `fig4-4.svg`, taken from the upstream Chapter 4 figures.
- **Chapter 5 (11 figures)**: `agent-book-game/game/assets/book/ch5/fig5-1.svg` .. `fig5-11.svg`, taken from the upstream Chapter 5 figures.
- **Chapter 6 (15 figures)**: `agent-book-game/game/assets/book/ch6/fig6-1.svg` .. `fig6-15.svg`, taken from the upstream Chapter 6 figures.
- **Chapter 7 (10 figures)**: `agent-book-game/game/assets/book/ch7/fig7-1.svg` .. `fig7-10.svg`, taken from the upstream Chapter 7 figures.
- **Chapter 8 (18 figures)**: `agent-book-game/game/assets/book/ch8/fig8-1.svg` .. `fig8-18.svg`, taken from the upstream Chapter 8 figures.
- **Chapter 9 (5 figures)**: `agent-book-game/game/assets/book/ch9/fig9-1.svg` .. `fig9-5.svg`, taken from the upstream Chapter 9 figures.
- **Chapter 10 (11 figures)**: `agent-book-game/game/assets/book/ch10/fig10-1.svg` .. `fig10-11.svg`, taken from the upstream Chapter 10 figures.
- **Text**: `agent-book-game/game/data/ch1/book/`, `data/ch3/book/`, `data/ch4/book/`, `data/ch5/book/`, `data/ch6/book/`, `data/ch7/book/`, `data/ch8/book/`, `data/ch9/book/` and `data/ch10/book/` hold the chapter Markdown split into paged reading units, as for Chapter 2.

## 2. Owner-Delivered Game Artwork (`LicenseRef-Owner-Authorized`)

- **Files**: the room and key art in `agent-book-game/game/art/` (`area-ch1.webp` .. `area-ch10.webp`, `chapter-end.webp`, `clerk-directions.webp`, `clerk-reactions.webp`, `key-art.webp`) and the landing images in `agent-book-game/game/landing/img/`.
- **Provenance**: Drawn with an AI image tool by the project owner and delivered on `2026-12-11` and `2026-12-14`. The owner holds all rights; the game uses them with the owner's permission (`LicenseRef-Owner-Authorized`, `scope: "public"`).
- **Made from the landing images (2026-12-16, no new generation)**: `art/icon-192.png`, `art/icon-512.png`, `art/icon-maskable-512.png`, `art/apple-touch-icon.png` and `favicon.ico` crop the clerk's face from `landing/img/panel-face.webp`. `art/social.png` (1200x630) sets the title in IM Fell English beside `landing/img/panel-walk.webp`. The owner's rights apply to them as well.

## 3. Fonts and Typesetting

- **Outfit** (`agent-book-game/game/fonts/OFL-Outfit.txt`): SIL Open Font License 1.1 (`@fontsource/outfit` v5.2.8).
- **Plus Jakarta Sans** (`agent-book-game/game/fonts/OFL-PlusJakartaSans.txt`): SIL Open Font License 1.1 (`@fontsource/plus-jakarta-sans` v5.3.1).
- **Temml** (`agent-book-game/game/fonts/temml/LICENSE`): MIT License (Ron Kok, `temml` v0.14.1, MathML font/CSS).

The landing page and game share local Latin WOFF2 files in `agent-book-game/game/fonts/`.

- **IM Fell English**, regular and italic, from `@fontsource/im-fell-english` 5.3.1. The SIL Open Font License 1.1 is included in `OFL-IM-Fell-English.txt`.
- **Special Elite**, regular, from `@fontsource/special-elite` 5.3.1. Copyright (c) 2010 by Brian J. Bonislawsky DBA Astigmatic (AOETI). All rights reserved. The Apache License 2.0 is included in `Apache-2.0-Special-Elite.txt`.

## 4. Landing page comic

The layout and scroll choreography adapt [Inkwell Scroll Comic by Kedhareswer Naidu on 21st.dev](https://21st.dev/@kedhareswer/components/inkwell-scroll-comic) to static HTML, CSS and JavaScript. The component page lists the MIT License.

All six WebP illustrations in `agent-book-game/game/landing/img/` were generated for this project. The original component’s artwork is not included. See [the image prompts](docs/worker-notes/landing-inkwell.md).

### MIT License

Copyright (c) Kedhareswer Naidu

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
