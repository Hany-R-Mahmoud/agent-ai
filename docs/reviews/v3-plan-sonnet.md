# Visual v3 plan, by sonnet

Base: `agent-book-game/game/` (written `game/` below). I read the code and the ch6 screenshots (390x844, 1280x800; deleted at the end). No code changed. The source sheet `directions.png` is a green-screen sheet with hard, flat bottom edges; the shipped webp is the soft-faded version.

Two facts that shape the plan:
- Tests do not look for `.where`, `.famtag`, `.ptag`, `.parts`, `.clerkrule` or `.cwin` by name. They do look for `.pausebtn`, `.idxbtn`, `[data-ga-ui="pause"]`, `.rail .tag...`, `.sheet.ruling` (and its `.page`, `.verdict`, `.morecue`), `.band .blamps`, `.opening .openleaf`. I keep all of those.
- Text on buttons stays in the DOM (visually hidden when an icon replaces it), so role-and-name lookups still work.

## 1. Top bar

Decision: do it. Make it a two-tier bar: quiet text on the left, three real buttons on the right, family and stars moved into the band.

Change (`app.js` `bar()`, `style.css` bar block, `flat.css`):
- Wordmark `h1` stops being a pill: plain Outfit text, `--violet-deep` colour, no border or shadow. On phone it stays visually hidden as now.
- Room name `.where` stops being an amber pill: plain bold `--fs-base` text, `--fg`, with a 3px amber underline (`border-bottom`) as the only decoration. It takes `flex: 1 1 auto; min-width: 0` so it uses all free width. Desktop shows it as "Wordmark / Room name" with a thin `/` separator (CSS `::before`).
- Points `.pts` stays but loses its border and shadow: plain text with a small star glyph, `4 points` (phone `4 pts`). Mint fill only when `.full`.
- Buttons: Pause and Index stay as `.pill` (kept classes). Book hall becomes a ghost button: add `.ghost` (no border, no shadow, underline on hover, still `min-height: 44px`).
- Family tag + stars (`.famtag`) move out of the bar into the band, first line of `.bmid` above the slip note (`h('span.famtag', ...)` created in `band()` for bench and ruling phases). Desktop only; phone hides it as today. On a bench the player sees "Messages  Best ☆☆☆" next to the lamps, where the stars matter.
- `.revtag` (review mark) stays in the bar next to the room name.
- Phone (max-width 600px): row is `room name (flex) | 4 pts | Pause | Index | Hall`. Pause, Index and Hall become 44x44 icon buttons (`⏸`, `≡`, `⌂` as text glyphs; the word goes in `span.u` using the hidden-text pattern already used for `.pts .u`). Width: 3 x 44 + 3 gaps of 4 + points about 52 = about 196px, leaving about 170px for the room name, enough for "Async Task Desk" (about 115px at 14px bold). Ellipsis stays as last resort with `title` set to the full name.
- Glyph-only buttons need `aria-label` kept equal to the old text.

Affects: `.pausebtn`, `.idxbtn`, `[data-ga-ui="pause"]` keep their class and attribute, so no test change. `app.js` line 408-420 loops over `.bar button`, unaffected. Status-bar tests (`tests/status-bar*.test.mjs`) check bar text; run them once.
Effort M. Risk: low to medium (several media queries in `style.css` lines 342-358, 405-409, 558, 614-615, 627 set bar sizes and must be pruned, not stacked; do the edit in `flat.css` and delete the dead rules).

## 2. Clerk shoulders

Decision: image edit (re-key the two source sheets with a hard alpha), not a CSS mask, not a redraw.
Why: the fade is baked into the alpha of the shipped webp. A CSS mask can only remove more of the image; it cannot sharpen an edge that is already half-transparent, and a mask gradient would just move the smudge. A redraw costs owner time and risks a different face. The source PNGs have a flat clean cut at the bottom of each cell (about 93% of the cell height), which is exactly the edge the hard-edged window wants.

Change:
- One-off script (kept in the scratchpad, not shipped; any tool that reads PNG and writes WebP, for example `sharp` if installed, else Pillow): for every pixel, alpha = 0 where green dominates (`g > 150 && r < 120 && b < 120`), else 255; despill the 1px fringe (`g = min(g, (r+b)/2)` on edge pixels); no blur. Same 1080x1080 size, same 3x3 grid, webp quality 90, write over `art/clerk-directions.webp` and `art/clerk-reactions.webp`. Background-position logic in `mascot.js` is untouched.
- `art.css` line 48-53: the window offset is tuned to hide a fade. Re-tune so the hard cut sits on the window's bottom border: image cell bottom cut at 93.3% means `bottom: -7%` for the square image. Replace `bottom: -12%` (desktop) and `-6%` (phone) and `.clerkrule` `-6%` with the same rule. Check the head keeps headroom (bun at about 5% of the cell).
- Optional, same file: a 2px `--fg` line already exists as the window border, so the cut reads as the bust sitting in the frame. Nothing else needed.

