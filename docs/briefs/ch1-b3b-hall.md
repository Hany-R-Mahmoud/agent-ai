# Brief: Chapter 1 Stage B3b, hall screen (id `ch1-b3b-hall`)

Read `docs/briefs/ch1-common.md` first, then `docs/ch1-world-plan.md` section "Browser runtime and hall" (the hall paragraphs), `DESIGN.md`, `agent-book-game/game/tokens.css`, and one existing screen in `agent-book-game/game/src/ui/` that renders a list of buttons (for markup and CSS conventions), and `agent-book-game/game/data/chapters.json`.

A second worker (`ch1-b3a-runtime`) wires the game to your screen at the same time through this contract. Keep it exactly:

```js
// agent-book-game/game/src/ui/hall.js
export function mountHall(root, { catalog, statuses, issue, onEnter, onTransfer, onCredits, onRecover, focusChapter }) → { update(statuses, issue), destroy() }
// catalog: chapters.json object; statuses: { [chapterId]: { open, done, completedSteps, requiredSteps, unavailable } }
// issue: null | 'corrupt' | 'future'; onEnter(chapterId); onRecover() replaces a corrupt save after the player confirms.
```

## Files you own

New `agent-book-game/game/src/ui/hall.js`, new `agent-book-game/game/hall.css` (linked from `agent-book-game/game/index.html`; you may add that one `<link>` line only), `agent-book-game/game/i18n/en.json` (add `hall.*` and `save.recover.*` strings only), new `tests/hall.test.mjs`.

## Hall

1. Heading "The Book", an ordered list of the 10 chapters in book order, "Chapter N" plus the book title.
2. Tile states: open (button, enters), done (button, "Done" plus `completedSteps/requiredSteps`), built but locked (shows "Finish Chapter N−1 first", not focusable), unbuilt (title and "Locked" only, not focusable), unavailable (button "Retry"). Lock and done readable without colour (text plus icon drawn in CSS/SVG).
3. Layout: 1280 px five equal columns, two rows; 390 px one column in a scroll area with safe-area padding; targets at least 44 px; long titles wrap. Use existing tokens, 2px borders, hard offset shadows, violet primary, existing fonts and focus ring; reduced motion respected.
4. Hall art: `art/world-map.webp` behind the list when it exists; until then a plain grey placeholder block (no drawing). Controls never depend on art position.
5. Transfer and credits buttons in the hall footer (call `onTransfer`, `onCredits`).
6. Save issue banner: `corrupt` shows "Your saved progress could not be read." with "Start fresh" (confirm, then `onRecover`) and keeps play possible; `future` shows "This save is from a newer version; progress here won't be saved." No buttons other than these.
7. Keyboard: Tab through actionable tiles in order, Enter/Space activate; `focusChapter` puts focus on that tile after mount (fallback the heading).

## Done when

`node --test tests/hall.test.mjs` passes (tests: order and titles, each tile state's markup and focusability, issue banners, `update`, `destroy` removes listeners) using the existing DOM test setup the other UI tests use; `node tools/check.mjs` passes. Then run `npx ga shots agent-book-game` only if the hall is reachable in your checkout; if not, say so — the lead takes screenshots after B3a merges.
