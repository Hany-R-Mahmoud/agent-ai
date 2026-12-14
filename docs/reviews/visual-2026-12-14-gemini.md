# Visual Review: UI Components and Background Images

## 1. Verdict

**Replace the full-screen background-image system and remove room backdrops from play screens.** The current canvas backdrop (`stage.js`) washes 4:3 illustrations with a 50% cream scrim and a pulsing lamp gradient behind floating UI widgets, creating visual mud on desktop and arbitrary edge-crops on phone without helping navigation or learning. Across the 73 files in `agent-book-game/game/art/`, four incompatible art styles compete (flat geometric vector in Ch 2 / end cards, painterly ink in Ch 1, peach-sky stone halls in Ch 3–10 entrances, and tiny desks floating in empty purple/salmon voids in Ch 4–10 rooms). Keep illustrations strictly inside framed, non-overlapping cards (Title, Chapter Opening, Chapter End, and optional Room Opening thumbnails) using one unified flat-geometric style that matches `tokens.css`, and give all active work screens a clean `#FFFDF5` paper ground while fixing the clipped `Send` button on `1280×800` benches.

---

## 2. Findings

1. **Background stage creates noise behind play widgets and crops poorly on mobile**
   - **Area:** Background (`createStage`, `.room-stage`)
   - **Screen(s) & size:** Bench, Lab, Reading, Ruling, Question, Index (`1280×800` and `390×844`)
   - **What is wrong:** `stage.js` scales the 4:3 room image to `cover` the entire viewport, reduces saturation to `0.8`, paints a 50% `#FFFDF5` scrim, and animates a radial amber gradient on top. On `1280×800`, bright brass pipes, scales, and banners bleed directly behind floating hatch pills (`Hall map`, `Lamps`), pulling attention away from the Customer Slip. On `390×844`, `cover` crops off most of the room so only an unrecognizable corner (a giant lamp rim or table edge) sits behind the desk.
   - **Evidence:** `12-bench-ch1-1280.png`, `14-bench-ch7-1280.png`, `15-bench-ch10-1280.png`, `07-room-opening-ch3-390.png`, `18-lab-ch1-390.png`; `agent-book-game/game/src/ui/stage.js:84-136`.
   - **Severity:** High
   - **Fix:** Remove the full-screen `.room-stage` canvas behind Bench, Lab, Reading, Ruling, Question, Index, and Room-End screens. Use a solid `#FFFDF5` background (`#F8FAFC` or `#FEF9E7` subtle surface split if needed) and reserve art for framed cards only.

2. **Four conflicting art styles across chapters, with Ch 4–10 room art mostly empty void**
   - **Area:** Background & illustration assets (`game/art/`)
   - **Screen(s) & size:** Contact sheet, Title, Chapter Opening, Room Opening, Chapter End (`1280×800` and `390×844`)
   - **What is wrong:** Four different visual systems coexist: (a) flat bold-outline vector (`area-ch2.webp`, `key-art.webp`, `chapter-end.webp`, `part-*.webp`) that matches the UI tokens; (b) painterly textured ink (`area-ch1.webp`, `ch1-*.webp`, `world-map.webp`); (c) peach-sky stone halls (`area-ch3.webp`–`area-ch10.webp`) with wooden desk closeups (`ch3-*.webp`); and (d) tiny miniature desks centered in a vast blank `#351B4B` purple wall and flat orange-salmon floor (`ch4-*`–`ch10-*`). On Ch 6 and Ch 9 room openings, ~85% of the image card is blank wall and floor with a tiny desk in the middle.
   - **Evidence:** `00-art-contact-sheet.png`, `04-chapter-opening-ch1-1280.png`, `05-chapter-opening-ch5-1280.png`, `07-room-opening-ch3-1280.png`, `08-room-opening-ch6-1280.png`, `09-room-opening-ch9-1280.png`, `22-chapter-end-ch1-1280.png`; `agent-book-game/game/art/area-ch2.webp`, `area-ch1.webp`, `ch4-catalog.webp`, `ch10-archive.webp`.
   - **Severity:** High
   - **Fix:** Regenerate only the retained entrance/hero art in one consistent flat-geometric style matching `chapter-end.webp` and `area-ch2.webp`, and drop the 40+ per-room full-bleed backdrops.

