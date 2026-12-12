# Shared rules for Chapter 1 workers

- BF = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. PKG = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/02-agent-book-ch1` (read-only).
- The plan is `BF/docs/ch1-world-plan.md`. Follow its contracts (catalog shape, `resolveChapterInputs`, save shape and key, `AB2` format, `chapterStatus`, store methods). If the code shows the plan is wrong, choose the smallest working fix, say so in your notes, and keep the contract names.
- You work in BF's main checkout, which other workers share at the same time with different files. Never edit, revert, format or stage files you don't own (your brief lists them); ignore other changes in `git status`. Don't commit or stash; the lead commits. If `node tools/check.mjs` fails only on a file you don't own, say so and go on.
- Reuse first: change only what the chapter world needs. Chapter 2 behaviour, IDs (K1–K47, S001–S083, R1–R19) and generated output must stay the same unless your brief says otherwise.
- Tests: run only the test files for the files you changed (`node --test <files>`), plus `node tools/check.mjs` if you changed JavaScript. No journeys, no `ga verify`, no `ga shots`, no full unit suite. Send long output to `.logs/<your-id>-*.log` and read the tail.
- Simple single shell commands; no `pkill`/`killall`; stop only processes you started, by PID. No network downloads.
- Notes: write details to `docs/worker-notes/<your-id>.md` in your checkout (what changed, decisions, anything left).
- Final reply, 12 lines or fewer: done or not, your checkout folder path and branch, files changed (count and the key ones), test commands and their result lines, open issues.
