# Visual v3 plan · sol

In Chapter 4’s Tool Shelf bench, the phone bar cuts the room name to “Tool S…”. The desktop bar gives the room and its score the same visual weight as the controls. On a wrong Send, the phone shows a full paragraph about lamps before it explains where the customer’s card belongs. The screen order below gives the room and the case mistake priority.

Baseline captures used the game’s play tool at 390×844 and 1280×800 for Chapter 4 and Chapter 6’s message bench, C6-S025. Both runs completed. The checks below apply to the proposed changes.

Paths in this plan are relative to `agent-book-game/game/` unless stated otherwise. Use the shared room UI for every chapter. Keep book text in `data/*/book/` word for word, preserve the existing retry and scoring rules, and use CSS classes for style. New motion uses finite CSS keyframes under `prefers-reduced-motion: no-preference`.

## 1. Top bar

**Decision.** Give the room name the strongest text. Group progress and navigation separately. Keep Pause, Index and Book hall as visible words.

- In `src/ui/app.js`, add `.roombar` to the live `.bar`. Place the existing game title and `.where` in `.barplace`, and `.famtag`, `.revtag` and `.pts` in `.barstatus`. Keep `.hbtns` and its three buttons in their existing order. Leave the separate `.chapter-navigation` headers outside these rules.
- At 1280×800, use a 56 px bar plus the top safe-area inset. Use `minmax(0, 1fr) auto auto` for place, status and actions. Set the room in 21 px Outfit. Make the game title 14 px slate secondary text. Use plain 14 px text for score and family information, keeping the existing stars, seals and review text. Give the actions one shared white group with quiet dividers, 44 px minimum hit targets and the existing violet focus outline. Remove the individual heavy borders, shadows and hover scaling in this group.
- At 390×844, use two rows within 88 px plus the top inset. Use `minmax(0, 1fr) auto` for the 17 px room name and the 14 px `pts` count on the first row. Allow two lines for the room name and keep Review next to points when present. Keep the game title available to assistive technology. Continue the existing phone treatment for `.famtag`. Right-align the 44 px action group on the second row. Check “Fault Desk and Town Square” with Review and a three-digit score. The wider layout can start at 900 px after checking that the longest desktop status fits.
- Define the live bar height in `tokens.css` and resolve competing `.bar` sizing in `style.css`, `flat.css` and `offline.css`. Use the same scoped height, including the inset, for live sheets and room-opening offsets. Check the question sheet, index, pause and save warning against the new bar. The fixed `.upd` notice sits outside the app. In rooms, place it at the left of the action row on phones. On desktop, reserve its 44 px slot at the left edge when it appears. Keep its accessible label and remove the room-name hiding rule for this bar.

**Tests and hooks.** No selector changes planned for `.pausebtn`, `[data-ga-ui="pause"]`, `.idxbtn`, `.hallbtn`, `.opening .openleaf` or `.band .blamps`. Pause and index still need the direct `.bar` child for their enable/disable logic. Check `j1-first-two-minutes`, `j9-keyboard`, `reading-r1` and the Book hall return in `j11-book-hall`. Check Update with a visible notice and check safe-area offsets at both sizes.

**Effort M.** The bar height affects sheet fit and reading page breaks. Change the offsets with the bar and check Book page controls before treating this as done.

## 2. Clerk shoulders

**Decision.** Edit and repack the two existing sprites. The source PNGs already show solid shoulders with a straight bottom edge against green. Recover that edge once in the artwork so it works in all three window colours and throughout the existing squash.

