# PROGRESS — Agent Book game, area 1: Chapter 2, Context Engineering

## Tasks
- [x] Clarify files, oracle equal to every answer key, red-team.
- [ ] Concept gate, style gate, `ga init --adopt`, greybox gate.
- [ ] Reading engine and the in-world book (Spec 1).
- [ ] Sequence, save, index and review (Spec 2).
- [ ] All 16 challenge families with rulings and replay seeds (Specs 3 to 5).
- [ ] Thought questions and lab cards (Spec 6).
- [ ] Transfer code, offline and install (Spec 7).
- [ ] Credits, chapter end, `vercel.json` (Spec 8).
- [ ] Feedback rounds, `ga verify`, journeys, report.

## Phase notes
- 2026-12-11: lead started (Opus 5.5). P1 begins. Own repo `git init -b main`.
- 2026-12-11: oracle equals every answer key: `python3 oracle/run.py` → `TOTAL mismatches: 0 of 151` (150 cases + transfer code). Commit `711dff0`. Interpretations I-2 to I-13 in `docs/PLAN.md` §6.
- 2026-12-11: clarify files written; `npx ga spec-check agent-book-game --lint` → "contract is well formed". 19 requirements, `frozen: true`. Commit `5566c5d`. Title "Agent Book" is a working title until GATE 1.
- 2026-12-11: concepts round 0: three concepts; independent reviewer: Clerk's Hatch 14/16, Stack Wharf 11, Fault Desk 9 — all below the pass line on "real decisions". Revision round 1 running on Hatch and Wharf.
- 2026-12-11: red-team `docs/red-team.md`, 43 findings, all accepted into `docs/PLAN.md` (commit `606df20`). Adjusted: R7 — `concept.md` moves to `docs/` after GATE 1 (not mid-review); R32 — service worker registers only off localhost or with `?sw=1`. Oracle rounding switched to half-up (R20) by worker oracle-round; still 0 of 151 (`548dea6`).
- 2026-12-11: concepts round 1: Hatch 14, Wharf 13 (both 1 on real decisions). Round 2 (Hatch only): 16/16, pass line 13, no hard-constraint failure (`c2e0291`). Lead rejected the author's "player picks order inside a bench run" (D5); fixed book order (I-16). First-pass case list and star model in PLAN I-15. Gate pack `docs/gate-1-concept.md`.
- 2026-12-11: OWNER GATE 1 (concept) opened.
- 2026-12-11: GATE 1 verdict, owner's words: "The Clerk's Hatch". Recorded in `docs/concept.md` (moved from `agent-book-game/design/`, R7). Title set in `ga.json`; template `room-management`, style `ink-and-paper`. Open decisions not answered → lead defaults: book order (no S007 override, I-14); `cast-clerk.webp` slot kept (D-1). Both can change at a later gate. Lead continued after compaction (context 126k < 200k).
- 2026-12-11: dispatcher told the world is chosen (shared note `agent-book-game-world.md`). Style mock-up worker: 6 stills (bench, reading sheet, title × 1280×800 and 390×844), target set = the two bench stills; real S007 case data and book lines 1-5; Clerk and key art are grey slots (D-1). Commit `6182ad1`. OWNER GATE 2 (style) opened: `npx ga checkpoint agent-book-game style` in the background, log `.logs/gate-style.log`, server PIDs 41371 41372 41412.
- 2026-12-11: GATE 2 verdict, owner's words: "Approve style". Recorded with `ga checkpoint … --verdict approve` (`production/checkpoints.json`); review server stopped. P2: `entry` removed (R1); `ga init --adopt` room-management + ink-and-paper; lint clean; commit `d22b5a0`. Workers greybox and knowledge started (lead context 182k at the P1/P2 boundary).
- 2026-12-11: knowledge worker: `mechanic`, `verification`, `actionTags` (`K<n>:follow`/`K<n>:violate`) on K1–K47; lint clean; only change to existing lines is 11 trailing commas. For Spec 5: K37 (`todo-valid`/`todo-invalid`) has no TODO-status move on the call-count bench (assumed a status stamp in review draws; else read-only on S059); K45 `layer-*` cases ask one of five mechanisms but compress-keep has four bins plus a join tray: the Spec 5 worker settles the move. Notes `docs/worker-notes/knowledge.md`.
- 2026-12-11: greybox worker: title → S001 leaflet (2 pages, Figure 2-1, stamp) → greybox jump to S007 (S002–S006 dim on the rail) → messages bench, 3 lamps, cold mark → K7 ruling with book line 267 → generated retry (`Example data`) → first-pass cases 2 and 3 → "Capsules accepted", S006 glows; about 2–2.5 min. `?hook=1` → `window.__abg`. Bakery sample, `zh-CN.json` and the three pack sprites removed; pack font kept. Lead accepted the worker's messages check model as PLAN I-17. `ga shots` hung (see Next); shots taken with Playwright into `qa/shots/greybox/` (git-ignored). Commit `9de8144`. OWNER GATE 3 (first two minutes) opened: `npx ga checkpoint agent-book-game greybox`, log `.logs/gate-greybox.log`.
- 2026-12-11: lead 2 resumed from `a31c082` (GATE 3 revision). Fonts worker: Outfit 700/800 and Plus Jakarta Sans 400/500/600/700, `@fontsource/*` 5.3.1, latin woff2 75 KB + OFL in `game/fonts/` (`9680757`). PLAN §1, §3, §4 (Key points first, Look), I-18 updated for O-1 to O-3. kp-content: key points for S001–S010 units and K2, K4–K7 in `content/ch2-key-points.json`, checker `tools/check-key-points.mjs` 0 problems (`4587459`). shots-fix: `ga shots` hang = the harness's in-page search calls `snapshot/restore/step` tens of thousands of times and the game redrew on each; fix `withoutNotifications` in `game.js` + `ga-adapter.js` (copy run: exit 0 in 9.9 s, 4 images); dead `agents/` and `ga-kernel.js` removed (loaded only with `env`/`baselines`, not declared); check 18 files 0 failed, lint clean (`8c1ec30`). Workers restyle and kp-review started.

