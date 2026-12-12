# Brief: style the new Chapter 3 benches (id `ch3-v4-style`)

BF main checkout, alone. Shared rules: `docs/briefs/ch1-common.md`. Read `DESIGN.md`, `game/tokens.css`, and one finished bench for its look: `ui/benches/sort-bins.js` + `.css` (cards and bins), and `ui/benches/compression.css` for the Chapter 2 modes.

## Problem (lead review of `ch3-v3` screenshots)

The new benches work but look unfinished next to the rest of the game:
1. `rank-list` (C3-S027): at 390 the rule, the two source lists and the merged list sit straight on the room art with no panel (breaks U33/U34: the game layer must stand apart from the background). Up and Down are plain grey browser buttons.
2. `compression` `chunk-overlap` (C3-S021) and `chunk-prefix` (C3-S042): the choices are plain grey browser buttons stretched full width; the selected state is hard to see.
3. `prompt-rules` `knowledge-review` (C3-S035): procedure steps are plain grey buttons; at 1280×800 the "Stopping outcome" group starts below the fold with empty-looking boxes, so the player doesn't see that a second choice is needed.

## Fix

- Every new control uses the game's existing styles (the card or pill look, borders, shadows, focus ring, selected state with more than color alone), from tokens, in the bench's own `.css`.
- Every bench body sits on the solid desk panel like the other benches; no bench text directly on the art.
- `rank-list`: the two source lists as compact side-by-side cards, the merged list as cards with a rank number and styled move controls (icon buttons with labels for screen readers); drag still works.
- `chunk-overlap`: show each chunk's token range on a small ruler so the overlap with the rule's span is visible (keep the text label).
- `knowledge-review`: steps and outcomes both in view or clearly signposted at 1280×800 and 390×844 (for example two columns on desktop, or a heading "Then choose where it ends"); the outcome buttons have their labels.
- Don't change engines, cases or Chapter 2 benches' look.

## After

`node tools/build-sw.mjs`, `node tools/check.mjs`, tests for changed files. Screenshots of the four steps at 390×844 and 1280×800, before Send and after a correct Send, to `/private/tmp/codex-debug-screenshots/ch3-v4/`. Stop what you started.

## Reply

10 lines or fewer: what changed per bench, command result lines, screenshot names.