3. **Bench `Send` button, hint bar, and card bottoms clip off-screen on `1280×800` and tall `390×844` benches**
   - **Area:** Bench layout (`.hatch`, `.desk.work-desk`, `.capsule`, `.lever`)
   - **Screen(s) & size:** Bench (`1280×800` all 4 shots; `390×844` Ch 4 and Ch 7)
   - **What is wrong:** On `1280×800`, `.bar` (46 px) + `.hatch` (`296px` in `tokens.css:61`) + `.rail` (62 px) leave only `396px` of height for `.desk.work-desk`. Because `.work-desk` stacks `.ticket` + `.capsule` + `.hint` + `.lever` (`Send`) inside a vertically scrolling container with `.capsule` set to `max-height: none` (`style.css:64`), the `Send` button, hint text, `Probe` button (Ch 10), and bottom callout tags (`hook`, `ribbon end` in Ch 1) are pushed below the fold and clipped out of view. The same happens on `390×844` for `skills` and `cache-cost-eval`.
   - **Evidence:** `12-bench-ch1-1280.png`, `13-bench-ch4-1280.png`, `14-bench-ch7-1280.png`, `15-bench-ch10-1280.png`, `13-bench-ch4-390.png`, `14-bench-ch7-390.png`; `agent-book-game/game/tokens.css:61`, `agent-book-game/game/style.css:55-96`.
   - **Severity:** High
   - **Fix:** Reduce desktop `.hatch` height from `296px` to `110–130px`, make `.capsule` the scrollable region (`flex: 1; min-height: 0; overflow-y: auto`), and pin `.hint` + `Send` as a non-scrolling action footer above `.rail` so `Send` is always visible on first paint.

4. **Giant grey `.capsule.empty` box and dimmed `.window` block sit behind modal sheets**
   - **Area:** Desk placeholder & dim backdrop (`.capsule.empty`, `.dim`, `.window`)
   - **Screen(s) & size:** Room Opening, Reading, Question (`1280×800`)
   - **What is wrong:** When a Reading, Question, or Room Opening sheet is displayed, `roomView()` still renders `.hatch` and `<div class="capsule empty">` (`app.js:358`) underneath `.dim` (`#1E293B73`). That produces a large flat `#9EA3AB` grey rectangle filling the lower half of the screen plus a second grey rectangle for `.window`, looking like an unfinished wireframe behind the white sheet.
   - **Evidence:** `07-room-opening-ch3-1280.png`, `08-room-opening-ch6-1280.png`, `09-room-opening-ch9-1280.png`, `10-reading-ch1-1280.png`, `11-reading-ch8-1280.png`, `19-question-ch1-1280.png`; `agent-book-game/game/src/ui/app.js:358`, `agent-book-game/game/style.css:16,98`.
   - **Severity:** High
   - **Fix:** Omit `.capsule.empty` (and `.hatch` when covered by a sheet, or keep a flat `#FFFDF5` canvas behind `.dim`) whenever `sheetOpen` or `openUi` is active.

