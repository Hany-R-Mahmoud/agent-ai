# Pre-publish review: tester

Verdict: **ready with fixes**. No blockers. Page sweep, keyboard, contrast, links and console are clean. The open items are small layout and wording issues.

Build: branch `main`, served by `node tools/serve-headers.mjs 8785`. Browser: `agent-browser` session `claude-prepublish-tester`, Chrome.

## Findings

| id | severity | what is wrong | evidence | suggested fix | effort |
|----|----------|---------------|----------|---------------|--------|
| T1 | should | All ten chapter cards on `/` link to the same `play.html`. A visitor who clicks "Model Post-Training" lands on the hall, not on that chapter. The numbered cards look like deep links. | `index.html:79-88`: ten `<a href="play.html">`. Tab test on `/`: every chapter link reports `href=play.html`. Chapter 8 does open through the hall ("Go anyway"), so the content exists. | Either keep the cards as plain list items with one Play button, or add a hash such as `play.html#ch8` and read it in `main.js`. | S (list) / M (deep link) |
| T2 | should | The hall and the room intro give two different step counts for Chapter 1. | Room intro: "40 steps in this chapter" (`src/main.js:154`, `steps.length`). Hall card: "2/35 steps complete" (`src/ui/hall.js:38`, `requiredSteps`). Seen at 390 and 1024 wide. | Use the same number in both places, or word the intro as "35 required steps, 5 optional". | S |
| T3 | should | The landing comic caption overlaps the "Ch. I / III" counter at tablet width. | 768x1024, scroll y=1500: the top caption box (y 36-98) covers part of the "Ch. I / III" label. At 390, 1024 and 1920 the caption sits clear of it. Cause: `.moving .caption` uses `top: 6%`, and the portrait rule `top: -13%` applies only up to a 9/10 aspect ratio. | Give the nav counter a higher z-index with a paper background, or move the caption down at 0.9 to 1.0 aspect ratio. | S |
| T4 | nice | On `/` the red ending's "Play free" button and heading are not reachable by Tab until the page is scrolled there (`visibility: hidden` until progress 0.94). The skip link and the header Play link are always reachable, so keyboard users can still play. | `landing.js:111-113`. Tab test: skip link, header Play, then chapter 1 (the ending CTA was skipped). Computed `visibility` of the ending `.play` was `hidden` at the top. Not checked with a real screen reader. | Acceptable as is. Optional: keep the ending in the accessibility tree. | S |
| T5 | nice | "Ch. III / III" counter stays visible over the red ending and next to the dark Play button. Two Play buttons show at once in the red section (header and ending CTA). | 1280x800 and 390x844 at scroll 4300 to 4500. | Hide the counter and header Play when the ending is open (`flood === 1`). | S |
| T6 | nice | `play.html` has no `<noscript>` message. Without JavaScript the page is blank. | `grep noscript play.html` returns nothing. The game needs JS, so only a message is missing. | Add a one-line noscript note with a link back to `/`. | S |
| T7 | nice | The room intro screen starts at `h2` (no `h1`). The visually hidden `h1` ("The Clerk's Hatch") appears only once a step is open. | Snapshot of the room intro: `heading "Getting Started with AI Agents" [level=2]`, no h1. Hall has `h1 "The Book"`. | Render the sr-only `h1` on the room intro too. | S |
| T8 | nice | At 320x568 the ruling sheet and the leaflet cut off the content and show "More below"; the third rule bullet is hidden until scrolled. The 768-wide top bar shows the room name as "Intak...". | `rule-320` and `rule-768` screenshots (deleted). The scroll cue works. | Optional: shorter ruling padding on short phones. | S |
| T9 | nice | `/favicon.ico` returns 404. The page declares its icon through `<link rel="icon" href="art/icon-192.png">`, so browsers that read the link are fine. Crawlers and some clients still request `/favicon.ico`. | `curl -w "%{http_code}" http://localhost:8785/favicon.ico` gives 404. | Optional: add a `favicon.ico` or a Vercel rewrite. | S |
| T10 | nice | `<nav aria-label="Game">` holds one link. The label does not tell a screen reader what the landmark is. | `index.html:19`. | Remove the landmark or label it "Play". | S |
| T11 | nice | Domain still unknown: no canonical, sitemap or Open Graph URL exists in `index.html` or `play.html`. The SEO reviewer covers this; recorded here for completeness. | `index.html:3-12` has title and description only. | Add once the domain is chosen. | S |

