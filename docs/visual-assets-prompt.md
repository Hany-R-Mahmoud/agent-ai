# The Clerk's Hatch — visual assets prompt (build copy, stage 2)

Build copy of the package's `visual-assets-prompt.md`, written 2026-12-11 after OWNER GATES 1–3. The package file is not edited. The owner makes every image with their own image tool from the prompts below. The build never draws, generates, crops or downloads a picture; until an image arrives its place shows a plain grey shape (deferred blocker D-1).

## Stages
1. Done: the manifest (package file).
2. **Now:** the art direction for the whole set and the prompt for `key-art.webp` only. The owner makes it and approves it.
3. After the key art is approved: `cast-clerk.webp`, the icons and `key-art-tall.webp`; then `area-ch2.webp`; then the seven part images; then `social.png`. One group at a time.

## Manifest
The package's table, plus the slot the approved concept added (`docs/concept.md` section 8).

| File | Purpose | Size | Display rule |
|---|---|---|---|
| `icon-512.png` / `icon-192.png` / `icon-maskable-512.png` | App icon for install and the browser tab | 512×512 / 192×192 / 512×512 | maskable: keep the mark inside the central 80% |
| `key-art.webp` | Title screen, desktop | 1600×1200 | behind the title; the title card covers the lower 40% |
| `key-art-tall.webp` | Title screen, phone | 1080×1920 | same scene recomposed for portrait |
| `cast-clerk.webp` | The Clerk behind the hatch, on every bench | 900×1200, transparent | added by the concept; reactions are motion on this one image |
| `area-ch2.webp` | The Chapter 2 area of the world | 1600×1200 | map or scene behind the area's steps |
| `part-api.webp` | Part 1: how agents call models | 1200×900 | opens the part, about 40% of the screen height on a phone |
| `part-cache.webp` | Part 2: KV cache-friendly context | 1200×900 | as above |
| `part-prompts.webp` | Part 3: prompt engineering and injection | 1200×900 | as above |
| `part-skills.webp` | Part 4: dynamic prompts and Skills | 1200×900 | as above |
| `part-status.webp` | Part 5: the agent status bar | 1200×900 | as above |
| `part-compression.webp` | Part 6: compression and sub-agents | 1200×900 | as above |
| `chapter-end.webp` | Chapter 2 complete scene | 1200×900 | end scene with the achievement |
| `social.png` | Share image, only if the owner publishes later | 1200×630 | link previews |

## Art direction (every image)
The world is the Night Exchange, an underground post office for messages, and Chapter 2 is its Sorting Hall. The player is the Dispatcher, who is never shown. Behind the Hatch sits the Clerk, who reads only what drops into the capsule. The owner chose the Playful Geometric look at GATE 3: the hall is a bright, cheerful place, not a dark one. Night shows only through a small window or a sky shape, never as a dark scene.

- **Drawing style:** flat 2D vector illustration built from simple geometric shapes (circles, arches, pills, rounded rectangles, triangles). Even, thick, dark slate outlines on every shape. Hard offset shadows: solid slate, no blur, shifted down and right. No gradients, no glow, no photo texture, no 3D render.
- **Colours:** cream `#FFFDF5` background, slate `#1E293B` outlines and shadows, violet `#8B5CF6`, pink `#F472B6`, amber `#FBBF24`, mint `#34D399`, and white. Light tints of these are fine; no other hues.
- **Fills:** flat colour, with polka dots or diagonal stripes as the only patterns.
- **Things in the world:** pneumatic tubes are amber pipes with round joints; capsules are pill shapes; message slips are small rounded rectangles in mint, amber, violet and pink; the Hatch is an arched window with a sill; lamps are round with a hard ring.
- **The Clerk:** a calm adult. In the key art he is only a simple silhouette behind the hatch glass: no face detail. His full design comes with `cast-clerk.webp` in stage 3.
- **Never:** readable text, letters, numbers, logos, brand marks or real product names; the book's figures redrawn; a dark or gloomy scene; clutter in the area the title card covers.

## Prompt: `key-art.webp` (title screen, desktop)
Size 1600×1200 (4:3). The game shows it at the top of the title screen, and a white title card covers its lower 40%. The dispatcher's assets step crops from the centre to 4:3, so keep the subject centred.

Paste into your image tool:

```text
Flat 2D vector illustration in a playful geometric style, 4:3 landscape. A cheerful underground post office hall, seen head-on from the dispatcher's desk. In the upper centre, a large arched hatch window with a thick sill; behind its frosted glass, the simple dark silhouette of a calm clerk sitting at a desk, no face details. A pill-shaped message capsule flies through the air toward the hatch, trailing two short motion lines. Amber pneumatic tubes with round joints curve along both walls and into the ceiling. Small rounded-rectangle message slips in mint, amber, violet and pink rest in a neat stack on the sill. One small round window high on the left shows a violet night sky with three simple star shapes. Background is cream with a light polka-dot pattern on the back wall. Every shape has a thick, even, dark slate outline and a hard offset shadow, solid with no blur, shifted down and to the right. Colour palette only: cream #FFFDF5, slate #1E293B, violet #8B5CF6, pink #F472B6, amber #FBBF24, mint #34D399, white. Flat colours, no gradients. Bright, friendly and tidy. The lower 40 percent of the image is a plain cream floor and the front edge of the desk with only large simple shapes and no detail. Main subject in the upper 60 percent, centred.
```

Avoid (paste as a negative prompt if your tool has one):

```text
text, letters, words, numbers, signage, logos, watermark, signature, brand names, photo, photorealistic, 3D render, gradient, glow, blur, soft shadow, dark scene, gloomy, night interior, grain, texture, clutter in the lower part, cropped hatch, extra characters, face details on the clerk
```

### Check before you send it
1. Size 1600×1200, or larger at 4:3.
2. No readable text, letters or numbers anywhere, even fake ones.
3. The hatch, the clerk's silhouette and the flying capsule all sit in the upper 60% and are not cut off.
4. The lower 40% is calm: floor and desk edge only.
5. Only the palette colours; outlines and hard shadows on every shape.

### How to send it
1. Save it as a PNG or WebP named `key-art` in any folder you like (for example the package folder, where the dispatcher looks first).
2. In the dispatcher session, run `/orchestrator-workflow assets agent-book-game` and give that folder. It checks the size, crops from the centre to 4:3, converts it into the build's `assets/` folder and hands it to the lead.
3. Approve it, or ask for a change, before the stage 3 prompts are written.

## Notes for the dispatcher
- `cast-clerk.webp` is not in the package's manifest; the approved concept added it (GATE 1, kept by default). Add it to the package table after the run, so `owf.py assets-scan` can map it.
- The package's stage 2 asked for key art "at night" with "the lower third kept dark for the title" (concept section 8). The owner's GATE 3 decision O-2 (bright, light background) replaces that: night is a small sky window, and the lower 40% is calm cream because the title card covers it.
