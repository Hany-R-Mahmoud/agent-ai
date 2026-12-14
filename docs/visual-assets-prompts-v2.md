# Visual assets v2: twelve images in one style

Owner decision, 2026-12-14, after three independent reviews (`docs/reviews/visual-2026-12-14-summary.md`): room pictures leave the work screens. Pictures appear only inside framed cards: the title screen, each chapter's opening (also used for its room openings), and the chapter end. Twelve images replace the 73 old ones.

## How to make them

1. Make each image at **4:3**, at least **1200×900** (1536×1152 is fine).
2. For the title and chapter-end images, attach the Clerk reference so she looks the same as in the game: `agent-book-game/game/art/clerk-directions.webp` (and `cast-clerk.webp` for her jacket). For all twelve, you may attach `agent-book-game/game/art/chapter-end.webp` and `part-api.webp` as style references.
3. Each prompt below is complete: paste it as is.
4. Save as PNG with exactly these names and put all twelve in one zip:

| File | Where it shows |
|---|---|
| `title.png` | Title screen, beside the title card (desktop) or above it (phone) |
| `ch1.png` … `ch10.png` | Chapter opening card, and the room opening cards of that chapter |
| `chapter-end.png` | Chapter complete card |

I convert them to 1200×900 WebP and wire them in.

## Shared rules (already inside every prompt)

- Flat geometric storybook vector: thick dark slate outlines (`#1E293B`), flat two-tone fills, hard simple shadow shapes, no airbrush, no gradients, no grain, no photo haze.
- Palette: warm paper `#FFFDF5` ground, brass `#FBBF24` with shade `#D97706`, slate `#1E293B` / `#475569`, accents violet `#7C3AED`, pink `#F472B6`, mint `#34D399` and their pale tints (`#EDE9FE`, `#FCE7F3`, `#D1FAE5`). One accent leads in each chapter.
- One clear hero object, large: 45-65% of the frame width, inside the middle 70% of the width and 75% of the height. Keep 12% clear at every edge. The phone shows a 16:10 crop of the middle, so nothing important near the top or bottom edge.
- Calm: about half the picture is quiet paper-coloured space. No floor-and-wall split into two big colour bands, no empty void around a tiny object, no wall-to-wall clutter.
- No readable text, letters, numbers, logos or screens with content. No people except the Clerk, who appears only in the title and chapter-end images.
- Still scene. Nothing that looks like it is moving fast.

## Prompts