## What passed (evidence)

**Page sweep, six sizes** (320x568, 390x844, 768x1024, 1024x768, 1280x800, 1920x1080):
- `/`: `scrollWidth` equals the viewport width at all six sizes (no horizontal scroll). No broken images (6 of 6 loaded). The comic, red ending, "How a room works", ten chapter cards, book credit and footer were scrolled and viewed at 320, 390, 768, 1024, 1280 and 1920. No clipped text. At 320 the page uses the static layout (the comic needs 340 px or more).
- Comic panels that extend past the viewport (`panel walk`, `camera`) are crops clipped by `.stage { overflow: hidden }`; this is by design.
- `/play.html`: hall, room intro, leaflet key points, leaflet full text, bench and ruling sheet were viewed at 390. Hall, leaflet and ruling were viewed at all six sizes. No horizontal scroll and no overflow at any size. The game does not scroll the page; panels scroll inside.

**Accessibility**
- Keyboard on `/`: the skip link appears first with a visible 3px outline plus cream halo. Then header Play, 10 chapter links, book link, footer Play and GitHub. Every focus ring is visible. Skip link target is `#chapters`.
- Keyboard on `/play.html`: Tab reaches the chapter cards; Enter opens the room; Continue, Pause, Index, Book hall, the cards, the bins (after a card is picked) and the step rail are all reachable with a visible outline (ink or violet-deep, 3px). Not run: finishing a Send by keyboard only.
- Headings on `/`: h1, h2 (ending), h2, h3 x4, h2, h2. No skipped level. All six images have meaningful alt text. The game has no `<img>` elements.
- Contrast (computed from the live DOM, WCAG 2.x): every text element on `/` passes (lowest: red links on paper 9.3:1). Game hall, room, leaflet and ruling: all pass (lowest: muted rail text 6.78:1). The h1 on the comic image is image-dependent and not computed.
- Four message-role colours, computed in the live game (`.grab` pill and `.slip` card): system ink on mint 9.12, user ink on amber 10.36, assistant cream on deep violet 6.85, tool ink on pink 7.97; text on the tints 15 to 16. Hue alone is weak (mint against amber is 1.14:1), but each role also carries its word, per `tokens.css:40`.
- Touch targets at 390x844 and 320x568: no interactive element in the hall, room, leaflet or bench is under 44 px. On `/` the only one is the inline link "AI Agent book by Bojie Li" (204x16 at 390, inside a sentence, which WCAG 2.2 exempts).
- Reduced motion: emulated `prefers-reduced-motion: reduce`. `/` switched to the static comic (`.moving` off, captions opacity 1, no horizontal scroll at 1280 and 390, full-page screenshot checked). In the game, every animation sits in `prefers-reduced-motion: no-preference` blocks, plus a global `reduce` rule at `style.css:445`. `scrollIntoView` calls use no smooth behaviour.
- No JavaScript on `/`: read from the code. The `.moving` class is added only by JS, so the static layout is the default. I did not render a JS-disabled load.

**Links and console**
- `/play.html` 200; `https://github.com/Hany-R-Mahmoud/agent-book-game` 200; `https://github.com/bojieli/ai-agent-book` 200; landing images 200; icon 200.
- Console and page errors on `/` (scrolled to the end) and on `/play.html`: none. Capture was confirmed working with a probe error. Service worker was active on `/play.html`.

## Could not check
- Real screen reader (VoiceOver / NVDA) behaviour, including the comic captions and the hidden ending.
- A real touch device; swipe and drag were not tested, only taps through the CLI.
- Finishing a whole chapter, the transfer code screen, Credits, Pause and Index screens, and the reading page at 320 for every leaflet.
- The CSS filter or forced-colours mode and zoom to 200 percent.
- Slow-network and offline behaviour (the PWA reviewer covers this).
- Production domain, Vercel headers beyond the local server.
