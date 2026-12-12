# fix-look-b notes (art round 2 of 3, readability round 2 of 3, CSS only)

Files changed: `agent-book-game/game/style.css` only (rules edited in place; the one new block is the readability block, put before `/* fix-play */`, not at the end). No JS, no images, no strings.

## Done (goals in order)
1. Band: the green triangle (`.hatch::after`) is removed. Root cause of the "Clerk cut by the hatch edge": `app.js` sets an inline `translate: 0 Ypx` for the idle breath, which replaced the CSS `translate: -50% 0` that centred the portrait, so it sat 101 px right and the window clipped it. `.window .clerk` is now centred with `left:0; right:0; margin:0 auto` (no translate), so the portrait fills the window. Bench panels: `.desk` has `align-content: center` (desktop) and the phone `.capsule` is `align-self:start; max-height:100%`, so the panel is as tall as its content (min = lever height) and centred; `.desk:has(> .capsule.empty)` and phone `.capsule.empty` keep the old stretch.
2. Phone: the tube lamp (the dashed ring) sat over the first lamp because the lamps column was 200 px wide and the 56 px tube overflowed into it. `.hatch.work .lamps` is now `justify-self:end; width:max-content`, and `.hatch.work` has `row-gap: 8px` (bubble, note, tube rows apart). Step strip: `.rail` snaps (`scroll-snap-type: x mandatory`, chips `start`); desktop chips are 72 px wide with a 6 px gap at 900 px and up so the whole strip fits at 1280 (the old 74/8 overflowed by 30 px and JS scrolled it, cutting the first chip); the phone fade at the left edge is 8 px so the pink "here" ring is not faded.
3. Title: the card now has its own bottom edge and a 12 px gap (`bottom:12px`, full radius); the amber circle shrank to 220 px so the card no longer cuts it. 320x640 needed a tighter plate (`gap 4px`, h1 42 px, `top: calc(85vw - 4px)`). Leaflet key points: a sticky 32 px white fade (`.sheet.kp .page::after`) shows while more points are below and sits empty under the last one.
4. Probe: every bench `.xx-go` already shares violet-deep, and dashed grey when off (the "ghost" on bench 36 was only the off state). S009's `.putdown.probe` was the odd white pill: it now matches (violet, 6 px radius, small shadow, 84 px min width). Disabled state stays dashed grey on all benches.
5. Readability (block `@media (min-width: 900px)`, `:root` prefix to win over later rules): top bar (`.where`, `.famtag`, `.revtag`, `.pts`, `.idxbtn`, `.slbl`), rail chips, leaflet (`.leaf`, `.kplabel`, `.kphint`, `p.before`, `.tab`), `.pill`, hall map, ticket `small`, `.pnote`, `.lampcap`, `.coldmark`, `.eg`, lab (`.stepcard small`, `.lrate`), index labels go to `--fs-read` (18 px). Hatch layout kept: "Lamps: a wrong Send dims one" wraps to two lines at 240 px, lamps and the cold mark moved down 14 px. Phone sizes unchanged.

## Checks
- Playwright (own server, port 5492, fresh profile, `?hook=1`): title, S002 (leaflet, 6 key points), S011 (lab), S036 (billing bench), S068 (compression bench) at 1280x800, 390x844, 320x640: no console or page errors. Scan at 1920x1080: title, S002, S003, S011 have 0 texts under 18 px (before: 18, 32 and 30 per screen).
- `node tools/check.mjs`: 75 files, 0 failed. `npx ga spec-check .worktrees/fix-look-b/agent-book-game --lint`: contract well formed.
- Stills (looked at: title 1280, 390, 320; S002 1280, 390; S011 320; S036 1280, 390, 320; S068 1280, 390, 320 = 13): `BF/agent-book-game/qa/shots/fix-look-b/` (copied from my own Playwright run).

## Open
- Bench-internal text still under 18 px at 1080p (not on the screens the readability check names): billing (`.bl-cap`, `.bl-piece`, `.bl-go`, `.bl-hint` 15 to 17 px), compression (`.cp-hint`, `.cp-linelabel`, `.cp-dlabel`), and the other bench files. A scan of S036 and S068 lists 9 and about 8. They were left: a raise needs a per-bench width check (S009 and Warm Shelf belong to `fix-play-b`).
- Phone 320x640 S068: the "80% line: 102,400" label is clipped at the left edge and "90,000 tokens in" wraps. Seen in compression.css (`.cp-linelabel` is placed by percent); existed before this round, not fixed.
- Widths 601 to 899 keep the 14 to 17 px sizes (the band is laid out for 1280 and up).
- The strip on 900 to 1279 wide screens can still start mid-chip at the far end of a long room (JS sets `scrollLeft`; snap cannot reach the end of the range).

## For other owners
- `fix-onboard` / JS owner: `app.js` line ~116 sets `nav.scrollLeft = here.offsetLeft - 12`; with snap on, `here.offsetLeft - 12` is already the snap point. Clerk idle uses inline `translate`; keep CSS centring off `translate`.
- `node tools/build-sw.mjs` after merge (css changed; `sw.js` not mine).
