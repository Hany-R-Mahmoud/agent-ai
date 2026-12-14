# Visual v3 Plan (Gemini)

Plan only. Keeps all `data/*/book/` text untouched, shares one UI across all ten chapters, uses CSS classes / CSSOM only (no inline `style` attributes, no `Element.animate()`, no `rAF` loops), and keeps every control reachable at `1280×800` and `390×844`.

---

## 1. Top bar

- **Decision:** Do it — **demote passive status items out of heavy shadowed pills; compact mobile nav buttons to icons + accessible labels so `.where` gets ~170 px on a single 44 px row.**
- **Concrete change:**
  - `agent-book-game/game/src/ui/app.js` (`bar()`): keep all 7 DOM nodes and class names (`.bar h1`, `.where`, `.famtag`, `.pts`, `.hbtns`, `.pausebtn`, `.idxbtn`, `.hallbtn`, `[data-ga-ui="pause"]`). Add `aria-label` on `.pausebtn` (`t('ui.pause')`), `.idxbtn` (`t('index.open')`), and `.hallbtn` (`t('hall.back')`) and wrap button text inside `<span class="blbl">` (plus compact inline `<svg>` glyphs for Pause `⏸`, Index `≡`, Hall `⌂` hidden on `≥ 601px`).
  - `agent-book-game/game/style.css` & `flat.css`:
    - Give `.bar` a quiet header surface: `background: var(--bg); border-bottom: var(--bw) solid var(--line-soft); padding: 0 18px;`.
    - Remove pill border/shadow/violet fill from `.bar h1`: `background: none; border: 0; box-shadow: none; padding: 0; color: var(--fg); font-size: var(--fs-md);`.
    - Soften passive readouts: `.bar .where` uses `background: var(--amber-tint); box-shadow: none; border: var(--bw) solid var(--fg);` (single warm location badge). `.famtag` and `.pts` drop `box-shadow` and use `border-color: var(--line-soft); background: var(--muted);` (`.pts.full` and `.revtag` keep semantic `--mint`). Only `.hbtns .pill` (`Pause`, `Index`, `Book hall`) retain `--fg` borders + `--shadow-sm`.
    - At `@media (max-width: 600px)`: hide `.pausebtn .blbl` and `.idxbtn .blbl` visually (showing 44×44 px icon buttons, `padding: 0; width: var(--tap);`), shorten `.hallbtn` visible label to `"Hall"` (via `span.blbl-short` or icon+`"Hall"`, keeping `aria-label="Book hall"`), and drop `.pts` border to plain bold `0 pts`. At `390 px`, `374 - (44 + 44 + 72 + 44 + 16) ≈ 154–170 px` remains for `.bar .where` (`min-width: 0; flex: 0 1 auto; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`) — enough for full room names like `Async Task Desk` and `Tool Shelf` on one line without touching `--bar-h: 44px`.
- **Tests / selectors affected:** None broken. Preserves `.bar .where`, `.bar .pts b`, `.pausebtn`, `.idxbtn`, `.hallbtn`, `[data-ga-ui="pause"]`, and `getByRole('button', { name: 'Book hall', exact: true })` in `tests/e2e/j11-book-hall.test.mjs:115` via `aria-label`.
- **Effort & risk:** **S** / **Low** (verify button accessible names in `j11-book-hall.test.mjs` and desktop `18px` minimum text in `style.css:627`).

## 2. Clerk shoulders

- **Decision:** Do it — **image edit (re-export `clerk-directions.webp` and `clerk-reactions.webp` cleanly from the source PNGs), plus minor `art.css` seat alignment.**
- **Why not CSS mask or redraw:** Inspecting the source PNGs (`directions.png`, `reactions.png`, `1024×1024` RGBA) shows they already have crisp `#1E293B` ink outlines and a hard, clean horizontal shoulder cut—no airbrush exists in the PNGs. The soft white-out fade was added during the PNG→WebP step. A CSS mask cannot erase the semi-transparent white fringe baked into the WebP pixels (visible over `--pink-tint`/`--mint-tint` in `.clerkrule`), and redrawing wastes effort when the source art already matches flat geometric style.
- **Concrete change:**
  - Re-encode `agent-book-game/game/art/clerk-directions.webp` and `clerk-reactions.webp` (`1080×1080` or `1024×1024`, transparent background, lossless/near-lossless WebP) directly from `directions.png` and `reactions.png` with zero bottom alpha-feathering (trim any 1 px bottom fringe so the jacket/shirt edge ends cleanly on solid pigment).
  - `agent-book-game/game/art.css`: change `.cwin .clerk.mascot` to `height: 104%; bottom: -4%;` (`width: 100%; height: auto; bottom: -4%;` on `≤ 600px`) and `.clerkrule .clerk.mascot` to `width: 104%; bottom: -4%;` so the crisp flat cut sits just below the `2px` sill (even under the `-4deg` wrong-ruling tilt) without hiding her scarf.
