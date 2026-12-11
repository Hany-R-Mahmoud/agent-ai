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

## Rounds
| Step | Worker rounds | Review rounds |
|---|---|---|
| P1 clarify | 1 | lead lint |
| P1 oracle A/B | 1 + 1 (+1 rounding) | lead re-run |
| P1 concept | 1 author + 2 revisions + gate-pack fixes | 3 independent reviews (r0, r1, r2) |
| P1 red-team | 1 | 43 findings applied |
| P1 style mock-up | 1 | lead looked at both target stills |

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-11
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- Sign-in: none — no guest entry, banner, role switcher, `GUEST_MODE`, demo pack or `demo:reset` (owner decision; skipped brief items needing a database or sign-in).
- Executor is Claude Code (prompt does not name Codex). `/impeccable` = installed `agent-impeccable` skill.
- Build-only: no GitHub repo, push, Vercel deploy or publish. Local commits in this folder only (own repo, `git init -b main`).
- Clarify: D13/A1 and D14/A2 are one requirement each (user decision resting on an assumption, `assumed: true`), not duplicate rows; A3 its own assumed row. `ruleSources[].scope` in `data/knowledge-rules.json` is free text but the requirements schema needs `public`/`private`: set `public`, text moved to `summary`.
- Workers: `owf-worker` (Sonnet 5.5, effort xhigh) through the Agent tool.

## Appendix D — Deferred blockers
| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | 0 of 14 owner images in `assets/`: `icon-512.png` 512×512, `icon-192.png` 192×192, `icon-maskable-512.png` 512×512, `key-art.webp` 1600×1200, `key-art-tall.webp` 1080×1920, `area-ch2.webp` 1600×1200, `part-api.webp`, `part-cache.webp`, `part-prompts.webp`, `part-skills.webp`, `part-status.webp`, `part-compression.webp`, `chapter-end.webp` (each 1200×900), `social.png` 1200×630; plus the concept's added slot `cast-clerk.webp` 900×1200 transparent (GATE 1, kept by default). Grey placeholder shapes stand in (D9). | `assets/` empty at start (dispatcher brief). Prompts written only after OWNER GATE 1 (`visual-assets-prompt.md`). | Owner sends images; dispatcher runs `/orchestrator-workflow assets agent-book-game`. |

## Prompt findings
| # | Spec section | Prompt says | Data needs | Built |
|---|---|---|---|---|
| F-1 | §0 Scope, §3, J3 | "42 reading units", "41 reading steps", and J3 "every unit in `sections.json` was shown" | Unit `thought-questions` (lines 1113–1123) has no read step in `coverage-map.json` | Its text opens S075 as paged reading, so every unit is shown (PLAN I-1) |
| F-2 | §0 `requirements.json` | `ruleSources` from `data/knowledge-rules.json` | its `scope` is free text; the Game-Anything schema needs `public`/`private` | `public`, text moved to `summary` |
| F-3 | data | `sections.json` `footnoteRefs` | `research-extension-editable-and-composable-kv-cache` lists `[]` but its text cites `ch2-2` | refs built from the text (R13) |

Waiting on owner: style, http://127.0.0.1:52561/, revision 3c09259bb0041379a729b68367c11cbc56618b5e83ca8617700a47315029d075, still /Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game/agent-book-game/production/evidence/target-set.json

## Next
- On the owner's style verdict: `npx ga checkpoint agent-book-game style --revision 3c09259bb0041379a729b68367c11cbc56618b5e83ca8617700a47315029d075 --verdict approve|revise --note "<owner's exact words>"`; remove the `Waiting on owner:` line; stop the server by PID (41412, then 41372, 41371). After `revise`: fix the mock-up, new revision, same gate.
- After approve: P2 foundation. Remove `entry` from `ga.json` (R1), `npx ga init agent-book-game --adopt --id agent-book-game --title "The Clerk's Hatch" --template room-management --style ink-and-paper`, then greybox (S007 through the test hook) and OWNER GATE 3.
