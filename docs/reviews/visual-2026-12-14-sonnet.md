# Visual review (sonnet), 2026-12-14

Method: read INDEX.md, the art contact sheet and about 20 of the 1280 and 390 screenshots. I did not run the game. File sizes and `src/ui/stage.js` were checked in the code. Not viewed: the other 390 shots, hall at 390, reading ch8 at 1280, bench ch4/ch7/ch10 at 390.

## 1. Verdict

Replace the system, keep the art style for a few screens. Room backdrops sit behind play screens as a half-hidden, grey-washed smear. They are too faint to enjoy and too busy to ignore. Where text sits on a plain card (chapter-end, reading on phone, credits) they are already gone, and nothing is lost. Images should appear in framed windows on entrance and end screens. During reading, benches and rulings the background should be a flat palette colour with at most one tiny motif.

## 2. Findings

1. **Backdrop behind play screens (bench, ruling, lab, question; 1280).** Room art is washed to a muddy grey-brown by the dim layer and scrim (`stage.js:99`, alpha 0.5), then overlaid by the Clerk window, the lamp bar, pink rail and the Hall map. The art is still readable as shapes (brass pipes, scale, shelves), so it adds noise without adding meaning. Evidence: 12-bench-ch1-1280, 14-bench-ch7-1280, 15-bench-ch10-1280, 18-lab-ch1-1280. Severity: high. Fix: stop painting room art behind the play layer; use the flat or two-tone palette in section 4.
2. **Art shows through and fights the play card (bench ch1, 1280).** The loop-workshop art has high-contrast brass curves and a dark rail right behind the slip cards, hint pill and lamp area. The pale-yellow wash makes the brass look like dirt on the cards' background. Evidence: 12-bench-ch1-1280, 16-ruling-wrong-ch1-1280 (art visible between the ruling card and Clerk). Severity: high. Fix: as above.
3. **Hard horizon split on dark-room art.** Ch4, ch7, ch10 rooms have a purple wall and an orange floor, so the bench screen splits into a grey-purple top and a salmon bottom at about y=440, cutting right across the bench panel. It looks like a rendering bug and the bench's own white card sits half on each colour. Evidence: 13-bench-ch4-1280, 14-bench-ch7-1280, 15-bench-ch10-1280 (the sheet shows ch4 to ch10 rooms share the dark-purple plus orange-floor layout). Severity: high. Fix: no horizon bands behind play screens.
4. **Art style is inconsistent across the set.** Ch1 rooms (intake, loop, review, routes, safety) and ch3 are detailed painted scenes with strong brass and teal. Ch10, ch8, ch9, ch6 and ch7 rooms are tiny object cut-outs on flat purple or orange, with 70 percent empty space. Area entrances ch4 to ch10 look near-identical to each other (same hall, tiny change in the middle). `part-*`, `chapter-end` and `key-art` are a third style (flat vector, cream, thick navy outlines). Evidence: 00-art-contact-sheet. Severity: medium. Fix: one style spec (section 4).
5. **Chapter identity is weak.** Area ch4, ch5, ch6, ch7, ch8, ch9, ch10 are nearly the same picture; only the centre prop changes at a size too small to read. A player cannot tell chapters apart by the entrance. Evidence: 00-art-contact-sheet rows 1-2. Severity: medium. Fix: one distinct colour accent and one large central prop per chapter.
6. **Title screen (ch2 art) is half-washed and heavy.** Wide pipes and the silhouette are painted at 24 percent scrim, so they appear as thick grey-olive bars. The card covers the lower third and the clerk silhouette is cut. Contrast is fine on the card, but the page has no clear focus. Evidence: 02-title-ch5-1280, 01-title-plain-ch2-1280. Severity: medium. Fix: show the art undimmed, uncropped, inside a frame above the card, or replace with a clean illustration.
7. **Phone title is better than desktop.** At 390 the art is cropped to the arch and silhouette and the card sits clean below it. This is the best use of an image in the set. Evidence: 02-title-ch5-390. Severity: low (positive). Fix: use this layout for the desktop too (art on top, card below, or art left, card right).
8. **Chapter opening and chapter end work.** Ch1 opening has the art inside the card at full strength; chapter-end uses vector art inside the card. Both are clear. But both sit on a flat cream page with a large empty margin and no decoration. Evidence: 04-chapter-opening-ch1-1280, 22-chapter-end-ch1-1280. Severity: low. Fix: keep; optionally tint the page to the chapter accent.
9. **Room-opening card hides the art it announces.** The ch3 room card shows the room image at full strength inside the card, while the backdrop behind is a grey wash of the same picture and the Clerk window and empty play panel are visible behind. Two different pictures of the same room at once. Evidence: 07-room-opening-ch3-1280. Severity: medium. Fix: during a room opening, hide the Clerk window, play panel and rail (or dim them to flat), and show only the card on a flat colour.
10. **Empty grey play panel visible behind reading and room-opening cards.** The big empty grey panel under the Clerk shows through behind the leaflet. It reads as a loading or broken area. Evidence: 10-reading-ch1-1280, 07-room-opening-ch3-1280, 19-question-ch1-1280. Severity: high. Fix: hide the bench panel while a leaflet, question or opening card is open.
11. **Reading card overlaps the Clerk window.** At 1280 the leaflet card covers the right half of the Clerk window, and the pink bar is clipped. Evidence: 10-reading-ch1-1280. Severity: medium. Fix: move the Clerk window left of the card, or shrink it to an avatar chip while reading.
12. **Top bar is crowded at 1280 and 390.** Six or seven pills (title, room, best stars, points, Pause, Index, Book hall) at the same weight. At 390 the room name wraps ("Loop Workshop" in two lines), and "Book hall" is as large as Index. Evidence: 12-bench-ch1-1280, 12-bench-ch1-390, 11-reading-ch8-390. Severity: medium. Fix: group; keep Pause and Book hall, move Index and "Best stars" into a menu on phone, and give room name plus points the same style.
13. **Step rail has too many equal chips.** In ch4 it has 15 chips and fills the full width; labels like "Leaflet 1" repeat. It sits on the busy backdrop with a dashed, low-contrast style, and overlaps the bench panel bottom (cuts off bench content). Evidence: 13-bench-ch4-1280, 14-bench-ch7-1280. Severity: medium. Fix: show a thin progress bar with a current-step label; open the full list from Index.
14. **Bench panels are cut off by the rail.** The bench panel's bottom edge is covered by the rail and the page does not scroll clearly; the ch4 skills bench loses its third row. Evidence: 13-bench-ch4-1280, 12-bench-ch1-1280 (hook ends under the rail). Severity: high. Fix: reserve rail height in the layout; give the panel its own scroll with a visible cue.
15. **Bench screen wastes the top half.** The top 40 percent holds the Clerk window, a purple bar plus pink column (tube), lamps, hall map and stars text, each in its own box, while the actual task sits in the lower half and is cropped. On phone the top is smaller but still 25 percent. Evidence: 12-bench-ch1-1280, 13-bench-ch4-1280, 12-bench-ch1-390. Severity: high. Fix: one slim status strip (lamps, stars, progress), Clerk as a small avatar, task gets 70 percent of the height.
16. **Ruling card hides the work.** At 1280 the ruling card covers the middle of the bench so the player cannot compare their answer with the explanation, and the card is dense (title, paragraph, two pink hints, a rule box with three bullets, a second rule header). At 390 it takes over the screen with "More below". Evidence: 16-ruling-wrong-ch1-1280, 16-ruling-wrong-ch1-390. Severity: medium. Fix: right-side or bottom sheet that leaves the bench visible; lead with the verdict and one reason; the rule box collapsed.
17. **Small text on benches.** Skills bench chips and body text are about 11 px and are cut off ("sk.intent.extract_text" runs under the chip edge). Pale yellow note on judge bench is tight. Evidence: 13-bench-ch4-1280, 14-bench-ch7-1280. Severity: medium. Fix: minimum 14 px body, wrap or truncate with a tooltip.
18. **Bench hint labels look like debug tags.** "slip tag", "pin ring", "hook", "gap", "ribbon end" float as pill labels around the ch1 bench on all sizes. They add clutter and overlap the card edges. Evidence: 12-bench-ch1-1280, 12-bench-ch1-390. Severity: medium. Fix: show once as a first-visit tour, or put them in a help popover.
19. **Hall (book) screen has a blurred art strip behind the chapter grid.** A pale grey band with a ghosted arch pattern shows behind the buttons, looking like a mistake; the page is a flat navy with a lot of empty space. Evidence: 03-hall-book-1280. Severity: medium. Fix: drop the strip; show a chapter thumbnail on each button.
20. **Room-end card is bare.** "Intake Desk complete" and a Continue button on empty cream, no score, no next room, no picture. Evidence: 21-room-end-ch1-1280. Severity: low. Fix: add stars earned, next room name and its thumbnail.
21. **Question and lab cards fine but the backdrop is loud.** Ivy and bookshelf art behind the question sheet is readable as foliage and competes at the sheet edges. Lab card floats mid-screen over brass pipes with the cards at 95 percent opaque. Evidence: 19-question-ch1-1280, 18-lab-ch1-1280. Severity: medium. Fix: same flat background as benches.
22. **Contrast is fine on the cards.** All text on opaque white and cream cards passes easily (dark navy on white). The problem is the area around the cards, not the text. No contrast failure found. Severity: info.
23. **Files and loading.** 73 files, 7.1 MB in `art/`; area images 250 to 310 KB each, room images mostly smaller. A room image is loaded for each room and is never seen sharply. Evidence: `du` of `game/art`. Severity: low. Fix: after the redesign, ship about 14 images totalling under 1.5 MB.
24. **Lamp-glow breath on a canvas.** The glow redraws at about 15 fps for a barely visible change over a muddy wash (`stage.js:59`, `:128`). It costs battery on phones for nothing the player sees. Severity: low. Fix: remove with the backdrop, or keep one still glow.

