# PROGRESS — Agent Book game, area 1: Chapter 2, Context Engineering

## Tasks
- [ ] Clarify files, oracle equal to every answer key, red-team.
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
- 2026-12-11: red-team `docs/red-team.md`, 43 findings, all accepted into `docs/PLAN.md` (commit `606df20`). Adjusted: R7 — `concept.md` moves to `docs/` after GATE 1 (not mid-review); R32 — service worker registers only off localhost or with `?sw=1`. Oracle rounding switched to half-up (R20) by worker oracle-round.

## Rounds
| Step | Worker rounds | Review rounds |
|---|---|---|
| P1 clarify | 1 | lead lint |
| P1 oracle A/B | 1 + 1 | lead re-run |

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
| D-1 | 0 of 14 owner images in `assets/`: `icon-512.png` 512×512, `icon-192.png` 192×192, `icon-maskable-512.png` 512×512, `key-art.webp` 1600×1200, `key-art-tall.webp` 1080×1920, `area-ch2.webp` 1600×1200, `part-api.webp`, `part-cache.webp`, `part-prompts.webp`, `part-skills.webp`, `part-status.webp`, `part-compression.webp`, `chapter-end.webp` (each 1200×900), `social.png` 1200×630. Grey placeholder shapes stand in (D9). | `assets/` empty at start (dispatcher brief). Prompts written only after OWNER GATE 1 (`visual-assets-prompt.md`). | Owner sends images; dispatcher runs `/orchestrator-workflow assets agent-book-game`. |

## Prompt findings

## Next
- P1: write clarify files, `docs/PLAN.md`, launch oracle worker, then concept workers.
