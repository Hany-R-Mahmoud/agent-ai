Goal: the independent art review of the final build, as Game-Anything's `art-review` session asks. You have not seen this build's code, plans or the builder's notes, and you must not read them. Sized for about 45 tool calls.

Package folder (PKG): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game/agent-book-game`.
Prompt: `PKG/qa/sessions/art-review-2026-12-11T22-28-52-366Z-qF4Mdl/art-review.prompt.md` (7 lines). Read it first and follow it, with the skill file it names; write the verdict to `PKG/qa/sessions/art-review-2026-12-11T22-28-52-366Z-qF4Mdl/art-review.json` with the `session` property and the `builder`/`reviewer` values it gives. You are the visual reviewer: look at each screenshot with Read and decide yourself (`visualReviewerDecided: true`).

Changes to the prompt's setup, because three other workers run at the same time:
- Don't run `ga serve`. Serve PKG yourself on port 5473 only: `python3 -m http.server 5473 --bind 127.0.0.1 --directory <PKG>` in the background (note its PID), and open `http://127.0.0.1:5473/game/index.html`. Stop it by PID when done.
- Put your Playwright script and screenshots in `PKG/qa/sessions/art-review-2026-12-11T22-28-52-366Z-qF4Mdl/` (screenshots in its `shots/` subfolder); `visualEvidence` paths relative to PKG. Don't write into `PKG/qa/shots/`.
- Fresh browser profile; shoot at 1280×800 and 390×844: title, a reading leaflet with its key points, the book open, three different benches (one early, one middle, one late), a ruling, a lab card, the index or review screen, the chapter end if you reach it.
- The owner chose the look ("Playful Geometric" on a light background: cream, slate, violet, pink, amber, mint, 2px dark borders, hard offset shadows) and approved the 15 delivered images as they are, including the Clerk image: judge the build against that look, don't ask for a different style or new images.

Rules: read-only except your session folder; no git commands; no sub-agents; no `ga verify`, `ga shots`, `ga checkpoint` or `ga session`. Read files with Read, search with Grep; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`, `killall` or kill by name.
Step cap: after about 45 tool calls, stop, write `art-review.json` with what you have, and report.
Report in 12 lines or fewer: `art-review.json` written yes/no, verdict, the top 5 visual problems (where, size, what, how bad), anything that blocked the review.