## 3. What works

- Opaque cards with a dark outline and a purple offset shadow give strong separation and good text contrast.
- Display type for headings (Outfit-style) with plain body text is clear.
- Chapter opening and chapter end cards that carry an image inside the card.
- Phone title layout (art on top, card below).
- The colour-coded key-point numbers, rule box and badge pills read quickly.
- Vector `chapter-end`, `part-*` and `key-art` images are clean and could be the base of the new style.
- Reduced-motion handling and the no-moving-shapes rules are respected.

## 4. Proposed visual direction

**Placement rules**

| Screen | Image |
|---|---|
| Title | One key-art illustration, uncropped, above the card (desktop: left half) |
| Book hall | No backdrop; a small thumbnail on each chapter button |
| Chapter opening | Area image inside the card (keep), page tinted to chapter accent |
| Room opening | Room image inside the card (keep); play layer hidden behind |
| Reading, bench, ruling, lab, question | No image. Flat cream with a faint repeating pattern (2 percent contrast) at most |
| Room end, chapter end | Small spot illustration inside the card |
| Credits | None |

So images go only inside cards on entrance and exit screens. During work the screen is flat colour, and the Clerk avatar is the only picture.

**Image style spec**

- Flat vector, thick navy outline (3 to 4 px at 1200 wide), no texture, no painted shading, one soft shadow at most. This matches `chapter-end` and `part-*`, not the painted rooms.
- 4 colours plus navy: brass yellow, mint, pink, violet. Chapter accent changes the largest shape only.
- Density: one hero object, 50 percent empty cream. No wall, no floor split, no text in the image.

