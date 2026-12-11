Goal: write the key points (short bullets) for the first eight reading units and the five rules the messages bench rules on, plus a checker for the file. Owner decision O-1. Sized for about 40 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.

Files you own (all new): `BF/content/ch2-key-points.json`, `BF/tools/check-key-points.mjs`, `BF/docs/worker-notes/kp-content.md`. Don't edit anything else; `data/` and the prompt package are read only. Two other workers run now (one in `agent-book-game/agents/`, one in `agent-book-game/game/fonts/`); never touch their files.

Owner decision O-1, in short: every leaflet, ruling and book answer opens with 3 to 6 short bullet points written from the book, each tied to its book lines, with no new claims. The book's full text stays one tap away, unchanged. The player reads the bullets first.

Read:
- `BF/data/coverage-map.json` rows S001 to S010 (unit ids and line ranges): S001 `intro` 1–5, S002 7–39, S003 41–43, S004 45–58, S005 60–97, S006 99–263, S008 265–403, S010 405–450. Confirm from the file.
- `BF/data/book/chapter2.md` lines 1–450, in parts with Read's offset and limit. Footnote definition lines (`[^id]: …`) are not body text.
- `BF/data/knowledge-rules.json`: rules `K2`, `K4`, `K5`, `K6`, `K7` (`statement`, `misconception`, `section` gives the book lines, for example `L17, L29-35`). Read their book lines too.

Write `BF/content/ch2-key-points.json`, UTF-8, 2-space indent:
```json
{
  "v": 1,
  "source": "data/book/chapter2.md",
  "units": [
    { "id": "intro", "step": "S001", "lines": [1, 5],
      "points": [ { "text": "…", "lines": [1, 2] } ] }
  ],
  "rules": [
    { "id": "K7", "section": "<as in knowledge-rules.json>",
      "points": [ { "text": "…", "lines": [267, 267] } ] }
  ]
}
```
Units in book order (S001, S002, S003, S004, S005, S006, S008, S010); rules in order K2, K4, K5, K6, K7.

Rules for every bullet:
1. 3 to 6 bullets per unit and per rule. A very short unit (S003 has 3 lines) still gets 3, each a real point from its lines; if 3 can't be made without padding, write fewer and list it in your notes.
2. One idea per bullet, 20 words or fewer, plain words, a full sentence or a short clause. No bullet starts with "This section".
3. `lines` is the narrowest range that holds the bullet's claim, inside the unit's range (for a rule: inside the lines its `section` names).
4. No new claims: only what those lines say. Numbers, names, role names, API and field names, and terms exactly as the book writes them. No examples, advice or opinions the lines don't give. Don't copy code; say what it does.
5. Bullets of one unit together cover its main points in book order; they are a summary the player can trust, not a teaser.
6. A rule's bullets state the rule (its `statement`, split if long), the reason the book gives, and the mistake (`misconception`) only when the book lines support it.

Write `BF/tools/check-key-points.mjs` (Node ESM, no packages): reads `content/ch2-key-points.json`, `data/sections.json`, `data/coverage-map.json` and `data/knowledge-rules.json` (paths relative to BF, resolved from the script's own folder), and prints one line per problem and a total: unknown unit or rule id; a unit's `lines` different from coverage-map; point count outside 3–6; a bullet over 20 words or empty; a bullet's `lines` outside its unit's range (for a rule: outside every range in its `section`); `from > to`. Exit code 1 on any problem. It must also work later when all 41 units are in the file (only checks the ids present).

Check: `node BF/tools/check-key-points.mjs` → 0 problems.
Notes (`docs/worker-notes/kp-content.md`): per unit and rule, the count of bullets; any bullet you were unsure of, with why; units where fewer than 3 bullets were possible.

Rules: no git commits; no sub-agents; no browser checks. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`, `killall` or kill by name.
Step cap: after about 40 tool calls, stop starting new work, write what is done and what remains to your notes, and report.
Report in 10 lines or fewer: units and rules done, bullet counts, checker result, unsure bullets, open issues.
