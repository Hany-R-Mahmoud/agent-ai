# seq-core-fix (worker 11, Spec 2 fixes, machine side)

Status: items 1-9 done, checks clean. Not committed. `tests/seq-core-fix.test.mjs` written, not run (R43).

## Files
`game/src/game.js`, `game/src/save.js`, `game/src/ga-adapter.js`, `game/src/ui/benches/index.js` (interface comment only), `game/i18n/en.json` (new key `lab.continue`), `tests/seq-core-fix.test.mjs`.

## What changed
1. Major 2: `createGame` calls `onSaveChange`; `done` is unioned, `best` max-merged, `labs` taken from the save, then `emit()`. `reviews` and `seals` are not copied into the state: the UI reads them with `readSave()` on every render, so the emit is their merge. Ignored while a scratch save is on.
2. Idle only: `legal()` returns `[idle]` for `s.finished && s.solo`. At the chapter's end (`finished`, not solo) the room's `open:<id>` moves stay legal.
3. Probe wipe: the machine wipes the slip when the plugin `act` returns a truthy value other than `'same'`; `'same'` is legal and keeps the slip; `false` is not the family's id. Interface comment in `benches/index.js` updated. The plugins still return `true` for `pick`/`cancel` (see "For other owners").
4. Lamps kept: `s.mem[step]` (JSON, inside the state, so `snapshot`/`restore` still carry everything) holds phase, family, caseIdx, nCases, caseStars, retries, stake, lamps, case, build, held, probe, probes, result, counter, sealed. It is written when a first-pass bench or ruling is left for another step and read back when it reopens; `finish` drops it. Review replays are not kept (they carry no stars). The cold mark stays in `s.cold` as before: it lives for the session and goes out at another room's door, so it is not copied into `mem`. **Limit for PLAN section 6: a reload resets lamps, probes, case and cold mark (PLAN Save has no field for them).**
5. Bad first case: `open` checks that `firstPass` is not empty and every id is in the cases file; otherwise `phase = 'soon'`, `family` stays null.
6. Scratch save: `save.js` has `scratch(on, from)` and `isScratch()`; while on, `readSave`/`writeSave` use memory only. `reset(seed, step)` with a valid step turns it on with a blank save (`?step=` run); `jump` and `finishAll` turn it on with a copy of the current save. A plain `reset()` turns it off. The storage listener ignores events while it is on. Not covered: `createGame` runs `resume()` on the real save before any `?step=` reset, and that `open` rewrites the same `at` (idempotent). `ga.json`/harness: a `?step=` run starts with nothing done, so a step is never already done at the start; `status()` is now `won` when `finished` or when the step is in `done` and not in review mode, so a reopened finished step reads `playing` until its replay ends (solo: `won` at the last Continue; full run: walks on).
7. Dead code removed: `result.key`, `result.lamps`, `result.retry`, `s.stars` (a local now). **`game.sent` kept**: `tests/run-loop-bench.test.mjs` (lines 25-29) calls `g.sent()`.
8. Lab walk: `finish` goes to the lab card that follows the step in book order (first time the step is done only, not in a replay or a `?step=` run); phase `lab`, legal `continue`, `mark`, the room's opens, idle. `continue` in the lab phase goes to the next lab in a row (S051 then S052) or else the next required step; none left ends the chapter. A lab never enters `done`, so points and `nextRequired` are untouched. A solo lab run ends (`finished`) at Continue.
9. Every `legal()` branch still ends in exactly one `idle` (checked in the play run and the written tests).

## Exact `app.js` change for the lead (the lab card shows only `mark` today)
In `card(s)`, lab branch, `div.cardrow`, add before the mark button:
`h('button.pill', { type: 'button', 'data-ga-action': 'continue' }, t('lab.continue')),`
The string `lab.continue` ("Continue") is in `en.json`. The action id is `continue` (same id as the ruling's Continue; the machine picks by phase).

## For other owners
- seq-ui-fix: `ui/benches/messages.js` `act` (and `run-loop.js` `act`) should return `'same'` for `pick` and `cancel` (and for a `wire`/`move`/`pin` that changes nothing), else a pick still wipes the probe slip.
- `tests/seq-play.test.mjs` lines 83 and 85 read `store` after `jump('S011')` + `mark`; `jump` now writes a scratch save, so read `readSave().labs` there. Lines 37 and 67 (`reset(1, 'S007')`) are fine.
- `tests/seq-ui.test.mjs` reads through `readSave()` (scratch-aware): fine.

## Checks
- `node tools/check.mjs`: checked 43 files, 0 failed. `ga spec-check ... --lint`: contract well formed.
- Playwright (`.logs/seq-core-fix-playcheck.mjs`, log `.logs/seq-core-fix-play.log`), fresh profile, port 5421 closed after: S001 to S010 played (S007 bench with a probe, S009 with the engine key), S011 lab card after S010 with `continue`, `mark` and one idle, Continue goes to S012; pick then cancel keeps the probe slip (the page wraps the messages plugin to return `'same'`, since messages.js is not mine); one wrong commit then leaving S007 and returning keeps 2 lamps and the same retry case; a second tab marks S012 done and the first tab's state shows it with no reload; `finishAll` leaves `localStorage` unchanged (83 done in memory, opens stay legal); no console errors. The lab card in the DOM has only the `mark` button until the `app.js` change above.
- Not run: `tests/seq-core-fix.test.mjs`, other suites, `ga verify`.
