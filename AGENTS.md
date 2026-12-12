# Game-Anything

When someone describes a game, start with the `ga-start` skill. If it is not loaded, read
`harness/skills/ga-start/SKILL.md` in the Game-Anything root: `node_modules/game-anything` in an
installed workspace, or the source checkout.
Use one short round of questions to choose a playable genre template, a look and a team.
Ask the owner to approve the style from a game screen mock-up, then share a short playable round for review.
For browser, image and fresh-session instructions, use your row in `integrations/HOSTS.md` under the same root.

## This build

The playable package is `agent-book-game/`, with the browser entry at `agent-book-game/game/index.html`. It uses English and local progress storage. It has no database.

Run workspace commands from the repository root. After editing content or cases, run `node tools/build-data.mjs`. After changing playable files, run `node tools/build-sw.mjs` then `node tools/check.mjs`. Run affected tests during repair rounds. Run the release-candidate journeys serially with `node --test --test-concurrency=1 tests/e2e/*.test.mjs` because some journeys share local ports.

Use `docs/run-report.md` for current work and verification evidence. `DESIGN.md` records the interface conventions.

## This build (reuse map)

Chapter 2 demo, closed on 2026-12-12. Known problems are listed in `REPORT.md` (section 5 and `PROGRESS.md` Appendix D).

Run: `npx ga serve agent-book-game`. Checks: `node tools/check.mjs`, `node --test --test-concurrency=1 tests/*.test.mjs`, `npx ga verify agent-book-game`.

Folder map (repository root):
- `agent-book-game/game/` is the playable package. `src/` holds `game.js`, `main.js`, `save.js`, `i18n.js`, `ga-adapter.js`, plus `seq/`, `engine/`, `book/` and `ui/`. `data/` and `sw.js` are generated.
- `content/` and `data/` are the source content, answer keys and cases. `data/expected/` holds the oracle answers, `oracle/` the checker.
- `tools/` has the build and check scripts. `tests/` has unit tests, `tests/e2e/` the journeys.
- `assets/` has the owner images. `docs/` has the plan, concept, runbooks, reviews and worker notes.

Reusable for later chapters:
- Step machine: `game/src/seq/` (`sequence.js`, `chapter.js`).
- Paged reading: `game/src/book/pager.js`, `game/src/ui/reading.js`, `tools/build-book.mjs`.
- Save and transfer code: `game/src/save.js`, `game/src/seq/transfer.js` (AB1 codes).
- Style: `game/tokens.css`, `game/style.css`, `DESIGN.md`.
- Harness adapter: `game/src/ga-adapter.js`, `agent-book-game/ga.json`.
- Bench plugins: `game/src/ui/benches/` (one `.js` and `.css` per challenge family, registered in `index.js`), engines in `game/src/engine/families/`.
