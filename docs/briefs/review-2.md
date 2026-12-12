Goal: the independent requirements review of the final build, as Game-Anything's `review` session asks. You have not seen this build's code, plans or the builder's notes, and you must not read them. Sized for about 50 tool calls.

Package folder (PKG): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game/agent-book-game`.
Session folder (SES): `PKG/qa/sessions/review-2026-12-12T01-06-45-574Z-Yu2CAk`.
Prompt: `SES/review.prompt.md`. Read it first and follow it, with the rubric file it names; write the verdict to `SES/review.json` in the shape the rubric and prompt give. Write a first `review.json` by your 30th tool call and update it as you go, so a step cap never leaves it missing.

Changes to the prompt's setup, because three other workers run at the same time:
- Don't run `ga serve`. Serve PKG yourself on port 5489 only: `python3 -m http.server 5489 --bind 127.0.0.1 --directory <PKG>` in the background (note its PID), and open `http://127.0.0.1:5489/game/index.html`. Stop it by PID when done.
- Put your Playwright script and screenshots in SES (screenshots in `SES/shots/`); save evidence paths relative to PKG, as the prompt says. Don't write into `PKG/qa/shots/` or any other session folder.
- Use a fresh browser profile inside SES. Play by tapping what is on screen at 1280×800 and 390×844. You can't play all ~76 steps in the cap: cover the title, the first room, one bench from each later room you reach, a lab card, a thought question, the review/index screens (every room listed there must open, none "Not built yet"), and the chapter end if you reach it. Mark a requirement `not_assessed` when you lack fresh evidence for it; never judge from memory or old shots.
- Requirements that start with `Owner exception to product rule <n>:` are the owner's decisions: judge the build against the exception, not the product rule.

Rules: read-only except SES; no git commands; no sub-agents; no `ga verify`, `ga shots`, `ga checkpoint` or `ga session`. Read files with Read, search with Grep; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`, `killall` or kill by name.
Step cap: after about 50 tool calls, stop, finish `review.json` with what you have, and report.
Report in 12 lines or fewer: `review.json` written yes/no, counts of met / not met / not_assessed, each not-met requirement ID with one line on what failed, the overall verdict.