- Inspect the alpha in both shipped WebPs to find where the soft fade enters the image. Use the source `directions.png` and `reactions.png` for the lower edges, retaining the shipped face registrations and cell order. Use transparency outside the silhouette and opaque jacket fills up to the cut. Remove green spill and keep only normal edge antialiasing. Repack to the same 1080×1080 sheets, with nine 360×360 cells and the same two filenames.
- Edit brief for both sheets: “Keep the existing Clerk face, scarf, violet jacket, nine poses and their positions. Recover the straight, solid jacket edge from the matching green-screen source for every cell. Make the outside transparent. Keep the dark slate shoulder outlines and the original pose details. Use a clean antialiased edge and remove the green fringe.” This is an edit to the supplied art. No new drawing is needed.
- Keep `src/ui/mascot.js` and the 0/50/100% cell positions. Check the lower edge against the sill in `.cwin .clerk.mascot` and `.clerkrule .clerk.mascot` in `art.css`. Only adjust the `bottom` crop if a straight edge floats above the sill, with room for the bun during the existing squash.

**Tests and hooks.** Keep `.clerk`, `.mascot`, the two sprite layers and the existing filenames. Check all 18 cells against white, pink and mint, then compare the neutral, surprised and delighted poses in both window sizes. Rebuild the service worker for the changed asset bytes. No journey selector break expected.

**Effort M.** The main risk is a green fringe or a slight jump in the face position when switching cells. Compare the shipped and edited sheets cell by cell before replacing them.

## 3. Message bench part tags

**Decision.** Show the five names on request in one short “Capsule parts” disclosure, available on the first non-review capsule. In C6-S025, the phone puts the ribbon-end tag beside the control while leaving the gap tag below the fold. The desktop ribbon-end tag sits over the socket. A separate legend keeps those surfaces clear.

- In `src/ui/benches/messages.js`, use the existing `intro` condition to put a native `details.msgparts` with a 44 px `summary` just above the capsule. It will sit in `.deskwork` and start closed. Inside, use a list with `bench.part.*` names and short descriptions in `i18n/en.json`. Match each name to a visible landmark. The slip tag is the role button, the pin ring is the dashed circle, the hook is beside a tool call, the ribbon end is beside a tool result, and the gap is the dashed End slot. Keep the first-capsule hint and its current logic.
- Style the list in `style.css` with a paper fill, a light rule, 14 px text and a single column on phones. It scrolls with the bench and uses the ordinary focus ring. Closing it after the next bench action is acceptable since the action already redraws the desk. Players can reopen it on that capsule. Keep it unavailable on rulings and reviews.
- Remove `drawParts`, its redraw call, `.parts` and `.ptag` positioning, and the `.capsule.intro` spacing rules that made room for those tags. Recheck desktop ribbon curves and keep any base capsule padding needed for them. Keep `drawRibbons` and its observer.

**Tests and hooks.** `.parts`, `.ptag` and `.capsule.intro` go away. No current journey or chapter play tool references them. Keep `[data-msg]`, `[data-ga-action]`, `data-hook`, drag targets and the End slot. Check Chapter 6 S025 with touch and keyboard, including opening the disclosure, moving a ribbon, pinning End and reaching Send. Check the first-message-bench flow in `j1-first-two-minutes` and `j9-keyboard`.

**Effort M.** The first-capsule hint is the main teaching path when the disclosure is closed. After removing the intro-only heights and padding, check that the hint’s named parts are easy to find, ribbons clear the controls, and the full slip text fits. The baseline desktop capture shows the weather instruction running below its slip.

## 4. Chapter accent colour

**Decision.** Keep the same paper and ink on every work screen. The framed chapter pictures already carry chapter colour. Reusing the same UI colours for actions, message roles and feedback helps players bring what they learned to the next chapter.

**Change and tests.** Add no colour mapping, selectors or images. Existing token pairs are used throughout. No journey dependency.

**Effort S.** Chapters depend on their named rooms and opening art for visual identity.

## 5. Room icons

**Decision.** Skip room icons. Give the full room name the space budget in the bar, and use the named rooms in the index and the map’s existing room-position marks for orientation.

**Change and tests.** Keep `content/*/rooms.json`, `content/rooms.json`, `.bmap` and room-opening cards as they are. No icon set, drawing or journey dependency.

**Effort S.** The bar and index carry the orientation work, so verify the full names at phone width.

## 6. Ruling card

