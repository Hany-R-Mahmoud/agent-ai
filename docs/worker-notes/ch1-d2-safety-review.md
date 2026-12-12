# Chapter 1 Stage D2

Chapter 1 synthetic injection and KV-work cases now take rule IDs from the authored cases for their step. Chapter 2 uses the same rule IDs it used before. The KV-work ruling and action tags now use the rule on the case. Thought-question labels take their number after the Q, so C1-Q1 through C1-Q10 display 1 through 10.

At 1280×800 and 390×844, the Room 4 and Room 5 hook passes opened the steps, sent a wrong build on all four benches, retried, and finished all capsules with the right ruling. All ten thought-question answers matched the generated reference answer HTML after saving a written response. A separate pass entered from the real hall with progress seeded through the preceding steps, answered C1-S040, returned from the chapter end, and showed Chapter 1 done at 35/35 and Chapter 2 unlocked. A fresh full playthrough and the completed-bench review flows were not run.

Chapter 2 before/after screenshots cover S043, S019, and S076. Chapter 1 screenshots and those pairs are under `/private/tmp/codex-debug-screenshots/ch1-d2-safety-review/`. The isolated HTTP server was used because the installed `ga serve` rejects `--port` and its saved port 24448 was already occupied.

## Lead-owned changes

- `data/ch1/coverage-map.json`, C1-S024. Change `"tag": null` to `"tag": "injection"` and rebuild data. This matches the three authored cases. The engine already defaults to this tag, so the missing tag does not block retry or review.
- `agent-book-game/game/src/ui/app.js` and `agent-book-game/game/src/ui/credits.js`. Pass the active chapter ID to the credits page and use it to choose the statement of changes. Opening Credits from the Chapter 1 ending shows the correct book, Bojie Li, Apache License 2.0, and commit `2531d2b58129fb6d625ddcb6f924e068b8fcd076`, but the statement names Chapter 2. In `agent-book-game/game/i18n/en.json`, add a Chapter 1 variant by replacing “Chapter 2 text, figures and reference answers” with “Chapter 1 text, figures and reference answers” in the existing statement.
- Rebuild the service worker after integrating the Stage D source edits.

## Checks

- `node tools/check.mjs` checked 82 files with zero failures. `git diff --check` passed.
- `node --test tests/injection.test.mjs tests/injection-bench.test.mjs tests/prefix-cache.test.mjs tests/prefix-cache-bench.test.mjs tests/prefix-cache-kv-bench.test.mjs` passed 41 of 41.
- `node --test tests/questions.test.mjs tests/sort-bins.test.mjs` passed 9 of 9.
- The local Vercel configuration limits Git deployments to main.