5. **Hatch header scatters unanchored widgets (`.tube`, `.pipe`, `.lampcap`, `.hallmap`, `.pnote`) over art**
   - **Area:** Hatch header (`.hatch`)
   - **Screen(s) & size:** Bench, Ruling, Lab (`1280×800` and `390×844`)
   - **What is wrong:** On `1280×800`, `.tube` and `.pipe` form a giant purple-and-pink L-shaped shape at `left: 840px–1134px` (`style.css:36-38`) disconnected from any bench flow, with a lone unlabelled circle inside `.tube`. `.lampcap.l2` floats above `.lamps` with an empty gap where `.lampcap.l1` was removed (`style.css:40, 677`). `.hallmap` and `.pnote` float in the middle over background lines. On `390×844` (`12-bench-ch1-390.png`, `18-lab-ch1-390.png`), `.window` shrinks to `62×79px`, cramping the Clerk next to the mini `.tube` stub and `.hallmap` dots whose label is hidden (`style.css:461`). Additionally, `clerk-directions.webp` and `clerk-reactions.webp` have a blurry airbrushed fade at the shoulders that looks smudged inside the hard-bordered `.clerkrule` frame (`16-ruling-wrong-ch1-1280.png`).
   - **Evidence:** `12-bench-ch1-1280.png`, `16-ruling-wrong-ch1-1280.png`, `18-lab-ch1-1280.png`, `12-bench-ch1-390.png`, `18-lab-ch1-390.png`; `agent-book-game/game/style.css:28-50, 459-465, 674-680, 840-848`, `agent-book-game/game/art.css:51-56`.
   - **Severity:** High
   - **Fix:** Remove `.pipe` and `.tube`. Convert `.hatch` into a compact structured status row (framed Clerk portrait, Customer Slip, Lamps pill with inline tooltip/caption, Room progress) and give the Clerk sprite a clean flat cut at the collar/sill.

6. **Skills bench clips identifier text and drops mobile copy to `10px`**
   - **Area:** Bench plugins (`skills.css`, `messages`)
   - **Screen(s) & size:** Bench (`13-bench-ch4-1280.png`, `13-bench-ch4-390.png`, `12-bench-ch1-390.png`)
   - **What is wrong:** In `13-bench-ch4-390.png`, `.sk-row` forces an `88px` left column and 2-column `.sk-targets`, clipping `sk.intent.extract_text`, `sk.intent.deploy_service`, and `sk.intent.make_report` at card borders and dropping `.sk-tsub`/`.sk-isub` to `10px` (`skills.css:85-93`). `html2pptx.md` wraps mid-word as `html2ppt / x.md`. Even at `1280×800` (`13-bench-ch4-1280.png`), the 6-column skill shelf clips `sk.intent.extract_text` and `sk.intent.deploy_service` inside narrow tiles. In `12-bench-ch1-390.png`, `messages` adds 5 floating callout tags (`slip tag`, `pin ring`, `hook`, `ribbon end`, `gap`) around a cramped ribbon diagram.
   - **Evidence:** `13-bench-ch4-1280.png`, `13-bench-ch4-390.png`, `12-bench-ch1-390.png`; `agent-book-game/game/src/ui/benches/skills.css:85-93, 100-106`.
   - **Severity:** High
   - **Fix:** Stack `.sk-row` vertically on mobile (`390px`), limit `.sk-targets` to 1 column on phone and max 3 columns on desktop, raise minimum subtext size to `13px`, and wrap long dot-separated identifiers gracefully. In `messages` intro capsule, show at most 2–3 non-overlapping callouts or move legend into a single strip.

7. **Title screen places `.plate` over full-bleed `key-art` with an anonymous silhouette**
   - **Area:** Title screen (`.screen.title`, `key-art.webp`, `key-art-tall.webp`)
   - **Screen(s) & size:** Title (`1280×800` and `390×844`)
   - **What is wrong:** On `1280×800`, `key-art.webp` renders behind `.plate` with a `0.24` scrim (`stage.js:99`), so busy pipes and a blank counter rectangle sit around the card while a dark faceless profile silhouette occupies the window—contradicting the friendly chibi Clerk seen inside the game. On `390×844`, `key-art-tall.webp` fills the bottom 45% with solid cream below an abruptly cut windowsill. Also `02-title-ch5-1280.png` is visually identical to `01-title-plain-ch2-1280.png` (showing Chapter 2 copy and `key-art.webp`).
   - **Evidence:** `01-title-plain-ch2-1280.png`, `02-title-ch5-1280.png`, `01-title-plain-ch2-390.png`; `agent-book-game/game/art/key-art.webp`, `key-art-tall.webp`; `agent-book-game/game/src/ui/app.js:229-241`.
   - **Severity:** Medium
   - **Fix:** Present the title illustration in a bordered hero frame above/beside the title card on a plain `#FFFDF5` page, featuring the actual Clerk at the hatch instead of a dark silhouette, and retire `key-art-tall.webp`.

