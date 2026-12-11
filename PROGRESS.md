# PROGRESS — Agent Book game, area 1: Chapter 2, Context Engineering

## Tasks
- [x] Clarify files, oracle equal to every answer key, red-team.
- [x] Concept gate, style gate, `ga init --adopt`, greybox gate.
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
- 2026-12-11: kp-review: 69 bullets (46 unit, 23 rule) checked against their lines: OK 66, LINES 1, UNCLEAR 2, WRONG 0; all 3 fixed, checker 0 problems; `docs/kp-review.md` (`9d39ed3`). S010 has no Experiment 2-1 bullet on purpose (those lines are lab step S011). Restyle: Playful Geometric on cream, tokens only in `game/tokens.css`, text contrast ≥ 5.52:1 (white on `#8B5CF6` 4.23 not used for text; `#7C3AED` 5.70), message roles mint/amber/violet/pink each with its word, desktop reading sheet 720 px (68 characters per line), phone body 17 px; ruling retry moved to a footer under the scrolling lines (phone ruling overlap fixed); ink-and-paper pack copy and its assets removed; `ga.json` `look.style` `paper-cut`, `style` field removed; `ga shots` exit 0 on the real package; lint clean (`e0a9ddc`). kp-wire: `tools/build-data.mjs` → `game/data/ch2/key-points.json`; S001 opens on key points (Book → pager, bullet tap → its page, Points/Back return, Done from either); ruling shows `rules[0]` bullets, further rules collapsed, book lines behind Book; `__GA__` read actions `full`/`points`; eight stills from the real game in `production/evidence/`, target set = the two bench stills; old mock-up removed; lead fixed `kp.full` aria-label to "Book: full text" (WCAG 2.5.3) (`70814b4`).
- 2026-12-11: OWNER GATE 2 (style) re-opened as revision 2 of the owner's GATE 3 feedback: `npx ga checkpoint agent-book-game style` in the background, log `.logs/gate-style-r2.log`, server PID 41746. Lead context 212k at the gate (over 200k): handover check below.
- 2026-12-11: GATE 2 (style, revision 2) verdict, owner's words: "Approve style". Recorded with `ga checkpoint … style --revision e4352bc6… --verdict approve`; server 41746 stopped. OWNER GATE 3 (greybox) re-opened as revision 2: `npx ga checkpoint agent-book-game greybox` in the background, log `.logs/gate-greybox-r2.log`, server PID 43304. No new worker needed.
- 2026-12-11: GATE 3 (greybox, revision 2) verdict, owner's words: "Approve greybox". Recorded with `ga checkpoint … greybox --revision 4d5df586… --verdict approve`; server 43304 stopped. Gates 1–3 passed; P2 done. Lead 2 context over 200k: handover before P3.
- 2026-12-11: owner asked for the assets prompt. The package's `visual-assets-prompt.md` was still stage 1 (manifest only). Lead wrote the stage 2 build copy `docs/visual-assets-prompt.md` (package not edited): manifest + `cast-clerk.webp` row, art direction for the Playful Geometric look (O-2), the `key-art.webp` prompt with negative prompt, checks and how to send. Stage 3 prompts wait for the owner's approval of the key art. Dispatcher notes in that file: add `cast-clerk.webp` to the package manifest after the run; O-2 replaces the concept's dark night key art.
- 2026-12-11: owner asked to examine `agent-book-all-14.zip` (package folder; made from the stage 1 manifest, before any world or style prompt). Unpacked in the scratchpad only, not in the build. All 14 sizes exact; no readable text seen; adults of varied ages and genders. But it shows a craft workshop with small robots and a glowing orb in a textured storybook look, not the approved Night Exchange (hatch, Clerk, capsules, tubes) or Playful Geometric (flat shapes, slate outlines, hard shadows, cream/violet/pink/amber/mint). Also: tool pegboard repeats in 7 images; key art's people sit in the lower 40% the title card covers; tall key art empty in its top 40%; `cast-clerk.webp` missing (not in the package manifest). Not wired; D-1 unchanged; owner to decide remake (stage 2 prompt, key art first) or use as-is.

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
| G3 rev restyle | 1 (82 tool calls, over cap) | lead looked at 2 stills; check, lint, raw-colour grep |
| G3 rev kp-wire | 1 (+ lead aria-label fix) | lead looked at reading still; build-data 0 problems, check, lint |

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
- HANDOVER READY: phase 2 (all three gates passed; no workers running; no review server running; everything committed). A fresh lead starts P3 here.
- P3 W1 per `docs/PLAN.md` section 7: Spec 1 reading engine (book units built by `tools/build-data.mjs`, pager; key points stay first per O-1, with the other 33 units' key points written then checked by a fresh kp-review worker), Spec 2 sequence/save/index/review (slice S001–S011 first; replaces the greybox jump S001 → S007 with the real rail, book order I-14), Spec 3a shared engine + messages + run-loop. Parallel workers only on disjoint files, each in `.worktrees/<id>` (PLAN §2). Every brief: tokens from `game/tokens.css` only, fonts from `game/fonts/fonts.css`, `node tools/stills.mjs <out>` and `npx ga shots agent-book-game` after visible changes.
- Then the slice S001–S011 fully playable, a `blind` review worker, and OWNER GATE 4 (feedback, `npx ga serve agent-book-game`).
- Open items (not blocking the gates; fold into Spec 1/Spec 7 briefs or P4): `ga.json` `templateStyle.pack` still `ink-and-paper` (adoption record; check in P4 whether `ga verify`/`art-check` reads it); shipped fonts not in `game/assets/manifest.json`; `sw.js` (Spec 7) must precache `data/ch2/key-points.json` and `game/fonts/*`; `docs/concept.md` §7 says reading sheet 620 px, built 720 px; extra sizes 390×664, 844×390, 360×640, focus rings and reduced-motion not yet looked at (stills blur focus); `ga verify` U28/U7 unmeasured; key points for the other 33 units (Spec 1) and other K rules (Specs 3–6) still to write, each followed by a kp-review; bullet tap to a later page untested (S001 bullets all sit on line 3).
