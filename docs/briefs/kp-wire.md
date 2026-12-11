Goal: show key points first in the greybox (owner decision O-1): the S001 leaflet and the messages ruling open with short bullets; the book's full text stays one tap away, unchanged. Then render the style-gate stills. Sized for about 45 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Game: `BF/agent-book-game/game/`.

Files you own:
- new `BF/tools/build-data.mjs` (key-points part only; Spec 1 adds the book part later) and its output `game/data/ch2/key-points.json` (generated, committed; only this script writes `game/data/ch2/`, PLAN R40);
- `BF/tools/check-key-points.mjs`: you may add an exported check function for `build-data.mjs` to call; its command-line behaviour stays the same;
- `game/src/ui/reading.js`, `game/src/ui/app.js`, `game/src/ui/benches/messages.js` (ruling view only), `game/src/ga-adapter.js` (read-step actions only), `game/style.css` (new classes, tokens from `game/tokens.css` only, no raw colours), `game/i18n/en.json` (new keys only; never change an existing key or a locked Appendix B string);
- `BF/agent-book-game/production/evidence/` (the stills and `target-set.json`) and removal of `BF/agent-book-game/production/mockup/` (the old ink-and-paper mock-up, replaced by stills of the real game);
- `BF/docs/worker-notes/kp-wire.md`.
Don't edit `game/tokens.css`, `game/fonts/`, `game/src/engine/`, `content/` (if a bullet is wrong, report it), `data/`, `requirements.json`, `design/` or the prompt.

Read first:
- `BF/docs/PLAN.md` section 4 bullets "Key points first", "Pager", "Accessibility", "Challenges" (Grep for them), and section 8 (test hooks).
- `BF/content/ch2-key-points.json` and `BF/tools/check-key-points.mjs`.
- `BF/docs/worker-notes/restyle.md` and `BF/docs/worker-notes/greybox.md` (how the screens, the stills tool and the hooks work).
- The files you own, and `game/data/greybox.json` (how S001's text and the ruling lines reach the screen).

Build:
1. `tools/build-data.mjs` (Node ESM, no packages, paths from the script's own folder): run the key-points check (exit 1 on any problem, printing them); write `game/data/ch2/key-points.json` = `{"v":1,"units":{"<unit-id>":{"lines":[a,b],"points":[{"text":"…","lines":[a,b]}]}},"rules":{"K7":{"points":[…]}}}`. Run it: `node BF/tools/build-data.mjs`.
2. S001 leaflet opens on a key-points card: the unit heading, a "Key points" label, the 3–6 bullets in the Playful Geometric look, and two controls: Done (the leaflet counts as read when its key points are shown; the filing stamp as now) and a full-text control (label under eight letters, for example "Book", with an `aria-label` "Full text"). The full-text control opens the existing pager on the unit's full text, unchanged; from the pager, Back on its first page (or a "Points" control) returns to the key points, and Done stays reachable. Tapping a bullet opens the full text at the page holding the bullet's first line if the blocks carry line numbers; otherwise at page 1 (say which in your notes). Keys: arrows still page only inside the pager; Esc closes as now.
3. Ruling view: after a send, show the verdict as now, then the bullets of the ruling's first rule (`ruling.rules[0]`) under its id, then each further rule id as a collapsed row that opens its bullets on tap; the `Example data` tag as now; the book lines the ruling shows today move behind a control (label under eight letters, for example "Book", `aria-label` "Book lines") and stay exactly as rendered today when opened. The retry control stays visible and never covers text (phone included).
4. `__GA__`: a read step's `legalActions` include opening the full text and Done from the key points (and still exactly one `idle`); `status()` is `won` after Done. Keep `window.__abg` working.
5. All new UI copy in `en.json` under new keys; the UI reads keys only. Buttons in one row or column stay under eight letters or are icons with an `aria-label` (Game-Anything's U28 check).
6. Touch targets at least 44 px; visible focus; text contrast as in the restyle notes; bouncy motion only without reduced motion.

Look and stills:
- Run `node BF/tools/stills.mjs BF/agent-book-game/qa/shots/kp` and open the reading and ruling stills at both sizes with Read. If the stills tool can't reach a screen you changed, fix the tool. Fix what looks wrong, run again. Also `npx ga shots agent-book-game` once; open its opening, mid-play and result images.
- Then the gate evidence: run `node BF/tools/stills.mjs BF/agent-book-game/production/evidence`, remove the old PNGs there that the tool did not just write, and write `BF/agent-book-game/production/evidence/target-set.json` as a JSON array with exactly the two bench stills: `{ "path": "production/evidence/style-bench-<w>x<h>-en.png", "width": <w>, "height": <h>, "locale": "en" }` for 1280×800 and 390×844 (paths relative to the package). Remove `BF/agent-book-game/production/mockup/`. Check each PNG's pixel size (`sips -g pixelWidth -g pixelHeight <file>`).

Check before you report: `node BF/tools/build-data.mjs` → 0 problems; `node BF/tools/check.mjs` clean; `npx ga spec-check agent-book-game --lint` clean; `rg -n "#[0-9a-fA-F]{3,8}\b" BF/agent-book-game/game/style.css` finds nothing.

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint` or `ga serve`. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/kp-wire-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. Delete debugging screenshots you make outside `qa/shots/` and `production/evidence/`.
Step cap: after about 45 tool calls, stop starting new work, write what is done and what remains to `docs/worker-notes/kp-wire.md`, and report.
Done when: S001 and the ruling open on key points with the full text one tap away, the stills show it at both sizes, the evidence folder holds the eight stills and `target-set.json`, and the checks are clean.
Report in 12 lines or fewer: files changed, how a player moves between key points and full text, ruling layout, `__GA__` change, stills paths and sizes, check and lint results, open issues. Details in `docs/worker-notes/kp-wire.md`.
