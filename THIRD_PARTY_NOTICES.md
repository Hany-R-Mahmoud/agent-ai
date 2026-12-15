# Third-Party and Owner Asset Notices

This workspace is currently prepared for **private review/staging** (`scope: private` in `agent-book-game/game/assets/manifest.json` under `LicenseRef-Owner-Authorized`); it does not grant public redistribution rights for owner-delivered artwork.

## 1. Book Text, Reference Answers, and Chapter 2 Figures (`Apache-2.0`)

- **Work**: *AI Agent Book* — Chapter 2 ("Context Engineering"), Chapter 2 reference answers, and Figures `2-1` through `2-17`.
- **Author / Source**: Bojie Li (`https://github.com/bojieli/ai-agent-book/tree/2531d2b58129fb6d625ddcb6f924e068b8fcd076`, pinned commit `2531d2b58129fb6d625ddcb6f924e068b8fcd076`).
- **Upstream License**: Apache License 2.0 (full text shipped locally in `agent-book-game/game/LICENSE-book.txt`).
- **Local Modifications / Provenance**:
  - `agent-book-game/game/data/ch2/book/` & `questions.json`: Chapter 2 Markdown text and reference answers split/parsed into paged reading units and question answers with footnote/math markup cleaned for local static rendering.
  - `agent-book-game/game/assets/book/fig2-1.svg` .. `fig2-6.svg`, `fig2-8.svg` .. `fig2-17.svg` (16 files): copied unchanged from upstream Chapter 2 figures.
  - `agent-book-game/game/assets/book/fig2-7.webp` (1 file): converted and resized (`1600×2636`) from the upstream Chapter 2 figure (see `docs/worker-notes/book-build.md`).
  - Per Gate 4 owner authorization (`agent-book-game/requirements.json` R19 and `docs/gate4-feedback.md`), `agent-book-game/game/assets/manifest.json` tracks all 17 files under `LicenseRef-Owner-Authorized` (`holder: "Project owner"`, `scope: "private"`) while preserving upstream Apache-2.0 attribution and source pointers here and in `credits.js`.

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

- **Files**: All 15 files in `agent-book-game/game/art/` (`area-ch2.webp`, `cast-clerk.webp`, `chapter-end.webp`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `key-art.webp`, `key-art-tall.webp`, `part-api.webp`, `part-cache.webp`, `part-compression.webp`, `part-prompts.webp`, `part-skills.webp`, `part-status.webp`, `social.png`).
- **Provenance**: Generated via an AI agent by the project owner, delivered on `2026-12-11`, and kept as delivered under `LicenseRef-Owner-Authorized` (`scope: "private"`).

## 3. Fonts and Typesetting

- **Outfit** (`agent-book-game/game/fonts/OFL-Outfit.txt`): SIL Open Font License 1.1 (`@fontsource/outfit` v5.2.8).
- **Plus Jakarta Sans** (`agent-book-game/game/fonts/OFL-PlusJakartaSans.txt`): SIL Open Font License 1.1 (`@fontsource/plus-jakarta-sans` v5.3.1).
- **Temml** (`agent-book-game/game/fonts/temml/LICENSE`): MIT License (Ron Kok, `temml` v0.14.1, MathML font/CSS).

The landing page serves Latin WOFF2 files locally from `agent-book-game/game/landing/fonts/`.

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
