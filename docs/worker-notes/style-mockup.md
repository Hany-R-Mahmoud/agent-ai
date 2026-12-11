# Style mock-up worker notes (OWNER GATE 2)

Status: done. Six stills rendered and looked at; `target-set.json` lists the two bench stills.

## Files
- `agent-book-game/production/mockup/`: `style.css` (shared), `bench.html`, `reading.html` (iframes `bench.html` under a dim layer, then the sheet), `title.html`, `render.mjs`.
- Re-render: `node agent-book-game/production/mockup/render.mjs [bench|reading|title]` from the build folder. Device scale 1, viewport exact, prints scroll overflow, off-screen elements and text under 14 px (all empty).
- `agent-book-game/production/evidence/`: `style-{bench,reading,title}-{1280x800,390x844}-en.png`, `target-set.json`.
- Checkpoint flags (`npx ga checkpoint agent-book-game style --help`): `--target-set`, `--still`, `--revision`, `--verdict`, `--note`, `--json`. Server not started (lead does).

## Look
- Pack `ink-and-paper` tokens kept: surface `#f5e6c5`, ink `#2e3532`, accent `#9e3b2b`, mid `#798d7a`, night `#353d35`, ground `#d9c296`; 3px 3px offset shadow, double left rule, fibre stripe texture, button radius 2/5/1/3.
- Added: brass `#b8862b` (dark `#6f4d12`, light `#e8c273`), amber warm slip `#f0c46a`, cold blue-grey `#aebcc4`, lamplight `#ffd27a`, deep night `#1d231f`, label ink `#5a4f38` (6.4:1 on cream).
- Type: pack names Cormorant Garamond 600 (CDN only). Mock-up uses the local serif stack (Iowan Old Style, Palatino, Georgia) at weight 600, italic for the title and labels; mono (ui-monospace) for tool names, ids and JSON. The shipped game must bundle the font locally (pack asset `display.woff2`).
- Warm amber = done rail tags and the Clerk's pile on the sill. Cold blue-grey = rail tags not yet reached. Cold mark on a capsule is not shown (no wrong send yet in this still).

## Data used (real)
- Bench: case `msg-ok-before-second-call` shape (system, user, assistant with `get_current_time` call_abc123 and `get_weather` call_def456, two tool results `{"datetime": "2025-09-13T05:18:47"}` and `{"temperature": 13.2}`). Ask line from the case: "Is this message list ready to send for the next model call?" The 13.2 degrees balloon is a post-send result, not shown in the pre-send still.
- Rail: Tube Room in book order (S007 after S006, the owner did not pick the override): S003 to S006 read and done, S007 next and glowing, S008 R, S009 B, S010 R cold, S011 L dimmed dashed (lab). Phone folds the four done tags into one "4 done" tile so every tag keeps 44 px.
- Reading: `data/book/chapter2.md` lines 1-5 (S001) heading and paragraph exactly as written (straight quotes kept). Figure 2-1 is the content of page 2, so page 1 shows heading and paragraph only; no figure drawn.

## Grey slots (owner images, deferred D-1)
`cast-clerk.webp` (900x1200 shape, inside the hatch window), `key-art.webp` (1600x1200, 4:3, desktop title), `key-art-tall.webp` (1080x1920, 9:16, phone title). Plain grey `#a8a8a8` with file name, pixel size and "owner image, not yet sent". Nothing drawn, no Clerk figure. Slot sizes come from `PROGRESS.md` D-1.

## Open issues
- Title: the key-art slot is shown whole (contain), so desktop has 107 px dark side bands and phone has the title plate below the 9:16 rectangle. Real art may be placed with cover; the lead or owner can ask for that.
- Test lane drawer, lens tab, hall map (shown as eight dark lamps on desktop only) and cold mark are not in the mock-up.
- The reading still sits over the bench still; the sheet runs under the rail on desktop by design (sheet is `100dvh` less 48 px).
