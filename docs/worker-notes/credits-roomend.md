# Credits clip and room-end gap (2026-12-13)

Credits at 390: `.crbody` is a grid with an implicit `auto` column, so the long figure lines (commit id with no break points) widened the column to 469px and the right side clipped. Fix in `game/end.css`: `grid-template-columns: minmax(0, 1fr)`, `overflow-x: hidden`, `overflow-wrap: anywhere`. Probe at ch10 credits: 390 scrollWidth 386 = clientWidth, nothing past the right edge; 1280 unchanged.

Room end at 390: the card is a bottom-anchored `.sheet.compact` on a plain screen. This screen draws no room art for any chapter (ch1 to ch10 look the same), so the gap was not tied to placeholders. Fix: class `roomend` on the card (`src/ui/app.js`) and a phone rule in `end.css` that puts it under the header (top 64px, inset 12px). 1280 unchanged.

Last room: `app.js` skips the room-end card for `chapter.rooms.at(-1)` in every chapter, so Chapter 10's Fault Desk matches the rest. Left as is.

Also seen, not changed: on the title screen reached with `?chapter=` the Book hall button covers the Credits button.
