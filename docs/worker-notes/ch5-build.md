# Chapter 5 build (ch5-build): Stage C and D build done, play not done

Built from the Stage A package, like Chapter 4.

- Data: `data/ch5/` (package data plus `build-checks.json`: 48 units, 24 notes, 11 figures, 9 questions, 15 labs, 85 steps, 70 required, 13 challenges). `content/ch5/` (`key-points.json` generated from the package's cited key points, `rooms.json` six placeholder rooms, `first-pass.json`). Catalog entry `ch5` built, `art/area-ch5.webp` (file does not exist yet, as in Chapter 4; not requested because the first room is a placeholder).
- Figures: 11 SVGs in `game/assets/book/ch5/`, manifest entries, `THIRD_PARTY_NOTICES.md`, credits line `credits.changes.ch5`, requirement R40.
- sort-bins: `sort-bins-ch5.js` and `sort_bins_ch5.py`. The Chapter 5 edit rule cites three ids, so the engine now looks rules up by `c.rules.join(',')` (single-id keys unchanged).
- prompt-rules `cancel-policy` mode: engine (`isCancelPolicy`, `cancelPolicy`, check, buildAnswer, tags), oracle `prompt_rules.py`, bench `ui/benches/prompt-rules-cancel.js` and `.css` (`pc-` classes, linked in `index.html`), i18n `pcancel.*`, test `tests/cancel-policy.test.mjs`. Tap-only, no drag descriptor needed.
- Tests: `tests/chapters.test.mjs` has Chapter 5. `j11-book-hall.test.mjs`: Chapter 5 open, tile 6 "Coming later"; 7/7 pass.
- Results: build-data 0 problems all chapters; oracle 0 of 234 mismatches; check 92 files 0 failed; unit tests 469/469; spec-check passes. Chapters 1 to 4 generated output unchanged (git status clean for their data folders).
- Played (hooks, both sizes): only C5-S042 (the new cancel-policy bench): wrong Send, then right, no console errors, no horizontal overflow. Screenshots in `/private/tmp/codex-debug-screenshots/ch5-build/`.

## Remaining

Stage C and D play of every room (hall, opening, reading to last page, all 13 benches with one wrong Send then right and a replay, questions, labs, chapter end, credits lists Chapter 5, back to the hall) at 390x844 and 1280x800. The ch4 play script was not kept; it needs a per-family answer-to-action table for nine families. Replay of one Chapter 2 and one Chapter 3 bench is only needed if shared UI changes (none changed; only `sort-bins.js` lookup and `prompt-rules.js` dispatch).

## Play (second pass)

`tools/play-chapter.mjs ch5` (new, reusable): all 13 benches ok at 390x844 and 1280x800 (wrong Send ruled wrong, right Send accepted, replay ok), all five room ends and the Chapter 5 complete scene, Credits (lists Chapter 5) and the hall. Found and fixed: the injection bench had no stamp for sources `email`, `mcp_server`, `tool_output` (Chapter 5 cases could not be solved); `injection.js` now adds the case's own source, with i18n names. `main.js` takes `?ga=1` to install `window.__GA__` on a hall-entered chapter (real save kept) for the room-end walk. Open: prefix-cache capsule overflows 390 wide (Chapter 2 layout), messages pin ring covered by a slip tag at 1280 (Chapter 2 bench), rank-list actions `rank:E:2` have no clickable element.