**Palette:** cream `#FFFDF5`, navy `#1E293B`, brass `#FBBF24`, violet `#7C3AED`, pink `#F472B6`, mint `#34D399`, plus one muted chapter tint per chapter (suggest `#FDE8C8`, `#DDF3E8`, `#EADCFB`, `#FBE0EA`, repeat).

**Composition and safe areas:** hero object centred in the middle 60 percent; keep 12 percent margins free. For the title image the card never covers the picture.

**Sizes**

- Entrance and title: 1600 x 1000 WebP, shown at up to 1000 x 625 desktop; phone crop at 4:3 from the middle 60 percent (export a 1000 x 750 variant).
- Room card: 1200 x 750, shown in the card at 540 x 340; phone 4:3 at card width.
- Spot illustration (room end, chapter end): 600 x 450.
- Target under 120 KB each.

**How many:** 1 title, 10 chapter entrances, about 45 room images (or reuse one per chapter with a prop change), 10 spot images. If the owner wants fewer, 1 + 10 + 10 is enough; rooms can show the chapter image with the room name.

**Sample prompts**

1. "Flat vector illustration, thick navy outlines, cream background, a brass mail-exchange hatch with a round window and a small pipe, one pink capsule coming out, mint and violet accents, lots of empty cream space, no text, no floor or wall, 16:10."
2. "Flat vector spot illustration, a clerk with a hair bun and yellow scarf holding three coloured cards, thick navy outline, cream background, confetti dots, centred, 4:3, no text."
3. "Flat vector room scene for a 'Log Workshop': one brass lamp over a paper roll machine, mint base, thick navy outline, soft cream background with faint dots, object in the centre 60 percent, plenty of empty space, no text, 16:10."

## 5. Component changes, in priority order

1. Remove the backdrop canvas and the glow from play screens; use a flat cream (#FFFDF5) page. This fixes findings 1, 2, 3, 21, 24.
2. Hide the empty bench panel and the Clerk window while a leaflet, question or room-opening card is shown (10, 11, 9).
3. Rework the bench screen layout: one slim status strip, small Clerk avatar, the task takes most of the height, and the rail never covers it (14, 15).
4. Replace the step rail with a progress bar plus current label (13).
5. Shrink and group the top bar; move Index and best-stars into a menu on phone (12).
6. Make the ruling card a bottom or side sheet that leaves the bench visible, with a shorter lead (16).
7. Raise bench text to 14 px minimum and fix clipped chips (17).
8. Remove or hide the explanatory bench tags behind a one-time tour (18).
9. Clean the hall screen: drop the strip, add chapter thumbnails (19).
10. Add content to the room-end card (stars, next room) (20).
11. Regenerate images in one style, then retire the old room and area art (4, 5, 23).
