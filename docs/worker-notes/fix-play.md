# fix-play notes

Files changed: `game/src/ui/index-view.js`, `ui/benches/messages.js`, `ui/benches/run-loop.js`, `ui/benches/run-loop.css`, `game/src/save.js`, `game/i18n/en.json` (the only locale file), a `/* fix-play */` block at the end of `game/style.css`, new `tests/fix-play.test.mjs` (written, not run).

## Done
1. Index: `built()` now counts `question` steps, so S075-S083 show open or locked and S075 opens (play check: 0 "Not built yet", S075 opens as phase `read`, the Q1 opening pages).
2. S009: the Total messages dial has a start mark line ("Start mark 2: the system and user slips", const `OPENING = 2` = the `system` and `user` roles in the engine's `solve`). A wrong Send says per field: right, "too high", "too low", "the roll does not end that way" (Ending), or "not set". It never prints the key. Strings `loop.high`, `loop.low`, `loop.wrongOut`, `loop.start` added; `loop.wrong` removed; `loop.wrongUnset` shortened.
3. S007 capsule 2: wiring a ribbon onto a hook another ribbon already holds leaves both there (the engine never bumped a ribbon to End; the blind agent saw two ribbons on one hook and the free call id waiting at End). Now the coach note names both slips and the free hook ("Slip 4 and Slip 5 both hang on get_weather. Move the Slip 5 ribbon to get_current_time."), and the other ribbon's slip gets an amber ring and a badge "Hangs here too" until the next move. No motion, so reduced motion is honoured. Strings `move.wireShared`, `bench.bumped`. CSS: `.bumpt`, `.slip[data-bump]` in the `/* fix-play */` block.
4. S007 capsule 1: the yellow "Tap the pin ring" tag and the pulsing ring on End (they gave the answer) are gone (`bench.cue` removed). Until the first move the hint is `bench.hint1`: "Every call needs a result of its own. Look for what is wrong, then fix it. A pin marks a fault you cannot fix. Then pull Send." Later capsules keep `bench.hint`. The part tags (slip tag, pin ring, hook, ribbon end, gap) stay. `style.css` still holds the dead `.cuetxt` and `[data-cue]` rules (fix-look can delete them).
5. Reload: root cause is in `game.js`. `app.js` shows the bench's point on the last ruling (`filing`), but `done` is saved only at "On to"; `at` holds no capsule. A reload there shows 6 points and capsule 1. `save.js` now keeps `at.stars` (the stars of capsules already won, list of 1 to 3, dropped when bad). The `game.js` part is below.

## For fix-ga (`game/src/game.js`, verified on a scratch copy: reload after capsule 2 resumes at capsule 3 with stars 3, 3; reload at the last ruling keeps 7 points and files the bench, moving on to S008)
- `persist()`: `at: { step, block: s.block, ...(s.family && !s.review && s.caseStars.length ? { stars: s.caseStars } : {}) },`
- `send()`: `if (!s.review) s.caseStars.push(stars);` becomes `if (!s.review) { s.caseStars.push(stars); persist(); }`
- `open(id, { resume = 0, skipIntro = false, ret = null, stars = [] } = {})`, bench branch: `const won = s.review ? 0 : Math.min(stars.length, list.length);` then in the `Object.assign` use `caseIdx: Math.min(won, list.length - 1)` and `caseStars: stars.slice(0, won)`, and `startCase(... pool.find((c) => c.id === list[s.caseIdx]) ...)` instead of `list[0]`.
- `resume()`: pass `stars: save.at.stars` to `open(...)`, then
  `if (s.family && !s.review && s.caseStars.length >= s.nCases) { s.best[s.family] = Math.max(s.best[s.family] ?? 0, Math.min(...s.caseStars)); finish(stepOf(save.at.step)); }`
Until this lands, a reload on the last ruling still shows 6 points; mid-bench reload still restarts at capsule 1.

## For fix-units (tests)
- `tests/seq-ui.test.mjs` line 61: `st('S075')` is now `'locked'`, not `'soon'` (comment "question steps are not built yet" is stale).
- No other test reads the changed run-loop ruling text (`run-loop-bench.test.mjs` only checks 4 lines).

## Not done / open
- Looks: stills not run (step cap). Looked at S009 start at 390x844 and S007 capsule 2 at 390x844 (new badge), by script screenshots.
- Wrong-Send lines were played only with nothing placed ("not set"); the too high / too low lines are covered by `tests/fix-play.test.mjs` (not run).
- `node tools/check.mjs`: 75 files, 0 failed. `npx ga spec-check --lint` not run.