8. **Book Hall uses blurred `world-map.webp` behind solid violet tiles**
   - **Area:** Book Hall (`.book-hall-list`, `world-map.webp`)
   - **Screen(s) & size:** Hall (`03-hall-book-1280.png`, `03-hall-book-390.png`)
   - **What is wrong:** `world-map.webp` sits behind a `64%` cream overlay with `blur(2px)` (`hall.css:35-42`) and is 90% covered by 10 opaque violet chapter buttons. The blurred brass arches peeking through the `16px` gutters look like rendering artifacts rather than intentional art. On `390×844`, Chapter 7 is sliced mid-card at the bottom edge of the viewport without a scroll indicator.
   - **Evidence:** `03-hall-book-1280.png`, `03-hall-book-390.png`; `agent-book-game/game/hall.css:23-42`.
   - **Severity:** Medium
   - **Fix:** Remove `world-map.webp` from behind the grid; use a crisp `#FFFDF5` or `#EDE9FE` container with a `2px solid #1E293B` border, and display `world-map` (if kept) as a compact header banner above `"The Book"` or omit it.

9. **Ruling sheet offset leaves Customer Slip half-cropped and `More below` overlaps rule text**
   - **Area:** Ruling sheet (`.sheet.ruling`, `.morecue`)
   - **Screen(s) & size:** Ruling (`16-ruling-wrong-ch1-1280.png`, `17-ruling-right-ch4-1280.png`, `16-ruling-wrong-ch1-390.png`, `17-ruling-right-ch4-390.png`)
   - **What is wrong:** `.livebar .sheet.ruling` (`style.css:453`) is anchored at `left: 400px; top: 224px` on desktop, leaving half of the dimmed Customer Slip sticking out on the left mid-sentence (`"Is the conversion record ready for th..."`) and showing two Clerk portraits at once (dimmed in `.window`, active in `.clerkrule`). On `17-ruling-right-ch4-1280.png`, the `.morecue` pill (`More below ↓`) floats over the bottom line of `RULE C4-K15`, obscuring `"too large to browse."`.
   - **Evidence:** `16-ruling-wrong-ch1-1280.png`, `17-ruling-right-ch4-1280.png`, `16-ruling-wrong-ch1-390.png`, `17-ruling-right-ch4-390.png`; `agent-book-game/game/style.css:450-455, 634-636`.
   - **Severity:** Medium
   - **Fix:** Center `.sheet.ruling` cleanly like `.sheet.kp` so no half-cropped Customer Slip peeks from behind it, and give `.morecue` its own fixed-height bar (with bottom padding on `.page`) so it never overlaps text.

10. **7.1 MB art footprint precached in full by `sw.js` and warmed per chapter**
    - **Area:** Asset weight & loading (`game/art/`, `sw.js`, `app.js:53`)
    - **Screen(s) & size:** All screens / initial install
    - **What is wrong:** `agent-book-game/game/art/` contains 73 files totaling `7.1 MB`. `sw.js` precaches every WebP in `FILES` on install, and `app.js:53` calls `stage.warm()` for all room backdrops in the active chapter—downloading hundreds of kilobytes of room art that is mostly hidden behind scrims and cards.
    - **Evidence:** `agent-book-game/game/sw.js:6-40`, `agent-book-game/game/src/ui/app.js:53`, `du -sh agent-book-game/game/art` (`7.1M`, `73` files).
    - **Severity:** Medium
    - **Fix:** Eliminate the ~45 per-room backdrop images, keeping only ~14 core assets (<1.5 MB total), and lazy-load chapter opening art on demand instead of precaching every chapter image in `sw.js`.

