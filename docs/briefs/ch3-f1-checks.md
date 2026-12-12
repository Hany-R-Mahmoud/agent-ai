# Brief: fix the three failing checks (id `ch3-f1-checks`)

BF main checkout. Shared rules: `docs/briefs/ch1-common.md` (test limits, notes, no commits). Owner request U36 in `docs/ch1-slice-feedback.md` round 5. Another worker edits the Chapter 3 package (outside BF) at the same time; in BF you own every file below.

## 1. `i18n` (`.logs/ch3-e1-verify.log`)

- Phone, step 2: "`billing` clips". The family chip in the top bar is visually hidden on phones with a 1px clip (`style.css`, `.bar .famtag`). Hide it in a way the check doesn't read as clipped text (`display: none` on phone; the family name stays reachable elsewhere if it was before), and keep the room name in full (Stage D fix).
- Desktop, step 3: "Example: lowering $80 a month to $60 earns the commission; cancelling …" clips. That is the Chapter 2 `billing` bench hint. Let it wrap or give it room; it must show in full at 1280×800 and 390×844.
- Re-run: `npx ga verify agent-book-game --only i18n`.

## 2. `copy`

The flagged sentences are Chapter 2 key points (ours, not book text): `content/ch2-key-points.json` lines 23 and 24. Rewrite each as short plain sentences with the same meaning and the same line citations. The owner approved plainer key points (U36). Never change `data/book/`. If the check then flags another key point, fix it the same way (one round); if it flags book text, record it and stop. Then `node tools/build-data.mjs` and `npx ga verify agent-book-game --only copy`.

## 3. `spec`

"37 not assessed: review belongs to an older playable build". The owner now asks for the review (U36). Find how Game-Anything records it (`npx ga session review agent-book-game`, the `ga-review` skill under `node_modules/game-anything/harness/skills/`), and how the Chapter 2 review was done (`REPORT.md`, `docs/`). Prepare it for the current build. If it needs an independent reviewer in a separate session, stop after preparing and write exactly what that reviewer must run and read into your notes; the lead starts it.

## After

`node tools/build-sw.mjs`, `node tools/check.mjs`, tests for changed files, and replay the Chapter 2 billing bench at both sizes with one screenshot each to `/private/tmp/codex-debug-screenshots/ch3-f1/`. Update `docs/verify/2026-12-12-ch3.md`, `REPORT.md` "Chapter 3" known problems and `PROGRESS.md` Appendix D.

## Reply

10 lines or fewer: each check's result line, files changed, what the review needs next.
