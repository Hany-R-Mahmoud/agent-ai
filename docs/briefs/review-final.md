Goal: the independent requirements review of the final build, as Game-Anything's `review` session asks. You have not seen this build's code, plans or the builder's notes, and you must not read them. Sized for about 50 tool calls.

Package folder (PKG): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game/agent-book-game`.
Prompt: `PKG/qa/sessions/review-2026-12-11T22-28-47-304Z-CrRMBN/review.prompt.md` (15 lines). Read it first and follow it, with the rubric file it names; write the verdict to `PKG/qa/sessions/review-2026-12-11T22-28-47-304Z-CrRMBN/review.json` in the shape the rubric and prompt give.

Changes to the prompt's setup, because three other workers run at the same time:
- Don't run `ga serve`. Serve PKG yourself on port 5472 only: `python3 -m http.server 5472 --bind 127.0.0.1 --directory <PKG>` in the background (note its PID), and open `http://127.0.0.1:5472/game/index.html`. Stop it by PID when done.
- Put your Playwright script and screenshots in `PKG/qa/sessions/review-2026-12-11T22-28-47-304Z-CrRMBN/` (screenshots in its `shots/` subfolder); save evidence paths relative to PKG, as the prompt says. Don't write into `PKG/qa/shots/` (another check uses it).
- Use a fresh browser profile. Play by tapping what is on screen at 1280×800 and 390×844. You can't play all ~76 steps in the cap: cover the title, the first room, one bench from each later room you reach, a lab card, the review/index screens, and the chapter end if you reach it. Mark a requirement `not_assessed` when you lack fresh evidence for it; never judge from memory or old shots.
- Requirements that start with `Owner exception to product rule <n>:` are the owner's decisions: judge the build against the exception, not the product rule.

Rules: read-only except your session folder; no git commands; no sub-agents; no `ga verify`, `ga shots`, `ga checkpoint` or `ga session`. Read files with Read, search with Grep; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`, `killall` or kill by name.
Step cap: after about 50 tool calls, stop, write `review.json` with what you have, and report.
Report in 12 lines or fewer: `review.json` written yes/no, counts of met / not met / not_assessed, each not-met requirement ID with one line on what failed, the overall verdict.