### `title.png`

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. A small arched brass mail hatch (brass #FBBF24, shade #D97706) seen straight on. Inside the window stands the Clerk from the reference image: a cheerful chibi woman with dark slate hair in a neat top bun, round peach face, dot eyes, small smile, mustard-yellow scarf, violet jacket over a white top; head and shoulders above the counter, looking at the viewer, one hand raised in a small wave. On the counter in front of her: a short stack of four flat leaflets in pink, violet, amber and mint, and one mint capsule resting in a small brass tray. One brass tube curves down from the top left into the hatch. Plain paper wall with a few small polka dots; no floor band. Hatch and Clerk fill about 55% of the width, centred, with calm paper space around. No text, letters or numbers anywhere.

### `ch1.png` — Getting Started with AI Agents (accent: mint)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: a brass intake counter with a closed loop of brass tube rising from it in a ring, like a small roller-coaster loop; three capsules (mint #34D399, violet #7C3AED, pink #F472B6) sit at evenly spaced points on the loop, and a small round brass lamp glows at the loop's centre. A small mint inbox tray sits on the counter. The counter and loop fill about 55% of the width, centred. Plain paper background with a faint pale-mint (#D1FAE5) rounded panel behind the counter. No people, no text, letters or numbers.

### `ch2.png` — Context Engineering (accent: violet)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: a wide brass sorting tray on short legs, shaped like a long open window frame, holding a neat row of blank cards of different heights (violet #7C3AED, pink #F472B6, amber #FBBF24, mint #34D399); a few cards wait outside the tray on the left, and a small brass drawer under the tray holds two saved cards. Above the tray, a tiny brass clip ring. Tray fills about 60% of the width, centred. Plain paper background with a faint pale-violet (#EDE9FE) rounded panel behind. No people, no text, letters or numbers.

### `ch3.png` — User Memory and Knowledge Base (accent: mint)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: a tall wooden card-catalogue cabinet with nine small brass-handled drawers; one drawer is pulled out showing blank index cards with a mint tab. Beside it on the floor, a small brass lockbox with a keyhole, and on top of the cabinet a small brass magnifier resting on one card. Cabinet fills about 45% of the width, slightly left of centre, lockbox to its right. Plain paper background with a faint pale-mint (#D1FAE5) rounded panel behind. No people, no text, letters or numbers.

### `ch4.png` — Tools (accent: amber)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: a brass pegboard with six simple tools hanging in a tidy grid (wrench, small hammer, pliers, screwdriver, ruler, brush), above a short workbench with an open amber toolbox; one tool lies on the bench with a blank mint tag tied to it. Pegboard and bench fill about 60% of the width, centred. Plain paper background with a faint pale-amber (#FEF3C7) rounded panel behind. No people, no text, letters or numbers.

### `ch5.png` — Coding Agents and General-Purpose Agents (accent: violet)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: an old brass typewriter-style terminal on a desk, with a paper strip coming out of it covered in short blank violet and mint bars (like lines of code, no letters); beside it a round brass test stamp and a small wooden sandbox crate with a lid. Desk fills about 60% of the width, centred. Plain paper background with a faint pale-violet (#EDE9FE) rounded panel behind. No people, no text, letters or numbers.

### `ch6.png` — Interaction: Observation and Action Spaces (accent: pink)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: a small brass switchboard with six round sockets and three plugged cords in pink, violet and mint; on its left a brass voice horn (like a gramophone bell), on its right a small blank screen frame showing only a pointer arrow, and in front a little brass robot arm holding a pink capsule. Group fills about 60% of the width, centred. Plain paper background with a faint pale-pink (#FCE7F3) rounded panel behind. No people, no text, letters or numbers.

### `ch7.png` — Evaluating Agents (accent: mint)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: an inspection counter with a large brass balance scale, a mint capsule on one pan and a pink capsule on the other, nearly level; beside it a small stack of blank cards, the top one with three tick marks and one cross in a column (marks only, no letters), and a brass magnifier. Counter and scale fill about 55% of the width, centred. Plain paper background with a faint pale-mint (#D1FAE5) rounded panel behind. No people, no text, letters or numbers.

### `ch8.png` — Model Post-Training (accent: amber)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: a small practice yard: a round target board with concentric amber and paper rings on a stand, a capsule stuck near its centre; beside it a brass bell on a post with three small amber star tokens on a tray below it, and a short wooden lectern with an open blank book. Group fills about 60% of the width, centred. Plain paper background with a faint pale-amber (#FEF3C7) rounded panel behind. No people, no text, letters or numbers.

### `ch9.png` — Continual Evolution of Agents (accent: mint)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: a wooden shelf with three brass pots in a row, each holding the same plant at a larger stage (a sprout, a small plant, a plant with a pink flower); in front of the pots, an open blank notebook and a small brass gear. Shelf fills about 60% of the width, centred. Plain paper background with a faint pale-mint (#D1FAE5) rounded panel behind. No people, no text, letters or numbers.

### `ch10.png` — Multi-Agent Collaboration (accent: pink)

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. Hero object: three small brass desks in a triangle, each with a round lamp of a different colour (pink, violet, mint), joined by brass tubes that meet at a central round brass hub; capsules in matching colours travel along the tubes toward the hub. Group fills about 65% of the width, centred. Plain paper background with a faint pale-pink (#FCE7F3) rounded panel behind. No people, no text, letters or numbers.

### `chapter-end.png`

Flat geometric storybook vector illustration, 4:3. Thick dark slate outlines (#1E293B), flat two-tone fills, hard simple shadows, no gradients or texture, on warm paper #FFFDF5. The Clerk from the reference image: a cheerful chibi woman with dark slate hair in a neat top bun, round peach face, dot eyes, a big happy smile, mustard-yellow scarf, violet jacket over a white top; shown from the waist up behind a brass counter, both hands holding up a large round brass medal with a star shape on it. On the counter: a neat stack of leaflets in pink, violet, amber and mint, and three capsules lying in a row. A few small paper confetti shapes (circles and triangles in the accent colours) around her, sparse. Clerk and counter fill about 55% of the width, centred. Plain paper background. No other people, no text, letters or numbers.