Affects: no tests. `__GA_LIFE__` geometry uses `.cwin .clerk` box, unchanged. Check the precache list in `sw.js` (file names unchanged, so the build step only needs `node tools/build-sw.mjs` to bump hashes).
Effort S to M. Risk: a green halo on the dark outline; check at 4x zoom on the pink and mint ruling tints. Fallback if the key fails: owner redraws with prompt "same Clerk, hard flat cut at the chest, no fade, on solid green, 3x3 sheet".

## 3. Message bench part tags

Decision: show on demand, plus a short automatic first look. Not always on.

Change (`messages.js`, `style.css` `.ptag` block):
- Tags show automatically only while the first capsule is pristine (nothing picked yet; the code already has `pristine` and `moved` at line 252-255). After the first pick or drop they hide.
- Add one small toggle `button.partsbtn[aria-pressed]` labelled "Name the parts" in the desk footer next to the hint (the footer already holds `.hint`; `app.js` moves `.hint, .lever, .probeslip` into `.deskfoot`, so add `.partsbtn` to that selector list). Pressing it shows or hides the tags on any capsule, not only the first, kept in the existing `keep` object (`keep.parts`).
- `drawParts` runs when `keep.parts` is true (instead of only when the capsule has class `intro`). The `.capsule.intro` extra padding (`flat.css` line 120) moves to `.capsule.parts-on` so it only costs height when tags are visible.
- Phone: toggle is off by default after the first capsule, and tags stay at most five and one line each (`white-space: normal` rules at `style.css` 568 stay).
- The hint line text already names the parts, so a player who skips the tags loses nothing.

Affects: `.intro` class used by `messages.js` only; the `.ptag` and `.parts` selectors are not in any test. One new i18n key `bench.parts` (English only).
Effort S to M. Risk low (RO redraw already exists).

## 4. Chapter accent colour

Decision: yes, small and cheap: a tint used only as a line, never as a text background colour.

Change:
- `main.screen` gets `data-chapter="ch4"` (from `chapterId` in `app.js`, one attribute in `roomView` and `titleView`).
- `tokens.css`: ten pairs `--ch-accent` and `--ch-tint` set by `[data-chapter="chN"]`; default is the violet pair.
- Where it shows: (a) 4px bottom border of the status band instead of `--line-soft`; (b) the underline under the room name in the top bar; (c) the top strip of the chapter opening and room opening card (`.sheet.opening`, 6px `border-top`); (d) the chapter-end card shadow (`--shadow-violet` replaced by the accent); (e) the rail progress strip from item 7. Nothing else, so the work paper stays `#FFFDF5`.
- Accent (lines, needs 3:1 against `#FFFDF5`) and tint (fill under slate text, trivially above 4.5:1):

| Ch | Accent | Tint |
|---|---|---|
| 1 | `#7C3AED` | `#EDE9FE` |
| 2 | `#D97706` | `#FEF3C7` |
| 3 | `#059669` | `#D1FAE5` |
| 4 | `#DB2777` | `#FCE7F3` |
| 5 | `#0284C7` | `#E0F2FE` |
| 6 | `#0D9488` | `#CCFBF1` |
| 7 | `#C2410C` | `#FFEDD5` |
| 8 | `#4F46E5` | `#E0E7FF` |
| 9 | `#4D7C0F` | `#ECFCCB` |
| 10 | `#BE123C` | `#FFE4E6` |

Run a one-line ratio check against `#FFFDF5` before merging (ch2 and ch7 are the closest to 3:1; darken if one fails). Chapters 3, 6 and 9 are near in hue, so the chapter number remains the real marker; the colour is a mood cue only.
Affects: nothing in tests. Shared code only, no per-chapter forks (one table).
Effort S. Risk low.

## 5. Room icons

Decision: don't.
Why: about 50 drawings for a cue the player already gets from the room name in the bar and the hall map lamps. Inline SVG drawn in code would look like clip art next to the Clerk; an icon set has no "mail exchange" or "voice booth" glyphs that match the flat style; owner-drawn costs 50 prompts and a review round. The room opening card already holds a framed picture. Chapter tint (item 4) gives the cheaper identity cue. Revisit only if the owner asks.

## 6. Ruling card