11. **Room-end screen is a tiny box in an empty screen**
    - **Area:** Room complete (`.sheet.compact.opening.roomend`)
    - **Screen(s) & size:** Room-end (`21-room-end-ch1-1280.png`, `21-room-end-ch1-390.png`)
    - **What is wrong:** Displays only `"Intake Desk complete"` and a `"Continue"` button inside a small box on an otherwise empty `#FFFDF5` screen (`app.js:194-200`), with no room summary, earned stars/lamps, or preview of the next room.
    - **Evidence:** `21-room-end-ch1-1280.png`, `21-room-end-ch1-390.png`; `agent-book-game/game/src/ui/app.js:191-202`.
    - **Severity:** Medium
    - **Fix:** Add a brief room summary (points/stars earned in this room, lamps remaining, next room title) inside a standard `.stepcard`-width card.

12. **Step rail peeks behind wide modals and mobile top bar wraps room pills**
    - **Area:** Top bar (`.bar`) and Step rail (`.rail`)
    - **Screen(s) & size:** Reading, Question, Bench (`11-reading-ch8-1280.png`, `19-question-ch1-1280.png`, `12-bench-ch1-390.png`)
    - **What is wrong:** On `19-question-ch1-1280.png`, the `1080px`-wide Question sheet covers the middle of `.rail`, leaving `Leaflet 1` and `Index` sticking out awkwardly on either side. Long rooms (11–30 steps) pack a row of dashed grey step chips across the bottom even when locked. On `390×844` (`12-bench-ch1-390.png`), `.bar .where` wraps onto two lines (`"Loop / Workshop"`) and hides the word `"points"` next to `"0"` (`style.css:425`).
    - **Evidence:** `11-reading-ch8-1280.png`, `19-question-ch1-1280.png`, `12-bench-ch1-390.png`; `agent-book-game/game/style.css:424-429, 735-737`.
    - **Severity:** Medium
    - **Fix:** Hide `.rail` when an overlay sheet (`kp`, `book`, `qsheet`, `opening`) is open; keep `.bar .where` single-line with ellipsis on narrow phones and format points compactly as `0 pts`.

13. **Chapter Index duplicates top navigation and shows `Locked` on active room steps**
    - **Area:** Chapter index (`.sheet.index`) and modal header (`.sheet header`)
    - **Screen(s) & size:** Index (`20-index-ch1-1280.png`, `20-index-ch1-390.png`), Reading (`10-reading-ch1-390.png`)
    - **What is wrong:** On `1280×800`, `.sheet.index` sits at `top: 24px` directly under `.bar`, showing `Index` + `Book hall` in the top bar right above `Back` inside the sheet. Every step in `Loop Workshop` displays a dashed `Locked` badge even while `Bench 3` has the active pink outline (`20-index-ch1-1280.png`). On `390×844` (`10-reading-ch1-390.png`), the `×` close button crowds the top-right edge right beneath `Book hall`.
    - **Evidence:** `20-index-ch1-1280.png`, `20-index-ch1-390.png`, `10-reading-ch1-390.png`; `agent-book-game/game/style.css:159-162, 379-382`.
    - **Severity:** Low
    - **Fix:** Anchor `.sheet.index` below `.bar` (`top: calc(var(--bar-h) + 8px)`) and suppress duplicate `Index` button while open; clarify step state badges (`Current` instead of `Locked` on the active step).

---

## 3. What Works

- **Core design tokens (`tokens.css`):** Warm paper (`#FFFDF5`), slate ink (`#1E293B`), crisp `2px` outlines, hard offset shadows, and color-plus-label encoding (violet `#7C3AED`, amber `#FBBF24`, mint `#34D399`, pink `#F472B6`) produce strong contrast and clean visual hierarchy wherever art is kept out of the background.
- **Framed Chapter Complete layout (`22-chapter-end-ch1-1280.png`, `22-chapter-end-ch1-390.png`):** Placing `chapter-end.webp` in its own bordered left/top panel next to white typography on `#FFFDF5` shows the exact right relationship between illustration and UI.
- **Key Points Leaflet (`10-reading-ch1-1280.png`, `10-reading-ch1-390.png`) and Thought Question (`19-question-ch1-1280.png`, `19-question-ch1-390.png`):** Numbered pills, squiggle dividers, clear `Book` / `Next` buttons, and readable line lengths work well on both desktop and phone.
- **The Clerk mascot concept (`clerk-directions.webp`, `clerk-reactions.webp`):** Expressive, readable at small sizes, and responsive without idle animation loops.
- **Credits screen (`23-credits-ch1-1280.png`, `23-credits-ch1-390.png`):** Clean typography, clear license callout, and legible monospace metadata.

