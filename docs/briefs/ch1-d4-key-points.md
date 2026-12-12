# Brief: Chapter 1 Stage D4, key points (id `ch1-d4-key-points`)

Read `docs/briefs/ch1-common.md` first.

## Problem

Owner decision O-1 (`PROGRESS.md`, Executor notes): every leaflet (reading unit), ruling (rule) and book answer opens with 3 to 6 short bullet points written from the book, each tied to its book lines, no new claims; the full text stays one tap away. Chapter 2 follows it (units 3-6, rules 3-6, answers 5-6 points). Chapter 1 has 1 point for each of its 16 units and 10 answers, and 1 to 3 for its 19 rules; C1-K04, C1-K17 and C1-K19 repeat the same point twice.

## Goal

`content/ch1/key-points.json` gives every Chapter 1 unit, rule and answer 3 to 6 key points in the same shape and style as Chapter 2's (`content/ch2-key-points.json`): short (one line or two at 390 px, plain words, grade 9 or below where the book allows), each with the book line range it comes from, no repeats, no claims the book doesn't make. Rule points explain the rule, its boundary and the tempting mistake (see `data/ch1/knowledge-rules.json`). Answer points summarise the book's reference answer (`data/ch1/book/reference-answers-ch1.md`).

## Read

`content/ch2-key-points.json` (shape and tone; read a few entries), `content/ch1/key-points.json`, `data/ch1/sections.json`, `data/ch1/knowledge-rules.json`, `data/ch1/thought-questions.json`, and `data/ch1/book/chapter1.md` and `reference-answers-ch1.md` by line range (use `rg -n` and read ranges; the chapter is 645 lines).

## Files you own

`content/ch1/key-points.json` and generated `agent-book-game/game/data/ch1/`.

## Checks

`node tools/build-data.mjs` (0 problems), `node tools/check-key-points.mjs ch1` (0 problems; it checks each point's line citation against the book), a small script that prints the min and max point count per section (units, rules, answers) for ch1, `node tools/check.mjs`, `node --test --test-concurrency=1 tests/book.test.mjs tests/questions.test.mjs`. Then screenshot one reading page, one ruling and one book answer at 390×844 (`npx ga serve agent-book-game` in the background, port 24448; stop it by PID after) to `/private/tmp/codex-debug-screenshots/ch1-d4/` and look at them.

## Reply

10 lines or fewer: counts (min/max per section), check results, screenshot folder, any unit where the book gave too little for 3 points (say which and what you did).
