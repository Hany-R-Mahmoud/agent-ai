# drag-kit (branch w/drag-kit)

Drag and drop on every bench from one helper. Tap-pick/tap-drop and keyboard play are untouched.

## Files
- `game/src/ui/drag.js` (new): `initDrag({ root, game, drags, onDrag })`, `markDrag(root, desc)`, `isPick`, `sourcesOf`. Pointer events (mouse and touch), 8 px threshold, ghost reuses the global `.ghost`, target under the pointer gets `data-drop-hot`.
- `game/drag.css` (new, linked after `art.css` in `index.html`): sources get `touch-action: none`, grab cursor, no text selection; hot target outline. No animation, so there is no fly-back and reduced motion needs nothing.
- `game/src/ui/app.js`: the `pairs()` and pointer code removed; one `initDrag(...)` call plus `markDrag(...)` after each bench render. `swallow` (click swallow after a drag) is passed in as `onDrag`.
- `game/src/ui/benches/index.js`: `drags` table, one line per family, because the action ids follow one pattern. Plugins themselves are unchanged.
- `tests/drag.test.mjs` (written, not run).

## How a drag works
- Pick source (`data-ga-action` = `pick:*`, or the held piece = `cancel` with `aria-pressed`): the drag start plays the pick, so the bench redraws with its targets live (same as after a tap); the drop plays the target's own `data-ga-action`. Dropped on nothing (or pointercancel): `cancel`.
- Controls with no pick state (compression handle stop, tile, jar, step, fact tile, layer card): descriptor `sources` + `pair(src, dst) -> [ids]`; nothing is played until the drop.
- Descriptor: `{ targets, sources?, pair? }`. A new bench adds one line to `drags`.
- Messages: the old `data-drag` / `data-drop` attributes stay in `messages.js`; `data-drop` is now the target selector, `data-drag` is unused (harmless). The old behaviour "a drag onto nothing leaves the ribbon in hand" is now "puts it down", as the brief says.

## Play check (Playwright, fresh profile, `?hook=1`, script kept outside the repo)
For each bench the drag was compared with the tap-pick then tap-drop it stands for (`__GA__.snapshot/restore`, state compared as JSON), at 1280 (mouse down/move/up) and 390 (CDP touch events), plus a drag that ends on nothing (held becomes null). All SAME AS TAP, no console errors, at both sizes:
messages S007 (slip move), run-loop S009 (cut -> cut:0), reasoning S016 (capsule -> door), prefix-cache S020 and S040 (edit -> seam:0), cache-share S021, cache-cost S023, layout S025, prompt-rules S032, billing S036, injection S043, skills S046, status-bar S056, pet-shop S065, compression S068 (handle stop, direct) and S070 (keep chip -> put:keep_stable), delegate S073.
Not a full solve of a case by drags: one move per bench was compared, not a whole round.

## Not exercised
- attention S014 and prefix-cache S019 open on the dial-only (prediction) kind, so no pick source was on screen; the descriptors (`[data-at^="block-"]`, `[data-pc^="blk-"]`) follow the ids in the notes and the prefix-cache build kind (S020) passes. The attention mask kind was not reached.
- Compression kinds usage (tile), tagged (jar), ratio (step), layer (card), fact (tile) were not on screen in S068/S070; their `pair` is only covered by `tests/drag.test.mjs` (not run).
- No stills added: a drag leaves no resting visual (ghost and outline exist only mid-drag). `tools/stills.mjs` has no `--only=drag`.

## For other owners
- `game/sw.js` precache lists files by hand/generated: run `node tools/build-sw.mjs` at merge so `drag.css` and `src/ui/drag.js` are cached (as the earlier merges did). `tools/check.mjs` passes without it.
- `messages.js` header comment still says "drags are wired in app.js"; now `ui/drag.js` (comment only).
- Pick-flow limit: a piece that can only be lifted (`lift:*`, a stamped request or strip) is not a drag source; tap still works.
- Touch: `touch-action: none` on sources means a swipe that starts on a piece does not scroll the bench; swipe on empty space scrolls as before.

## Strings added
None.