- **Tests / selectors affected:** None. Keeps `.mascot`, `.mascot-dir`, `.mascot-rx`, `.cwin .clerk`, `.clerkrule .clerk`, `[data-ga-art-actor="clerk"]`, and `mascot.js` intact.
- **Effort & risk:** **S** / **Low**.

## 3. Message bench part tags

- **Decision:** Do it — **replace `drawParts` floating `.ptag` bubbles with a quiet single-line inline legend strip (`.parts-key`) inside `.capsule`, shown only on `caseIdx === 0` before the player's first completed move (`!moved`).**
- **Why:** `Slip N`, `pin`, and `End` are already text-labelled on the controls; only `hook` and `ribbon end` lack text. Even non-overlapping `.ptag` bubbles add `108px` of dead padding (`flat.css:120`) on desktop and crowd the right-hand ribbon gutter on `390×844`.
- **Concrete change:**
  - `agent-book-game/game/src/ui/benches/messages.js`: remove `drawParts(desk)` and its call in `after()`. Compute `const showKey = intro && !moved;` (`caseIdx === 0 && !moved && !s.review`). When `showKey` is true, prepend `div.parts-key` (`aria-hidden="true"`) inside `.capsule` above `.slips`, rendering 5 tiny inline swatches + labels (`t('bench.part.slip')`, `t('bench.part.pin')`, `t('bench.part.hook')`, `t('bench.part.ribbon')`, `t('bench.part.gap')`) and a small dismiss button (`×`) or auto-dismiss on first `wire`/`move`/`pin` (`moved = true`).
  - `agent-book-game/game/style.css` & `flat.css`: delete `.capsule.intro` extra vertical padding (`padding-top: 48px; padding-bottom: 60px;` in `flat.css:120`), `.parts`, and `.ptag*` (`style.css:544-552, 567-568, 652`). Add `.parts-key { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding: 6px 10px; margin-bottom: 10px; background: var(--white); border: var(--bw) solid var(--line-soft); border-radius: var(--r-sm); font-size: var(--fs-xs); font-weight: 700; }` with 14 px CSS swatches matching `.grab`, `.pinicon`, `.hook .knob`, `.ribbon .knob`, and `.endspot`.
- **Tests / selectors affected:** None (`ptag`, `parts`, and `drawParts` are absent from `tests/` and `tools/`).
- **Effort & risk:** **S** / **Low**.

## 4. Chapter accent colour

- **Decision:** **Don't do it.** Keep `#FFFDF5` (`--bg`) as the single shared ground across all ten chapters.
- **Why:** In `tokens.css`, the four accent hues carry strict semantic meaning on every work screen (`--violet-deep` = primary action/active step, `--mint` = system/done/win, `--amber` = user/lamps/probe, `--pink` = tool/wrong/here). Tinting work screens per chapter (10 colours or cycling the 4 hues) either clashes with semantic feedback (`mood-wrong` pink vs Ch 6 pink, `mood-win` mint vs Ch 1/3/7/9 mint) or forces 6 off-palette colours into `tokens.css`. Chapters already have distinct visual identity via their framed `area-ch1..ch10.webp` illustrations (`docs/visual-assets-prompts-v2.md`) and Book Hall numbers.
- **Tests / selectors affected:** None.
- **Effort & risk:** **S** (zero work) / **None**.

## 5. Room icons

