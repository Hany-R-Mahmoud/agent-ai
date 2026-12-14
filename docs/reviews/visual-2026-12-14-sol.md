# Agent Book Game visual review

## 1. Verdict

Replace the full-screen room background system. Give illustrations a dedicated frame on arrival and at chapter completion.
On desktop, large tubes, lamps and the Clerk take attention from the task. On phone, the room crop often leaves a fragment of a prop or a colored band.
The text on solid paper is generally legible at both sizes. The main problem is where the eye goes before it reaches that paper.
Reuse suitable art in the new frames before commissioning replacements.

Reviewed `main` at `0f8a64f1f1f9cabe55984ae9691bc80d1e32a100`. The evidence covers all 46 supplied screen captures at 1280×800 and 390×844, the art contact sheet, and individual source WebPs from both illustration styles. Screenshot findings describe visible states. Pager and dial behavior, contrast ratios, and load times were not tested live. Local `vercel.json` has the main-only Git deployment rule.

## 2. Findings

1. **Background behind work · high · benches and lab, both sizes.** The Loop Workshop tube runs across the hall map and behind the slip at 1280. At 390 the crop puts the same large highlights directly next to the status row. The Intake Desk lab leaves a large mint capsule and stamp around a small card. The 50% cream wash hides fine detail while leaving the strongest shapes. The later Catalog Desk, Judge Bench and Archive Room keep a washed-out prop or floor edge around the task. Use a solid work area from the top bar through the rail. Evidence `12-bench-ch1-1280.png`, `12-bench-ch1-390.png`, `13-bench-ch4-1280.png`, `14-bench-ch7-1280.png`, `15-bench-ch10-390.png`, `18-lab-ch1-1280.png`, `18-lab-ch1-390.png`, `src/ui/stage.js:82–100`.

2. **Bench controls and rail · high · Ch1, Ch4, Ch7 and Ch10 benches, both sizes.** The Ch1 desktop view cuts off the lower hook cues at the work area boundary. Ch1 phone shows the top of Send meeting the bottom rail. Ch4 and Ch7 phone cut off the next controls below the first view, while Ch10 phone fits the parcel, both named choices, Probe and Send. Use a solid footer that reserves its own space, with Send and the other task actions above step navigation. Let the work area scroll to a visible final row. Evidence `12-bench-ch1-1280.png`, `12-bench-ch1-390.png`, `13-bench-ch4-390.png`, `14-bench-ch7-390.png`, `15-bench-ch10-390.png`.

3. **Cards, bins and slips · high · Catalog Desk, both sizes.** Skill IDs extend across adjacent cards or get cut off. The yellow Errand tile does the same on phone, where several deciding details are about 10 px. These strings are evidence players need to distinguish candidates. Use a wrapping ID style and fewer columns, and keep the slip directly above the active choice. Use the Ch10 parcel and two labeled targets as the model for spacing. Evidence `13-bench-ch4-1280.png`, `13-bench-ch4-390.png`, `15-bench-ch10-390.png`, `src/ui/benches/skills.css:91–93`.

4. **Top bar and Clerk window · medium · work and index, both sizes.** At 1280, the window takes about 270 px of height before the player reaches the slip. The tube, lamps, hall map and stars form separate focal points. At 390, room names wrap into two lines while the points pill displays a bare number and the top row still gives every button a heavy outline. In the desktop index capture, the top bar overlaps the sheet header. Use one solid bar, one visible room label, and one grouped status row. Place the index below the bar and reduce the desktop Clerk window to about 120 px tall. Evidence `12-bench-ch1-1280.png`, `12-bench-ch1-390.png`, `15-bench-ch10-1280.png`, `20-index-ch1-1280.png`.

5. **Reading, ruling and question sheets · medium · both sizes.** Solid sheets hold text contrast. Desktop reading still shows the large dimmed hatch, rail and room shapes around the sheet. Phone leaflets already hide nearly all of that. The phone question leaves a band of dimmed room and hatch above the form. On the wrong ruling, the penalty paragraph and portrait come before the two concrete faults, and the next rule sits below the fold. On the right ruling, only part of the rule fits even at 1280. Give focused sheets a flat surround and use the available height. On rulings show outcome, case-specific evidence, then penalty and rule. Keep the action footer and scroll cue. Evidence `10-reading-ch1-1280.png`, `11-reading-ch8-390.png`, `16-ruling-wrong-ch1-390.png`, `17-ruling-right-ch4-1280.png`, `17-ruling-right-ch4-390.png`, `19-question-ch1-1280.png`, `19-question-ch1-390.png`.

