# Brief: Chapter 1 Stage C1, sort-bins engine and bench (id `ch1-c1-sort-bins`)

Read `docs/briefs/ch1-common.md` first. Then:
- `AGENTS.md` "Bench plugins" line and `DESIGN.md`;
- `docs/briefs/bench-common.md` (how Chapter 2 bench workers built a family; follow its rules where they don't conflict with ch1-common);
- the `skills` family as the model of a routing bench: `agent-book-game/game/src/engine/families/` (its engine), `agent-book-game/game/src/ui/benches/` (its `.js` and `.css`, and `index.js` registry), `agent-book-game/game/src/ui/drag.js`, and its unit test in `tests/`;
- `oracle/families/sort_bins.py` (the rule-deciding solver; your engine ports it exactly), `data/ch1/cases/sort-bins.json`, `data/ch1/expected/sort-bins.json`, `data/ch1/knowledge-rules.json` (C1-K02, C1-K03, C1-K12, C1-K14, C1-K18), `data/ch1/coverage-map.json` (steps C1-S003, C1-S005, C1-S022, C1-S025, C1-S027).

## Goal

The `sort-bins` family plays: the player drags (or taps, then taps a bin; keyboard too) each card into a bin, commits, and gets the same lamps, stars, ruling and retry flow as Chapter 2 benches. The ruling explains each wrong card with its rule (statement and the tempting mistake).

## Files you own

New `agent-book-game/game/src/engine/families/sort-bins.js`, new `agent-book-game/game/src/ui/benches/sort-bins.js` and `sort-bins.css`, `agent-book-game/game/src/ui/benches/index.js` (add the registration only), `agent-book-game/game/index.html` (add the CSS `<link>` only), `agent-book-game/game/i18n/en.json` (add `bench.sortBins.*` strings only), new `tests/sort-bins.test.mjs`.

## Rules

1. Card facts are hidden data: never render them, never put them in attributes or `aria-*`. Show only card `text` and bin `label`.
2. The engine decides by the rule exactly as `sort_bins.py` does, and the test checks the engine against every case in `data/ch1/expected/sort-bins.json` (all 10 must match), plus one test that a wrong placement gives the rule's misconception text in the ruling.
3. Reuse `drag.js` (with its abort signal) and the existing bench shell, lamp, star and ruling components; no new visual system. Targets at least 44 px; works at 390 and 1280 px; reduced motion respected.
4. No new art. Use existing tokens.

## Done when

`node --test tests/sort-bins.test.mjs` passes; `node tools/check.mjs` passes; `node tools/build-data.mjs` passes. Then play C1-S003 in a browser through `?chapter=ch1&step=C1-S003` (start `npx ga serve agent-book-game` in the background on a free port, stop it by PID after), take screenshots at 390×844 and 1280×800 before commit and after a result, save them to `/private/tmp/codex-debug-screenshots/ch1-c1/`, look at each, and describe in your notes what you see.
