Read `docs/briefs/spec-common.md` in the build folder first. This brief fills it in.

- id: `bench-fix` (WT `BF/.worktrees/bench-fix`, branch `w/bench-fix`); n = 59, port 5469; stills flags for the benches you touch (check `tools/stills.mjs` options).
- Goal: the bench-side leftovers of P4 round 1, after `drag-kit` merged (keep its `drag` descriptors working). Sized for about 40 tool calls.
- Fix, in this order; each item's evidence and proposed change is in the named notes (Grep `-n` there, don't read whole):
  1. prompt-rules bench: send `applies` only after a move, so an untouched tray can't win a "no rule" draw (`docs/worker-notes/domain-fix.md`, the exact change it left; `domain-review.md` finding 4).
  2. S020 prefix-cache bench: an undo-this-change lane op so the "stamp restored to the old version" copy of `cache-time-in-system` becomes probe-able (`domain-review.md` finding 7). If the engine needs a change too, write it in your notes; don't edit engines.
  3. Lab steps open with focus on the page body: the one-line fix in `docs/worker-notes/spec6-labs.md`.
  4. At 320 px the offline Update icon covers about 30 px of S065's leftmost chip (`docs/worker-notes/spec7-offline.md`).
  5. Phone S007 capsule 2: the sticky End row covers the lower part of the last slip at rest (`docs/worker-notes/slice-fix-5.md`): the last slip must be fully readable at rest at 390×844.
- Files owned: `game/src/ui/benches/prompt-rules.js` and `prefix-cache.js` (and their CSS files), the lab-focus line in `game/src/ui/app.js` (or wherever the notes put it), the Update icon and S007 End-row rules in `game/style.css` or `messages.css`, `game/i18n/en.json` (new labels for these items only), tests for items 1–2 in the matching `tests/*-bench.test.mjs` (written, not run), `docs/worker-notes/bench-fix.md`.
- Play check: S032 (prompt-rules) Send on an untouched tray is ruled wrong on a "no rule" draw, and a moved tray still wins its case; S020 the new op shows its probe copy; one lab step (focus on its heading); S065 at 320×640; S007 capsule 2 at 390×844 (last slip readable). Drag and tap both still work on S032 and S020. No console errors.
