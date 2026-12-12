Goal: the independent art review of the final build, as Game-Anything's `art-review` session asks. You have not seen this build's code, plans or the builder's notes, and you must not read them. Sized for about 45 tool calls.

Package folder (PKG): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game/agent-book-game`.
Session folder (SES): `PKG/qa/sessions/art-review-2026-12-12T01-06-50-371Z-0aNlhQ`.
Prompt: `SES/art-review.prompt.md`. Read it first and follow it, with the skill file it names; write the verdict to `SES/art-review.json` with the `session` property and the `builder`/`reviewer` values it gives. You are the visual reviewer: look at each screenshot with Read and decide yourself (`visualReviewerDecided: true`). Write a first `art-review.json` by your 30th tool call and update it as you go.

Evidence shape the import checks (it rejected lists last time): `visualEvidence.openings.en.desktop` and `visualEvidence.openings.en.phone` are each one path; `visualEvidence.midPlay` and `visualEvidence.result` are each one path. Every path is a single string relative to PKG, of the form `qa/sessions/art-review-2026-12-12T01-06-50-371Z-0aNlhQ/shots/<file>.png`. Other evidence may list more shots where the skill allows it.

Changes to the prompt's setup, because three other workers run at the same time:
- Don't run `ga serve`. Serve PKG yourself on port 5490 only: `python3 -m http.server 5490 --bind 127.0.0.1 --directory <PKG>` in the background (note its PID), and open `http://127.0.0.1:5490/game/index.html`. Stop it by PID when done.
- Put your Playwright script and screenshots in SES (screenshots in `SES/shots/`). Don't write into `PKG/qa/shots/` or any other session folder.
- Fresh browser profile inside SES; shoot at 1280×800 and 390×844: title, a reading leaflet with its key points, the book open, three different benches (one early, one middle, one late), a ruling, a lab card, the index or review screen, the chapter end if you reach it.
- The owner chose the look ("Playful Geometric" on a light background: cream, slate, violet, pink, amber, mint, 2px dark borders, hard offset shadows) and approved the 15 delivered images as they are, including the Clerk image: judge the build against that look, don't ask for a different style or new images. Where a criterion would need a new picture (for example a full-room background), say so plainly as a finding; the lead passes it to the owner.

Rules: read-only except SES; no git commands; no sub-agents; no `ga verify`, `ga shots`, `ga checkpoint` or `ga session`. Read files with Read, search with Grep; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`, `killall` or kill by name.
Step cap: after about 45 tool calls, stop, finish `art-review.json` with what you have, and report.
Report in 12 lines or fewer: `art-review.json` written yes/no, verdict and score, the top 5 visual problems (where, size, what, how bad), anything that blocked the review.