6. **Title and Book hall · medium · both sizes.** The title illustration establishes the hatch, but full-bleed pipes and dots draw attention to the edges. At 390 the title card and main button sit tight to the bottom. The hall's ten-arch artwork reads as blurred bands between equally strong violet tiles on desktop and is harder to recognize behind the phone's stacked list. Put the title art beside or above its card. Use a solid hall grid/list, with violet emphasis on the current or resumable chapter when one exists. Evidence `01-title-plain-ch2-1280.png`, `01-title-plain-ch2-390.png`, `02-title-ch5-1280.png`, `02-title-ch5-390.png`, `03-hall-book-1280.png`, `03-hall-book-390.png`, `world-map.webp`. The two title variants show the same Chapter 2 state in the supplied captures.

7. **Chapter and room openings · medium · both sizes.** Chapter 1’s reception desk, tubes and stairway give a clear sense of arrival. Chapters 5 and 10 share nearly the same hall layout, with a small desk or table as the main distinction. On phone the chapter cards leave 228–263 px of blank space below the top bar before the picture begins. The Log Workshop room crop reads well, but Async Task Desk and Rules Desk have tiny objects in equally tall frames. The phone room opening can also show the same image twice, in the card and dimmed behind it. Bring the card closer to the header, reserve one image slot, and crop to the distinctive prop. Evidence `04-chapter-opening-ch1-390.png`, `05-chapter-opening-ch5-390.png`, `06-chapter-opening-ch10-1280.png`, `07-room-opening-ch3-390.png`, `08-room-opening-ch6-1280.png`, `09-room-opening-ch9-390.png`, `00-art-contact-sheet.png`, `ch6-asyncdesk.webp`, `ch9-rulesdesk.webp`.

8. **Loading and crop · medium · title and chapter entry, both sizes · code and file evidence.** The 10 entrance WebPs total 2.44 MB (median 255 kB). The 46 room WebPs total 2.90 MB (median 56 kB). On chapter load, the app starts warming every supplied room image in that chapter. Normal service worker installs precache the art folder along with game files. The title already has a separate tall asset. A room's 4:3 cover image at 390×844 shows about 35% of its source width when the canvas fills the viewport. Load the visible responsive illustration first and fetch small room crops at their opening. Keep core offline material available and verify offline entry before altering the cache. Evidence `src/ui/app.js:52–53`, `src/ui/app.js:230–231`, `src/ui/stage.js:82–89`, `tools/build-sw.mjs:3`, `sw.js:942`.

9. **Completion and credits · low · both sizes.** Room completion and credits already have quiet backgrounds. Chapter-end art has a dedicated panel and the points badge is clear, but the flat drawn Clerk looks different from the current hatch portrait, and the phone puts the illustration above the result. Show the completion title and score first on phone. At chapter end use the same Clerk design as the title. Credits can reduce scanning effort by showing the shared revision once above the figure counts while retaining attribution. Evidence `21-room-end-ch1-1280.png`, `21-room-end-ch1-390.png`, `22-chapter-end-ch1-1280.png`, `22-chapter-end-ch1-390.png`, `23-credits-ch1-1280.png`, `23-credits-ch1-390.png`.

## 3. What works

- In the chapter opening, the divider between image and solid copy is enough to let detailed artwork and readable text coexist. Chapter 1 is the best reference for that treatment.
- Dark ink on opaque paper, prominent labeled actions, and text plus lamp or star feedback keep the interface understandable when color is set aside.
- The visible leaflet rows are easy to tap. The full pager has labeled controls and a page count in source. Run Loop and Billing use 44 px stepper buttons in CSS. The latter two observations are code-read only. Evidence `src/ui/reading.js:268–275`, `src/ui/benches/run-loop.css:49–51`, `src/ui/benches/billing.css:30–32`, `tokens.css:58`.

