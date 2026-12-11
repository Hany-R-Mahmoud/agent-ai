Goal: write two or three game concepts for the Agent Book game's Chapter 2 area, following Game-Anything's game-design skill (stage 4, design before any template), into `design/concept.md`. Sized for about 40 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Files you own: `BF/agent-book-game/design/concept.md`, `BF/docs/worker-notes/concept.md`. Don't edit anything else.

Spec: `main-prompt.md` at `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/main-prompt.md`, lines 1–115 (read once, fully: proposal, decisions, owner exceptions, the world and sequence, reading, challenges, questions, labs, progress, phone, images, specs).
Method: `BF/node_modules/game-anything/harness/skills/ga-game-design/SKILL.md` (stage 4 and its experience-first rubric; follow its references by range only as needed). Genre templates you may choose from: folder names in `BF/node_modules/game-anything/harness/kits/genre-templates/` (read a candidate's `template.json` and `RUN.md` only). Style packs: folder names in `BF/node_modules/game-anything/harness/kits/style-packs/`.
Data: `BF/data/coverage-map.json` (83 steps in book order), `BF/data/sections.json` (42 units: headings and parts), `BF/data/cases/<family>.json` (read each family's `replay`, its `ask` lines and one case — not every case), `BF/data/knowledge-rules.json` (`goal`, rule statements), `BF/data/owner-words.md`. Image slots: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/visual-assets-prompt.md`.

Each concept gives, briefly and concretely:
1. Title, one-line pitch, genre template (one of the folder names, with why it fits), suggested style pack.
2. Setting and the player's role: one world that can grow one area per chapter (D1); the Chapter 2 area and its six parts (API, cache, prompts, skills, status bar, compression).
3. How the reading appears inside the world (for example a handbook found in the world, case files, logs), paged with Next/Back/Done, and how it feels like part of the world, not a textbook screen (owner exception 1). How reading and play form one continuous sequence in book order (D3–D5) with points and achievements for reading.
4. For each of the 16 families: the move the player makes on things in the space (place, drag, route, order, time, connect, cut), what the thing on screen is, how the case's `ask` is posed without words, and what the ruling shows. Never a pick from two or three worded buttons (product rule 5).
5. Thought questions (written answer, then the book's answer, ungraded; owner exception 2) and lab cards in the world.
6. The first two minutes: title → S001 reading (about 2 pages) → first challenge (messages, S007) → ruling → retry.
7. Phone (390×844, portrait, thumbs) and desktop (1280×800, keyboard) play.
8. Image slots: which of the manifest's slots the concept uses, any it adds or drops, and what each shows (no text in images). Grey shapes stand in until the owner's images arrive; never pictures.
9. Risks and what to cut first.

Then score each concept yourself on the skill's experience-first rubric in a short table, and name the one you think is best. A separate reviewer will score them again; keep your scores in a section titled `## Author's scores`.

Rules: no git commits; no sub-agents; no code; no browsers. Read files with Read and search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Original concepts only: no recreation of a specific existing game, its names, characters or look.
Step cap: after about 40 tool calls, stop, write what is done and what remains to `BF/docs/worker-notes/concept.md`, and report.
Done when: `design/concept.md` holds 2–3 complete concepts and your scores.
Report in 12 lines or fewer: the concepts (title + genre template + one line each), your pick, open issues.
