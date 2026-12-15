# Game-Anything

When someone describes a game, start with the `ga-start` skill. If it is not loaded, read
`harness/skills/ga-start/SKILL.md` in the Game-Anything root: `node_modules/game-anything` in an
installed workspace, or the source checkout.
Use one short round of questions to choose a playable genre template, a look and a team.
Ask the owner to approve the style from a game screen mock-up, then share a short playable round for review.
For browser, image and fresh-session instructions, use your row in `integrations/HOSTS.md` under the same root.

## This build

The playable package is `agent-book-game/`, with the browser entry at `agent-book-game/game/play.html` and the landing page at `agent-book-game/game/index.html`. It uses English and local progress storage. It has no database.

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

## Rules for later chapters

Owner decision, 2026-12-12, after the Chapter 2 demo took about 35 hours, 14 of them in verify and review loops before the owner played it. These rules apply to every chapter added after the Chapter 2 demo, starting with Chapter 1. The orchestrator-workflow skill carries the same test budget for all builds.

Chapter pipeline:
1. A chapter is content on the existing game: reading units, key points, rulings, thought questions, cases and room art. Don't change the step machine, reading, save, transfer, style or harness adapter unless the chapter cannot be built without it; record the reason in `docs/PLAN.md`.
2. Challenges reuse the existing bench families first. Before planning a chapter, list which existing family fits each challenge. A new family needs a written reason in `docs/PLAN.md`. The family fit for Chapter 1 is in the Chapter 1 package's `PREP.md`.
3. The lead decides the rooms from the chapter's challenges. For each room image, the lead writes a prompt in the chapter's `visual-assets-prompt.md`; the owner generates the images, and grey placeholder shapes stand in until they arrive.
4. Owner decision, 2026-12-12 (after Chapter 1): the owner does not play each chapter. The lead sends screenshots of the first finished room and keeps building; owner words, when they come, decide what changes. A chapter closes when its end-of-chapter checks pass and the open failures are in `REPORT.md`.

Test budget:
1. While building: only the tests for the changed files.
2. At each merge: `node tools/check.mjs` and the unit tests, once.
3. At the end of the chapter, once: the journeys, `npx ga spec-check agent-book-game --lint` and `npx ga verify agent-book-game --only launch,restart,input,coreLoop,i18n,onboarding,readability,copy,assets,difficulty,spec`. Not run: `ux`, `dominance` and `groundTruth` hang on this game (25 to 30 minutes with no result in Chapters 1 and 2); `anim`, `art`, `world`, `render`, `feel` and `outcome` fail by its design. List them in `REPORT.md` as "not run: known result". Run them only when the owner asks.
4. Never run a suite again unless its inputs changed. Reuse the last log.
5. `review`, `art-review` and `blind`: only when the owner asks. Findings go to the owner as a list; the owner picks what to fix.
6. One fix round per failure group. What still fails goes into `REPORT.md` and `PROGRESS.md` Appendix D.
7. A suite that hangs or doesn't run is a Game-Anything problem. Record it once with its log; don't change game code to satisfy it.
8. Publish-only checks (security headers, page sweeps at six sizes) run only when the owner says publish.

Known test-tool behaviour from the Chapter 2 close:
- The `ux` suite ran for 23 minutes without output. Stopping it closed the shared browser, and `anim`, `art`, `world`, `life`, `difficulty`, `dominance` and `groundTruth` then failed or didn't run for that reason alone. Run those suites in a separate `ga verify --only` call from `ux`, with its own time limit.
- `outcome` reports that no agent ever loses. Whether the game should have a loss state is the owner's decision, not a fix.

Sessions:
- No context limit. Stay in one session; it auto-compacts. Keep `## Next` in `PROGRESS.md` current at each phase boundary.
- One provider per run. Don't switch providers mid-run.
