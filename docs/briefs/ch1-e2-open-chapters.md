# Brief: open chapters with an order notice, plus the E1 fix round (id `ch1-e2-open-chapters`)

Read `docs/briefs/ch1-common.md`, `AGENTS.md` "Rules for later chapters" (test budget), and `docs/verify/2026-12-12-ch1.md` (E1 results so far, keep them).

## 1. Owner request U35 (2026-12-12, owner's words in Arabic, record them verbatim in `requirements.json` from `docs/ch1-slice-feedback.md` round 4, which the lead adds)

Every built chapter in the book hall is open. No lock.
- `seq/world.js` `chapterStatus`: `open` is true for every built chapter whose data loads. Add `outOfOrder: true` when an earlier built chapter is not done.
- `ui/hall.js`: entering an `outOfOrder` chapter shows a small in-page notice (not `window.confirm`): "It is better to finish Chapter {n} first." with two buttons, "Go anyway" (enters) and "Back" (closes). Focus goes to the notice, Escape closes it, styles in `hall.css` with the existing tokens. Done and in-order chapters enter with no notice. Unbuilt chapters stay "Coming later".
- Strings in `en.json`. Drop the `hall.prerequisite` label if nothing uses it.
- Progress stays per browser in `localStorage` (`agent-book-game:v2`); don't change `save.js`.
- `requirements.json`: add U35 and a requirement R34 for the rule above; mark the old unlock requirement (find it: "Chapter N opens when chapter N-1 is complete") as replaced by R34. Update `docs/PLAN.md` chapter world section in one line.
- Tests: update `tests/world.test.mjs`, `tests/hall.test.mjs`, `tests/e2e/j11-book-hall.test.mjs` for the new rule (Chapter 2 open on a fresh save, notice shown, Go anyway enters, Back stays).

## 2. Fix round for the E1 failures (one round each)

- Lint: `R32: user requirement must quote the request verbatim`. Fix R32's quote from `docs/ch1-slice-feedback.md`.
- `assets`: `book/ch1/fig1-*.svg is shipped but not in the manifest`. Add them the way Chapter 2 figures are listed.
- `copy`: "A Coding Agent typically needs three kinds of background: ..." is above the plain-language limit. Split it into short sentences in its Chapter 1 source, rebuild data.
- Don't touch `anim`, `art`, `world`, `render`, `feel`, `outcome`: they go to the report as known problems.

## 3. Checks, once each, logs in `.logs/ch1-e2-<name>.log`

1. `node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`
2. `node --test --test-concurrency=1 tests/*.test.mjs`
3. `node --test --test-concurrency=1 tests/e2e/j11-book-hall.test.mjs` (only the hall journey; the others passed in E1 and their inputs did not change)
4. `npx ga spec-check agent-book-game --lint`
5. `npx ga verify agent-book-game --only assets,copy,difficulty,dominance,groundTruth` plus any non-ux suite that E1 did not reach (E1 reached up to `outcome`; read the suite list from Game-Anything). 30-minute limit, stop by PID if passed, record HUNG.
6. `npx ga verify agent-book-game --only ux`, 25-minute limit, same rule.
7. `npx ga build-id agent-book-game`

## 4. Write

- Update `docs/verify/2026-12-12-ch1.md`: add the E2 rows and every verify suite result (E1 rows stay; mark which run each came from).
- `REPORT.md` "Chapter 1 and the book world" section (E1 started it): add U35, the full results and "Known problems" per failure group (product or test-tool, with log path), plus U32 (plain hall, deferred).
- `PROGRESS.md` Appendix D: one row per open failure group.

## Reply

12 lines or fewer: changed files, totals per command, failure groups one line each, build id.