Decision: reorder the content (verdict, what was wrong, penalty, rule) now. Side panel on desktop as a second step; phone stays a bottom-anchored sheet.

Why reorder: it is the one thing all readers agree on, costs no layout risk, and fixes the real problem (a long penalty paragraph sits between the verdict and the fault, see the 1280 screenshot: five lines of lamp text before "Slip 4: no result came back").

Change (`app.js` `rulingSheet`, `art.css` lines 22-25):
- Wrong ruling order inside `.page`: `h2` (verdict) then `ul.effects` (what in the case was wrong, the plugin's lines) then `p.verdict` (penalty: lamp, cold room) then rules. Right ruling order: `h2`, `p.verdict` (stars, filed), `ul.effects.ok`, rules.
- Shorten the penalty text in the i18n keys `ruling.burn` and `ruling.cold` is not allowed to change meaning; keep words, only reorder.
- `.clerkrule` portrait stays in the top right, spanning `h2` only (`grid-row: 1`), so the faults start right under the heading.
- Desktop panel (second step, at 1100px and wider): `.livebar .sheet.ruling` gets `left: auto; right: 12px; translate: none; width: 420px`, and `.screen.bench:has(.sheet.ruling) .room` gets `padding-right: 440px` so the bench stays visible and no control is covered. The `div.dim` is made transparent for rulings. The ResizeObserver in `messages.js` already redraws ribbons on width change; other benches should be looked at once for the width change.
- Phone: no change except the reorder (the sheet is already the bottom and near full height; a half-height sheet would hide Send and the retry button).

Affects: `.sheet.ruling .page`, `.verdict`, `.morecue` selectors in tests (`tests/e2e/*` lines about 116-135 in the file that checks the ruling layout) only if they assume the order; run those once. `.clerkrule` selectors unchanged.
Effort S (reorder), M (panel). Risk: reorder low; panel medium (layout shift when it opens, bench narrower by 440px at 1280 leaves 840px, wide benches scroll inside `.deskwork` which already scrolls).

## 7. Step rail

Decision: keep the chips and the solid footer; add a thin progress strip. Do not replace chips with a bar, do not hide the rail.
Why: chips are the harness actions (`data-ga-action="open:<step>"`) and several tests click `.rail .tag`; a bar with one label would remove direct access to done steps. The rail is already solid and reserves its height since v2 (`flat.css` line 8, `flex: none`), so the "footer that reserves its space" idea is already done. What is still missing is a sense of position in the room.

Change (`app.js` `rail()`, `flat.css`):
- Add `span.railbar` as the first child of `nav.rail`, positioned `absolute; top: 0; left: 0; right: 0; height: 4px; background: var(--line-soft)`; its fill is `::after` with `width: calc(var(--done) * 100%)` and background `--ch-accent` (item 4). `--done` is set with `el.style.setProperty('--done', n)` after creation (CSSOM, CSP-safe). Value is done steps in this room divided by steps in this room.
- Phone only: shorten chips to 44px height already used; no change to paging code (`layoutRail`), so `‹ ›` stays.
- Add `role="progressbar"` with `aria-valuenow` and `aria-valuemax` plus `aria-label` "Room progress" on the strip. No new text.

Affects: `.rail`, `.tag`, `.rail-nav` untouched; `layoutRail` ignores unknown children (it queries `.tag`, `.rail-nav`). Tests that count `nav.rail` children are unlikely; run `tests/e2e/j9-keyboard.test.mjs` and `j1` once.
Effort S. Risk low.

## Order of work

1. Item 2 (re-key sheets, tune offsets): independent, quick to review by eye.
2. Item 1 (top bar), with the family tag move: the biggest visible change; delete dead bar rules from `style.css` as you go.
3. Item 6 reorder, then item 7 strip, then item 4 tint (the strip and band use the accent).
4. Item 3 (parts toggle).
5. Item 6 desktop panel last, only if the owner likes the screenshot.
Per `AGENTS.md`, test budget: tests for changed files while building, `node tools/check.mjs` and unit tests once per merge, journeys once at the end. Rebuild with `node tools/build-sw.mjs` after changing the webp files.

## New images and owner decisions

- No new images needed. If the key in item 2 fails, one fallback redraw prompt is given there.
- Owner decides:
  1. Book hall, Pause and Index as icon-only buttons on phone (item 1)?
  2. Family name and stars moving from the bar into the band (item 1)?
  3. Chapter colours (item 4 table), or leave all chapters violet.
  4. Desktop ruling side panel yes or no (item 6), after seeing one screenshot.
  5. Confirm no room icons (item 5).
