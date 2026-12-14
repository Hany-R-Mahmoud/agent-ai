# Brief: Clerk reaction and a bigger world (id `close-clerk-world`)

BF main checkout, alone. Absolute paths, no `cd`, one simple command at a time. Never commit. Never touch `data/*/book/` text, `PROGRESS.md` or `REPORT.md`. Debug screenshots only under `/private/tmp/codex-debug-screenshots/`; delete yours before you reply. Stop only your own PIDs; never `pkill` or `killall`. No network. No new images: work only with the art in `agent-book-game/game/art/`.

## Owner decision, 2026-12-13

1. **Clerk reacts to every press.** A small, short move of the existing Clerk image (`cast-clerk.webp`, `img.clerk` and `figure.clerkrule`) each time the player presses an action: for example a 2-4 px nod, or a slight tilt that settles, 200-300 ms. Still no idle loop, no bob or sway between presses (U29 stays for idle). This answers `art` A17 ("first visible actor pose response after trusted input", within 300 ms). Read how A17 detects a pose revision in `node_modules/game-anything` (search `A17`, `pose`, `data-ga-art-actor`) and make the reaction visible to it.
2. **Room art fills about 60% of the screen on desktop and 50% on phone** (`world`; last result 22% desktop, 13% phone; `docs/worker-notes/close-motion.md` has the breakdown: reading sheets and ruling cards cover the whole screen, benches leave 40-55% desktop, 15-31% phone). Read how `world` measures visible world first. Ideas, pick what works: no full-screen dim layer behind reading sheets and rulings; narrower sheets so art shows at the sides on desktop; less padding around benches; a taller art band above the play area on phone. Limits that win over the target: every control visible and clickable at 390×844 and 1280×800, text stays readable (no see-through text panels), same look in every chapter (shared CSS and views only).
3. **Small, slow motion only.** The lamp glow and the 0.3 s panel fade stay. If `art` A8 (idle motion in 0.3-25% of pixels across 3 or more regions) can pass by the same glow reaching 3 regions of the room (for example two side lamps added to the top glow, same 6 s breath), do that. Nothing fast or large. `anim` is closed by design; don't chase it.

## One round

Make the changes, then run once with a 20-minute limit each: `npx ga verify agent-book-game --only world,art,readability,i18n,render`. One more fix for what still fails; re-run only those suites. Replay one bench step per family at both sizes: `node tools/play-chapter.mjs ch1 --sizes` and `node tools/play-chapter.mjs ch5 --sizes` (0 covered, 0 off-screen).

## Checks

`node tools/build-sw.mjs`, `node tools/check.mjs`, unit tests for changed files, and journeys `tests/e2e/j1-*.test.mjs`, `j7`, `j8`, `j9`, `j10` serially (`--test-concurrency=1`).

## Write

`docs/worker-notes/close-clerk-world.md`: what changed (files), the Clerk reaction (move, time), world numbers before and after per screen kind, suite results, replay and journey results, what still fails.

## Reply

10 lines or fewer.
