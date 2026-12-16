# Brief: pre-publish review (report only)

Owner decision, 2026-12-16: the game is about to be published. Five reviewers run in parallel, one skill each. Each one inspects and reports. Nobody fixes anything; the owner picks what to fix from the combined list.

## The product
- Repo root: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game` (branch `main`, public on GitHub: https://github.com/Hany-R-Mahmoud/agent-book-game).
- Static site, no database, no sign-in. Vercel serves `agent-book-game/game/` (see `vercel.json`, which also sets the CSP and other headers).
- `/` (`agent-book-game/game/index.html`) is the landing page: a scroll-driven ink comic (`landing/landing.js`, `landing/landing.css`, `landing/img/`), then sections (how a room works, ten chapters, book credit, footer).
- `/play.html` is the game (a PWA with `sw.js` and `manifest.webmanifest`; progress lives in local storage).
- English only. The planned public domain is not chosen yet; treat it as unknown and say where a real domain is needed (canonical, sitemap, Open Graph URLs).
- Read `AGENTS.md`, `DESIGN.md` and `THIRD_PARTY_NOTICES.md` for context.

## Rules for every reviewer
1. Load your skill first with the Skill tool (or read its `SKILL.md` under `/Users/hanyramadan/.claude/skills/<skill>/` if the Skill tool refuses) and follow its review method.
2. Do NOT edit, create or delete any project file except your one report file. Do not commit. Leave the untracked `assets/*.png` alone.
3. Local server: `node tools/serve-headers.mjs <your port>` from the repo root (it applies the `vercel.json` headers), run in the background; stop only its own PID at the end. Never `pkill` or `killall`. Do not use port 8777.
4. Browser: the `agent-browser` CLI. Before first use run `agent-browser skills get core`. Use your own session name (given below) and close it at the end.
5. Shell: no `cd`; absolute paths; one simple command at a time.
6. Screenshots only under `/private/tmp/codex-debug-screenshots/<your name>/`; delete them before you finish.
7. Web search, if needed: Keenable tools first, built-in search as fallback. Never put private data in a query.
8. Every finding needs evidence: `file:line`, a command and its output, or what you saw in the browser at which size. Mark what you could not check.

## Report
Write `docs/reviews/prepublish-<your name>.md`:
- One line verdict: ready / ready with fixes / not ready.
- Findings table: id, severity (`blocker` = must fix before publish, `should` = fix soon, `nice` = optional), what is wrong, evidence, suggested fix (one or two lines), effort (S/M/L).
- What you checked and what you could not check.
Your final message: the verdict, the count per severity, and the blockers in one line each (under 200 words).