**Decision.** Keep a centred ruling. Put the verdict headline first, then the case evidence, then the penalty or reward, and finally the rule. The bench is inert during the ruling. On a phone it is more useful to bring the named card, slip or outcome into the ruling than to squeeze its explanation beside the bench.

- In `rulingSheet()` in `src/ui/app.js`, render `.ruling-head` with the existing `h2` first and the decorative `.clerkrule` beside it. Follow with `.effects`, then `p.verdict` with the current lamp, stars, filing or review text, then `.rules` and `.book`. Keep `resultLines` from the existing win and error functions, including any case details already provided. Omit an empty effects list. Keep the Book toggle and Continue footer.
- In `art.css`, make `.ruling-head` the two-column grid so the portrait shares space with the title only. Keep the results and rule full-width. Remove the delayed reveal from the ruling text so the headline appears as soon as the card opens. Use the existing win and error fills and slate text. Keep the normal 15 px phone and 18 px desktop body sizes.
- In `flat.css`, centre a card up to 640 px wide in the space below the live bar, with 12 px desktop and 8 px phone side margins. Give the card at least 8 px of breathing room above and below, including the bottom safe area. Use the shared bar height for the top bound. Keep `.page` vertically scrollable, its sibling `.morecue` below it, and the two 44 px footer buttons outside the scroll. Keep the existing focus landing and overlay inertness.

**Tests and hooks.** Keep `.sheet.ruling`, its `h2`, `.verdict`, `.page`, `.morecue`, `article.rule h3`, `.bookline .bk`, `footer button.tab.back` and `[data-ga-action="continue"]`. `reading-r1` asserts the exact final-win `.verdict` text, so preserve it. Check a wrong Send and retry in `j1-first-two-minutes`, a keyboard win in `j9-keyboard`, and long evidence, rule folds, Book quotes and the cue at both sizes.

**Effort M.** A long case can push the rule below the fold. The fixed controls and separate cue need to stay visible when the page overflows.

## 7. Step rail

**Decision.** Use a solid, space-reserving footer. The chips are shortcuts to open and completed steps. Keep their navigation value and the paging controls.

- Build on the rail’s current position as the last in-flow child of `.room`. Use `--rail-h` for a 62 px desktop and 60 px phone row plus the bottom safe-area inset. Use a solid `--muted` fill and a 2 px `--line-soft` divider. Keep enough top clearance for the done badge and focus outlines. `.deskwork` takes the remaining height, with `min-height: 0` and its own vertical scroll. `.deskfoot` remains above the rail with Probe and Send. Reconcile the `.rail` rules in `style.css`, `art.css`, `flat.css` and `offline.css`.
- Let full sheets cover it as needed. The rail keeps its slot under them and follows the existing overlay focus and inert rules. Preserve `rail()` and `layoutRail()` with the current chip labels, widths and paging math.

**Tests and hooks.** Keep `.rail .tag.done`, `.rail.paged .here`, `.rail-nav.prev` and `.rail-nav.next`. `reading-r1` checks whole labels, paging and resize. `j1-first-two-minutes` and `j11-book-hall` check done chips. At both sizes, scroll the densest bench to its last control and verify that Send stays above the rail.

**Effort S.** Check that the rail still fits whole chips, focus rings and check marks.

## Build order and handoff

1. Land the shared bar and rail geometry together. Check opening, leaflet, bench, pause and index at 390×844 and 1280×800.
2. Reorder the ruling in that layout. Check a long wrong ruling and a filed win, including Book, Continue and keyboard focus.
3. Replace the Messages tags with the disclosure. Check the first capsule on Chapters 2 and 6, and check a retry with existing focus and scroll behavior.
4. Edit the sprite sheets in parallel with the layout work, then check their composite against the finished sill. From the repository root run `node tools/build-sw.mjs` and `node tools/check.mjs` after playable changes. Run the affected journeys serially and keep screenshots in the temporary debug folder.

No owner drawing is required. The lead can use the edit brief with the two source PNGs and review one neutral and one ruling portrait at each size.
