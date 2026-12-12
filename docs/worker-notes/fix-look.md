# fix-look notes (fix round 1, G8 and the art-review defects)

Files changed: `game/style.css` (rules edited in place), `art.css`, `lab.css`, `end.css`, `src/ui/app.js`, `src/ui/lab-card.js`, `src/ui/benches/delegate.css`. No new images, no new strings.

## Done
1. Clerk life (CSS on the existing portrait, `art.css`): idle breath on the hatch portrait; on a ruling the hatch Clerk and a new portrait beside the ruling heading (`figure.clerkrule`, `app.js` `rulingSheet`) shake on a wrong Send and hop on a win, then hold a pose with a tinted card and a "!" or star bubble. The ruling text fades in 0.25 s after the Clerk starts. Reduced motion: no animation; the held pose (small tilt or lift), tint and bubble remain.
2. S073: "Main desk" gets a CSS desk with legs, "Annex door" an arched door on a mat (`delegate.css`, 601 px and up only; route min-height 200 px). Lab S011: the Clerk's note moved from the card into a hatch ticket (`.hatch.lab`, `.ticket.say`), plus the pipe and tube, so the top band is filled; the card is larger on desktop (title 33 px, balanced). On a phone the note ticket sits beside the Clerk (172 px wide) and the tube is hidden.
3. Lab heading: `.stepcard h2:focus` has no outline or shadow (`lab.css`). Tab onto "Open lab" still shows the 3 px outline (checked).
4. Title at 1280: the art edges fade (mask, only above 1066 px wide); the pink circle (`.title::after`) removed; the plate grows with its text (`top:auto; min-height:37%`) with a 22 px spacer under the button (`offline.css` owns `.plate` padding-bottom, so a `::after` spacer is used). Button bottom is now 28 px from the viewport edge at 1280x800. Phone plate gap 16 to 12 px (the bigger text needs it; button bottom 820 of 844).
5. G8: `.plate .area`, `.plate .eyebrow`, `.plate .src`, `.plate .how` and `.credbtn` are 18 px. A 1920x1080 scan of the title finds no text under 18 px. Other screens were not scanned.

## Checks
- `node tools/check.mjs`: 75 files, 0 failed. `npx ga spec-check .worktrees/fix-look/agent-book-game --lint`: clean.
- Playwright (fresh profile, port 5479, `?hook=1`): title, S007 wrong Send and win, S011, S073 at 1280x800 and 390x844, motion on and off; no console or page errors. Computed `animation-name` is `clerk-idle`, `clerk-wrong`, `clerk-win`, `ruletext` with motion and `none` with reduced motion.
- Stills: `agent-book-game/qa/shots/fix-look/` (title, wrong-early, wrong, win-early, win, lab, s073, each `-<w>x<h>-mo|rm`, plus `title-1920x1080`).

## For other owners
- Run `node tools/build-sw.mjs` after merging: css and js in the precache list changed (not run here, `sw.js` is not mine).
- `offline.css` has `.plate { padding-bottom: env(safe-area-inset-bottom) }`, which overrides any plate padding in `style.css`.
- Phone benches (390/360/320) untouched apart from the shared `.plate` gap and the lab note ticket; the S073 phone shot is unchanged from before.

## Open
- The Clerk is still one portrait (no second actor, no blink): only whole-image motion is possible without new art (O-4).
- G8 listed 15 texts, 4 named; only the title was scanned at 1080p. Other screens still use 14 to 17 px chips and labels by design.
- Hatch Clerk reaction sits under the ruling's dim layer; the readable reaction is the portrait inside the ruling.
- Lab desk is still lighter than the bench desk (one centred card); `soon` card is unchanged.