- **Decision:** Do it — **add a small shared inline-SVG motif set (~14 geometric icons in code) shown on Room Opening cards and Chapter Index room headers.**
- **Why:** In v2, every room in a chapter shares the same `area-chN.webp` image, so 4–8 room openings per chapter look alike. Owner-drawing 54 bespoke room icons breaks the 14-image budget; 54 unique SVGs are hard to tell apart at 24 px. Fourteen crisp `#1E293B` `2px`-stroke `24×24` motifs in one JS helper cover all 54 rooms with zero new image files.
- **Concrete change:**
  - Create `agent-book-game/game/src/ui/room-icons.js`: export `roomIcon(key)` returning one of 14 inline `<svg viewBox="0 0 24 24" class="ricon" aria-hidden="true">` glyphs (`desk`, `loop`, `tube`, `shelf`, `vault`, `wrench`, `scale`, `mic`, `screen`, `bot`, `bell`, `plant`, `mesh`, `book`), with `desk` fallback.
  - `content/rooms.json` & `content/ch*/rooms.json`: add `"icon": "<motif>"` to each of the 54 rooms (carried through `tools/build-data.mjs` into `data/*/rooms.json`, or kept as a pure `ROOM_ICON` lookup table in `room-icons.js` if avoiding content JSON edits).
  - `agent-book-game/game/src/ui/room-open.js`: render `roomIcon(room.icon ?? room.id)` inside `.opentext .eyebrow` (`display: inline-flex; align-items: center; gap: 6px;`) before `"Room"`.
  - `agent-book-game/game/src/ui/index-view.js`: render `roomIcon(...)` inside `.iroom-head` next to `.iroom-name` (do not place in `.bar .where` so mobile room names keep full width).
- **Tests / selectors affected:** None (additive `aria-hidden="true"` `<svg.ricon>`).
- **Effort & risk:** **M** / **Low**.

## 6. Ruling card

- **Decision:** **Keep `.sheet.ruling` centered (do NOT convert to a side/bottom sheet), reorder content to verdict → case fault → rule → compact penalty note, and remove the duplicate `.clerkrule` portrait.**
- **Why:** Side sheets do not fit at `390×844`, and bottom sheets crush multi-bullet rules (`RULE C6-K19`) or collide with 8-slip `messages` and 5-bin `sort-bins` benches while `.desk` is `inert` anyway. Keeping `.sheet.ruling` below `.band` lets the player see the live Clerk reaction and burnt lamp in `.cwin` / `.blamps` (removing `.clerkrule` eliminates the double Clerk and widens the header/verdict column). Reordering fixes the current wall of 5-line penalty prose pushing the actual mistake and rule below the fold.
- **Concrete change:**
  - `agent-book-game/game/src/ui/app.js` (`rulingSheet()`):
    1. Omit `h('figure.clerkrule...')` (`.band .cwin` directly above already holds `mood-win`/`mood-wrong` and `data-ga-art-actor="clerk"`).
    2. Keep `h2` (`ruling.right` / `ruling.wrong`).
    3. Keep `.verdict` to **1 line**: on win, keep exact `"Stars for this capsule: {n}. This bench is filed: +1 point."` (required by `reading-r1.test.mjs:131`); on wrong, replace the long `ruling.burn` + `ruling.cold` block with a concise status line `"Wrong Send: {n} of {total} lamps lit."` (+ `"Cold room: −1 starting lamp."` badge when cold).
    4. Render `ul.effects` (what in the case was wrong) immediately below `.verdict`.
    5. Render `section.rules` / `section.book` next.
    6. Place the full penalty explanation (`t('ruling.burn')` + `t('ruling.cold')`) as a quiet `p.rpenalty` (`color: var(--fg-soft); font-size: var(--fs-sm);`) below `section.rules` on wrong Sends.
  - `agent-book-game/game/art.css` & `style.css`: make `.sheet.ruling .page` single-column (`grid-template-columns: minmax(0, 1fr);`) and keep `.morecue` in its dedicated non-overlapping strip (`flat.css:117`).
- **Tests / selectors affected:** `tests/e2e/reading-r1.test.mjs:126-135` checks `.sheet.ruling .verdict` on **win** (`/^Stars for this capsule: 3\. This bench is filed: \+1 point\.$/`), `.sheet.ruling .page`, `.morecue`, and `[data-ga-action="continue"]` — all preserved. `tests/e2e/j1-first-two-minutes.test.mjs:97` checks `article.rule h3` — preserved.
- **Effort & risk:** **S** / **Low**.

## 7. Step rail

