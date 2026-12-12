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
