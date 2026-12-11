# PROGRESS — Agent Book game, area 1: Chapter 2, Context Engineering

## Tasks
- [x] Clarify files, oracle equal to every answer key, red-team.
- [x] Concept gate, style gate, `ga init --adopt`, greybox gate.
- [ ] Reading engine and the in-world book (Spec 1).
- [ ] Sequence, save, index and review (Spec 2).
- [x] All 16 challenge families with rulings and replay seeds (Specs 3 to 5).
- [x] Thought questions and lab cards (Spec 6).
- [x] Transfer code, offline and install (Spec 7).
- [ ] Credits, chapter end, `vercel.json` (Spec 8).
- [ ] Feedback rounds, `ga verify`, journeys, report.

## Phase notes
- Entries up to `604e26e` (11 more lines, after the `9ca012c` batch) moved word for word to `docs/progress-archive.md`.
- 2026-12-11: lead 10 resumed from `9fcf97f` (clean, only `main`, load 4.7). `slice-fix-5` (n 51) ‖ `pack-fix` (n 52) launched. P4 briefs written: `domain-review` (n 53), `e2e-common` + `e2e-a` (n 54) + `e2e-b` (n 55), `verify-1` (n 56). Default: J1–J10 as `node:test` files with the `playwright` library (no `@playwright/test` installed), each starting `tools/serve-headers.mjs`; journey writers run their own files once to fix selectors, the checker runs everything on final `main`.
- 2026-12-11: `pack-fix` merged: `vercel.json` PLAN §4 headers (CSP all `'self'`, `img-src` + `data:`), `tools/serve-headers.mjs`; Playwright at 1280 and 390 on title, S001, S017 math, S007, index, Export, Credits, SW, S074, chapter end: 0 CSP violations, 0 console errors, no relaxation. Temml MIT licence, `Temml.woff2` to `reuse`, art-check assets passes. `close` room opening (S074, seen) shows `chapter-end.webp`; the chapter-complete scene shows it too (owner may want another picture for one: GATE 4 note). sw.js 202 files; check 74 files 0 failed.

