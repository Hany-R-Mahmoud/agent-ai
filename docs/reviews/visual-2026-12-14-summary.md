# Visual review 2026-12-14: what the three reviewers share and where they differ

Three independent reviews of the same 46 screenshots (1280×800, 390×844), the art contact sheet and the code, each in its own session, brief `docs/briefs/visual-review.md`:
- Sonnet 5.5: `visual-2026-12-14-sonnet.md` (24 findings)
- GPT-6.2 Sol: `visual-2026-12-14-sol.md` (9 findings)
- Gemini 4 Hydrogen: `visual-2026-12-14-gemini.md` (13 findings)

## Verdict: all three say replace

All three: take the room art off the play screens and show pictures only inside framed cards.

## Shared findings (all three)

1. Room art behind benches, labs, reading, rulings and questions is noise: washed by the scrim, still busy enough to pull the eye, cropped to a random corner on phone. Use a flat paper ground (`#FFFDF5`) on every work screen.
2. Pictures belong in frames: title, chapter opening, chapter end (and room opening as a small framed crop). Chapter opening and chapter end are the two screens that already work.
3. The art set has no single style: painted Chapter 1 and 3 scenes, near-identical stone halls for Chapters 4 to 10, tiny props on empty purple and orange for their rooms, and flat vector for title, parts and chapter end. Chapters can't be told apart by their entrance.
4. Bench layout: the top block (Clerk window, tube, lamps, hall map) takes about 40% of the height; Send and the last rows fall under the step rail or below the fold. Shrink the top to one status band, give the work area the height, keep Send in its own footer above the rail.
5. Skills bench (Chapter 4): skill IDs clip in narrow tiles, text drops to about 10 px on phone.
6. Top bar: too many equal pills; on phone the room name wraps to two lines and points show as a bare number.
7. Book hall: the blurred world-map behind the violet tiles looks like a rendering fault.
8. Title: the art behind the card is busy on desktop; put it in a frame beside or above the card (the phone layout is closer to right).
9. Weight: 73 files, 7.1 MB; room images are downloaded and precached but never seen sharply.
10. Text on the opaque cards has good contrast; the problem is the area around the cards.

## Shared by two

- Empty grey bench panel and dimmed hatch show behind reading, question and room-opening cards (Sonnet, Gemini).
- Room-end card is bare: add stars earned and the next room (Sonnet, Gemini; Sol finds it quiet and fine).
- Messages bench labels ("slip tag", "pin ring", "hook") clutter the bench (Sonnet, Gemini).
- Lamp-glow canvas should go with the backdrop (Sonnet, Gemini).

## Where they differ

| Topic | Sonnet 5.5 | GPT-6.2 Sol | Gemini 4 Hydrogen |
|---|---|---|---|
| Art style | Flat vector like `chapter-end` and `part-*`, bright UI palette | Still storybook, soft flat shading, muted palette (plum `#493B54`, antique brass `#A97839`), vivid violet kept for UI only | Flat geometric vector like `area-ch2` and `chapter-end`, bright UI palette, hard cel shading |
| Room images | Keep in room-opening cards (about 45), or reuse the chapter image | Re-crop the existing 46 into prop crops, replace weak ones | Drop all room images; small SVG icons per room |
| Image count | 1 + 10 + 10 minimum, up to about 66 | 1 title + 10 chapter + 1 celebration + room crops | 14 files in all |
| Frame shape | 16:10 (1600×1000), 4:3 phone crop | 3:2 (1200×800, phone 768×512) | 4:3 (1200×900) |
| Ruling card | Side or bottom sheet so the bench stays visible | Reorder: verdict, the case's faults, then penalty and rule | Centre it; give "More below" its own strip |
| Step rail | Replace with a progress bar and current label | Solid footer that reserves its space | Hide under full sheets |
| Book hall | Chapter thumbnail on each button | Solid slate with a paper grid | Plain paper tray, optional small header emblem |

Points only one raised:
- Gemini: the Clerk sheets have a soft airbrushed fade at the shoulders that looks smudged in a hard frame; the title shows a dark silhouette, not the chibi Clerk; the index marks the current step "Locked"; "More below" covers the last line of a rule.
- Sol: the chapter-end Clerk is drawn differently from the mascot; phone chapter cards leave 228-263 px blank under the top bar; load the visible image first instead of warming the whole chapter.
- Sonnet: tint each chapter's page with its own accent colour; the glow costs phone battery for a change nobody sees.