## Rounds
| Step | Worker rounds | Review rounds |
|---|---|---|
| P1 clarify | 1 | lead lint |
| P1 oracle A/B | 1 + 1 (+1 rounding) | lead re-run |
| P1 concept | 1 author + 2 revisions + gate-pack fixes | 3 independent reviews (r0, r1, r2) |
| P1 red-team | 1 | 43 findings applied |
| P1 style mock-up | 1 | lead looked at both target stills |
| P2 knowledge | 1 | lead diff check (11 commas only), lint |
| P2 greybox | 1 | lead looked at 2 shots; check.mjs 18 files 0 failed; lint clean; messages solve 0 of 10 mismatches |
| G3 rev fonts | 1 | lead read report; sizes and licences in notes |
| G3 rev key points | 1 author | 1 independent review (kp-review) |
| G3 rev shots fix | 1 (+ lead 4-line patch) | check, lint |

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-11 (lead 2 resumed after HANDOVER READY: phase 2, `a31c082`)
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- Sign-in: none — no guest entry, banner, role switcher, `GUEST_MODE`, demo pack or `demo:reset` (owner decision; skipped brief items needing a database or sign-in).
- Executor is Claude Code (prompt does not name Codex). `/impeccable` = installed `agent-impeccable` skill.
- Build-only: no GitHub repo, push, Vercel deploy or publish. Local commits in this folder only (own repo, `git init -b main`).
- Clarify: D13/A1 and D14/A2 are one requirement each (user decision resting on an assumption, `assumed: true`), not duplicate rows; A3 its own assumed row. `ruleSources[].scope` in `data/knowledge-rules.json` is free text but the requirements schema needs `public`/`private`: set `public`, text moved to `summary`.
- Workers: `owf-worker` (Sonnet 5.5, effort xhigh) through the Agent tool.
- Owner decisions at GATE 3 (2026-12-11, verdict `revise`, exact words in `production/checkpoints.json`; answers to the lead's three questions):
  - O-1 Reading as key points: every leaflet, ruling and book answer opens with 3–6 short bullet points written from the book (each bullet tied to its book lines, no new claims). The book's full text stays one tap away, unchanged. A leaflet is done when its key points are read. Changes J3: a unit counts as shown when its key points are shown and its full text is reachable (recorded as prompt finding F-4).
  - O-2 Design system: "Playful Geometric", full and on a light background, replacing the approved ink-and-paper night look. Source: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/assets-other/design-collections/designprompts.dev/components/styles/playful-geometric/prompt.md` (cream `#FFFDF5`, slate `#1E293B`, violet `#8B5CF6`, pink `#F472B6`, amber `#FBBF24`, mint `#34D399`; 2px dark borders; hard offset shadows; bouncy motion honouring reduced motion). The post office becomes a bright, cheerful place; story, cast and rules unchanged.
  - O-3 Fonts: download Outfit and Plus Jakarta Sans once and ship them inside the game (OFL; owner approved the download). Prefer the `@fontsource/outfit` and `@fontsource/plus-jakarta-sans` npm packages (exact versions from `npm view`), copy only the woff2 files and OFL texts into `game/fonts/`.

## Appendix D — Deferred blockers
| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | 0 of 14 owner images in `assets/`: `icon-512.png` 512×512, `icon-192.png` 192×192, `icon-maskable-512.png` 512×512, `key-art.webp` 1600×1200, `key-art-tall.webp` 1080×1920, `area-ch2.webp` 1600×1200, `part-api.webp`, `part-cache.webp`, `part-prompts.webp`, `part-skills.webp`, `part-status.webp`, `part-compression.webp`, `chapter-end.webp` (each 1200×900), `social.png` 1200×630; plus the concept's added slot `cast-clerk.webp` 900×1200 transparent (GATE 1, kept by default). Grey placeholder shapes stand in (D9). | `assets/` empty at start (dispatcher brief). Prompts written only after OWNER GATE 1 (`visual-assets-prompt.md`). | Owner sends images; dispatcher runs `/orchestrator-workflow assets agent-book-game`. |

## Prompt findings
| # | Spec section | Prompt says | Data needs | Built |
|---|---|---|---|---|
| F-1 | §0 Scope, §3, J3 | "42 reading units", "41 reading steps", and J3 "every unit in `sections.json` was shown" | Unit `thought-questions` (lines 1113–1123) has no read step in `coverage-map.json` | Its text opens S075 as paged reading, so every unit is shown (PLAN I-1) |
| F-2 | §0 `requirements.json` | `ruleSources` from `data/knowledge-rules.json` | its `scope` is free text; the Game-Anything schema needs `public`/`private` | `public`, text moved to `summary` |
| F-4 | §4, J3 | the full chapter text is read in the world; J3 "every unit in `sections.json` was shown" | owner decision O-1: key points first, full text on tap | J3 checks key points shown and full text reachable for every unit |
| F-3 | data | `sections.json` `footnoteRefs` | `research-extension-editable-and-composable-kv-cache` lists `[]` but its text cites `ch2-2` | refs built from the text (R13) |


## Next
- HANDOVER READY: phase 2 (lead context over 200k after the GATE 3 verdict; no workers running, nothing uncommitted). A fresh lead resumes here. GATE 3 verdict `revise` is recorded (checkpoints.json) and its review server is stopped.
- GATE 3 revision (owner decisions O-1 to O-3 in Executor notes), in this order:
  1. Revision worker A (fonts + look): add the two fonts (O-3), restyle the game to Playful Geometric (O-2) with tokens in one CSS file; redo the six style stills and `production/evidence/target-set.json`; grey slots stay grey. Also fix `ga shots` (item (1) below) first, so the worker can look at shots.
  2. Revision worker B (key points, after A or in a separate file set): a key-points source `BF/content/ch2-key-points.json` (unit id → 3–6 bullets, each with its book line range), built into `game/data/ch2/` by `tools/build-data.mjs` (PLAN R40); S001 leaflet shows key points first, full text on one tap; the K7 ruling shows the rule as bullets with its book lines on tap. Write the S001 to S011 units' points now, the rest in Spec 1. A separate reviewer worker checks every bullet against its lines (no new claims, numbers exact).
  3. Then re-open GATE 2 with a new revision (`npx ga checkpoint agent-book-game style`, new stills) and, after the owner's verdict, GATE 3 with a new revision (`… greybox`). Tell the owner both are revisions of their GATE 3 feedback.
  4. PLAN updates: section 4 Reading (O-1), Images/style (O-2), fonts (O-3); `ga.json` `style` field if the pack changes (lint after).
- Before P3 (one small worker, then commit): (1) `npx ga shots agent-book-game` hangs with no output (a run was stopped after 10 min, PIDs 53549/53550/53585): the template's `agents/informed.mjs` still reads the deleted `game/data/rules.json`, and `claims.agents` is false. Write a small browser `informed` policy (or whatever `ga shots`/`ga verify` need) so shots work, as game mode requires shots after each visible change. (2) Decide on the unused `game/ga-kernel.js`, `game/style-pack/` and the bakery `agents/` folder: remove only what `ga verify` does not need. (3) Phone ruling sheet: the "New capsule" button covers the end of the book lines (`qa/shots/greybox/6-ruling-wrong-390.png`).
- Then P3: Specs 1–8 in PLAN order (section 7); the greybox jump S001 → S007 is replaced by the real rail in Spec 2 (book order, I-14).