## Rounds
Rows up to `604e26e` (10 more rows, after the `9ca012c` batch) moved word for word to `docs/progress-archive.md`.
| Step | Worker rounds | Review rounds |
|---|---|---|
| pack-fix | 1 (84 tool calls) | lead: stat + `vercel.json` diff |

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-11 (lead 10 resumed after HANDOVER READY: phase 3 after group B, `9fcf97f`)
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
  - O-6 Blind re-test (2026-12-11, owner's words: "Yes, re-test"): a second blind on the slice right after `slice-fix` merges, then fixes (≤ 3 rounds); not a gate.
  - O-4 Clerk images (2026-12-11, owner's words: "Keep as is"): the 15 images stay as delivered, including the man-like hatch silhouette next to the woman in `cast-clerk.webp`; no remake.
  - O-3 Fonts: download Outfit and Plus Jakarta Sans once and ship them inside the game (OFL; owner approved the download). Prefer the `@fontsource/outfit` and `@fontsource/plus-jakarta-sans` npm packages (exact versions from `npm view`), copy only the woff2 files and OFL texts into `game/fonts/`.

## Appendix D — Deferred blockers
| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | **Closed 2026-12-11** (`5348cef`): all 15 owner images in `game/art/`; title (key art / tall key art), bench Clerk and tab icon show them at both sizes, no grey shape left. Still to show, each in its own spec (not blockers): `area-ch2` and six `part-*` (Spec 2 area and part openings), `chapter-end` (Spec 8), three icons in the manifest (Spec 7), `social.png` only if the owner publishes. Was: 0 of 14 owner images in `assets/`: `icon-512.png` 512×512, `icon-192.png` 192×192, `icon-maskable-512.png` 512×512, `key-art.webp` 1600×1200, `key-art-tall.webp` 1080×1920, `area-ch2.webp` 1600×1200, `part-api.webp`, `part-cache.webp`, `part-prompts.webp`, `part-skills.webp`, `part-status.webp`, `part-compression.webp`, `chapter-end.webp` (each 1200×900), `social.png` 1200×630; plus the concept's added slot `cast-clerk.webp` 900×1200 transparent (GATE 1, kept by default). Grey placeholder shapes stand in (D9). | `assets/` empty at start (dispatcher brief). Prompts written only after OWNER GATE 1 (`visual-assets-prompt.md`). | Owner sends images; dispatcher runs `/orchestrator-workflow assets agent-book-game`. |

## Prompt findings
| # | Spec section | Prompt says | Data needs | Built |
|---|---|---|---|---|
| F-1 | §0 Scope, §3, J3 | "42 reading units", "41 reading steps", and J3 "every unit in `sections.json` was shown" | Unit `thought-questions` (lines 1113–1123) has no read step in `coverage-map.json` | Its text opens S075 as paged reading, so every unit is shown (PLAN I-1) |
| F-2 | §0 `requirements.json` | `ruleSources` from `data/knowledge-rules.json` | its `scope` is free text; the Game-Anything schema needs `public`/`private` | `public`, text moved to `summary` |
| F-4 | §4, J3 | the full chapter text is read in the world; J3 "every unit in `sections.json` was shown" | owner decision O-1: key points first, full text on tap | J3 checks key points shown and full text reachable for every unit |
| F-5 | §3 cache-cost (S023), K19 | the concept and K19's knowledge entry treat a single request as a plain stamp (no cache write pays off) | `data/expected/cache-cost.json` keys `cost-single-request` as `write` (saved −2,500) | built to the answer key; the ruling's till shows the net loss |
| F-3 | data | `sections.json` `footnoteRefs` | `research-extension-editable-and-composable-kv-cache` lists `[]` but its text cites `ch2-2` | refs built from the text (R13) |


## Next
- HANDOVER READY: phase 3 (inside P3, after group B). Lead 9 context 206k. Only `main` (`604e26e` + progress commit), no workers, no worktrees, no servers, everything committed. A fresh lead starts here. O-5 governs: run to the end; GATE 4 only on the full chapter after the P4 first pass; no owner questions between gates (take the plan default, record it with the reason). O-6: blind re-tests on the slice, not a gate; rounds 1 and 2 used, round 3 = `slice-fix-5` with no blind after it.
- On `main` now: every spec built and merged (Specs 1–8: questions, labs, transfer, offline, credits, chapter end, area/part art); blind #4 imported (FAIL, P1 S007 capsule 1; see archive). sw.js 201 files; check 73 files 0 failed; spec-check clean.
- NEXT (`uptime` first; at most 4 at once): `slice-fix-5` (O-6 round 3, last; n 51, port 5461; owns `app.js`, `style.css`, `messages.*`, ruling view, `reading.js` stamp/Done, S001–S006 key points) ‖ `pack-fix` (n 52, port 5462; `vercel.json` PLAN §4 headers + CSP proof with new `tools/serve-headers.mjs`, Temml MIT licence into `game/fonts/temml/` and `reuse`, `close` room art, `chapter.js:27` comment). Disjoint files. Then `drag-kit` (n 50; after `slice-fix-5`, both touch `app.js` and `messages.js`). Each: `git worktree add .worktrees/<id> -b w/<id>`, one-line Agent prompt `Read docs/briefs/<id>.md in <BF> and do it.` (`owf-worker`, sonnet, xhigh).
- After `slice-fix-5`: whatever P1/P2 the blind found and round 3 did not fix goes to P4 and `REPORT.md` (O-6), no further slice rounds.
- `merge-bench.py` unions BOTH sides of any conflict, code files included: after a merge that conflicted in a `.js` file other than registries, read that hunk (`git diff HEAD -- <file>`) and fix the union by hand (happened in `app.js` `card()` at group B).
- Every merge from now on: `node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`, commit the regenerated files.
- Every later worker has a saved brief; each needs only `git worktree add .worktrees/<id> -b w/<id>` (from BF) and the one-line Agent prompt `Read docs/briefs/<id>.md in <BF> and do it.` (`owf-worker`, sonnet, xhigh). `docs/briefs/spec-common.md` holds the shared rules for Spec 6–8 workers.
- Merging a bench: commit on its branch, `git merge --no-edit w/<id>`, then `python3 docs/lead/merge-bench.py "<BF>"` (keeps both sides in `en.json`, `ch2-key-points.json`, `index.html`, `benches/index.js`, `stills.mjs`; validates JSON; it does not `git add`), check the registry and `<link>` lines with `rg`, then `git add -A`, `node --check tools/stills.mjs`, `node tools/check-key-points.mjs`, `node tools/build-data.mjs`, `node tools/check.mjs`, commit, `git worktree remove`.
- Ports: 5410 + n; skip n = 22 (5432 is the Mac's Postgres). Used up to n = 49 (5459); reserved: 50 drag-kit, 51 slice-fix-5, 52 pack-fix; next free n = 53.
- `ga shots` hangs at 0% CPU on most bench runs: after ~4 minutes with an empty log, stop it by PID (`pgrep -f "<worktree>/agent-book-game"` prints PIDs only; never `pgrep -fl` or `ps e`, they print the environment with a token).
- After all of the above: P4 first pass: domain reviewer + `qa/ground-truth.json` (cases: normal, boundary, tempting mistake per deciding rule). It must settle: K19/F-5 `plain` decoy; `knowledge.json` `verification` lines that disagree with the data (K19, K20, K23, K26 till wording, K32, K38, K40, K42); run-loop `check` ignoring `roles`; prompt-rules empty tray wins "no rule" draws on a lazy send; compression `tagged` empty press wins an all-tagged even draw; billing `rounding: before` ruled wrong when both orders print the same sum; S020 `cache-time-in-system` (seam 0) has no probe-able copy; S040 ruling leads with K12 (K28 collapsed); K36 has no key points (section has no `L` range); status-bar probe can burn a lamp on a TODO case; skills draft gets 2 probes in practice (machine keeps the last lamp). Then `review`, `art-review`, `blind` on the final build, `npx ga verify` (output to `.logs/`, `--details` only for failures), `node --test tests/*.test.mjs` (none run yet; known fixes: `tests/seq-play.test.mjs` lines 83, 85 read `readSave().labs`; `tests/reasoning.test.mjs:44` rule order per protocol and `:52` no throw on an unknown kind; `seq-ui-fix.test.mjs:46-50` and `attention-bench.test.mjs:51` call `generate(seed, kind, 'review')`; `tests/prefix-cache-kv-bench.test.mjs` not written), J1–J10 at 390 and 1280, console errors, `check-pages` on all 42 units at both sizes plus 390×664, 844×390, 360×640. Fixes ≤ 3 rounds, `REPORT.md` draft, then OWNER GATE 4 with `npx ga serve agent-book-game` (end that turn per the dispatcher rule: commit `OWNER GATE: feedback`, then SendMessage the dispatcher).
- Dispatcher rule (owner, 2026-12-11): whenever a lead ends a turn to stop (not to wait for a worker), commit last with `HANDOVER READY: phase <n>`, `OWNER GATE: feedback`, `BLOCKED: <reason>` or `FINISHED` in the subject, then SendMessage `local_7ed3a4f2-6918-47a8-a589-46bddff9e0bf` one line: marker, hash, one sentence.
- Open items (fold into briefs or P4): `docs/concept.md` §7 says reading sheet 620 px, built 720 px; PLAN §6: per-step lamps reset on reload; `ga verify` U28/U7 unmeasured; bullet tap to a later page untested; math page counts machine-dependent; pager tick dots cap at 5; footnote popover and lightbox not exercised by a check; `roundHalfUp` copied in several engines (hoist to `engine/num.js` in P5); E-18 draw variety outside billing (P5); compression odd seeds never give a `usage` counter-case; pet-shop runner clock costs are a worker default; pet-shop plugin fetches its wall file itself (inline `cagesFile` in `chapter.cases`, E-23, P5); injection has no `refusal` (unreachable); phone S009 test lane found by scrolling; phone S007/S009 benches hide the hall map to fit the progress note; S007 id pill wraps at 1280; shared `.hint` slot in `style.css` (`left:420px; top:-190px`) hits wrapped customer slips; Clerk slip overlaps the hint at 1280 on long questions; 601–1199 px widths and keyboard play not checked; bench CSS focus overrides must keep the 3 px outline; matrix "one more row" what-if not built; Clerk strip shrink on pet-shop not done; skills reference folders identical per case; `ga shots` not run by most bench workers (P4 art-review and `ga verify` cover it).