---

## 4. Proposed Visual Direction

### Placement rules per screen kind
- **Show framed illustrations on:**
  - **Title screen:** One framed `3:2` or `4:3` hero card above/beside the title plate on a plain `#FFFDF5` background. No scrim, no text overlaid on the art.
  - **Chapter Opening (`opening`):** Top `4:3` (desktop) / `16:10` (phone) framed image inside the centered opening card, separated from the text block by a `2px solid #1E293B` divider.
  - **Chapter Complete (`end`):** Existing split card (`endcard`) with framed `4:3` celebration art beside/above the summary.
  - **Optional Room Opening:** Either reuse the chapter's framed header thumbnail + an inline SVG room emblem, or show a tight `16:9` framed vignette of the room's prop (never full-screen).
- **Remove background images completely from:**
  - **Book Hall** (use clean `#FFFDF5` page + bordered `#F8FAFC` / `#EDE9FE` tray; optional small header emblem above `"The Book"`).
  - **Bench, Lab, Reading, Ruling, Question, Index, Room End, Credits:** Pure `#FFFDF5` paper canvas (optionally a `#FEF9E7` subtle desk band behind `.desk`). Zero behind-UI room illustrations, zero scrims, zero animated canvas glow, zero margin motes.

### Image style spec
- **Style:** Flat Geometric Storybook Vector (matching `area-ch2.webp`, `chapter-end.webp`, and `part-*.webp`).
- **Line & shading:** Uniform `3px–4px` dark slate (`#1E293B`) ink outlines, crisp rounded corners, flat two-tone cel fills with hard shadow shapes (no soft airbrushing, no watercolor grain, no photographic haze).
- **Subject & density:** Medium-close architectural views of a cozy brass-and-paper mail exchange counter, pneumatic tubes, shelves, and colored capsules—never tiny furniture stranded in an empty floor/wall void, and never ultra-dense wall-to-wall clutter.
- **Prohibitions:** Zero readable text, numbers, labels, or screen UI inside the art. Zero silhouettes where the Clerk should appear.

### Palette (hex, aligned with `tokens.css`)
- **Grounds & surfaces:** `#FFFDF5` (warm paper), `#FEF3C7` (lamp warm cream), `#F1F5F9` (cool slate tint)
- **Ink & architecture:** `#1E293B` (outlines & dark metal), `#475569` (stone/wood mid-shadow)
- **Brass & fittings:** `#FBBF24` (brass highlight), `#D97706` (brass shade)
- **Capsules, books & accents:** `#7C3AED` / `#EDE9FE` (violet), `#F472B6` / `#FCE7F3` (pink), `#34D399` / `#D1FAE5` (mint)

### Composition and safe areas
- Because images live strictly inside framed media containers (never behind UI controls or text), UI safe zones are unnecessary.
- Keep the primary subject (desk, mechanism, or Clerk) centered within the **middle 70% width × 75% height** of the canvas, with clean architectural framing (arches, pipes, shelves) near the outer 15% edges so the same image crops cleanly from `4:3` (desktop card) to `16:10` or `16:9` (compact mobile card).