## 4. Proposed visual direction

| Screen | Desktop | Phone |
| --- | --- | --- |
| Title | Hatch illustration beside solid title card | Dedicated 3:2 illustration above the copy. Fit the main button and its bottom spacing in the first view. |
| Book hall | Solid slate around a warm paper chapter grid | Solid slate around the chapter list |
| Chapter opening | One full-width 3:2 image in the arrival card | 3:2 crop with a 220 px height cap and 12 px page gutters |
| Room opening | One framed crop showing a single room prop | 3:2 crop, about 120–160 px tall, with the room name and Continue adjacent |
| Leaflet, full book, question, index | Opaque paper over a flat surround | Opaque paper through the available height |
| Bench, lab | Solid work area. Keep the small Clerk and functional lamps. | Solid work area. Keep the slip, choices and next action together. |
| Ruling | Solid card over a flat dim layer. Keep the case visible when comparison helps. | Near-full-height opaque card with a fixed action footer |
| Room end, credits | Solid paper | Solid paper |
| Chapter end | Shared celebration art beside summary | Summary first and a compact illustration below |

Use still storybook illustrations with soft, flat shading and a clear silhouette. Use the same line weight, material and Clerk model throughout. Build around warm paper `#FFFDF5`, slate ink `#1E293B`, muted plum `#493B54`, and antique brass `#A97839`. Allow one small muted mint `#6D9C88` or rose `#B6768D` accent per scene. Keep vivid violet `#6D28D9` for the primary UI action. Use a single lamp pool, up to two supporting props, soft light and sparse texture. Avoid hard orange floor bands, patterned dots, baked-in UI and readable text. Keep scenes still and the Clerk free of idle motion.

Make the focal object occupy about 45–65% of its frame width. Keep it inside the middle 70% and leave 12% clear at each edge. Keep all text and controls in opaque UI outside the image frame. Export WebP at 1200×800 for desktop and 768×512 for phone, with a distinct phone crop where needed. Aim for at most 150 kB and 80 kB respectively. Room crops can use 720×480 and 480×320, aiming for at most 60 kB and 35 kB. Use one shared title illustration, 10 chapter illustrations, and one shared celebration illustration. Reframe the 46 existing room images into prop crops. Start with existing art that passes the crop and style check, then replace weak matches.

Sample generation prompts

1. **Title.** A small arched brass mail hatch at night, the game's Clerk with dark bun and violet coat behind the glass. One brass tube, one sealed mint capsule, a single warm lamp. Simple slate wall, clean outlines, flat soft shading. Center the hatch within a 3:2 frame and keep its edges clear. No lettering or interface elements.
2. **Chapter 5 arrival.** Three-quarter view of a brass drafting station in a night workshop. Make the angled drafting board, straightedge and a single test stamp the dominant shapes. One recessed arch and a muted plum wall. One soft light and a slate floor. Keep the whole tabletop inside the middle 70% of a 3:2 frame. No lettering or diagrams on the paper.
3. **Async Task Desk.** Close view of one brass desk with three hourglasses and one capsule resting in its return tube. The desk spans 60% of the 3:2 frame. Muted plum wall and a thin slate counter, small warm reflection. Clean silhouettes that read at 240 px wide. No lettering, extra mechanisms or empty floor below.

## 5. Component changes

1. Give the work area a solid surface and reserve footer space for Send, Probe and the step rail. Make the current step clear using a label and outline. Keep 44 px tap targets.
2. Make the slip and answer choices one block. Give IDs room to wrap. Use rows or fewer columns when choices carry full strings. Keep plus and minus next to each dial's value and unit.
3. Shrink the desktop hatch, group lamps and score, and give the index its own space below the top bar. Keep the Book hall route visible.
4. Use the same sheet layout for reading, questions and rulings. Keep the pager count and visible buttons. Put the answer and evidence before the rule detail, and seat the completion title above art on phone.

Live follow-up for the revised layout. At both review sizes, open a multi-page leaflet and a dial bench, then scroll a dense bench to the final action. Check page controls, dial taps and that the rail clears Send. The supplied captures are still images and omit the full pager and dial state.
