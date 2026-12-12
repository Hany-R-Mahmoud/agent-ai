# Shared brief: Chapter 1 Stage D rooms

Read `docs/briefs/ch1-common.md` first, then `docs/ch1-slice-feedback.md` (owner rules that now hold for every screen: still background, still Clerk, question directly above its work area, Book hall button and Back), and the notes `docs/worker-notes/ch1-c2-slice.md`, `ch1-c3-slice-fix.md`, `ch1-c4-bench-clip.md`.

The first room (`C1-room-intake`, C1-S001 to C1-S008) is approved by the owner. Your rooms must play the same way: reading with key points first and full text one tap away, figures and footnotes, benches with lamps, stars, ruling (rule shown once, in the RULE box), retry and review, lab cards linking to the pinned Chapter 1 labs, thought questions with the book's answer, room opening (grey placeholder until owner art), room end, progress back in the hall.

## Known risk to check first

Chapter 1 challenge steps for `messages`, `run-loop` and `injection` have no `tag` in `agent-book-game/game/data/ch1/steps.json` (Chapter 2's do). Engines generate retry and review capsules by tag. Find what tag each Chapter 1 case needs (compare `data/ch1/cases/<family>.json` with the Chapter 2 cases and the engine's generate function). If a tag is needed, it belongs in the Chapter 1 source data (`data/ch1/coverage-map.json` or `content/ch1/`) and the build; report the exact change for the lead instead of editing `data/`, `content/` or `tools/` yourself, unless your brief gives you those files.

## Ownership

You own only the files your brief lists. Shared files (`game.js`, `save.js`, `seq/`, `ui/app.js`, `ui/stage.js`, `style.css`, `art.css`, `main.js`, `tools/`, `data/ch1/`, `content/ch1/`, `i18n/en.json`) belong to the lead in this stage: another worker runs at the same time. If your room needs a change there, write the exact change (file, old text, new text, reason) in your notes and your reply; don't edit. Don't touch Chapter 2 behaviour.

## Play and check

1. `npx ga serve agent-book-game --port <free port>` in the background (output `.logs/<your-id>-serve.log`), stop it by PID at the end. Play your rooms from the room opening to the room end at 1280×800 and 390×844, using `?chapter=ch1&step=<id>` to start where needed, and one full pass from the hall. On each bench: one wrong send (ruling shows the rule and the mistake), one retry, one win. Screenshots to `/private/tmp/codex-debug-screenshots/<your-id>/`; look at each.
2. Fix what is wrong in your files; report shared-file needs.
3. Once at the end: `node tools/check.mjs` and the unit tests of the files you changed. No journeys, no full suite.

## Reply

12 lines or fewer: rooms played and result per room, fixes made, shared-file changes needed (each with file and one-line reason), tests run, screenshot folder.
