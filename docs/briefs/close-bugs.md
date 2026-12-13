# Brief: close the last product bugs (id `close-bugs`)

You work in the worktree your call names (WT). Absolute paths, no `cd`, one simple command at a time. Never commit. Never touch `data/*/book/` text, `PROGRESS.md` or `REPORT.md`. Debug screenshots go only under `/private/tmp/codex-debug-screenshots/`; delete the ones you made before you reply. Stop only your own PIDs; never `pkill` or `killall`. No network.

Another worker adds gentle motion in a second worktree at the same time (CSS animation, room art size). Keep your CSS changes small and local to the bug.

## Fix, one round each

1. **Title screen: Book hall covers Credits.** Open the title screen through `?chapter=ch4` (and any other chapter) at 390×844 and 1280×800. The "Book hall" button sits on top of the Credits button. Make both visible and clickable at both sizes, without moving the plain title screen (no `?chapter=`).
2. **Rank list `rank:E:2` not clickable** (D-32). `tools/play-chapter.mjs` finds no clickable element for action `rank:E:2` in the rank-list bench (seen in Chapter 5, `docs/worker-notes/ch5-build.md`). Find out whether the bench lacks a target for that action (product bug: fix the bench) or the tool looks in the wrong place (fix the tool). Replay the step at both sizes.
3. **Chapter 2 KV dials step S019 can't be solved by the play tool.** Same approach: product or tool. Replay `node tools/play-chapter.mjs ch2 --only S019` at both sizes until it solves.
4. **Click latency** (D-21). `feel` measured desktop U18 click p95 198.2 ms against 100 ms (`.logs/ch1-e1-verify.log`). Run `npx ga verify agent-book-game --only feel` once with a 20-minute limit, find the slow path (profile the click handler and re-render), fix it, and run `feel` once more. If it is still over 100 ms, report the number and the cause.

## Checks (in WT)

`node tools/build-data.mjs` if content changed, `node tools/build-sw.mjs`, `node tools/check.mjs`, the unit tests for files you changed, and `node --test --test-concurrency=1 tests/e2e/j10-credits.test.mjs` plus any journey that opens the title screen.

## Write

`docs/worker-notes/close-bugs.md`: per bug, the cause, the change (files), the check run and its result.

## Reply

10 lines or fewer: per bug fixed or not, files changed, check results.
