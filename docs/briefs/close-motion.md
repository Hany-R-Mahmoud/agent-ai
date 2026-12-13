# Brief: gentle motion and a bigger world (id `close-motion`)

You work in the worktree your call names (WT). Absolute paths, no `cd`, one simple command at a time. Never commit. Never touch `data/*/book/` text, `PROGRESS.md` or `REPORT.md`. Debug screenshots go only under `/private/tmp/codex-debug-screenshots/`; delete the ones you made before you reply. Stop only your own PIDs; never `pkill` or `killall`. No network.

Another worker fixes small bugs in a second worktree at the same time (title screen buttons, rank-list bench, KV dials, click speed). Don't touch those.

## Owner decision, 2026-12-13

The owner chose to add gentle motion and show more of the room art, to answer these failing suites (D-7, D-8, D-9, D-20; last results in `.logs/ch1-e1-verify.log`):

- `anim`: idle and action motion fall below the suite targets.
- `render`: no phone motion over 1.5 seconds.
- `world`: the visible world fills 22% of desktop and 13% of phone; targets 60% and 50%.
- `art`: A8 and A9 fail; A17 staging evidence missing.

Read the suite docs in `node_modules/game-anything` (find where each suite is defined and what it measures) before you change anything.

## Hard limits from earlier owner words (U28, U29 in `docs/ch1-slice-feedback.md`)

The owner found moving background circles and a bobbing Clerk unsettling. So:
- No moving background circles or shapes. No Clerk bob, sway or idle loop.
- Motion is slow and small: for example a soft lamp glow on room art, a short fade or rise when a panel, slip or card appears, a short settle on a correct answer. No loops faster than about 4 seconds, no large movement.
- Every animation stops under `prefers-reduced-motion: reduce`.
- Room art should be bigger and fill more of the screen (the room art is the "world"), but every bench control must stay visible and clickable at 390×844 and 1280×800. Benches matter more than the suite target: if 60% / 50% can't be reached without covering controls, stop at the most that fits and report the numbers.
- Same look in every chapter: change shared CSS and views, never one chapter.

## One round

Make the change, then run once (each with a 20-minute limit, stop by PID and record HUNG if it passes): `npx ga verify agent-book-game --only anim,render,world,art`. Fix once more for what still fails, re-run only the suites that failed. Replay one bench step per bench family at both sizes with `tools/play-chapter.mjs` (`--sizes`) to show nothing is covered.

## Checks (in WT)

`node tools/build-sw.mjs`, `node tools/check.mjs`, the unit tests for files you changed.

## Write

`docs/worker-notes/close-motion.md`: what moves, where, how long; the suite results before and after with numbers; the replay results; what still fails and why.

## Reply

10 lines or fewer: suite verdicts before and after, files changed, replay result, open items.
