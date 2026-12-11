# slice-fix-4 (worker 42), branch `w/slice-fix-4`

Status: items 1-5 done, looked at, played; not committed. `tools/check.mjs` 65 files 0 failed; `ga spec-check ... --lint` clean; `check-engine.mjs messages` 0 mismatches. About 70 tool calls (over the 45 cap).

## Done
1. [P1] Capsule 1 teaches. `content/first-pass.json` S007 is now `msg-missing-result, msg-swapped-ids, msg-ok-before-second-call` (capsule 1 = one move: a pin on the End slot; the clean case is last). Regenerated with `node tools/build-data.mjs` (changed only `data/ch2/first-pass.json` and `steps.json`). On the first capsule only (`caseIdx 0`, not review) `benches/messages.js` draws five small tags on the bench (`drawParts`: slip tag, pin ring, hook, ribbon end, gap; placed from live positions like the ribbons) and, while the capsule is the clean first-pass missing-result case and no move has been made, a cue in the End slot (amber "Tap the pin ring" and a violet ring that pulses only without `prefers-reduced-motion`). The cue goes after the first move for good (`moved` flag in the module). The tags stay on capsule 1 (also on its retry draw); the cue never shows on a generated capsule. No lesson screen, no verdict hint.
2. [P1] Ids readable: every call id and every result-slip id is a tag (`.idt`, 14 px bold mono, text `--fg` on white, 2 px `--fg` border) with its own shape and colour: circle pink, square violet, triangle mint, hexagon grey (an id no call holds). The ribbon, its end dot and the hook dot take the colour of the id they are wired to. Both ends carry the tag; nothing says which is wrong. Ids break after `call_`.
3. [P2] Missing result: the End slot is the empty place. When a call has no answering slip it gets `.hole`: wider (148 px) and shows a dashed tag of the call id that waits. Pin ring and the whole slot are at least 44 px. On the phone it is now a row at the end of the strip (the old `.endspot.alt` in the lever row is gone, JS and CSS). `bench.hint`: "... Tap a pin ring to pin a slip, or the End slot. Then pull Send." Round 1's move (pin on End, then Send) is exactly what is drawn; the play run solved it that way.
4. [P2] Counters: bench keeps one capsule counter (ticket) and one star line (`Stars so far: ...`); the ruling lost its duplicate "so far" line (keeps "Stars for this capsule: n"). Top bar: the stars carry the word "Stars" (`bar.stars`), points show their unit on the phone too, and the family stars show the saved best only until the last capsule is won (no more three stars after capsule 1). Leaflet line now reads "Step 1 of 2 in this room . leaflet 1 of 6 before the first capsule" (same count as the room card). Key point bug: all six points of a leaflet cite the same book line (`key-points.json`: lines [3,3] for each), so the page came from the line. `reading.js` now also gets the point text (`data-text`), finds the page and the sentence that shares most words with it (key points paraphrase the book) and marks it (`mark.kpmark`). Point 6 opens page 1/2 with "Figure 2-1 uses concrete content ... composed." marked; point 3 marks its own sentence. (The "Context engineering" highlight the blind player saw is the book's own emphasis.)
5. [P3] Ruling cards show the rule's name (`ruling.name.K2|K4|K5|K6|K7`; any other rule keeps "Rule <id>", no names exist yet for them). Key points still first, the book behind the Book button. Title card: "Area 1" above "Chapter 2 . The Sorting Hall". Phone: the "Example data" tag sits inline under the ticket text, the End slot and the hint take the controls row (hint 14 px, 3 lines, Probe under it), the rail scrolls sideways with fade edges (legend hidden on the phone, chips 40 px min).
6. Left alone (O-1).

## Files
`game/src/ui/app.js`, `game/src/ui/benches/messages.js`, `game/src/ui/reading.js`, `game/style.css` (one block at the end, "slice-fix-4"), `game/i18n/en.json`, `content/first-pass.json`, `tools/stills.mjs` (slice stills: capsule 1 pinned, ruling 1, capsule 2), this note. `data/ch2/first-pass.json` and `steps.json` are build output of the first-pass change. `ui/strip.js` untouched.

## Strings (en.json)
Added: `title.area`, `bench.part.slip|pin|hook|ribbon|gap`, `bench.cue`, `bar.stars`, `ruling.name.K2|K4|K5|K6|K7`. Changed: `bench.hint`, `read.before` ({k} {m} {n} {total}).

## Play check (script in the worker scratchpad, not in the repo)
Fresh profile, taps only, 390x844 and 1280x800: title -> S011 lab card -> S012, one picked-then-cancelled ribbon, one wrong commit at S007 (retry capsule is a generated missing-result case, pinned on End), capsules 2 (two ribbons rewired) and 3 (clean) solved, probe on capsule 3 read, S009 played; 0 console errors; `__abg.state()` with `?hook=1`: done S001-S010, best {messages: 2, run-loop: 2} at both sizes. Capsule 1 first render at both sizes: 5 part tags, 1 cue, 4 id tags, End slot `.hole`; after the first move: cue 0. Wires and pins were derived from the engine (as in rounds 1 and 2), so "solved from the screen" was judged from the stills.

## For other owners
- `docs/concept.md` row 88 lists S007's cases in the old order; the order is now missing-result, swapped-ids, ok-before-second-call (not mine).
- Key points (`data`/kp-answers): every point of a leaflet cites the same lines, so a line-based jump can never differ between points. The text match in `reading.js` covers it; real per-point lines would be better.
- `ruling.name.*` exists for messages rules only; other benches show "Rule <id>" until names are added.
- Machine: none needed.

## Open
- Phone capsule with 5 slips and the End row (capsule 2 and generated draws): 39 px inner scroll to reach the End row (capsule 1 fits; its scroll height counts the part tags). Reachable, but the End row is half cut at rest.
- Rail on the phone still scrolls (10 chips cannot fit 390 px); the current chip is centred and the edges fade. S003 sits off to the left until scrolled.
- Part tags 'hook'/'ribbon end' on the phone sit above their knobs in the 56 px gutter; the ribbon strand passes behind them.
- The ghost id tag in the End slot is hidden on the phone (row too short); the empty hook still shows.
- 601-1199 px widths were not looked at.
