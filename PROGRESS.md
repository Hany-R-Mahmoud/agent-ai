# PROGRESS — Agent Book game, area 1: Chapter 2, Context Engineering

## Tasks
- [x] Clarify files, oracle equal to every answer key, red-team.
- [x] Concept gate, style gate, `ga init --adopt`, greybox gate.
- [x] Reading engine and the in-world book (Spec 1).
- [x] Sequence, save, index and review (Spec 2).
- [x] All 16 challenge families with rulings and replay seeds (Specs 3 to 5).
- [x] Thought questions and lab cards (Spec 6).
- [x] Transfer code, offline and install (Spec 7).
- [x] Credits, chapter end, `vercel.json` (Spec 8).
- [ ] Feedback rounds, `ga verify`, journeys, report.

## Phase notes
- Entries up to `604e26e` (11 more lines, after the `9ca012c` batch) moved word for word to `docs/progress-archive.md`.
- Lead 10 entries (8 lines, `9fcf97f` to HANDOVER READY: phase 4) moved word for word to `docs/progress-archive.md` under "Lead 10".
- Lead 11 entries (5 lines, e2e-c merge to the final-round imports) moved word for word to `docs/progress-archive.md` under "Lead 11".

## Rounds
Rows up to `604e26e` (10 more rows, after the `9ca012c` batch) moved word for word to `docs/progress-archive.md`.
Lead 10 rows (7) moved word for word to `docs/progress-archive.md` under "Lead 10".
Lead 11 rows (8, e2e-c to fix-play) moved word for word to `docs/progress-archive.md` under "Lead 11".
Lead 11's last 3 rows (fix-ga-b, fix-phone, fix-ga-c) moved word for word to `docs/progress-archive.md` under "Lead 12".
Lead 12 rows (5, fix-phone-b to verify-2) moved word for word to `docs/progress-archive.md` under "Lead 13".
Lead 13 rows (3, fix-look-b to fix-onboard) moved word for word to `docs/progress-archive.md` under "Lead 14".
| Step | Worker rounds | Review rounds |
|---|---|---|
| verify-2b (`be30871`) | 1 (check): check 75/0, units 417/417 (52 files incl. `tests/fix-play-b.test.mjs`), e2e J1–J10 54/54; `ga verify` onboarding PASS (2 choices, was 21), readability PASS (33 texts, was 15 under 18 px), controls NOT_RUN "No data-ga-state on <html>" (no `ga-kernel.js`; never run before) | report `docs/verify/2026-12-12-run2.md` § Run 2b |
| art-review-3 (imported, `qa/art-review.json`) | 1 (art round 3 of 3, review only) | verdict fail, mean 2.9 (animation, effects, life 2; palette, identity 4); ruling sheet covers bench/lamps/Clerk (65% desktop, 80% phone); "More below" pill over ruling text; same Clerk and header band in every room, no room backdrop (needs owner picture); book page 45% empty, S001 6th key point clipped, plain-text Index; phone late-bench room pill clipped + 200 px cream band, early-bench tags on ribbon target, 24 px pin rings; later benches reached by seeding the save; motion not assessed |
| blind-3 (imported, `qa/playtest-v2.json`) | 1 (blind-driven play round 3 of 3, review only) | FAIL: no ending (1280: Entry, Tube Room, Warm Shelf step 5 of 17; 390: title, room card, leaflet, Reasoning capsule 2); all sends 3 stars, no console errors. P2: Attention capsule 2 block numbering off by one; Run Loop dials read as a form, capsule 3 cap trap; Reasoning doors read as a menu; phone Reasoning doors below the fold. P3: "On to leaflet S008" internal id, ruling stars text with no separator, key-point lists cut with no hint, stray "1" under the Attention test lane, unexplained "BOOK RATING" |

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-12 (lead 15 resumed after HANDOVER READY: phase 4, `c211cdc`)
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- Chapter 1 run (2026-12-12, owner decision in chat): orchestrator-workflow loaded via Skill tool. Lead: Claude Opus 5.5, effort high (this session). Executor for every worker: Codex `gpt-6.2-sol`, reasoningEffort `low`, through T3 `delegate_task` with a saved brief in `docs/briefs/ch1-*.md`, in place of `owf-worker` Sonnet xhigh. The owner chose the two models; "one provider per run" read as: the executor stays on this model for the whole run. Lead reviews every worker result; fix rounds per the test budget.
- Executor switch (2026-12-12, owner's words: "continue with gemini for now"): Codex ran out of credits during Stage D; from `ch1-d3-integrate` on, workers run on Antigravity `gemini-4-hydrogen` (default thought level) through `delegate_task`, same briefs.
- Executor back to Codex (2026-12-12, owner's words: "u can use sol 6.2 again now, usage resetted"): `ch1-d3-integrate` finishes on Gemini (stopping it mid-edit would leave half-changed shared files); every worker after it runs on `gpt-6.2-sol` low again.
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
  - O-7 Lead context (2026-12-12, forwarded by the dispatcher): budget rule 8's handover line is 150k tokens, not 200k; the lead checks `get_usage` (`self`) after every merge. Above 150k: no new workers, wait for running ones, merge, update `## Next`, commit `HANDOVER READY: phase <n>` last, SendMessage the dispatcher, end the turn. Running workers are not interrupted.
  - O-8 Fix rounds cut (2026-12-12, forwarded by the dispatcher; owner's words: "أيوه، اختصر جولات التصليح بعد كده" — yes, cut the fix rounds from now on): after `blind-3` and `art-review-3` are imported, no more P4 fix rounds. Every open finding (blind-3, art-review-3, `ga verify` FAIL and HUNG groups, `controls` NOT_RUN, S007 items, the open items list) goes into `REPORT.md` as a known problem with the rounds left, and into the GATE 4 note. Then `REPORT.md` (first line `Done with deferred blockers: N`), OWNER GATE 4 (`npx ga serve agent-book-game`), commit `OWNER GATE: feedback`, SendMessage the dispatcher. The owner's GATE 4 fixes come after the gate, then stale reviews and `ga verify` re-run, then P5.
  - O-3 Fonts: download Outfit and Plus Jakarta Sans once and ship them inside the game (OFL; owner approved the download). Prefer the `@fontsource/outfit` and `@fontsource/plus-jakarta-sans` npm packages (exact versions from `npm view`), copy only the woff2 files and OFL texts into `game/fonts/`.

## Appendix D — Deferred blockers
| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | **Closed 2026-12-11** (`5348cef`): all 15 owner images in `game/art/`; title (key art / tall key art), bench Clerk and tab icon show them at both sizes, no grey shape left. Still to show, each in its own spec (not blockers): `area-ch2` and six `part-*` (Spec 2 area and part openings), `chapter-end` (Spec 8), three icons in the manifest (Spec 7), `social.png` only if the owner publishes. Was: 0 of 14 owner images in `assets/`: `icon-512.png` 512×512, `icon-192.png` 192×192, `icon-maskable-512.png` 512×512, `key-art.webp` 1600×1200, `key-art-tall.webp` 1080×1920, `area-ch2.webp` 1600×1200, `part-api.webp`, `part-cache.webp`, `part-prompts.webp`, `part-skills.webp`, `part-status.webp`, `part-compression.webp`, `chapter-end.webp` (each 1200×900), `social.png` 1200×630; plus the concept's added slot `cast-clerk.webp` 900×1200 transparent (GATE 1, kept by default). Grey placeholder shapes stand in (D9). | `assets/` empty at start (dispatcher brief). Prompts written only after OWNER GATE 1 (`visual-assets-prompt.md`). | Owner sends images; dispatcher runs `/orchestrator-workflow assets agent-book-game`. |
| D-2 | **Open 2026-12-12**: E1 `i18n` FAIL (product): step 3 text clips on desktop and Rule Desk clips on phone. | `.logs/ch1-e1-verify.log` | Carry forward. |
| D-3 | **Open 2026-12-12**: `copy` FAIL on two sentences of the book's own Chapter 2 text. Kept verbatim; the E2 rewording was reverted. | `.logs/ch1-e1-verify.log`, `.logs/ch1-e2-verify.log` | Owner may approve plainer wording. |
| D-4 | **Open 2026-12-12**: `firstlook` NOT_RUN: needs an independent newcomer review (`qa/firstlook.json`) | `.logs/close-final-verify.log` | Owner decision after the demo |
| D-5 | **Open 2026-12-12**: `blind` NOT_RUN / stale FAIL: no isolated blind report for this build; `blind-3` never reached an ending; not re-run, owner decision 2026-12-12 | `.logs/close-final-verify.log`, `agent-book-game/qa/playtest-v2.json` | Owner decision after the demo |
| D-6 | **Open 2026-12-12**: E2 `ux` HUNG (test tool). Stopped by PID at the 25-minute limit. The browser closed during shutdown. | `.logs/ch1-e2-ux.log` | Carry forward. |
| D-7 | **Open 2026-12-12**: E1 `anim` FAIL (product): idle and action-driven motion fall below suite targets. U28–U29 require the background circles and Clerk to stay still. | `.logs/ch1-e1-verify.log` | Carry forward. |
| D-8 | **Open 2026-12-12**: E1 `art` FAIL (product and evidence): A8 and A9 failed, A17 staging evidence missing. | `.logs/ch1-e1-verify.log`, `.logs/report-verify-2c.log` | Carry forward. |
| D-9 | **Open 2026-12-12**: E1 `world` FAIL (product): visible world fills 22% of desktop and 13% of phone, below 60% and 50%. | `.logs/ch1-e1-verify.log` | Carry forward. |
| D-10 | **Closed 2026-12-12**: E1 `life` passes with one visible character and 12 responsive actions. | `.logs/ch1-e1-verify.log` | E1. |
| D-11 | **Open 2026-12-12**: E1 `outcome` FAIL (product): idle 0/6, random 0/40, informed 12/12 won. The game has no loss state. | `.logs/ch1-e1-verify.log` | Owner decision. |
| D-12 | **Closed 2026-12-12**: E2 `difficulty` passes with four checkpoints and 12 matched runs. | `.logs/ch1-e2-verify.log` | E2. |
| D-13 | **Open 2026-12-12**: E2 `dominance` HUNG (test tool). 22/40 episodes completed before the 30-minute cutoff. | `.logs/ch1-e2-verify.log` | Carry forward. |
| D-14 | **Open 2026-12-12**: E2 `groundTruth` NOT_RUN (test tool). 0/12 episodes completed after the browser closed during shutdown. | `.logs/ch1-e2-verify.log` | Carry forward. |
| D-15 | **Open 2026-12-12**: E2 `spec` FAIL (test evidence). 34/34 requirements unassessed because the review belongs to an older build. | `.logs/ch1-e2-verify.log` | Carry forward. |
| D-16 | **Open 2026-12-12**: `review` stale FAIL: not re-run, owner decision 2026-12-12; last result `review-2` | `agent-book-game/qa/review.json` | Owner decision after the demo |
| D-17 | **Open 2026-12-12**: `art-review` stale FAIL: not re-run, owner decision 2026-12-12; `art-review-3` mean 2.9 (below 3.5) | `agent-book-game/qa/art-review.json` | Owner decision after the demo |
| D-18 | **Closed 2026-12-12**: Chapter 1 spec lint passes with the exact R32 quote. | `.logs/ch1-e2-lint.log` | E2. |
| D-19 | **Open 2026-12-12**: U32 (product): the book hall feels too plain. | `docs/ch1-slice-feedback.md` | Deferred by the owner. |
| D-20 | **Open 2026-12-12**: E1 `render` FAIL (product): no phone motion over 1.5 seconds. | `.logs/ch1-e1-verify.log` | Carry forward. |
| D-21 | **Open 2026-12-12**: E1 `feel` FAIL (product): desktop U18 click p95 198.2 ms against 100 ms. | `.logs/ch1-e1-verify.log` | Carry forward. |
| D-22 | **Closed 2026-12-12**: the order notice shows only for a chapter never entered; J1, J9, J11 pass 9/9. | `.logs/ch1-e3-journeys.log` | Lead fix in `seq/world.js`. |
| D-23 | **Open 2026-12-12**: E2 verify subset started before the J11 label correction (verification evidence). Three playable files changed during the run. | `.logs/ch1-e2-verify.log` | Keep as run evidence. |
| D-24 | **Open 2026-12-12**: Chapter 3 room art uses placeholders. The 390px room-end screen is empty above the panel. | Chapter 3 Stage D below | Integrate owner room art. |
| D-25 | **Suite confirmation open 2026-12-13**: The Pet Shop `i18n` run cleared the label clips. It still flagged all eight desktop dial buttons at step 148. | `agent-book-game/qa/subsets/i18n/verification.json` | After moving Recount beside the events, direct browser checks reached all eight dials at 1280×800. The saved suite result predates the Recount adjustment. |
| D-26 | **Closed 2026-12-13**: `copy` passes after four Chapter 2 key points were reworded (U36). | `agent-book-game/qa/subsets/copy/verification.json` | Lead reworded the last one. |
| D-27 | **Open 2026-12-13**: `spec` left 37/37 requirements unassessed because review evidence belongs to an older build. Fresh ticket ready. | `docs/worker-notes/ch3-f1-checks.md` | Independent review, import, and rerun. |
| D-28 | **Open 2026-12-12**: Chapter 3 E1 `launch` passed with a package layout warning for non-game files. | `.logs/ch3-e1-verify.log` | Carry forward. |
| D-29 | **Closed 2026-12-13 for `onboarding`**: the first prompt sits on the Book tab while Done is locked (R4). `copy` now reads the opened book text and flags a Chapter 2 book sentence over 25 words ("Chapter 1 compared context to an Agent's ..."); book text stays verbatim, so it stays open as a known result. | `docs/worker-notes/d29-onboarding.md` | Owner may decide. |
| D-30 | **Open 2026-12-13**: Chapter 4 room art still placeholders (4 rooms). | `PROGRESS.md` Chapter 4 entry | Owner generates the images. |
| D-31 | **Open 2026-12-13**: Chapter 5 room art still placeholders (6 rooms). | `docs/verify/2026-12-13-ch5.md` | Owner generates the images. |
| D-32 | **Open 2026-12-13**: Chapter 5 play findings in Chapter 2 benches: prefix-cache capsule overflows at 390 wide; messages pin ring covered by a slip tag at 1280; rank-list `rank:E:2` not clickable in the play tool. | `docs/worker-notes/ch5-build.md` | Owner decision. |

| D-33 | **Open 2026-12-13**: Chapter 6 room art still placeholders (5 rooms). | `docs/verify/2026-12-13-ch6.md` | Owner generates the images. |
| D-34 | **Open 2026-12-13**: Chapter 7 room art still placeholders (5 rooms). | `docs/verify/2026-12-13-ch7.md` | Owner generates the images. |
| D-35 | **Open 2026-12-13**: Chapter 6 and 7 play findings: messages bench (C6-S025) covers 2 controls at 1280; prefix-cache capsule overflows at 390 (same as D-32); credits page text clips at 390. The latency `check` bug (`rows(c)` called twice) was fixed at the Chapter 7 merge (d5ef109). | `docs/worker-notes/ch6-build.md`, `docs/worker-notes/ch7-build.md` | Owner decision. |

## Prompt findings
| # | Spec section | Prompt says | Data needs | Built |
|---|---|---|---|---|
| F-1 | §0 Scope, §3, J3 | "42 reading units", "41 reading steps", and J3 "every unit in `sections.json` was shown" | Unit `thought-questions` (lines 1113–1123) has no read step in `coverage-map.json` | Its text opens S075 as paged reading, so every unit is shown (PLAN I-1) |
| F-2 | §0 `requirements.json` | `ruleSources` from `data/knowledge-rules.json` | its `scope` is free text; the Game-Anything schema needs `public`/`private` | `public`, text moved to `summary` |
| F-4 | §4, J3 | the full chapter text is read in the world; J3 "every unit in `sections.json` was shown" | owner decision O-1: key points first, full text on tap | J3 checks key points shown and full text reachable for every unit |
| F-5 | §3 cache-cost (S023), K19 | the concept and K19's knowledge entry treat a single request as a plain stamp (no cache write pays off) | `data/expected/cache-cost.json` keys `cost-single-request` as `write` (saved −2,500) | built to the answer key; the ruling's till shows the net loss |
| F-3 | data | `sections.json` `footnoteRefs` | `research-extension-editable-and-composable-kv-cache` lists `[]` but its text cites `ch2-2` | refs built from the text (R13) |

## Next

Chapter 1 run (execution prompt: `prompts/library/collections/ai-agent-book-games/02-agent-book-ch1/execution-prompt.md`, PKG = that folder). The Chapter 2 run's `## Next` moved word for word to `docs/progress-archive.md`; nothing from it is resumed.

- [x] Stage A: PKG data accepted 2026-12-12 (`check_ch01.py` 19/19 match; 5 rooms, 40 steps, 9 challenges; new family `sort-bins`, reason in `PKG/STAGE-A-REPORT.md`; one fix round on sort-bins). PKG files are untracked in the portfolio repo; not committed by this run.
- [x] Stage B: book world done 2026-12-12. Parts B1 data, B2 save/transfer, B3a runtime, B3b hall, B4 spec (`spec-check --lint` passes), B5 journeys. Units 451/0; journeys 49/14, then the one cause (hall.css requested missing `art/world-map.webp`) fixed by the lead and the 7 failing files re-run 16/0 (`.logs/ch1-b5-rerun.log`). Chapter 2 data byte-identical; old v1 saves and `AB1` codes load. Owner art: `hallArt` stays null in `game/data/chapters.json` until `world-map.webp` arrives. Seen in shots: blank area above the Chapter 1 opening placeholder; empty space under the hall buttons at 1280.
- [x] Stage C: slice built 2026-12-12 (C1 sort-bins engine and bench, C2 first room `C1-room-intake` C1-S001 to C1-S008 played hall to hall at 390 and 1280). Waiting for the owner verdict.
- Slice round 1 (2026-12-12): owner verdict revise, exact words U28 to U32 in `docs/ch1-slice-feedback.md`. Fix round `ch1-c3-slice-fix`: still background circles (U28), still Clerk (U29), question next to its cards (U30), Book hall button and browser Back (U31). U32 (plain hall) deferred by the owner. Fixed and committed (C3, C4: 32 bench steps checked, units 454/454, J1 J9 J11 9/9).
- Slice round 2 (2026-12-12): owner verdict approve, exact words: "approved, build the remaining 4 rooms" (build sha256:8fddc8d4f98ce30d3a79499d3ab5424faf8c603234f4861c861789614e928359). Review server stopped. Stage C done.
- [x] Stage D: rest of Chapter 1 in book order. Done 2026-12-12: D1/D2 engines, D3 integration and layer separation (U33 U34), D4 key points (units 16 at 3-6, rules 19 at 3-4, answers 10 at 5-6; `check-key-points ch1` 0 problems; check 83/83; 15 focused tests).
- Stage D in progress (2026-12-12): workers `ch1-d1-loop-routes` and `ch1-d2-safety-review` (briefs in `docs/briefs/`). D2 stopped: "Your workspace is out of credits" (Codex executor). Its last message: all four bench retries and ten answers passed; a question-number bug found in screenshots, not yet fixed. Uncommitted worker edits: engine families injection, messages, prefix-cache, run-loop and `ui/question.js`, plus notes `docs/worker-notes/ch1-d1-loop-routes.md`, `ch1-d2-safety-review.md`. Review them before relaunching. Owner chose Gemini; D1/D2 edits reviewed and committed; integration worker `ch1-d3-integrate` launched.
- [x] Stage E: E1 end-of-chapter checks and E2 open-chapter change complete. Results are in `docs/verify/2026-12-12-ch1.md` and open findings are in Appendix D.
- [x] Chapter 1 closed 2026-12-12. Owner decision (2026-12-12): no full-chapter play and no `review`/`art-review`/`blind` unless the owner asks (`AGENTS.md` rules 4 and 5). Open failures: `REPORT.md` and Appendix D. Handoff for the next chapter packages: `docs/ch1-handoff.md`.
- Next: the owner returns to the package-writing agent for Chapters 3 to 10. Each chapter run is stages A, C, D, E (Stage B is done).

Chapter 3 run (owner: "execute", 2026-12-12; execution prompt `prompts/library/collections/ai-agent-book-games/03-agent-book-ch3/execution-prompt.md`, PKG3 = that folder). Lead Opus 5.5 high in this session; executor `gpt-6.2-sol` low through `delegate_task`, same as Chapter 1.

- [x] Stage A: PKG3 data accepted 2026-12-12 after one fix round (`ch3-stage-a-fix`: challenges 5 to 10). 25 units, 25 rules, 53 steps, 5 rooms, 10 challenges (sort-bins 8, pet-shop 1, run-loop 1), 20 cases, `check_ch03.py` 20/20 match, hashes stable. PKG3 files untracked in the portfolio repo.
- [x] Stage C done 2026-12-12 (`ch3-c1-integrate`): ch3 built in the catalog, 5 rooms (placeholders), 58 steps, 15 figures, sort-bins decisions split per chapter (`sort-bins-ch1.js`/`-ch3.js`, `sort_bins_ch1.py`/`_ch3.py`), authored pet-shop replays, U33 U34 added to requirements. build-data 0 problems (ch2 byte-identical), oracle 190/190, lint pass, check 85/0, 55 focused tests. Memory Desk played hall to room end at 390 and 1280; screenshots sent to the owner. Seen: phone room chip truncates ("M.."), Bench 9 Send below the fold at 390 (desk scrolls).
- [ ] Stage C: catalog entry built, first room plays, screenshots to the owner, no wait.
- [x] Stage D done 2026-12-12 (`ch3-d1-rooms`): Privacy, Retrieval, Library, Evidence played to room end at 390 and 1280; 8 benches wrong then right, 9 questions, 10 labs; chapter end and credits. Fixed: room chip shows full name (phone hides family and best-stars chips), Send beside the sort hint, empty ruling lists removed, Chapter 3 end heading. Chapter 1 and 2 bench replays fine. check 85/0, 25 focused tests. Open: room art placeholders (owner images), room-end screen at 390 is empty above the panel until the art arrives.
- [x] Stage E done 2026-12-12 (`ch3-e1-verify`): build-data 0, sw 317, check 85/85, oracle 190/190, units 458/458, journeys 65/65, lint pass; `ga verify` 11 suites: 8 pass, `i18n` (Chapter 2 billing clips), `copy` (book sentence, kept), `spec` (needs `review`) fail. Build `sha256:d6876b1549e3f9edb486d44127850b95deb8d657a70a49aaa3d8c0d2d3379f6d`. Results `docs/verify/2026-12-12-ch3.md`; known problems in `REPORT.md` "Chapter 3" and Appendix D. Chapter 3 closed. Owner art added 2026-12-13: area-ch3 (Brass Parcel Table-3), ch3-memory (Archive Drawer-1), ch3-privacy (Blank ribbon-5), ch3-retrieval (Twin Brass Chutes-6), ch3-library (Pastel divider stack-2), ch3-evidence (Blank Ledger-4); WebP q80, rooms 1200×900; placeholders off; build-data 0, sw 323, check 85/0, `ga verify --only assets` pass. Not looked at in the browser.
- Chapter 3 follow-ups (owner U36, 2026-12-13): three checks fixed (`copy` and `i18n` pass; `spec` needs a full independent review: the 2026-12-13 review was blocked by the harness because it covered a partial playthrough; findings R4, R30, R34 fixed in `ch3-f2-review`). Variety: 10 challenges in 6 families (sort-bins 3, compression 2, rank-list 1 new, pet-shop 2, prompt-rules 1, run-loop 1), new benches styled.

Chapters 4 to 10 queue (owner, 2026-12-13: "ابدأ تنفذ في الsections اللي بعد كده بالترتيب in queue من 4 لغاية 10"; placeholders for art; lead Opus 5.5 high; executor Sonnet 5.5 through the Agent tool from Chapter 4; Sol or Antigravity only when needed or for a second opinion). Packages `prompts/library/collections/ai-agent-book-games/0N-agent-book-chN/`. Generic briefs: `docs/briefs/book-stage-a.md`, `book-stage-cd.md`, `book-stage-e.md`. Per chapter: A (package), C+D (build and play every room), E (checks once), commit `Chapter N closed`.
- [x] Chapter 4 closed 2026-12-13: A (9 challenges, 6 families, new retry-ledger), C+D (every room played at both sizes), E (check 90/90, oracle 208/208, units 466/467 then fixed, journeys 63/65 then J11 7/7 after the fix, lint pass, verify 8/10: `onboarding` and `copy` fail with 'no new labelled prompt after Continue', D-29, likely from the R4 reading change; fix next). Build sha256:e49eff81d303360d5da0f0001e9821aa56de44ba33c231c62615cc55371e5a68.
- [x] Chapter 5 closed 2026-12-13: A (6 rooms, 85 steps, 13 challenges in 9 families, new prompt-rules mode cancel-policy), C+D (all 13 benches, room ends and chapter end played at both sizes with the new `tools/play-chapter.mjs`; injection stamps fixed), E (check 93/93, oracle 234/234, units 469/469, journeys 65/65, lint pass, verify 9/10: `copy` D-29 on Chapter 2 book text). Build sha256:2d958cb46e82443565b57055207c3c75bd7e6da1d2a8c3c90084a8fa10d40976.
- [x] Chapter 6 closed 2026-12-13: A (5 rooms, 94 steps, 13 challenges in 6 families; new modes cache-cost `latency`, run-loop `act-verify`), C+D (every room played at both sizes), E (joint with Chapter 7).
- [x] Chapter 7 closed 2026-12-13, built in parallel in a git worktree (owner suggestion: parallel workers for chapters that don't overlap), merged d5ef109. E for Chapters 6 and 7 together: check 102/102, oracle 286/286, units 477/477, journeys 65/65, lint pass, verify 9/10 (`copy` D-29). Build sha256:c5ba4693b9a49e9a21c3c6c9ddb6932564aedd50b0fe2e3efc996e384c106eb8. A: done after one variety round (5 rooms, 97 steps, 13 challenges: sort-bins 3, cache-cost `eval-stats` 4 (new mode), prefix-cache 2, prompt-rules 2, retry-ledger 1, run-loop 1; check 26/26).
- [ ] Chapter 8: C+D built in worktree `ch8-build` (all rooms played at both sizes). A done (5 rooms, 88 steps, 12 challenges: sort-bins 3, cache-cost `rl-numbers` 4 (new), prompt-rules 3 (new modes `reward-check`, `first-break`), run-loop 2; check 24/24).
- [ ] Chapter 9: A done (5 rooms, 65 steps, 12 challenges in 8 families, no new modes; needs ch6-8 modes; check 24/24).
- [ ] Chapter 10: A done (6 rooms, 81 steps, 14 challenges in 7 families, no new modes; needs act-verify and reward-check; check 28/28)
  - E1 verification and reporting complete. Results are in `docs/verify/2026-12-12-ch3.md`.
