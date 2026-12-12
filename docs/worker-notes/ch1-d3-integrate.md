# Chapter 1 Stage D3 integration & layer separation (`ch1-d3-integrate`)

## Changes made

1. **Tags (`data/ch1/coverage-map.json`)**: set `"tag": "messages"` on `C1-S011`, `"tag": "run-loop"` on `C1-S013`, and `"tag": "injection"` on `C1-S024`.
2. **Room completion screens (`agent-book-game/game/src/ui/app.js`)**: replaced `intakeComplete` / `endIntake` / `C1-room-intake` hard-coding with room-transition detection in `onAct` keyed on `fromRoom.title` (not chapter IDs). Advancing via `Continue` from the last step of any Chapter 1 room except the final room (`C1-S008`, `C1-S015`, `C1-S022`, `C1-S027`) shows the shared `{room} complete` screen with `Book hall` and `Continue`, after progress is saved. Chapter 2 rooms lack `.title` and continue directly between rooms as before.
3. **Rule shown once (`content/ch1/key-points.json`)**: removed the duplicate rule point on `C1-K07` and `C1-K12`; `C1-S013` and `C1-S022` rulings now show one bullet each. (Note: `C1-K04`, `C1-K17`, and `C1-K19` in `content/ch1/key-points.json` also have repeated identical points not listed in the brief.)
4. **Customer slip (`agent-book-game/game/src/ui/app.js`)**: imported `authoredRules` from `../engine/authored.js` and updated `customerSlip` so cases with prefixed authored rules and an `ask` (such as `C1-S011`) show `rawAsk` before `bench.task.<family>`. Chapter 2 `S007` still shows `"Get this list ready, then pull Send."` (confirmed in before/after screenshots).
5. **Credits (`agent-book-game/game/src/ui/app.js`, `agent-book-game/game/src/ui/credits.js`, `agent-book-game/game/i18n/en.json`, `tests/credits.test.mjs`)**: derived `chapterId` from `chapter.base`, passed it to `creditsView`, and added `credits.changes.ch1` while keeping `credits.changes` unchanged for Chapter 2 and the Book Hall.
6. **Backdrops & 7. Layer separation (`tokens.css`, `style.css`, `hall.css`, `stage.js`, `benches/sort-bins.css`, `benches/cache-share.css`, `benches/layout.css`)**:
   - Dimmed and softened room art (`blur(2px) saturate(0.7)` + 64% cream scrim in `stage.js`, 64% cream + `blur(2px) saturate(0.7)` `::before` scrim on `.book-hall-list` in `hall.css`).
   - Replaced all translucent `--tray` and `--*-scrim` RGBA tokens in `tokens.css` with solid opaque surfaces; removed `opacity` on disabled Send (`.sort-desk .lever:disabled`), `.rail-nav:disabled`, `.sh-fill`, and `button.ly-field:disabled`; set `.rule` to solid `--white`.
   - Added a solid opaque pill surface with 2px `--fg` border and hard offset shadow to `.lamps`, strengthened `.work-desk > .lever` shadow (`--shadow-pop`), and set `.rail` top border to `--fg`.
   - Removed `--dots-violet` from `.plate` and moved canvas margin dots (`MARGIN_MOTES`) strictly to empty wide outer margins (`>= 1200px`), leaving zero dots inside or behind play areas.

## Layer separation & contrast verification

- Measured 20 live DOM elements at 1280×800 across the hall, Chapter 1 benches (`C1-S003`, `C1-S011`), and Chapter 2: all surfaces have `bg alpha = 1`, `opacity = 1`, minimum contrast **5.70:1** (range 5.70:1 to 14.63:1, meeting WCAG AA 4.5:1 / 3:1).
- Inspected before (`/private/tmp/codex-debug-screenshots/ch1-d3-layer-before/`) and after (`/private/tmp/codex-debug-screenshots/ch1-d3-layer-after/`) screenshots at 1280×800 and 390×844 for the hall, Chapter 1 opening, one reading step and one bench per Chapter 1 room, Chapter 2 `S007`, and Chapter 2 `S002`: every panel, slip, card, bin, lamp row, pill, hint, and `Send` button is clearly separated from the quiet dimmed background.