- **Decision:** **Keep `.rail` as a solid reserved-space footer (`--rail-h`) and stop overlay sheets (`kp`, `book`, `qsheet`, `ruling`, `index`) above `--rail-h` instead of overlapping `.rail` or replacing it with a progress bar.**
- **Why:** Replacing `.rail` with a progress bar breaks `tests/e2e/reading-r1.test.mjs:34-75` (queries `.rail .tag:not([hidden])` and `.rail-nav.prev`) and `j1-first-two-minutes.test.mjs:87` (`.rail .tag.done`). Hiding `.rail` when `.sheet.kp` is open breaks `tests/e2e/j11-book-hall.test.mjs:100` (asserts `.rail .tag.done` count while `S002` `.sheet.kp` is open!). The visual bug in v2 (`19-question-ch1-1280.png`, `1280x800-C4-S003-wrong.png`) is solely caused by `.sheet` extending into the bottom `62px` over `.rail` so chips peek out on either side.
- **Concrete change:**
  - `agent-book-game/game/src/ui/app.js` (`rail()`): optionally omit `.tag.idx` on desktop too (since `.bar .idxbtn` is always present) to give step chips more room without paging; keep `.rail`, `.rail-nav`, and all `.tag.*` chips rendered in the DOM.
  - `agent-book-game/game/style.css` & `flat.css`:
    - Keep `.rail { flex: none; height: var(--rail-h); background: var(--bg); border-top: var(--bw) solid var(--line-soft); }` (`52px` on `≤ 600px`).
    - Cap all non-opening sheets above `.rail`:
      - `.sheet` (`style.css:150`) & `.livebar .sheet` (`style.css:423`): `top: calc(var(--bar-h) + var(--bw) + 8px); height: calc(100dvh - var(--bar-h) - var(--bw) - var(--rail-h) - 16px);`
      - `.livebar .sheet.kp` (`style.css:685`) & `@media (max-width: 600px) .sheet.kp` (`style.css:781`): `max-height: calc(100dvh - var(--bar-h) - var(--bw) - var(--rail-h) - 16px);` (and `height: auto;` or capped above `--rail-h` on phone).
      - `.livebar .sheet.ruling` (`flat.css:76-78`): `max-height: calc(100dvh - var(--bar-h) - var(--bw) - var(--band-h) - var(--rail-h) - 16px);`
      - `.sheet.index` (`style.css:360, 411`): `top: calc(var(--bar-h) + 8px); height: calc(100dvh - var(--bar-h) - var(--rail-h) - 16px);`
- **Tests / selectors affected:** Zero broken tests (`reading-r1.test.mjs`, `j1-first-two-minutes.test.mjs`, `j11-book-hall.test.mjs` all pass). Check `reading-r1.test.mjs` overflow scroll cue on `S001` at `390×844` and `320×640` after trimming `52px` off `.sheet.kp` max-height.
- **Effort & risk:** **S** / **Low**.

---

## Order of work

1. **Item 2 (Clerk shoulders):** Re-export `clerk-directions.webp` and `clerk-reactions.webp` from source PNGs + `art.css` seat offset.
2. **Item 7 (Step rail) + Item 1 (Top bar):** Update `.bar` pill/icon styles and constrain `.sheet` / `.ruling` / `.kp` / `.index` heights above `--rail-h`.
3. **Item 6 (Ruling card):** Reorder `rulingSheet()`, drop `.clerkrule`, add compact `.verdict` + `p.rpenalty`.
4. **Item 3 (Message bench part tags):** Replace `drawParts()` with static `.parts-key` strip on `intro && !moved`.
5. **Item 5 (Room icons):** Add `src/ui/room-icons.js` (14 inline SVGs) and wire into `room-open.js` + `index-view.js`.
6. **Item 4 (Chapter accent colour):** Skip (no code change).
7. Run `node tools/build-sw.mjs`, `node tools/check.mjs`, `node --test tests/*.test.mjs`, and E2E journeys (`reading-r1`, `j1`, `j9`, `j11`) plus `play-chapter.mjs` on `ch4` and `ch6`.

## Owner decisions / art needed

- **New owner-drawn images needed:** **None (0).** Item 2 re-exports from existing source PNGs (`directions.png`, `reactions.png`), Item 5 uses 14 inline SVGs in code, and Item 4 is skipped.
- **Owner sign-off only:** Confirm skipping per-chapter tinting (Item 4) and removing the duplicate `.clerkrule` portrait inside `.sheet.ruling` (Item 6).
