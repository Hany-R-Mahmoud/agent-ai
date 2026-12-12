# Gate 4 reading and text fixes, round 1

Own `content/ch2-key-points.json` and the smallest relevant reading, book, navigation, and label changes in `agent-book-game/game/`, plus focused tests. Work in the isolated checkout supplied by T3. Other work may land separately. Preserve existing changes and behaviour outside this brief.

1. Apply the owner's approved S001 wording exactly as quoted in REPORT.md section 8. Verify the copy check.
2. Reproduce and fix the reading findings in REPORT.md section 5. Verify the clipped Leaflet rail label, clipped key point lists and missing overflow cue, the ruling text separator, next-leaflet labels that expose internal IDs, the index hierarchy, and book and reading sheet spacing. Preserve readable body text, visible focus and the short page navigation controls.
3. Check the reading sheet's specified width, page pagination including more than five pages, bullet-to-page jump, footnotes and figure lightbox. Add focused regressions only where coverage is absent and findings are reproducible. Keep the approved key points plus complete book text reachable. If machine fonts make page counts vary, verify content and navigation without asserting a fixed page count on other hosts.
4. Test at 390×844 and 1280×800 with at least one 320–360 px narrow check. For visible changes run the Game-Anything shots check once, inspect opening, mid-play and result screenshots, and report any hang or unavailable browser. Check focused relevant existing tests and capture commands and evidence. Keep debugging images out of Git.

Leave game art, licensing, bench layouts, chapter saves and the top-level QA adapter for separate briefs. Do not delegate, publish, push, deploy or edit checkout-wide reports. Do not weaken checks. Return each finding, changed files, focused evidence, and outstanding items. Leave changes in your isolated checkout for lead review. Stop any server or test process you start.
