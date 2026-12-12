# Chapter 3 F1 checks

- Billing: hid the phone family chip with `display: none`. The Index still names the family, and the room chip still shows the full room name. The clipped example comes from the K26 ruling. Widened the billing ruling on desktop and gave it more height on phone.
- Replayed the $80-to-$60 billing case with real clicks at 1280×800 and 390×844. The full example fit in the ruling at both sizes. Screenshots are in `/private/tmp/codex-debug-screenshots/ch3-f1/`.
- `npx ga verify agent-book-game --only i18n` cleared both billing flags. It failed at step 148 on desktop (clipped “White cats” and four obstructed black dial controls) and phone (clipped shelf labels 7 and 8). Output is in `agent-book-game/qa/subsets/i18n/verification.json`.
- `npx ga verify agent-book-game --only copy` cleared the first two key points and the next point flagged in the allowed follow-up round. It then flagged “Both humans and models depend on Context” in the same section. Output is in `agent-book-game/qa/subsets/copy/verification.json`. Book text was preserved.
- `node tools/build-data.mjs` found zero problems. `node tools/build-sw.mjs` precached 323 files. `node tools/check.mjs` passed 85 checks. `node --test tests/billing-bench.test.mjs tests/book.test.mjs` passed 13 tests.

## Independent review

1. The lead opens a fresh reviewer session in the `agent-book-game/` package and pastes `qa/sessions/review-2026-12-12T22-12-31-410Z-HTczm5/review.prompt.md`. The ticket was prepared with `npx ga session review agent-book-game`. Generate a fresh ticket with that command if playable files change.
2. The reviewer reads the installed `ga-review` skill, `brief.md`, `requirements.json`, `design/knowledge.json`, and the permitted evidence in the prompt. Play at least one full game by screen and real input. Use the preview named in the prompt or run `npx ga serve .` from the package. Check matching screenshots, recordings, and audio evidence when available. Mark missing or stale evidence unassessed. Save evidence and write the session's `review.json` as directed by the prompt.
3. The lead imports the verdict from the repository root with `npx ga session review agent-book-game --finish agent-book-game/qa/sessions/review-2026-12-12T22-12-31-410Z-HTczm5/session.json`. Run `npx ga verify agent-book-game --only spec` after import.
