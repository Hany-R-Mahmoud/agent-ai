# spec7-transfer (worker 46, Spec 7a: transfer code)

Status: done, checks clean. Not committed. `tests/transfer.test.mjs` written, not run (R43).

## Files
- `game/src/seq/transfer.js` (new, pure): `encode(save)`, `decode(code) -> {ok, data} | {ok: false, error: 'prefix'|'encoding'|'checksum'|'shape'}`, `merge(local, incoming)`. Own crc32 (table), base64url over bytes from `TextEncoder`, canonical JSON built as a string (sorted keys at every level, no spaces, so integer-like keys keep their place). Decode trims, splits the checksum on the last `-`, parses into `Object.create(null)` objects (reviver), and checks only prefix, base64url, checksum and shape (`v` 1, `done` strings, `best` integers, `answers` strings; all four fields required).
- `game/src/ui/progress-view.js` (new): `progressUi(game, host)` returns `{actions, focus}`. The page (`section.pview`) covers the index sheet; siblings under it are `inert`. Export: read-only textarea with the code, `progress.copy` (Clipboard API, select-all fallback), Esc or Back closes. Import: textarea, `Check`, bad code shows `progress.bad`; good code shows `Steps done: n`, `Answers: n`, `progress.confirm`, Yes / No. Yes merges through `writeSave((cur) => ({...cur, ...merge(cur, data)}))` (save.js re-reads before it writes), then `game.state.done` / `best` take the merged values and the index redraws (points chip, rail, index rows). A failed write shows `save.failed` and changes nothing.
- `game/src/ui/index-view.js`: 3 lines (import, `progressUi(game, el)` + append `actions` to `.isum`, `focus()` asks the page first). The index holds the global actions: `seq-ui.md` has no menu, only the top-bar `Index` button and the rail tag that open it.
- `game/transfer.css` (new) and one `<link>` after `question.css` in `game/index.html`.
- `game/i18n/en.json`: `progress.*` extras (below). `tools/stills.mjs`: `--only=transfer`. `tests/transfer.test.mjs`.
- `save.js`, `game.js`, `app.js`: unchanged.

## Not exported
Only `v`, `done`, `best`, `answers` travel (answer key). `seals`, `reads`, `reviews`, `labs`, `at` stay on the device: a lab marked "I ran it" and the resume point do not move.

## Decisions
- Page state (`st`) lives in the module, not the DOM: `app.js` redraws on every window resize that is not typed in a textarea, and a phone keyboard closing after the paste would wipe the page. The state is kept while the old page is still in the document at build time and reset once the index has been closed.
- Refreshing the machine: `game.js` has no public refresh and is not mine. `progress-view.js` sets `game.state.done` and `best` the way game.js's own `onSaveChange` does, then fires a `resize` event (app.js redraws on it). Recommended change for the game.js owner, replacing that shortcut: `absorb: () => { const save = readSave(); s.done = union(s.done, save.done); for (const [k, v] of Object.entries(save.best)) s.best[k] = Math.max(s.best[k] ?? 0, v); emit(); },` in the returned object, then call `game.absorb()` in `yes()` and delete the `dispatchEvent` line.
- `game.restore(game.snapshot())` was not used: the snapshot turns the `answers` getter into a stale value.

## Checks
- `node tools/check.mjs`: 67 files, 0 failed. `ga spec-check .worktrees/spec7-transfer/agent-book-game --lint`: clean.
- `.logs/spec7-transfer-check.mjs` (not committed): `transfer.js` over both samples, the merge, `mergedCode`, the three rejects, every single changed character in sample 0 (136), tie and code-point merge, UTF-8, shape and `__proto__` cases: 163 checks, 0 mismatches.
- `.logs/spec7-transfer-playcheck.mjs` (Playwright, two fresh profiles, real localStorage, 1280x800 and 390x844, both ALL OK): A finishes S001 and S002, Export, Copy (clipboard holds the code; without the Clipboard API the field is selected), Esc closes the page then the index. B finishes S001, Import with one changed character: `progress.bad`, save unchanged; then the real code: summary `Steps done: 2`, `Answers: 0`, confirm, a resize keeps the summary, Yes: save `[S001, S002]`, no reload (window marker kept), game state and index rows updated, points chip 2 (was 1), rail tag S002 done, reload keeps it, empty field shows `progress.bad`, Back returns focus to Import. No console errors.
- Stills `agent-book-game/qa/shots/spec7-transfer/style-transfer-{index,export,export-full,import,bad,good,merged}-{1280x800,390x844}-en.png` (14), all opened.

## For other owners
- spec7-offline (service worker precache list): add `game/transfer.css`, `game/src/seq/transfer.js`, `game/src/ui/progress-view.js`.
- game.js owner: the `absorb()` line above.

## Open issues
- A long export code (a finished chapter is about 900 characters) shows in a 160 px textarea that scrolls; Copy and tap-to-select work. Good enough for a code nobody reads.
- Base64 trailing bits: a changed last body character that only alters discarded bits still decodes (same bytes, same checksum). The Python oracle accepts it too, so it is left as the key defines it.
- The merged line `Progress added.` stays on the index until it closes; a second index redraw keeps it.
- Strings added: `progress.exportHint|importHint|codeOut|codeIn|copied|selected|check|steps|answers|yes|no|merged` (the five locked `progress.*` strings were already in `en.json`).