### Sizes and asset count
- **Hero / Chapter Entrance images (11 total):** `1200×900` WebP (`4:3`, target `45–90 KB` each, lazy-loaded per chapter).
- **Chapter End (`1` image):** Keep existing `chapter-end.webp` (`1200×900` WebP).
- **Clerk mascot (`2` sprite sheets):** Keep `clerk-directions.webp` and `clerk-reactions.webp` (`768×768` WebP), updated with a clean solid edge at the shoulders instead of a soft airbrush fade.
- **Total art assets:** **14 WebP files (~1.2–1.5 MB total)** instead of 73 files (`7.1 MB`), eliminating the 40+ per-room backdrop images. (Rooms can be distinguished in Room Opening cards with lightweight inline SVG icons matching each room's tool.)

### Sample image prompts
1. **Title Hero (`key-art.webp`, `1200×900`):**
   > Flat geometric storybook illustration matching thick dark slate (`#1E293B`) vector outlines and flat two-tone cel shading on warm cream paper (`#FFFDF5`). Eye-level medium shot of a cheerful clerk with dark hair in a bun, yellow scarf, and violet jacket standing inside an arched brass mail-exchange hatch window. Smooth brass pneumatic tubes (`#FBBF24`) curve cleanly along the left and right walls carrying glowing mint (`#34D399`) and pink (`#F472B6`) capsules. Four neat stacks of colored leaflets rest on the counter in front of her. Crisp ink lines, no airbrush gradients, no blurry shadows, no readable text or letters.
2. **Chapter 4 Entrance (`area-ch4.webp`, `1200×900`):**
   > Flat geometric storybook illustration with uniform dark slate (`#1E293B`) outlines and flat cel shading, warm cream (`#FFFDF5`) and brass (`#FBBF24`) palette with violet (`#7C3AED`), mint (`#34D399`), and pink (`#F472B6`) accents. Medium-wide view of an arched tool annex inside a mail exchange: a central brass workbench fills the middle frame holding a brass loupe, coiled cable, and neatly organized colored tool bins in built-in wall cubbies behind it. Warm cream wall lighting, clear silhouette shapes, central subject within the middle 75% of the frame, no empty floor void, no readable text or numbers.
3. **Chapter 7 Entrance (`area-ch7.webp`, `1200×900`):**
   > Flat geometric storybook illustration with crisp dark slate (`#1E293B`) outlines and flat two-tone shading, matching `#FFFDF5` cream, `#FBBF24` brass, `#7C3AED` violet, `#34D399` mint, and `#F472B6` pink. Eye-level view of an inspection counter featuring a large brass balance scale weighing mint and pink capsules, beside tidy stacks of blank evaluation cards and three glowing amber indicator lamps above the arch. Balanced framing filling the canvas without empty voids, no soft textures, no readable text.

---

## 5. Component Changes (Priority Order)

1. **Make `Send` and bench controls always fit `1280×800` and `390×844` without clipping (`style.css`, `tokens.css`):** Shrink desktop `.hatch` to `110–130px`, make `.capsule` scroll internally (`flex: 1; min-height: 0; overflow-y: auto`), and pin `.hint` + `.lever` (`Send`) in a sticky bottom action row inside `.desk`.
2. **Remove `stage.js` full-screen canvas and `.capsule.empty` behind overlays (`app.js`, `style.css`):** Render clean `#FFFDF5` paper behind benches and overlays; omit `.capsule.empty` whenever a modal sheet (`opening`, `read`, `question`, `index`) is open.
3. **Simplify `.hatch` header (`app.js`, `style.css`, `art.css`):** Delete `.pipe` and `.tube`, place Clerk portrait + Customer Slip + Lamps + Room progress in one compact opaque band, and clean up the airbrushed shoulder edge on `clerk-*.webp`.
4. **Fix mobile & dense bench overflow (`skills.css`):** Stack `.sk-row` on `≤600px`, raise minimum text size from `10px` to `13px`, and prevent intent IDs from clipping against card borders.
5. **Center Ruling sheet and fix `.morecue` overlap (`style.css`):** Center `.sheet.ruling` horizontally/vertically like `.sheet.kp` and place `.morecue` in its own dedicated strip above `.controls`.
6. **Clean up Title, Book Hall, Room End, and Step Rail (`app.js`, `hall.css`, `style.css`):** Frame Title art outside `.plate`, remove blurred `world-map.webp` behind Book Hall tiles, enrich the Room End card with room summary details, hide `.rail` under full-height sheets, and keep `.bar .where` single-line on `390px`.
