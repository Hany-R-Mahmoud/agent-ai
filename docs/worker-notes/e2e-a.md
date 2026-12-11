# e2e-a (P4 journey writer): J1, J2, J3, J6, J9

Status: five test files written and run once each. Not committed. Logs: `BF/.logs/e2e-a-j{1,2,3,6,9}.log`. Port 5464 only; each file starts and stops its own `tools/serve-headers.mjs`. `import 'playwright'` resolves from WT (walks up to `BF/node_modules`). No screenshots taken.

## Results
| Journey | Size | Result |
|---|---|---|
| J1 first two minutes | 390x844 | PASS (6 leaflets Done, S007 wrong Send, ruling rule "Answer every call", book lines 195 / 357-367 / 372, retry with 2 of 3 lamps) |
| J2 paged reading S008 | 390x844 | PASS (5 pages; the long block on page 3 scrolls only in its frame by touch swipe; Done only on page 5) |
| J3 whole chapter | 390x844, 1280x800 | FAIL at both sizes, one cause: three CSP console errors at step S068 (see below). Everything else in the test passes: 83 steps open in order, all 42 units shown (key points + every block reachable, `thought-questions` at S075), 73 required done, chapter-complete scene. Second J3 test per size (labs not needed, saved game finished by taps) PASS. |
| J6 thought question | 390x844, 1280x800 | PASS both |
| J9 desktop keyboard | 1280x800 | PASS (S001..S006 and S007 three capsules by keys; 160 focus checks) |

## Open issue for the game owner (not fixed, per the rules)
- S068 (compression bench, opened by `__abg.jump('S068')`) logs 3 console errors: `Applying inline style violates ... style-src 'self'` (three different hashes). Some code or data path sets `style=` markup (innerHTML) instead of CSSOM. J3 keeps asserting "no console errors", so it fails until that is fixed. Find it with `tools/stills.mjs`-style load of S068 and the CSP error hashes.

## How the tests read the pass conditions
- "Fits" (J1): the page does not scroll and every main-view element lies in the viewport. An element inside a scroll frame is judged by its frame, which must lie in the viewport. Frames seen at 390x844 (logged in the J1 output): the leaflet `section.page` on S001, S002, S004-S006 (key points taller than the sheet, scrolls inside), `nav.rail` (horizontal strip, earlier chips off to the left), `div.capsule` on the bench and ruling, `section.page` of the ruling, `pre` in the book lines. If the owner wants no internal scroll on the key-points sheet, J1 needs a stricter check and the sheet needs less content or a smaller type.
- J6 and J3 "labs not needed" start from a `localStorage` save (the hook's `jump` works on an in-memory save that a reload would lose); after that they use typing and taps only.
- J3 F-4: key points count equals `key-points.json` for the unit; full text = every `data-block` index of `book/units/<id>.json` appears on some page while paging with Next.
- J9: Tab and Enter only; the capsule solutions are fixed for the three first-pass cases (pin End; wire ribbon 3 to `call_def456` and ribbon 4 to `call_abc123`; send the third as it stands).
- Shared helpers (server start, fits, focus) are repeated per file because only the five test files may be added.
