# Agent Book game, Chapter 2 area: concepts (stage 4)

Three concepts for the Chapter 2 area. They differ in loop, pace and look, not only in theme. All three keep D1 to D14 and the owner exceptions. Round 1 (2026-12-11): Concepts 1 and 3 are revised in place; Concept 2 is not taken forward. `# Author's scores` and `## Reviewer scores` at the end are round-0 history and are unchanged; `## Round 1 author's notes` lists each fix. Round 2 (2026-12-11): Concept 1 and this shared section are revised again in place (nine prediction benches, star model, first-minute counts); `## Round 2 author's notes` at the end lists each fix. Round 3 (2026-12-11): the shared section and Concept 1 gain the first-pass case list (PLAN I-15), the lamp, star and seal rules over up to three cases, the data-state fixes, a near-copy limit on numeric what-ifs, the test-lane layout and fixed order in runs; two Concept 3 lines the shared section contradicted ("253", "no probe") are struck, and Concept 3 may otherwise still show round-1 wording. Notes: `docs/worker-notes/concept-gate-pack.md`.

Sources read: `main-prompt.md` lines 1-115, `data/owner-words.md`, `coverage-map.json`, the headings of `sections.json`, `knowledge-rules.json` (goal and K1-K47), the `replay` and `ask` lines of every case family plus one case of most, `visual-assets-prompt.md`, `ga-game-design/SKILL.md` and `references/mda.md`, and the genre-template manifests. Note: the genre-template folders hold no `RUN.md`; I used each template's `template.json`, `README.md` and `env-card.md` instead. Round 1 added: `docs/red-team.md` findings 14, 22-27, 35-39 and 41, the teardown folder `ga-game-design/teardowns/`, and the `replay` field of every family.

## Shared by Concepts 1 and 3 (stated once; Concept 2 does not use it)

- **The honest limit of a template.** A template gives the shell (a place with stations or tracks, a cast, a shift loop, a score ceremony). The 16 families need 16 bench scenes authored on top of it. Each concept builds one shared "strip" component (the ordered stack of context items, with a seam that shows what is reused) and reuses it in about ten benches. Owner of the strip: Spec 0 (red team 41).
- **Lamps and stars (PLAN section 4 model, exactly).** A bench is played on up to three cases (the first-pass list below). Each case opens with three fresh lamps (Concept 3 calls them swings). A probe burns one lamp; a wrong commit burns one lamp, and the same case returns with a new seed (not a new case on the list). A case's stars are the lamps left at its right commit, at least 1 (so 1 to 3). The bench is done when every case on its list has been committed right; its stars are the lowest of its cases, and `best[family]` is the highest step stars in the family. A lit cold mark (below) starts every case of a later bench with one lamp burnt; a wrong commit lights the mark for later benches, not for the next case of the same bench. There is no bonus star and no loss state. A probe is refused when it would burn the last lamp, so a bench can always still be won. Lamps and marks change stars only; every outcome and ruling is still a K-rule function of the case and the player's build.
- **What a lamp buys, and why replay.** A lamp is the price of one probe and nothing else. `best[family]` lights the family tag (benches of one family show the same tag) and the hall map: a room lamp glows brighter with the sum of its families' `best` (derived, never stored). A player who already holds 3 stars replays for the **seal**. Review mode plays one seeded case per replay and counts it in `reviews[stepId]` (replays played, no reward); half of the seeds are counter-cases (see Replay below). Beating a counter-case adds one to `seals[family]` (PLAN I-15; local only, not in the transfer code); the brass seal on the family tag and the pip on the room lamp's ring are derived from `seals`, never from `reviews`. A replay never lowers `best`.
- **Probe (an earned hint).** A probe costs one lamp and shows the world's response to the arrangement as it stands: a price (tokens re-read, coins, trips) or what the Clerk or Reader does with it. It never shows a tick, a cross, a "best" marker, a list of faults or a comparison with another arrangement; the slip is wiped when the arrangement changes. Probe limits by bench type, so a probe cannot sweep the answers:
  - **Prediction benches** (the player foresees an outcome of a state the case gives: run-loop, attention, passback, kv-work, prefix, cache-share, prefix-binding, rule-scope, sop): one **what-if probe** at most. The state on the bench cannot be probed (the world's response would be the answer), so a test lane beside it holds a copy that the player alters by one or two moves, then fires; the wall shows the K-rule function of the copy (`consequence(c, copy)`). The engine refuses a copy equal to the real state and never shows the real state's answer. The choice is what to alter and whether it is worth a lamp (full table after the families table). **Near-copy limit on numeric benches (kv-work, run-loop, hidden weight, matrix):** the lane never starts one step from the real numbers, so the probe tests the law and does not sell the number by subtraction. kv-work takes a count at least three away from the real one; run-loop takes a roll at least three replies longer or shorter; the hidden-weight and matrix what-ifs run on a stock row or matrix of the same size with its own weights, never the case's. One what-if per case, as above. Rereading the leaflet stays free beside the bench.
  - **Route benches** (the answer is one of two or three targets: tool-loading, billing, injection, skill-routing, status-cost, pet-shop, compress-trigger, delegate): one probe at most, always below the number of targets.
  - **Build benches** (a long arrangement: messages, cache-cost, layout, skill-draft, call-count, compress-keep): three probes, and the response is a magnitude or a motion to read, not a yes or no per piece.
- **Carried stake: cold marks.** Each room has a pile on the desk (Concept 3: a berth with its cradle). A wrong commit costs one lamp and lights the room's one cold mark (a flag, not a count). While it is lit, every later bench in the same room opens with one lamp already burnt (the PLAN model: a carried stake may start a bench with one burnt) and shows the mark as a cold slip on its capsule. It goes out at the next room's door. Review mode does not use marks. **The stake is a choice:** commit now from memory (saves a lamp here) or pay a probe lamp for sure; a wrong commit costs a lamp here and one more lamp on every later bench in the room. The Cache room has eight benches, so a wrong commit on its first costs up to seven later stars. The mark changes stars only; the oracle's outcomes are untouched.
- **Order inside a run of benches.** Where the rails show benches with no reading between (S019, S020, S021; S025, S026) the tags glow one at a time in book order, as everywhere else (PLAN I-16, D5); a free order is struck. The cold mark passes straight through the run, so the stake is the probe or commit choice, not which bench to risk first.
- **Right, partial and wrong builds (one rule for all families).** Every outcome is the oracle's K-rule function applied to what the player actually built, not a stored answer. A commit equal to the oracle's answer wins; any other build is played as its own outcome and the ruling names the K rule that made the difference. The case then returns with a new seed, one lamp lighter. Where the K rules give a number for the player's build (prefix reuse, shelf counts, till totals, gate stops, defects left), the ruling shows that number. Where they only give right or wrong per field (run-loop, attention, cache-share, rule-scope), the ruling lists each field right or wrong with the rule and invents no consequence. PLAN section 4 already lists `consequence(c, build)` and `check(c, build)` in the engine contract; open item for the oracle owner: mirror both in `oracle/` so engine tests compare on random builds and copies, not only on the 150 answer keys. For the nine prediction benches `check` compares the player's placed answer with the answer key (shape named in the table after the families table).
- **Input.** Phone: tap an object to pick it up, tap a slot to drop it (drag also works); each tap is a `data-ga-action` control and a swipe or drag carries `inputWitness` (red team 5). Desktop: Tab cycles objects, Enter or Space picks up and drops, arrow keys move the held object between slots, `P` probes where allowed, `Esc` closes reading and keeps the page. While a reading sheet is open the world is inert, focus is trapped, and arrow keys turn pages; a focused code frame takes Left and Right for its own scroll, and a swipe that starts inside a frame does not turn the page (red team 27). Every target is at least 44 px.
- **Example data.** Cases that are `synthetic` or carry a `Note` show a small "example data" tag on the object and in the ruling.
- **Ruling.** After a commit the world plays the result first (seconds), then a ruling slip shows the K rule in plain words and the book lines, read from the local book copy. Fact rules K1, K2, K3, K9, K10 and K34 have no cases; they appear on rulings they explain.
- **Replay (D14) and the twist.** Review mode reuses each bench with a new seed. The seed picks a counter-case from the family's own `replay` field only: a case where the move that won the first pass is the wrong move. Nothing else changes (no new prices, no new rules). The table below names it per family. Replay asks for a different strategy, not only a new number. **Not every review seed is a counter-case:** the seed's parity picks a counter-case (odd) or a plain new draw from the family's `replay` ranges (even), and the bench never says which, so "flip the first answer" cannot be learned after one replay; the player has to read the case. Only a beaten counter-case counts for the seal.
- **Points and lamps are derived** from `done`, `answers` and `labs`, never stored (red team 31). A room lamp lights when every required step of its part is done; labs never count. The chapter achievement and end scene fire on the 73rd required step (red team 35).
- **Reading sheet (red team 14, 22-27, 37).** Page breaks follow the prompt (never inside a sentence, code block, table, figure with caption, formula or list item); a long paragraph breaks at a sentence end, an experiment box breaks into its child blocks, and only truly tall children (the 100-line code block at lines 271-370) sit alone in a frame that scrolls inside itself. The sheet is sized from the measured container (`100dvh` minus safe areas), not from 844. It is checked at 390x844, 390x664 (a real Safari tab), 844x390 and 1280x800. Page counts per unit go into `REPORT.md` with the exact sheet size.
- **The sequence, with the real step order.** One order from `coverage-map.json`, 83 steps, 73 required. **Open owner choice (PLAN I-14, decided at gate 1):** S007 sits before S006, and S006 follows straight after as its ruling, as the prompt allows. The first bench then follows 93 book lines; in strict book order it follows 258. It is a one-pair override list in code; `finishAll()` and J3 follow it. If the owner says no, the bench waits in its slot after S006 and nothing else changes. Rails by room, `R` read, `B` bench (a challenge), `L` lab (optional, dimmed, never glows, never blocks, sits in its own slot after the section that describes it); benches in a row are shown as they are:
  - **Entry** (no part): S001 R, S002 R.
  - **API:** S003 R, S004 R, S005 R, S007 B, S006 R (the ruling), S008 R, S009 B, S010 R, S011 L.
  - **Cache:** S012 R, S013 L, S014 B, S015 R, S016 B, S017 R, S018 L, **S019 B, S020 B, S021 B** (three benches, no reading between), S022 R, S023 B, S024 R, **S025 B, S026 B** (two in a row), S027 R, S028 R.
  - **Prompts:** S029 R, S030 R, S031 R, S032 B, S033 R, S034 B, S035 R, S036 B, S037 R, S038 R, S039 L, S040 B, S041 R, S042 L, S043 B.
  - **Skills:** S044 R, S045 R, S046 B, S047 R, S048 B, S049 R, S050 R, S051 L, S052 L (two labs in a row).
  - **Status bar:** S053 R, S054 R, S055 L, S056 B, S057 R, S058 R, S059 R, S060 L, S061 B.
  - **Compression and sub-agents:** S062 R, S063 R, S064 R, S065 B, S066 R, S067 L, S068 B, S069 R, S070 B, S071 R, S072 R, S073 B.
  - **Close** (no part): S074 R, then S075 to S083, nine thought questions in a row.
  - Reading before the first bench: S001 (lines 1-5), S002 (7-39), S003 (41-43), S004 (45-58), S005 (60-97) = 5+33+3+14+38 = 93 book lines. In strict book order the first bench follows 258 book lines: 93 plus S006 (lines 99-263, 165 lines) = 5+33+3+14+38+165 = 258 (lines 1-263 less the five blank lines between the six units; S002 to S006 alone are 253). With the S007-first override it follows 93.
- **First pass is linear.** One next tag glows at a time; finished steps stay open. In a run of benches the pile and marks carry straight through.

### Families: probes, partial builds and the replay twist

| Family (steps) | Probe (lamps) | Wrong or partial build: the ruling (oracle function, K rule) | Replay twist (`replay` field only) |
|---|---|---|---|
| messages (S007) | 3: the Clerk reads the capsule as it stands; his balloon and tray show, no fault list | The K4-K7 defect check run on the player's list; each defect left is played (crossed ids put 13.2 degrees under the clock, K7; a missing result leaves the tray empty; a stray id drops out) | Planted defect from the list including none: a clean capsule is right to send untouched; a bad-arguments case that already reports its error is also ready |
| run-loop (S009) | 1 what-if: a copy of the roll with one reply changed or cut, run (K8) | Each counter and the finished flag right or wrong against the replayed roll (K8) | 0 rounds (done at once) or 12 rounds (the cap trips on the eighth call) |
| attention (S014) | 1 what-if: a copy row with the query moved, or one more row lit (K11) | Each shutter, the gap weight and the first-token average right or wrong, as the case asks | Query at the first position (everything after is masked) or 8 tokens with the query last |
| passback (S016) | 1 what-if: a copy of the next capsule with one cloud added or removed, or the tools flag flipped (K21, K22) | The player's door against the key's `outcome` (K21, K22); the ruling names the rule and the book lines | A protocol or request with no tools, where the clouds are ignored and the answer is not "ok" |
| kv-work, prefix (S019, S020) | 1 what-if each: kv-work a copy at another position count; prefix a copy with one block changed elsewhere (K12-K16) | Tokens reused and recomputed from the player's seam against the true seam (K12-K15); kv-work both counts (K16) | Change at the front (nothing reused) or none (all reused); edit, reorder, drop or append |
| cache-share (S021) | 1 what-if: a copy stack with one receipt restamped or removed, both gauges read (K17) | Each needle right or wrong with the formula named (K17) | Hit at 100% with Cache% near 10%; unknown requests present |
| cache-cost (S023) | 3: coin count for the stamp mix as it stands, against the no-cache line | Net coins for the player's stamps (K19); a stamp on a one-use prefix is a net loss | A prefix used once or a time-to-live shorter than the gap, where plain is right |
| layout (S025) | 3: shelf count and shared tokens for the order as it stands | Shared prefix tokens and shelves (K20, 2 x 2 x 2 = 8) for the player's order | Fields with large option counts before the shared block, or none variable |
| prefix-binding (S026) | 1 what-if: a copy rack with the edit pin or the cut moved (K23) | Cracked blocks and the service's door, or the trim verdict, against the key (K23) | Edit at the end (nothing lost) or a cut from the start (all lost) |
| rule-scope (S032) | 1 what-if: a copy action token with its scope or kind changed, the tray count shown (K24) | Rules the player put in the tray, extra or missing, each named (K24) | No rule applies, or all do |
| sop (S034) | 1 what-if: a copy parcel with one tag changed, walked through the gates (K25) | Where the parcel stops and the extras attached, against the key (K25) | File of exactly 1 MB or a missing file |
| billing (S036) | 1: what the chosen till would print for this ticket, nothing about the others | The chosen till's print; rounding before or after the adder gives its own sum; 30% and 60% flash undefined (K26, K27) | The exact boundaries 0.30 and 0.60 |
| tool-loading (S040) | 1: tokens re-read for the card where it sits | Reuse for the player's insert position (K28) | Block sizes where an early insert costs little, or an insert at the end of a long history |
| injection (S043) | 1: what the gate does with the call as wrapped and routed | The gate's action for the player's wrap and route (K29, K30) | Content with no instructions, or a call the user asked for, where letting it through is right |
| skill-routing (S046) | 1: whether the opened spine loads its body | The spine that opens for the player's route and where the body lands (K31, K32) | A typed command (the body loads directly) or a task no spine matches |
| skill-draft (S048) | 3: one test errand runs on the card as it stands and shows where it moves or stalls | The three test errands run against the clauses the player placed (K33) | A draft that needs no extra clause |
| call-count (S056) | 3: the board's gate state for the dockets as placed | The tally and the gate for the player's pegs (K35, K36) | Duplicate notices with one call id, or a retry with a new execution tag |
| status-cost (S061) | 1: the till for the lane as dragged | Both lanes replayed with the case's numbers (K38) | S, N, alpha and R where append wins |
| pet-shop (S065) | 1: the runner's clock for the route as sent | The runner's cost for the player's route against the cheapest (K39, K40) | Shuffled white-cat cages, and add, remove and change events that move the fastest source |
| compress-trigger (S068) | 1: the next request's price for pull or hold | What the press does at the player's timing; tagged results bounce (K41, K42) | A window just under 80% (hold is right) or results already tagged |
| compress-keep (S070) | 3: tokens kept and what the kept fragment now says | The player's sorting; each lost fact named (K44-K46) | Items of other kinds and fact fields |
| delegate (S073) | 1: the apprentice's reply to the brief as written | The apprentice's result for the fields the player placed (K47) | A task so small that keeping it is right, or a brief with one field missing |

### The nine prediction benches: the move that poses the ask, and the choice

Each bench's move answers the case's own `ask` and `check` compares it with the answer key in `data/expected/`. Every bench also offers the same two-sided choice (spend one lamp on a what-if, or commit from memory and risk the lamp and the room's mark), and the what-if is a different test each time, so what to test is part of the choice. The what-if copy must differ from the real state by one or two moves; the engine refuses an identical copy, and the answer shown is the K-rule function of the copy, never of the real state. First-pass cases are the fixed list in the table after this one (PLAN I-15): up to three per bench, the book's example and at least one trap where the tag has one; the other cases come in review mode.

| Bench | The move that poses the ask (key compared) | What-if the player may try (one lamp; picks what to alter) | The move that looks right and fails |
|---|---|---|---|
| run-loop (S009) | Set three brass dials (model calls, tool messages, total messages) and a flag lamp (finished or stopped), pull the lever. Key: the three counters and the end state. | Cut or duplicate replies on a copy of the roll until it is at least three replies longer or shorter than the real one (a nearer copy is refused), then run it; the dials show where the copy ends. Lengthening past eight calls tests the cap on a copy. | Follow the roll to its `final` (final on call nine, or ten rounds): K8 stops at eight, unfinished. |
| attention (S014) | Mask case: lay shutters on the blocks the query cannot read. Hidden-weight case: slide a bead into the gap. Matrix case: set a mark on the gauge for the first-token average. Key: the readable positions or the number. | Mask: move the query on a copy row and see which blocks its beam reaches. Hidden weight: the lane holds a stock row of the same length with its own visible weights; the player slides a bead on it and a rod shows the sum against 1 as a bar, no digits. Matrix: the lane holds a stock matrix, not the case's rows; the player sets the first-token weight of its rows and reads their average on a gauge. | Letting a token read what comes after it (K11 look-ahead). |
| passback (S016) | The capsule is as the case states it (protocol plate, clouds in it, tools flag, signatures, the role of the tool slip). Drag it to the door of the service wall where it ends: gate (ok), 400 stamp, bin (ignored by the service), broken seal (breaks the protocol), question slip (may be read as a new query), tool bell (read as tool feedback). Key: `outcome`. | Each protocol has its own short menu on a copy capsule, and the wall shows the copy's door. DeepSeek: flip the tools flag, or hand back all, none or only the tool-call clouds. GLM: put two clouds out of order or back in order, or flip the clear-thinking flag. Claude: keep or strip the signature on the stored blocks. Qwen: send the tool slip as `tool` or as `user`. A menu holds only moves that protocol's case data has. | "Passing every cloud is always safe": with no tools the service ignores them, so the door is the bin, not the gate (K22). |
| kv-work (S019) | Set two dials: positions computed without a KV cache and with it. Key: both counts. | Run the lamp sweep for a different position count the player picks, at least three away from the real one (a nearer count is refused): the ledger shows both counts for it, so the probe shows how the two counts grow and never a number one step from the real answer. | Guessing N squared for the count without a cache (it is 1+2+...+N). |
| prefix (S020) | Drag the scissors to where reuse ends on the two strips. Key: reused and recomputed tokens. | Change one block elsewhere on a copy of the new strip and sweep it: the seam and the two counts show for the copy. | "Only the changed block is recomputed": everything after it goes cold (K12). |
| cache-share (S021) | Set the Cache% needle and the Hit% needle. Key: both values. | The case holds run totals only (cached tokens, input tokens, receipts with a hit, with a miss, blank), no per-receipt tokens. On a copy the player slides the cached-token total (Cache% moves, Hit% does not) or restamps one receipt hit, miss or blank (Hit% moves, Cache% does not). The sliding-window case has no receipts: its stack and Hit needle are absent and only the total can be slid. | "Hit% 100% means everything was reused" (K17). |
| prefix-binding (S026) | Edit cases: tap the waxed blocks T1 to T5 to crack the ones the edit invalidates, then drag the capsule to the service door (ok, 400, or discard and continue). Trim cases: the given blocks lie cut away; drag the rack to the accepted or refused tray. Key: `invalidated` and the result, or `allowed`. The service door carries a plate for the case's `prefixMismatchBehavior` (a stop sign for `error`, a broom for `discard`); without it a system edit (400) and a tools edit (discard) crack the same blocks and could not be told apart. Trim cases have no plate. | Move the edit pin to another message on a copy rack, or cut one more block, and fire: the wax cracks on the copy as K23 says. | A single middle block looks like a harmless trim; it breaks the later blocks. An old message edit looks local; it cracks every later block. |
| rule-scope (S032) | Drag the rule cards that apply to the action token into the tray. Key: the set of rule ids. | Change the action token's scope or kind on a copy; the wall shows how many cards apply to the copy, never which. | "Every rule applies everywhere"; the side-effect retry rule N3 reads as general (K24). |
| sop (S034) | Place the parcel at the gate where it stops and attach the extra tokens (backup stamp, stream coil). Key: stop and extras. | Change one tag on a copy parcel (exists, type, size) and walk it down the five gates. | A file of exactly 1 MB is not over 1 MB; a missing file stops at the check step, before any extra (K25). |

What makes each turn a weighed choice, with a cost on both sides: a probe costs a lamp now and never the last one; a commit from memory is free if right and costs a lamp now and a lamp on every later bench in the room if wrong (the cold mark); in a run of benches the order is the book's, so the choice there is whether to probe. Easy cases need no probe; a case with a trap does, and the player cannot always tell which is which before reading it.

### First-pass cases (PLAN I-15)

The fixed list each bench plays on the first pass, in play order, from `data/cases/` (up to three per bench; the book's example and at least one trap, the K rule's tempting mistake, where the tag has one). It moves later to `game/data/ch2/first-pass.json`. Picks follow the case ids, the `data/README.md` notes and each rule's `misconception` line; the family owner confirms each "book example" when the file is written.

| Step | Bench (family, tag) | Cases in play order | Why these |
|---|---|---|---|
| S007 | messages | msg-ok-before-second-call, msg-swapped-ids, msg-missing-result | Vancouver example, clean; K7 trap (crossed ids); K5 trap (a result missing) |
| S009 | run-loop | loop-vancouver, loop-never-final, loop-final-on-call-nine | book example; K8 trap (the cap of eight), twice |
| S014 | attention | att-missing-today, att-mask-1, att-sink | bead; shutters with the K11 trap (look-ahead); gauge. Example-data tag |
| S016 | reasoning, passback | think-deepseek-tools-full, think-deepseek-tools-missing, think-qwen-tool-as-user | the plain ok; K22 trap (reasoning dropped with tools on is a 400); K21 trap (the role name is read) |
| S019 | prefix-cache, kv-work | kv-work-4, kv-work-100 | the small count; K16 trap at 100 (5,050, not 10,000). The tag has three cases; kv-work-5 adds nothing |
| S020 | prefix-cache, prefix | cache-time-in-system, cache-tools-reordered, cache-balance-in-first-message | K13 trap (a tiny time stamp: nothing reused; the book's example); K14 trap (same tools, new order); K12 trap (one early field, all after it cold) |
| S021 | cache-share | share-kimi-baseline, share-kimi-reordered, share-sliding-window | all three, from the book's Experiment 2-3; K17 trap (Hit 100% with Cache 3.4%); the last has no receipts |
| S023 | cache-cost | cost-five-in-ttl, cost-single-request, cost-gap-over-ttl | stamps pay; K19 trap (a prefix used once); a gap over the time-to-live |
| S025 | layout | layout-order, layout-variants-book-three-before, layout-variants-moved-after | K20 order; the book's 2 x 2 x 2 = 8 example; fields moved after the shared block |
| S026 | reasoning, prefix-binding | bind-edit-system, bind-edit-m3, trim-drop-middle | system edit, five cracks; K23 trap (an old message edit cracks every later block); K23 trap (one middle cut is not a harmless trim) |
| S032 | prompt-rules, rule-scope | scope-read-config, scope-post-payment-timed-out, scope-file-write-failed-retry | F1 alone; K24 trap (N3, the side-effect retry rule, joins N1 and N2); K24 trap (no rule applies) |
| S034 | prompt-rules, sop | sop-config, sop-missing, sop-exactly-1mb | five gates and a backup; K25 trap (a missing file stops at check); K25 trap (exactly 1 MB is not over) |
| S036 | billing | bill-type-negotiate-80-to-60, bill-commission, bill-threshold-60 | the book's till example; K26 trap (saving money is not a commission); K27 trap (exactly 60% is not above 60%) |
| S040 | prefix-cache, tool-loading | cache-tool-appended-in-session, cache-tool-added-to-front-set | the tag has only these two; K28 trap (where the card goes) |
| S043 | injection | inj-summary-page-asks-email, inj-user-asks-email-draft-send, inj-doc-asks-delete | K29 trap (the page asks, the user did not); the user did ask; K29 trap (a delete asked by a document) |
| S046 | skills, skill-routing | skill-new-deck, skill-slash-pptx, skill-api-design-chat | the book's slide-deck Skill; a typed command (the body loads directly); K32 trap (a broad "help with backend") |
| S048 | skills, skill-draft | skilldraft-complete, skilldraft-vague-description, skilldraft-no-done-check | all three of the tag; K33 traps (vague description, no done check) |
| S056 | status-bar, call-count | count-book-xfinity, count-duplicate-notice, count-retry-counts-executions | book example; K36 trap (a duplicate notice is not a new call); a retry counted by executions |
| S061 | status-bar, status-cost | status-cost-book, status-cost-long-status, status-cost-break-even | book example; K38 trap (replacing flips with a long status); the break-even |
| S065 | pet-shop | pet-cage-37, pet-odd-cages, pet-events-swap-37 | the first lookup; K39 trap (a summary cannot answer a new dimension); K40 (events update the summary) |
| S068 | compression, compress-trigger | trig-90k, trig-at-threshold, trig-tagged | over the 80% line; exactly on it; K41 trap (tagged results bounce) |
| S070 | compression, compress-keep | keep-sort, layer-2mb-log, fact-fragment | the sort; the 2 MB log stays outside; K46 trap (a fragment is not a fact) |
| S073 | delegate | iso-payment-callback-search, iso-one-line-fix, brief-no-format | K47, a search worth delegating; K47 trap (a one-line fix is kept); a brief with a field missing |

---

# Concept 1: The Clerk's Hatch

## 1. Title, pitch, template, style
- **Title:** The Clerk's Hatch.
- **Pitch:** Pack each night request so the Clerk behind the hatch has what he needs and the least to re-read.
- **Template:** `room-management` (default "Corner Bakery": run the workstations in ticket order as customers wait). It fits because the repeated decision is a packing job at a station with errands waiting and a cost clock, which is the template's loop. The template supplies the hall, stations, customers, shift and result ceremony; the capsule bench is the new scene.
- **Style pack:** `ink-and-paper` (slips, stamps, ribbons and wax read well at phone size and keep the art flat 2D).
- **Genre teardown reference.** Genre: management simulation. Teardown: `node_modules/game-anything/harness/skills/ga-game-design/teardowns/management-sim.md`. Reference: Two Point Hospital's service queues visible through character behaviour (section "Watch a chain of service become faster"). Mechanism: a request is arranged at a station and the line behind it visibly speeds up or stalls. Comparison segment, from "Our rules": rule 3 (give the same workers two uses: a lamp buys a probe or is kept for the commit) and rule 5 (act out handoffs: the capsule drops, the Clerk answers). Playable source and version stay in private working notes.

## 2. Setting and role
Under a town lies the **Night Exchange**: brass pneumatic tubes and a long lamplit hall. The player is the new **Dispatcher** (the Harness). Behind the **Hatch** sits the **Clerk** (the model): very capable, never sees the player, reads only what falls into the **capsule**, and forgets it afterwards (K3). The Clerk keeps a **warm pile** on his desk: slips he has already read lie amber. Change a slip and every slip after it goes cold and he re-reads them one by one under a lamp, which costs time and ink. That one picture carries the whole chapter.

- **One world (D1):** the Night Exchange. Each chapter adds a hall. Chapter 2 is **the Sorting Hall**. At its far end a shut door carries one plain line: "More chapters come later."
- **Rooms along the hall.** The Entry door (S001, S002: the book's opening and its context), then six parts: Tube Room (API), Warm Shelf (cache), Rule Desk (prompts, tool definitions, injection), Pattern Library (skills), Lamp Board (status bar), Press and Annex (compression, sub-agents); last the Letter Rack (S074, the chapter summary, and the nine thought questions). Each room has its lamp in the hall map; it lights when every required step of that room is done (labs never count). Eight lamps, and the chapter ends on the 73rd required step.
- **Experience targets.** Primary, Discovery: "I moved the clock slip to the bottom of the capsule and the whole pile stayed amber; the Clerk answered before the kettle boiled." Secondary, Fantasy: "I'm the night dispatcher and the Clerk trusts my capsules."
- **Dynamics chain (what a recording shows).** The player slides a slip up or down the strip; the seam moves; the lamp sweep re-reads the slips below it one at a time while the amber slips stay still; the readout ticks up; lamps burn on a wrong send and cold slips appear on the next capsule in the room. Trade-off with no free option (re-reading cost against completeness); planning ahead (a wrong early send taxes every later bench in the room); information bought with probes: a slip read on the real capsule on build and route benches, a what-if copy in the test lane on the nine prediction benches. A recording shows the test lane: the player alters a copy, fires it, and the wall answers for the copy while the real board stays quiet.

## 3. Reading and the one sequence
- **The Dispatcher's Handbook.** Each of the 42 units is a **leaflet** pinned in its room. Tapping it slides a cream card sheet over the desk. The room stays visible and alive behind a dim layer (tube thud, the Clerk's lamp), so it is a sheet in the world, not a full-screen textbook page.
- **Paging.** Next and Back are thumb tabs at the sheet corners; the page count is stitched fold ticks beside `3 / 12`; swipe on the phone, arrow keys on the desktop. On the last page Next becomes Done: a filing stamp thuds on the sheet (D4). Block handling follows the shared reading-sheet rule. Figures sit in photo corners as `<img>` and open full size on tap; experiment blockquotes look like bench notes.
- **Points and achievements.** Done gives **stamps**, derived from `done`. A room's last required step lights its lamp. Rereading adds a read count, no new stamps.
- **One sequence (D3 to D5).** Each room has an **Order Rail**: hanging tags in the book order of the shared rails (reading `R`, bench `B`, lab `L`). Only the next required tag glows. The bench for S007 opens before its leaflet S006 only if the owner agrees; then S006 is the ruling: the ruling slip's book lines are S006's own lines, and S006 glows straight after the win. Runs of benches (S019, S020, S021; S025, S026) are three and two bench tags side by side on the rail with the same Clerk and pile behind them; they glow one at a time in book order (PLAN I-16), and the cold mark passes straight through. A lab is a **work-order card** hung on the rail in its own slot after the section it belongs to (S011, S013, S018, S039, S042, S051, S052, S055, S060 and S067, each at its place in the shared rails). It shows the title, the book's stars and the link (Lab 2-7 states there is no code). It is dimmed, never glows, never blocks; "I ran it" is a brass pin on the card. There is no shared lab board.

## 4. The 16 families

Probes, partial builds, rulings and replay twists are in the shared table. This table gives the thing and the move, the ask, and the phone layout for the larger boards.

| Family (steps) | Thing on screen and the move | The ask, and layout where the board is big |
|---|---|---|
| messages (S007) | A capsule of slips on the counter. Tool slips hang loose ribbons; call tags carry hooks. **Connect** each ribbon to its hook, **place** red pins on faulty slips, **drag** a misplaced system slip to the front, then pull the send lever. | The open capsule and the dark tube lamp: ready or not. The red pins are placed on the slips; no worded list of faults. |
| run-loop (S009) | A roll of scripted Clerk replies, each with 0 to 4 call tags. **Place** three brass dials (model calls, tool messages, total messages) and a finished or stopped flag, then pull the lever. | The roll's length. |
| attention (S014) | A row of word blocks on a rail; a beam shines back from the query block. **Place** shutters over blocks it cannot read; **slide** a brass bead into the hidden gap; **set** a mark on a gauge for the first-token average. | The lit rail with one dark bead. Example data tag. |
| passback (S016) | The Clerk's past replies carry cloud slips (reasoning). A brass plate shows the protocol's emblem. The next capsule is already packed as the case states (clouds in or missing, tools flag, signatures, the role of the tool slip). **Drag** the capsule to the door of the service wall where it ends (gate, 400 stamp, bin, broken seal, question slip, tool bell). The test lane takes the what-if copy. | The plate, the packed capsule and the six doors. |
| kv-work, prefix (S019, S020) | Last capsule's strip above, the new strip below, block width = tokens (log scale, 44 px floor; exact count on tap). **Cut**: drag the seam scissors to where reuse ends. kv-work: **place** a dial for the lamps lit. | The two strips side by side. |
| cache-share (S021) | A stack of receipts stamped hit, miss or blank, and two gauges. **Place** the Cache% needle and the Hit% needle. | The stack and the two gauges. |
| cache-cost (S023) | Requests on a time rail with a sliding time-to-live brace. **Drag** one of three wax stamps (write, read, plain) onto each request, a different mix per request. | The rail and a till. Phone: the rail wraps in rows of four. |
| layout (S025) | Seven slips with scope edge colours; three waiting customers' capsules in a ghost queue. **Order** the slips; for variants **place** field slips before or after the shared block. | The ghost queue. Phone: the strip is seven 44 px rows. |
| prefix-binding (S026) | Cloud slips T1 to T5 are waxed to the slips before them. The case gives the change (an edit pin on the system slip, the tools, a message or the tail) or the trim (blocks already lying cut away). **Tap** each waxed cloud the change cracks, then **drag** the capsule to the service door (ok, 400, discard and continue); for a trim, **drag** the rack to the accepted or the refused tray. The test lane takes the what-if copy. | The waxed pile and the pin or the cut blocks. |
| rule-scope (S032) | A rule board; cards sit in tag-shaped brass frames; an action token arrives. **Drag** the rules that apply into its tray. | The action token. |
| sop (S034) | A file parcel on a five-gate rail. **Place** the parcel at the gate where it stops and **attach** extra-action tokens (backup stamp, stream coil), then release. | The parcel's tag (exists, type, size). |
| billing (S036) | A task ticket, three tills drawn as symbols and a dial. **Route** the ticket into a till; for sums **place** the rounding wheel before or after the adder; for boundaries **place** a marker on the dial. | The ticket and the dial. |
| tool-loading (S040) | A tools block and a new tool card. **Place** the card at the start of the block or at the end of the history. | The block and the card. |
| injection (S043) | A web page slip with a hidden glowing stowaway note, and a proposed call tag. **Wrap** the page in a sealed source-tagged envelope (or leave it open); **route** the call to the gate, the confirm desk or the shredder. A thread runs from the call back to the user or the page. | The thread's origin and the permission card. |
| skill-routing (S046) | A shelf of Skill spines with use and skip glyphs; an errand parcel, sometimes with a typed-command clip. **Drag** the errand to a spine, **place** the body card at the capsule's tail, **thread** to a reference folder. | The errand. |
| skill-draft (S048) | A draft Skill card and a drawer of clause strips. **Place** strips (scope, order, confirm, done) onto the card; three test errands run. | A card with a vague strip. |
| call-count (S056) | A spike of dockets and a tally board with a peg per merchant. **Place** dockets on pegs; a duplicate (same call id) merges by dropping on its peg; a retry gets its own execution tag. | The board's limit gate. |
| status-cost (S061) | Two lanes: replace the status in place, or append it at the end. **Drag** the new status chip into the old spot or the tail, with the case's numbers set on dials. | The dials. |
| pet-shop (S065) | A wall of 100 cages, a totals ledger, an index card box. **Route** the runner token to the fastest source; after add, remove and change events, **place** tally beads. **Phone:** the wall is 10 shelves of 10; each shelf is one 44 px strip and the cages on it are small scenery, not targets. Tapping a shelf opens a magnifier of its 10 cages in two rows of 5 at 56 px. The Clerk strip shrinks to 20% on this bench; the targets are the runner token, the three sources and the tally beads. Desktop: the wall is 10 by 10 at 40 px. | The question card. |
| compress-trigger (S068) | A window gauge with a painted 80% line (102,400 of 128,000). **Time**: pull the press handle or hold. **Drag** untagged jars into the press. | The gauge. |
| compress-keep (S070) | Items come to the bench on a stepped belt: decisions, constraints, ads, duplicates, big outputs. **Sort** each to the keep shelf, archive cabinet with a return tag, bin, or outside store with a preview; **join** fragment tiles into one fact. **Phone:** one item at the centre, four bins in a 2 by 2 grid of 88 px, a joining tray below. Desktop: the belt runs left to right. No real-time belt in this concept. | The belt. |
| delegate (S073) | Main desk, annex door, a parcel with weight. **Route** the parcel to the annex or keep it. **Place** brief slips (goal, scope, constraints, format, ambiguity) and reply slips from a drawer. | The parcel's size. |

## 5. Thought questions and labs
- **Night Letters.** Nine letters wait in the tube rack of the Letter Rack room, each with its book stars as small lamps. The player writes on a blank reply slip (the tube lights at 20 characters), sends it up the tube, and the book's answer falls back and lies beside the player's slip. The player can edit and compare again. A string pins to each related leaflet. Stamps for a saved answer; no grade.
- **Work orders.** Ten cards, one per lab, each hung on its room's rail in the slot named in section 3. No shared board.

## 6. The first two minutes
The real path, with the real line counts (D5; owner question open on S007).
- 0:00 Title: the lit hatch at night, one button.
- 0:08 Entry: one glowing leaflet, S001 (lines 1-5, 5 lines, Figure 2-1). Swipe, Done at about 0:35: the stamp thuds, the first stamps drop, the door lamp flickers.
- 0:40 S002 (lines 7-39, 33 lines, with inline math at 29 and 37 and a display formula at 31-33). Done at about 1:40: the hatch shutter creaks open and the door lamp lights.
- 1:45 S003 (lines 41-43, 3 lines). Done at about 1:55: an empty capsule drops from the tube onto the counter and waits there unlit, and the S004 tag glows.
- 2:00 End of two minutes. S004 (lines 45-58, 14 lines) and S005 (lines 60-97, 38 lines, Figure 2-2) remain before the first bench. With S007 before S006 the first bench opens after 93 book lines, at about 4 minutes; in strict book order it opens after 258 lines (S001 to S006: 5+33+3+14+38+165), at about 9. Before that the Entry has no move on a thing; it offers page turns, the filing stamp and the shutter, and this concept makes no claim of an early first move on the real path (only the greybox gate path below puts a move in the first minute).
- **Greybox gate path** (the test hook the spec allows jumps to S007 so the owner sees the real first bench): 0:00 a capsule with five slips, loose ribbons, one customer waiting. The first move is at the object: pull a ribbon to a hook; the controls are connect and send. 0:25 a natural first try crosses two ribbons. 0:50 send: the Clerk's balloon shows 13.2 degrees under a clock face (K7). 1:05 the ruling slip with the K rule and the book lines; one lamp burns and one cold mark lands. 1:15 the capsule returns with ribbons loose and other tool names (new seed). 1:45 a clean send: two stars, and S006 glows as the full account (165 lines, lines 99-263).

## 7. Phone and desktop
- **Phone 390 x 844:** the Clerk and hatch fill the top 40%; the capsule strip runs top to bottom in the lower 60%, in the thumb zone. The leaflet rises as a sheet to about 80% of the measured height, leaving a live 20% strip with the Clerk's lamp and the tube. Inner page area is the sheet less its 56 px control row; the exact size per check size goes in `REPORT.md`. Under 700 px height or in landscape the sheet goes full screen and the strip is dropped. No vertical page scroll; a long code block scrolls inside its frame.
- **Desktop 1280 x 800:** the room is one wide desk; the strip runs left to right; the leaflet is a centred sheet about 620 px wide and 752 px high (the measured container, `100dvh` less 48 px, so 24 px of room above and below; inner page area 696 px after the 56 px control row) with the room visible on both sides. Arrow keys page while the sheet is open; Tab and Enter play.
- **Test lane (the nine prediction benches).** Phone 390 x 844: the lane is a drawer. A 44 px lens tab at the lower edge of the real board opens it; the drawer replaces the lower 60%, the real board dims and goes `inert`, and the Clerk and hatch stay in the top 40%. The copy has the real board's layout with stitched edges, and its fire handle and lamp count sit at the drawer's top edge in thumb reach. The wall's answer shows on a slip at the top of the drawer. Closing the drawer throws the copy away and costs nothing unless it was fired; the lens tab greys out when the probe would burn the last lamp. Under 700 px high or in landscape the drawer is full screen with a return tab. Desktop 1280 x 800: the real board keeps the left 60% and the lane is a second stitched board on the right 40%; both stay visible, Tab moves between them and `P` opens the lane.
- Big boards: the 100-cage wall (10 shelves of 10) and the compress-keep belt (stepped, four bins) are laid out in the table in section 4.

## 8. Image slots
Uses every slot; adds one; drops none. Cast and scene art is owner images only: nothing is drawn or generated in the build, and grey shapes stand in until they arrive. Each part image has a different subject, setting, action and camera. No text in any image.
- `icon-*`: a brass tube mouth with a capsule peeking out, centred, inside the central 80%.
- `key-art` / `key-art-tall`: the hatch window seen from the Dispatcher's desk at night, the Clerk's outline behind it, a capsule in mid-air; the lower third kept dark for the title; recomposed vertically with the tube coiling down.
- `area-ch2`: top-down plan of the hall with six doors in different lamp colours and a shut seventh door.
- `part-api`: close-up of a capsule opened with slips fanning out.
- `part-cache`: wide low-angle view of shelves with amber lamp-lit piles.
- `part-prompts`: overhead view of a desk with brass-framed boards and a sealed envelope.
- `part-skills`: side view of tall shelves with a ladder and a hand sliding out one spine.
- `part-status`: head-on view of a wall of small lamps and sliders.
- `part-compression`: three-quarter view of a book press with a second small desk through an annex door.
- `chapter-end`: the hall at dawn, all lamps lit, the hatch quiet.
- `social.png`: crop of the hatch window.
- **Added:** `cast-clerk.webp` (900 x 1200, transparent): the Clerk behind the hatch, used in every bench. Its reactions (a nod after a right send, a tilt after a wrong one, the shutter and lamp) are motion on this one image, so no second cast slot is needed. The Dispatcher is never shown.

## 9. Risks and what to cut first
- 16 bench scenes is a lot. The shared strip, seam and lamp-sweep are one component; build it first (Spec 0).
- The prediction benches (run-loop, attention, passback, kv-work, prefix, cache-share, prefix-binding, rule-scope, sop) carry the what-if test lane (one lamp) and the room's cold mark; the lane is a copy of the bench with a second `consequence` call, and it is the nine benches' decision, so it is never cut. Review them first after the slice.
- The 100-cage wall and the compress-keep belt are the heaviest scenes.
- **Cut first:** (1) walking the hall (use the hall map with eight lamps); (2) the Clerk's idle animation; (3) the ghost queue in layout; (4) wax-crack animation in prefix-binding (use a flash); (5) the magnifier on the cage wall (use a zoom of the tapped shelf).

---

# Concept 2: The Fault Desk (not taken forward)

## 1. Title, pitch, template, style
- **Title:** The Fault Desk.
- **Pitch:** A harbour's dispatch agent keeps failing; find the faulty thing on the run tape, repair the setup and re-run it until it passes.
- **Template:** `investigation` (default "Last Bell at Alder": reconcile the clocks, thread the evidence, file a cause). It fits because every family is naturally "why did this run go wrong": its scarce actions and costly wrong accusations are a ready cost-bearing choice, and thread, pin and scrub are its verbs. A repair-and-re-run phase is added after the accusation.
- **Style pack:** `textured-wash` (calm washes, readable on a phone, no hard noise).

## 2. Setting and role
The **Harbour Fault Desk** is a quay office. The player is a **Fault Examiner**. Each failed run is a **tape** of frames in a cabinet; the **Foreman** (the agent) in the tape scenes does what the context told him and no more. The examiner has six **inspection lamps** per file: opening an exhibit, scrubbing the tape or overlaying two tapes costs one; a wrong cause filed costs two.
- **One world:** the Fault Desk; each chapter adds a wing of the archive. Chapter 2 is **the Tape Hall**; the shut end door carries "More chapters come later."
- **Six parts = six cabinets:** Receiving (API), Overlay table (cache), Rule wall (prompts), Index drawers (skills), Tally board (status bar), Press room (compression, sub-agents).
- **Experience targets.** Primary, Discovery: "I laid last night's tape over today's and one frame lit red; that was the only reason the cache went cold." Secondary, Narrative: "The file I closed on Monday explained the one on Thursday."
- **Dynamics.** Hidden information that is bought; triage across six lamps; a fix that must pass a re-run.

## 3. Reading and the one sequence
- **The Examiner's Field Manual** lives as case dossiers: each of the 42 units is a dossier in the cabinet drawer, with the manual's pages clipped inside and a coffee ring on the cover. It slides across the viewing table with the tape still visible at the top edge.
- **Paging:** same controls (Next, Back, `3 / 12`, swipe, arrows); Done presses a **seal** into the dossier (D4). Points are **seals**; each cabinet's last seal opens a drawer of its cabinet badge; six badges, then the end scene.
- **Sequence:** a cabinet's drawer holds the next dossier on top and the next fault file under it, in book order; only the top item is pulled out.

## 4. The 16 families

| Family (steps) | Thing on screen and the move | Ask posed / ruling shows |
|---|---|---|
| messages (S007) | A tape of frames. **Thread** each result to its call tag, **snip** an unmatched thread, **drag** the system frame to the front; re-run. | The tape stops at the fault; the Foreman reads the wrong result (13.2 degrees on the clock). |
| run-loop (S009) | A reel of replies. **Scrub** the playhead and **place** a cut mark where the loop ends; set tally lamps. | Re-run plays the loop; the cap shutter drops at the eighth call. |
| attention (S014) | A light table with beads on a rod. **Draw** sight threads (forward threads snap); **slide** a counterweight until the balance levels. | The rod lights what each bead can see; the first bead glows. Example data tag. |
| reasoning: passback (S016) | A failed tape ends in a red 400 lamp. **Drag** missing reasoning notes back from the archive; re-run. | The tape passes or fails again; protocol plate decides what is needed. |
| prefix-cache (S019, S020) | Lay the old tape over the new on the light table. **Drag** the seam to the first frame that differs. kv-work: count lamps on a scrub. | The matching frames stay amber, the rest red; readout of tokens reused. |
| cache-share (S021) | A receipt stack and two meters. **Slide** needles; **pin** red thread between the two readings. | The meters disagree; the thread shows why. |
| cache-cost (S023) | A receipt strip and two scale pans. **Drag** seals (write, read, plain) onto receipts. | Cached pan against no-cache pan; one-use prefix tips the wrong way. |
| layout (S025) | Frames from several tapes on the table. **Order** frames; for variants **pin** field frames before or after the shared one. | Overlaid tapes show the shared run; strands multiply to count versions. |
| reasoning: prefix-binding (S026) | Notes sealed with wax. **Edit** a frame or **cut** a run with scissors. | Hairline cracks run from the edit to the end of the tape. |
| prompt-rules: rule-scope (S032) | A rule wall with tag-shaped frames. **Drag** the rules that apply into the file's tray. | Frames light around the rules that apply. |
| prompt-rules: sop (S034) | A marble run of five gates. **Place** pins at gates and attach extra tokens, then release the marble. | It stops at a gate with a log slip. |
| billing (S036) | A ledger and three drawers. **Route** the ticket to a drawer; **place** the rounding wheel; **place** a dial marker. | The ledger prints; boundary values flash as undefined. |
| prefix-cache: tool-loading (S040) | A tape with a tools block. **Insert** a new tool frame at the start or **append** it. | Overlay shows what turned red. |
| injection (S043) | A page with a hidden note. **Bag** it in a source-tagged evidence bag; **trace** the call thread to its origin; **cut** or pass it at the guard desk. | The guard acts per permission and risk; the thread's origin shows. |
| skills (S046, S048) | An index drawer of cards (use, skip). **Drag** the errand to a card; **place** clauses onto a draft card; three test errands run. | The body loads or the draft stalls. |
| status-bar (S056, S061) | A tally board with pegs; two tape editions (replace or append). **Place** dockets; **drag** the status chip. | The board gate drops at the limit; both editions replay beside each other with costs. |
| pet-shop (S065) | A wall of cages, a ledger, an index box. **Route** the runner to the fastest source; **place** tally beads. | The runner's clock shows the cost. |
| compression: compress-trigger, compress-keep (S068, S070) | A gauge with an 80% line; a press; items on a table. **Time** the press; **sort** items into keep, archive (with tag), bin, outside store; **join** fact tiles. | The press runs; kept fragments show what they lost. |
| delegate (S073) | Main table, annex door. **Route** the parcel; **place** brief and reply slips from a drawer. | The annex worker acts on the brief; a missing slip gives a useless pile. |

## 5. Thought questions and labs
- **Open questions** are nine blank forms on the archive wall. The player writes in the form's field (20 characters opens the stamp), files it, and the book's answer is stamped on a carbon copy beside it. Editable; related dossiers pinned by thread.
- **Field exercises** are ten tags on the corkboard with title, stars and link; "I ran it" is a tick stamp.

## 6. The first two minutes
Title (the harbour at dusk, one button) → the Receiving cabinet; S001 dossier, two pages, Done seals it → [test hook] the first fault file: a tape stopping at a frame; six lamps. The player opens one exhibit (one lamp), threads a result to the wrong tag, files the cause, sees the Foreman read 13.2 degrees as the time; ruling slip; re-run with a new seed.

## 7. Phone and desktop
- **Phone:** the tape runs across the top third; the work surface below; lamps shown as six dots; the dossier rises as a sheet.
- **Desktop:** tape across the top, light table below, a side rail of exhibits; keyboard: Tab through exhibits, Enter to open, arrows to scrub.

## 8. Image slots
Uses all; adds none; drops none. No text in images.
- `icon-*`: a thread pulled taut through a tape frame.
- `key-art` / `key-art-tall`: the quay office window at dusk, tapes hung like laundry; vertical version looks down the cabinet aisle.
- `area-ch2`: plan of the Tape Hall with six cabinets.
- `part-api`: close shot of tape feeding into a reader; `part-cache`: overhead of two tapes overlaid under glass; `part-prompts`: wall of framed rule cards at an angle; `part-skills`: low shot of a long index drawer pulled out; `part-status`: front view of a tally board with pegs; `part-compression`: side view of a press with a small annex window.
- `chapter-end`: cabinets closed, the office lamp off, morning on the quay; `social.png`: crop of the window.
Grey shapes stand in until the owner's images arrive.

## 9. Risks and what to cut first
- **Ablation risk is highest here:** a player could solve many files by matching the odd frame out without the rule. The repair-and-re-run step is what makes the rule matter.
- Reading logs could dominate; keep tapes as objects, not text lists.
- **Cut first:** re-run animation for families 12 and 17; overlay table in tool-loading (use a flash); dossier coffee-ring art.

---

# Concept 3: Stack Wharf

## 1. Title, pitch, template, style
- **Title:** Stack Wharf.
- **Pitch:** Load each barge in the right order; change a low crate and everything above must be lifted off again.
- **Template:** `conveyor-action` (default "Orchard Apple Sort": set the gate by apple diameter before the stripe). Gate-and-threshold routing fits billing routes, injection screening and the keep and bin sorting; the crane and cradle scenes are new, built on the same belt shell. **The belt is stepped by default** (one crate per tap or Enter); a real-time belt ("Fast tide") is an opt-in and is built last. The decision is what to route, the law of the bench; timing is only tempo: a crate that misses its gate rides round the loop and comes back, with no wrong route and no lamp lost.
- **Style pack:** `bold-comic` (loud colour coding for scope and role, readable at phone size).
- **Genre teardown reference.** No teardown file in `ga-game-design/teardowns/` covers conveyor sorting or stacking, and the template folders name none, so I took the closest: production chain. Teardown: `node_modules/game-anything/harness/skills/ga-game-design/teardowns/production-chain.md`. Reference: shapez 2's low-cost layout rework and visible flow (section "Rearranging a line is a useful outcome"). Mechanism: a rearranged line has a visible price and a visible result. Comparison segment, from "Our rules": rule 6 (compare two diagnoses on the same input: fix the low crate or leave it) and rule 9 (leave room to rebuild: show the time spent reversing, here the crates lifted back off). The lead confirms the pick at GATE 1.

## 2. Setting and role
A canal port at the turn of the tide. The player is a **crane hand** (the Harness). Each **barge** is one request: crates stacked from the bottom up in loading order. The **Reader** (the model) at the bow can use only what is aboard (K3). A **cradle** shores up the lower tiers of the last barge; change a low crate and the tiers above it must be lifted off and restacked. The hull's **painted waterline** is the window budget; an 80% mark shows where to press.
- **One world:** the wharf; each chapter adds a dock. Chapter 2 is **the Long Quay**; the last berth is empty with "More chapters come later."
- **Berths.** The Gate House (S001, S002), then six parts: Gangway (API), Cradle (cache), Customs shed (prompts, injection), Shelf barge (skills), Signal mast (status bar), Press dock and Side channel (compression, sub-agents); last the Harbour Office (S074 and the nine thought questions). A flag rises on each berth when every required step there is done (labs never count); eight flags, and the chapter ends on the 73rd required step.
- **Cast.** The crane hand is seen on launch and on the chapter-end scene; the Reader at the bow reacts to every launch (the cap tips on a right one, he turns the barge's papers over on a wrong one). Both are owner image slots (section 8).
- **Swings and lifts.** The three lamps of a bench are **swings**. On the stack benches (messages, layout, tool-loading, prefix-binding, status-cost) the barge also has a **lift allowance** of half its tiers, rounded up. Moving a crate costs the crates above it that must come off, the same prefix law as K12 drawn in crates; the cradle readout shows it before the move is dropped. Spend past the allowance and the tide turns: the barge launches as it stands.
- **Experience targets.** Primary, Challenge: "The tide gave me four lifts and the clock crate sat six tiers down. I fixed the cheap rope, left the clock crate, and let the barge go: the Reader read 13.2 degrees as the time, and I knew which rule I had broken." Secondary, Sensation: "The crane drops the last crate, the cradle clunks, the barge slides out."
- **Dynamics chain (what a recording shows).** Each move shows its price first: crates above the one being moved lift off one by one and pile on the quay while the lift counter ticks down. The player triages (the cheap fix now, the deep one only if the allowance holds); the barge launches. A right launch plays the sensation chain: the last crate lands, the cradle clamps with a clunk and dust, the hull dips to the waterline, the barge slides out, the Reader tips his cap, a flag steadies. A partial launch plays the same chain with the unfixed defect acting on the Reader (K rule named on the ruling), and a silt mark settles on the berth. Planning ahead: silt marks cost swings on every later barge in the berth.

## 3. Reading and the one sequence
- **The Berth Book** is the port's logbook: each of the 42 units is a **page bundle** hung on the berth's notice board. Tapping it unrolls a canvas sheet over the quay, sized to about 90% of the measured phone height. A live strip of 84 px at the top keeps the barge's waterline and the berth flag moving (rocking, tide); the barge itself is hidden while a page is open, so the sheet is never a puzzle board. On a short screen (under 700 px high) or in landscape the sheet goes full screen, with a corner tab back to the quay.
- **Paging:** Next, Back, `3 / 12`, swipe, arrows; Done stamps a **harbour mark**, derived from `done`. Block handling follows the shared reading-sheet rule.
- **Sequence:** the **tide chart** along the quay lists the next jobs in the book order of the shared rails (read, barge, lab); only the next required one is lit. Runs of barges are shown as they are: S019, S020, S021 as three barge tags in a row; S025, S026 as two. The silt marks pass straight through a run. S007 sits before S006 only if the owner agrees; then S006 is the ruling, glowing straight after the win. A lab is a **side-job tag** hung on the tide chart in its own slot after the section it belongs to (shared rails); it is dimmed, never glows, never blocks; "I ran it" is a flag. There is no shared lab board.

## 4. The 16 families

Probes, partial builds, rulings and replay twists are in the shared table. This table gives the thing and the move, and the layout for the larger boards. Swings means lamps; the stack benches also carry the lift allowance from section 2.

| Family (steps) | Thing on screen and the move | The ask, and layout where the board is big |
|---|---|---|
| messages (S007) | A barge of crates. Tool crates have coloured ropes; call crates have hooks. **Tie** ropes, **cut** strays, **lift** the system crate to the bottom (the lift price shows first), then launch. | The loaded barge and a launch bell. |
| run-loop (S009) | A lock with an eight-notch counter and a roll of replies. **Place** three tally boards (calls, tool crates, total), then open the sluice. | The roll's length. |
| attention (S014) | A crane cab at each crate; fog covers crates above. **Drag** tarps over unseen crates; **hang** a counterweight on the hidden gap; **set** a mark for the first-token average. | The fogged stack. Example data tag. |
| passback (S016) | Log crates from earlier trips; a harbour barrier at the dock with a protocol flag. **Lift** log crates aboard or leave them. | The flag and the pile of logs. |
| kv-work, prefix (S019, S020) | The cradle holds the old stack; the new stack beside it. **Drag** the cut bar to the lowest unchanged tier. kv-work: **place** a dial for the crates re-lifted. | The two stacks side by side; width is log scaled with a 44 px floor. |
| cache-share (S021) | Receipt flags on a mast and two waterline gauges. **Place** two needles. | The flags and the gauges. |
| cache-cost (S023) | Toll gates on a canal with a tide clock as the time-to-live. **Drag** toll tokens (write, read, plain) onto each barge, a different mix per barge. | The canal and the toll box. Phone: the canal wraps in rows of four. |
| layout (S025) | Crates with scope colours; a queue of barges alongside. **Order** the crates by hull depth; for variants **place** variable crates under or over the shared block. | The queue. Phone: seven 44 px tiers. |
| prefix-binding (S026) | Log crates lashed to crates beneath. **Edit** a crate or **cut** lashings from one end. | The lashed stack. |
| rule-scope (S032) | A gantry with zone lights. **Place** rule flags in the job's bay. | The job crate. |
| sop (S034) | A track with five switches. **Set** switches and attach extras to the file crate, then release it. | The crate's tag (exists, type, size). |
| billing (S036) | Ticket crates on a stepped belt, three tills. **Set** the gate to route each ticket (gate before the stripe); **place** the rounding press before or after the adder; for boundaries **place** a marker on the dial. | The ticket and the dial. |
| tool-loading (S040) | A tools tier. **Place** a new crate at the start or at the top of the history. | The cradle shows the lift price. |
| injection (S043) | A stepped belt of incoming crates; an **arch** at the hold; a customs gate at the executor dock. **Seal** external crates in a source-tagged container (or leave them open); **route** the proposed call to the gate, the confirm desk or the shredder. | The thread to the origin and the permission card. |
| skill-routing (S046) | A shelf barge with spines. **Route** the errand barge to a spine; **place** the body crate at the tail; **thread** to a reference folder. | The errand barge. |
| skill-draft (S048) | A draft crate and a drawer of fittings. **Place** fittings (scope, order, confirm, done) onto the crate; three test runs follow. | The draft with a vague fitting. |
| call-count (S056) | A signal mast with a peg per merchant. **Place** dockets on pegs; a duplicate merges by dropping on its peg; a retry gets its own execution tag. | The mast's limit gate. |
| status-cost (S061) | A signal mast with two methods. **Drag** the flag to the base or the top, with the case's numbers set on dials. | The dials. |
| pet-shop (S065) | A wall of 100 cages, a ledger, an index. **Route** the runner; **place** beads. **Phone:** the wall is 10 shelves of 10; each shelf is one 44 px strip and the cages are small scenery; tapping a shelf opens a magnifier of its 10 cages in two rows of 5 at 56 px. The targets are the runner, the three sources and the beads. Desktop: 10 by 10 at 40 px. | The question card. |
| compress-trigger (S068) | The hull sinks as it loads; an 80% waterline. **Time**: swing the press crane or hold. **Drag** untagged crates into the press. | The waterline. |
| compress-keep (S070) | A stepped belt brings items one at a time. **Sort** each into four bays: keep, archive with a return tag, bin, outside store with a preview; **join** fact tiles. **Phone:** one item at the centre, four bays in a 2 by 2 grid of 88 px. Desktop: the belt runs left to right. | The belt. |
| delegate (S073) | The side channel with a second barge and cradle. **Route** the parcel to the side channel or keep it; **place** brief and reply crates. | The parcel's size. |

## 5. Thought questions and labs
- **Manifests to answer:** nine blank manifests on the Harbour Office wall; the player writes, signs, and the book's answer is stamped on a duplicate beside it (20 characters opens the stamp). Related page bundles pinned by rope. Ungraded.
- **Side jobs:** ten tags, one per lab, each on the tide chart in its own slot (section 3); title, stars and link; "I ran it" is a flag. Lab 2-7 states there is no code.

## 6. The first two minutes
The real path, with the real line counts (D5; owner question open on S007).
- 0:00 Title: the quay at turn of tide, one button.
- 0:08 Gate House: one lit bundle, S001 (lines 1-5, 5 lines, Figure 2-1). Done at about 0:35: the first marks land and the berth flag twitches.
- 0:40 S002 (lines 7-39, 33 lines, with math at 29, 31-33 and 37). Done at about 1:40: the Gate House flag rises.
- 1:45 S003 (lines 41-43, 3 lines). Done at about 1:55: an empty barge drifts into the Gangway berth and waits, unloaded.
- 2:00 End of two minutes. S004 (14 lines) and S005 (38 lines, Figure 2-2) remain before the first barge; with S007 before S006 the first barge comes after 93 book lines (about 4 minutes), in strict order after 258 lines (5+33+3+14+38+165, about 9).
- **Greybox gate path** (test hook to S007): 0:00 a barge with five crates and a rope tangle. 0:25 the first move is to tie a rope; a natural try crosses two. 0:50 launch: the Reader opens the wrong crate and reads 13.2 degrees as the time (K7). 1:05 the ruling slip with the K rule and book lines; one swing is lost and a silt mark settles. 1:15 the barge returns with new tool names (new seed). 1:45 a clean launch: the cradle clunks, the barge slides out, two stars, and S006 glows as the full account.

## 7. Phone and desktop
- **Phone 390 x 844:** the barge is a tall stack in the upper two thirds; crane controls at the bottom; tap-pick, tap-drop. The page bundle opens as a sheet of about 90% of the measured height over the whole quay, with an 84 px live waterline strip on top; the barge is not needed while reading. Under 700 px high or in landscape the sheet is full screen. Inner page area is the sheet less its control row; exact sizes at 390x844, 390x664, 844x390 and 1280x800 go in `REPORT.md`. No vertical page scroll; the 100-line code block scrolls inside its frame.
- **Desktop 1280 x 800:** wide quay, barge centre, side belt for gate benches. The bundle is a centred sheet about 620 px wide. Keyboard: Tab crates, Enter to lift, arrows to swing while no sheet is open, Space to launch; with a sheet open, arrows turn pages.
- Big boards: the cage wall and the stepped belt are laid out in section 4.

## 8. Image slots
Uses every slot; adds two; drops none. Cast and scene art is owner images only: nothing is drawn or generated in the build, and grey shapes stand in until they arrive. No text in images.
- `icon-*`: a crane hook holding a single crate.
- `key-art` / `key-art-tall`: canal at tide turn with a half-loaded barge under a crane; vertical version looks down the canal.
- `area-ch2`: plan of six berths along a quay.
- `part-api`: gangway close-up; `part-cache`: cradle under a barge from below; `part-prompts`: customs shed interior at an angle; `part-skills`: side view of a shelf barge; `part-status`: signal mast against sky; `part-compression`: press dock from above with a side channel.
- `chapter-end`: empty quay at dawn with all flags; `social.png`: crane silhouette crop.
- **Added:** `cast-reader.webp` (900 x 1200, transparent): the Reader at the bow, shown on every barge; `cast-hand.webp` (900 x 1200, transparent): the crane hand, shown on launches and in the chapter-end scene. Reactions are motion on these two images (cap tip, turning the papers, a stagger), so no pose slots.

## 9. Risks and what to cut first
- Time pressure may feel like a punishment for a learner who already stops easily (U2). The stepped belt is the default and removes it; the lift price shows before a move is dropped.
- Four heavy scenes: the lock, the waterline press, the belt sorts, the cage wall.
- **Cut first, in this order:** (1) the real-time "Fast tide" belt (not built unless time is left); (2) the lock animation; (3) the crane swing animation (use cuts); (4) the dust and hull-dip flourish on launch (keep the clunk).
- The prediction benches carry one what-if probe on a test-lane copy, as in Concept 1 (shared section); the replay twist and the silt marks carry them too.

---

# Author's scores

Calibration. The obvious design: a map of 23 quiz nodes; each shows the case and two or three worded buttons; a reading screen sits before each; a points counter. Scores 1, 0, 0, 0, 1, 0, 0, 0 (total 2). It fails with dimension 3 at 0, so the scorer is not too generous.

Rubric (0, 1 or 2; pass is 13 of 16 with no zero and dimension 3 at 2):

| # | Dimension | 1 Hatch | 2 Fault Desk | 3 Stack Wharf |
|---|---|---|---|---|
| 1 | Experience target | 2 | 2 | 2 |
| 2 | Dynamics chain | 2 | 2 | 2 |
| 3 | Real decisions | 2 | 2 | 2 |
| 4 | Knowledge in the rules | 2 | 2 | 1 |
| 5 | Feedback and first minute | 2 | 1 | 2 |
| 6 | Place, cast, screenshot | 2 | 2 | 2 |
| 7 | Fun to watch | 2 | 1 | 2 |
| 8 | Replay | 1 | 1 | 1 |
| | **Total** | **15** | **13** | **14** |

Weakest dimension per concept, with the evidence behind it:
- **Concept 1:** dimension 8. Evidence: "Replay: Review mode reuses each bench with a new seed... best stars per family." That varies content and star count, not strategy. Dimension 3 is a 2 only because of the probe price and the status-cost and cache-cost benches where the best-looking move flips with the numbers; run-loop, attention and cache-share are prediction benches and would score 1 alone.
- **Concept 2:** dimension 5. Evidence: "The tape stops at the fault; the Foreman reads the wrong result." The first cue is a frame on a tape, which is closer to reading than to a staged event; dimension 7 is a 1 for the same reason. Dimension 4 is a 2 only because the re-run makes the fix depend on the rule.
- **Concept 3:** dimension 4. Evidence: the billing, skills and pet-shop rows rest on crane flavour, so removing the domain law would not change those benches. Dimension 8 is a 1: same variety as the others.

**Best: Concept 1, The Clerk's Hatch.** Reasons: the warm pile gives one picture (amber stays, cold re-reads) that carries the cache, layout, reasoning, tool-loading, status-cost and compression benches; it is calm and short-session friendly for a learner who stopped before (U2, U18); the leaflets sit in the same rooms as the benches, which keeps reading and play in one place (D3 to D5); and it has the fewest real-time parts to build. Borrow from Concept 3 the painted waterline for compress-trigger.

Open items for the lead: no `RUN.md` exists in any genre-template folder; the teardown reference for the chosen genre (required by the skill for the published concept) is not recorded here; the late loop and a separate reviewer's scores have not run; S007 versus S006 order is an owner question (see Shared section).

---

## Reviewer scores

Independent pass, 2026-12-11. I read only this file, the rubric (`ga-game-design/SKILL.md` stage 4 and `references/mda.md`), `main-prompt.md` lines 26-85, and checked a few facts in `data/`. Scores are the lowest I can defend, with the line that supports each score below 2. Calibration: the author's obvious design (quiz nodes, 2 or 3 worded buttons) scores 0 on dimension 3 for me too, so I treat that gate the same way.

### Rubric (0, 1 or 2; pass is 13 of 16, no zero, dimension 3 at 2)

| # | Dimension | 1 Hatch | 2 Fault Desk | 3 Stack Wharf |
|---|---|---|---|---|
| 1 | Experience target | 2 | 2 | 2 |
| 2 | Dynamics chain | 2 | 1 | 1 |
| 3 | Real decisions | 1 | 1 | 1 |
| 4 | Knowledge in the rules | 2 | 1 | 1 |
| 5 | Feedback and first minute | 2 | 1 | 2 |
| 6 | Place, cast, screenshot | 2 | 1 | 1 |
| 7 | Fun to watch | 2 | 1 | 2 |
| 8 | Replay | 1 | 1 | 1 |
| | **Total (author's total)** | **14 (15)** | **9 (13)** | **11 (14)** |
| | **Pass line** | **Fail: dimension 3 is 1** | **Fail: 9, dimension 3 is 1** | **Fail: 11, dimension 3 is 1** |

Evidence for every score below 2:
- **Hatch, dim 3:** the author says "run-loop, attention and cache-share are prediction benches"; messages, passback, rule-scope, sop, billing, skill-routing and pet-shop also have one rule-given answer. The probe is "the world's response to the player's current arrangement, never the answer", but on benches with 2 or 3 targets (billing tills, injection gate, cache-cost stamps, delegate, skill spines) three lamps buy a full elimination search. "An early change taxes every later request" has no mechanic across benches; it only exists inside layout.
- **Hatch, dim 8:** "Review mode reuses each bench with a new seed" changes content and star count, not strategy; the only strategy change is probes off for a bonus star.
- **Fault Desk, dim 2:** "Hidden information that is bought; triage across six lamps; a fix that must pass a re-run." No behaviour a recording would show, and the Narrative target has no dynamic.
- **Fault Desk, dim 3 and 4:** "The tape stops at the fault" puts the fault on screen, so there is nothing to weigh. The author's own risk: "a player could solve many files by matching the odd frame out without the rule." Only messages, run-loop and passback show a re-run in the table, so the pitch (repair and re-run) is not the loop of the other 13 of 16 families.
- **Fault Desk, dim 5, 6, 7:** the first cue is a frame, and "files the cause" has no move. "Uses all; adds none" leaves the Foreman with no cast art and no reaction beyond reading a wrong result. "Reading logs could dominate."
- **Stack Wharf, dim 2:** "Triage against a swing budget; planning ahead...; a visible risk in the waterline." No filmable behaviour; Sensation ("the cradle clunks") is a staging, not a dynamic.
- **Stack Wharf, dim 3:** the headline moment ("I left the clock crate on top and let the barge go") needs a ruling for a deliberately wrong barge, but the oracle holds one expected answer per case. Most rows (rule-scope, sop, billing) are single-answer.
- **Stack Wharf, dim 4:** "only the gate scenes (injection, billing, compress-keep) run on a short real-time belt". Swap the rules for arbitrary ones and a sorting belt plays the same.
- **Stack Wharf, dim 6:** "Uses all; adds none": the Reader at the bow and the crane hand have no art slot and no reaction.
- **All three, dim 8:** same variety only. Stack Wharf could reach 2 if seeded swing budgets sit below the cost of fixing everything.
- Where I differ from the author: Stack Wharf dim 4 was marked down for crane flavour on billing, skills and pet-shop, but Concept 1 has the same moves in the same rows; I marked it down for the belt instead, and Concept 1 stays at 2. Dim 3 is 1 for all three; the author gave 2 on the strength of the probe price alone.

### Hard constraints (PASS or FAIL as written)

| Constraint | 1 Hatch | 2 Fault Desk | 3 Stack Wharf |
|---|---|---|---|
| Reading inside the world, paged, fits 390x844 and 1280x800 with no page scroll (D3, D4) | PASS (sheet about 90% on phone, 620 px on desktop) | PASS (phone sheet height not stated) | FAIL (phone: "The sheet rises over the lower half" cannot hold 17 px text, fig 2-7 or the 100-line block) |
| Book order, one sequence with play (D5) | PASS | PASS | PASS |
| 16 families played by moves on things, no 2 or 3 worded buttons (rule 5) | PASS (3-target routes in billing, injection, cache-cost, delegate are borderline) | FAIL ("files the cause" and "wrong cause filed costs two" are a pick from listed causes; no move is given) | PASS (same borderline routes) |
| Thought questions written, then book answer, ungraded | PASS | PASS | PASS |
| Labs optional (and placed after their section, spec 7) | PASS (cards pinned outside rooms, not in sequence) | PASS (corkboard, same gap) | PASS (quay tags, same gap) |
| One world, grows by chapter (D1) | PASS | PASS | PASS |
| Phone 390x844 and desktop 1280x800 layouts given | PASS | PASS | PASS |
| Grey shapes until owner images | PASS (adds `cast-clerk.webp`) | PASS | PASS |
| Original names, characters, look | PASS | PASS | PASS |
| Static browser feasibility (no server, network, generated art, 3D) | PASS, medium load (16 scenes, 100-cage wall, belt) | PASS, medium load (tape overlay and scrub) | PASS, high load (3 real-time belts, lock, crane, press) |

Shared checks: all three keep S007 after S006 in the real order, so the real first play comes after reading. The author's "about 400 lines" before S007 is 257 lines (S002 to S006, lines 7-263), still five reading steps. S019, S020 and S021 are three benches in a row (S018 is a lab), and S025 and S026 are two; the rail wording "leaflet, bench, leaflet, bench" does not fit those runs.

### Fixes before the owner sees them (at most 6 each)

**1 The Clerk's Hatch**
1. Dim 3: make a probe show cost or consequence only, never the verdict, or cap lamps below the target count, so benches with 2 or 3 targets cannot be solved by elimination.
2. Dim 3: give each room one carried stake (the room's pile stays on the desk between benches and a careless early arrangement costs lamps in the next), or drop the "early change taxes every later request" claim.
3. Dim 8: add a seeded twist per replay (a different lamp price or a rule-breaking customer) so replay asks for a different strategy, not only a no-probe bonus star.
4. First minute: put the S007 bench before S006 (spec allows it when the reading follows as the ruling), write that as the real first two minutes, and correct "about 400 lines" to 257.
5. Labs: move the ten work-order cards onto the Order Rail after their sections (never glowing) as spec 7 says; keep the "I ran it" pin.
6. Phone: 100 cages at 44 px cannot fit the lower 60%; draw 10 shelves of 10 with the runner and tally as the targets, and do the same for the compress-keep belt.

**2 The Fault Desk**
1. Rule 5: replace "file a cause" with a move on the tape (set a cause marker on the frame or thread it), and drop the worded filing.
2. Dim 4: write the repair move and re-run for every family, or change the pitch; today matching the odd frame out solves most rows without the rule.
3. Dim 3 and 7: hide the fault until a lamp buys it; the table shows "the tape stops at the fault", so nothing is weighed.
4. Dim 2: name a filmable behaviour per target and a mechanic for the Narrative target ("Monday explains Thursday").
5. Dim 6: add a cast slot for the Foreman with a reaction, and describe the first screenshot and the payoff shot.
6. Reading: state the dossier sheet height on phone (at least 90%) and move labs onto the drawer sequence.

**3 Stack Wharf**
1. Reading: raise the phone sheet to about 90% height (the barge is hidden while reading); the lower half cannot hold a page.
2. Dim 4: make the belt gate decision the law (what to route) with timing as tempo only; ship the stepped belt as default and real-time as an option.
3. Dim 3: define a ruling for a partial barge (consequence by K rule) that the oracle can reproduce, or drop the "let the barge go" moment.
4. Dim 2: name a filmable behaviour per target and a dynamic for Sensation; seed swing budgets below the full fix cost for replay.
5. Dim 6: add Reader and crane-hand art slots with a reaction when the barge launches.
6. Build load: cut the lock animation, crane swing animation and real-time belt first, not last; the lock and the belt sorts are two of the four heavy scenes.

### Ranking

1. **The Clerk's Hatch** (14, one dimension short: dim 3). Fix 1 and 2 give 15 and a pass; no hard-constraint failure.
2. **Stack Wharf** (11). One hard-constraint failure (phone reading), dims 2, 3, 4, 6 and 8 at 1, highest build load.
3. **The Fault Desk** (9). One hard-constraint failure (rule 5) and the weakest dynamics; drop unless the owner wants an investigation tone.

Show the owner Concept 1 after fixes 1 to 4; Concept 3 only as a second option for a faster loop, and borrow its painted waterline for compress-trigger either way.

---

## Round 1 author's notes

Round 1, 2026-12-11. Concepts 1 and 3 revised in place; Concept 2 marked "not taken forward" and otherwise untouched. No self-scores. Fixes are listed against the round-0 reviewer fixes (R) and the red-team findings (RT) that touch each concept.

### Shared (both concepts)
- R Hatch 1, R Wharf 3, brief 1: probe now shows a price or the world's response only, never a verdict, tick or fault list; none on prediction benches, one lamp on route benches (below the target count), three on build benches (shared section).
- R Hatch 2: carried stake is the room's cold marks: a wrong commit adds a mark, every later bench in the room opens with that many lamps burnt, marks clear at the next room's door.
- R Hatch 3, R Wharf 4, brief 1: seeded replay twist per family is a counter-case drawn only from that family's `replay` field (22 rows in the shared table); the bonus star is dropped.
- R Wharf 3, brief 3: right, partial and wrong builds all use one rule: the oracle's K-rule function on the player's build, with the rule named; families with only right or wrong per field list each field and invent no consequence.
- R Hatch 4, brief 2, RT 36: S007 before S006 is written as a proposed override with S006 as its ruling; the real step rails by room (S019-S021 and S025-S026 as consecutive benches, labs in their own slots); "about 400 lines" corrected to 253 (257 with blank lines).
- RT 35: room lamps light on required steps of the part; Entry and Letter Rack/Harbour Office rooms added for S001-S002 and S074-S083; chapter ends on the 73rd required step.
- RT 31, 38: points derived from `done`; stars are lamps left, 0 to 3, no bonus star, `best` is that integer.
- RT 14, 22-27, 37: reading sheet rule (sentence-end splits, boxes split into child blocks, measured container height, four check sizes, arrow keys page only while a sheet is open, code frames own their arrows).
- RT 5: tap-pick and tap-drop are `data-ga-action` controls; drags carry `inputWitness`.
- RT 41: strip component owner named (Spec 0).

### Concept 1: The Clerk's Hatch
- R1 probes capped as above; R2 cold marks; R3 replay twist; R4 first two minutes rewritten with real line counts (S001 5, S002 33, S003 3, then S004 14 and S005 38 before the first bench) and a separate greybox gate path.
- R5 labs: ten work-order cards each hung on the Order Rail in their own slot, dimmed, never glowing; no shared board.
- R6 phone boards: pet-shop wall as 10 shelves of 10 with the runner, sources and beads as targets; compress-keep as a stepped belt with four 88 px bins.
- Sheet is about 80% of the measured phone height with a live 20% strip (RT 37); 620 px sheet on desktop.
- Teardown named: `management-sim.md`, Two Point Hospital, comparison rules 1, 3, 5.
- Image slots: adds `cast-clerk.webp`, drops none; reactions are motion on it; scene art is owner images with grey shapes standing in.
- Cut-first list no longer cuts probes (none exist on the prediction benches); real-time not used.

### Concept 3: Stack Wharf
- R1 phone sheet raised to about 90% of the measured height with an 84 px live waterline strip, full screen under 700 px high or in landscape.
- R2 belt is stepped by default; the decision is what to route, timing is tempo only (a missed gate loops, no lamp lost); real-time "Fast tide" is opt-in and built last.
- R3 partial barge: a launch with a defect left is played by the K-rule function; the Primary target now describes triage under the lift allowance and a partial launch whose ruling the oracle reproduces.
- R4 filmable behaviour per target (lifts ticking, crates piling on the quay, the clunk-and-slide chain, silt mark) and a named dynamic for Sensation; lift allowance (half the tiers, stack benches only) with price shown before a move; replay twist stays inside `replay` fields.
- R5 cast slots: adds `cast-reader.webp` and `cast-hand.webp`, drops none; reactions are motion.
- R6 cut order: real-time belt, lock animation, crane swing animation, launch flourish.
- Labs on the tide chart in their own slots, consecutive barge runs shown as they are; teardown named: `production-chain.md`, shapez 2, rules 6 and 9 (closest match, lead to confirm).
- Cage wall and belt phone layouts match Concept 1.

---

## Reviewer scores, round 1

Independent pass, 2026-12-11. Read: this file (shared section, Concepts 1 and 3, round-0 scores, round-1 notes), the rubric in `ga-game-design/references/mda.md` with stage 4 of `SKILL.md`, `main-prompt.md` lines 26-85, and `docs/PLAN.md` section 4 (feasibility only). Checked against data: `coverage-map.json` (rails, 73 required, ten labs), `sections.json` (units per part), K21-K25 in `knowledge-rules.json`, and the `ask` line of every case family. I did not read the author's worker notes. Scores are the lowest I can defend. Calibration as in round 0: the quiz-node design scores 0 on dimension 3.

### Round-0 fixes (applied, partly, not)

Hatch:
1. Probe shows a price or a response, never a verdict: applied. Skill-routing ("whether the opened spine loads its body") and injection ("what the gate does") come close to a verdict, but each gets one probe, below the target count.
2. Carried stake: applied as cold marks (two at most, cleared at the next room's door). It punishes a wrong commit; it adds no option.
3. Seeded replay twist: applied (22 rows from the `replay` fields, bonus star dropped). No stated reason to replay for a player who already holds three stars.
4. S007 before S006, "about 400" corrected: applied, written as an owner question with a fallback. The correction is itself off: 93 counts S001 but 253 does not; strict order is 258 (5+33+3+14+38+165).
5. Labs on the rail after their sections: applied; all ten slots match `coverage-map.json`.
6. Phone cage wall and belt: applied (10 shelves of 44 px, 2 by 2 bins of 88 px).

Wharf:
1. Phone sheet to about 90%: applied (90%, 84 px live strip, full screen under 700 px high).
2. Belt decision is the law, timing is tempo: applied (stepped by default, a missed gate loops).
3. Ruling for a partial barge by K rule: partly. The build rule is written, but a partial launch is a wrong commit (lamp lost, case returns), so "leave the clock crate and let it go" is a mistake, not a choice.
4. Filmable behaviour per target, seeded budgets: partly. Behaviours are named; the allowance is fixed at half the tiers, not seeded.
5. Reader and hand cast slots: applied.
6. Cut order: applied (real-time belt, lock, crane swing, flourish).

### Rubric (0, 1 or 2; pass is 13 of 16, no zero, dimension 3 at 2)

| # | Dimension | 1 Hatch | 3 Stack Wharf |
|---|---|---|---|
| 1 | Experience target | 2 | 2 |
| 2 | Dynamics chain | 2 | 2 |
| 3 | Real decisions | 1 | 1 |
| 4 | Knowledge in the rules | 2 | 1 |
| 5 | Feedback and first minute | 2 | 2 |
| 6 | Place, cast, screenshot | 2 | 2 |
| 7 | Fun to watch | 2 | 2 |
| 8 | Replay | 1 | 1 |
| | **Total (round 0)** | **14 (14)** | **13 (11)** |
| | **Pass line** | **Fail: dimension 3 is 1** | **Fail: dimension 3 is 1** |

Round 1 of 3 is used; rounds 2 and 3 remain for both.

### Evidence for every score below 2

- **Dim 3, both, the nine benches with no probe** (run-loop S009, attention S014, passback S016, kv-work S019, prefix S020, cache-share S021, prefix-binding S026, rule-scope S032, sop S034). They do not offer a decision. The only choices are commit now or reread the free leaflet, and the value to commit; the answer is computed and unique. Data asks: run-loop "Run the loop on these scripted model replies. How many model calls...", sop "Walk this file through the five-step procedure", attention "One weight in this attention row is hidden. What must it be?" (veto 6, stepper). Cold marks make a wrong commit costly but add no alternative; the replay twist is the only place where the winning move turns wrong, and it exists in review mode only. The Cache room has 6 of its 8 benches in this group, so the biggest room has the least to weigh.
- **Dim 3, passback has a dominant move.** K22: dropping old reasoning is unsafe and extra reasoning is ignored when there are no tools, so "pass every cloud" never fails in any case; the ruling would mark extras wrong and, by the shared rule, "invent no consequence".
- **Dim 3, the other 14 benches** (6 build, 8 route) do give a weighable choice: spend a lamp on a probe or risk a wrong commit that burns a lamp and adds a mark. That is most turns (14 of 23), but "looks best now, wrong later" has no first-pass mechanism, and nothing says what a lamp buys beyond a number, with no loss state (`ux.loss: none`).
- **Dim 3, Wharf, lift allowance.** The Primary moment ("I fixed the cheap rope, left the clock crate, and let the barge go") is a launch with a defect, which the shared rule scores as a wrong commit. If the allowance always covers the full fix there is no triage; if it can fall short, the oracle's right answer is unreachable and the bench cannot be won.
- **Dim 4, Wharf.** The allowance (half the tiers, forced launch past it) is not a K rule, and it decides outcomes; `main-prompt.md` section 5 says outcomes come only from `knowledge-rules.json`. In Hatch the cold marks only change stars, never the world's outcome, so Hatch stays at 2.
- **Dim 8, both.** The twist is a counter-case that asks for another strategy (a real gain over round 0), but replay is optional, `best` is capped at 3, and the doc does not say whether every review seed is a counter-case (if so it is learned after one replay).
- **Dim 5, Hatch (kept at 2), a flaw to fix.** The teardown comparison cites rule 1, "move one capsule within 30 seconds", but the real path has no move on a thing for about 4 minutes (9 in strict order); only the test-hook path does.

### Hard constraints

| Constraint | 1 Hatch | 3 Stack Wharf |
|---|---|---|
| Reading inside the world, paged, sheet fits 390x844 and 1280x800 | PASS (80% sheet, 56 px controls, 620 px desktop; desktop sheet height not stated) | PASS (90% sheet, 84 px strip, 620 px desktop) |
| Book order, one sequence (D3 to D5) | PASS (rails match `coverage-map.json`; S007 before S006 needs the owner's yes, fallback written) | PASS (same) |
| Every family a move on things (rule 5) | PASS (route benches are drags to drawn places; compress-trigger is a handle) | PASS (same) |
| Thought questions written, then book answer, ungraded | PASS | PASS |
| Labs optional, each after its section | PASS (ten slots correct) | PASS |
| Chapter ends on 73 required steps | PASS (2+8+15+13+7+7+11+10 = 73 by room, eight lamps) | PASS (eight flags) |
| One world that grows by chapter | PASS | PASS |
| Phone 390x844 and desktop 1280x800 given | PASS | PASS (stack height unstated, see fix 5) |
| Grey shapes until owner images; original | PASS (adds 1 slot) | PASS (adds 2 slots) |
| Faithful rules (outcomes only from K rules) | PASS | FAIL (lift allowance) |

### Feasibility (static DOM-first, within the plan)

- **Hatch: medium-high.** Shared strip component (about 10 benches), tap-pick and tap-drop controls match PLAN section 4. The cost is logic, not art: 16 build-aware `consequence(case, build)` functions, a probe output for 14 benches, and `generate()` counter-cases. PLAN section 4 has only `solve`, `generate` and `ruling(c, answer, rules)`; the build-aware ruling and `consequence` are not in the contract.
- **Wharf: high.** The same logic cost plus lift-price previews on five stack benches, crane, cradle, lock and cage wall; real-time belt is opt-in and cut first.
- **Both, oracle fit.** The data asks about a given state: passback "What happens with the next request?", prefix-binding "Which thinking blocks are invalidated?" and "Is this trim allowed?". The concept's moves (drag clouds in or out, edit or cut) do not answer those, and the 150 answer keys hold no "right build" for them.
- **Both, star model.** PLAN section 4 says stars are 3 with no probe, 2 with one, 1 with more; the concept says lamps left after wrong commits and marks. One must change.

### Remaining fixes (at most 5 each)

**1 The Clerk's Hatch**
1. Dim 3: give each of the nine no-probe benches a weighable choice, for example a slice probe (a lamp plays only the first k rounds, one row, one block or one receipt of the run, never the answer); say whether a probe may use the last lamp.
2. Dims 3 and 8: say what a lamp buys (room lamp brightness on the hall map) and why a three-star player replays (a seal per family for beating its counter-case); say whether every review seed is a counter-case.
3. Oracle fit: for passback and prefix-binding, say what the player places to answer the data's ask (mark the cracked clouds, set the plate lamp to 400, ok or ignored); define the right build for every family; add `consequence` and a build-aware `ruling` to PLAN section 4.
4. Star model: reconcile with PLAN section 4 and state how many of the 150 cases each bench plays before it counts as done.
5. First minute: drop the "move one capsule within 30 seconds" claim or add one tactile move to the Entry room; correct 253 to 258; state the desktop sheet height.

**3 Stack Wharf**
1. Dim 3: say when a launch with a defect still finishes the step (for example the allowance always covers the full fix and stars are lifts left), or drop the Primary moment.
2. Dim 4: take the allowance out of outcomes (use it for stars only) or derive it from K12; outcomes stay K-rule functions of the build.
3. Dims 3 and 8: apply Hatch fixes 1 and 2 (the nine benches and replay are shared).
4. Oracle fit and star model: apply Hatch fixes 3 and 4.
5. Phone: the upper two thirds of 844 holds about 12 tiers of 44 px; state the collapse rule for long stacks (messages, tool-loading history, prefix-binding blocks).

### Ready for the owner's concept gate?

- **Hatch: not yet.** Fails on dimension 3 (1). With fixes 1 and 2 dimension 3 can reach 2 and dimension 8 can reach 2, for 15 to 16. Fixes 3 to 5 are plan and consistency work and do not move a score.
- **Stack Wharf: not yet.** Fails on dimension 3, and its allowance breaks the faithful-rules constraint. Keep it only as a second option for a faster loop after Wharf fixes 1 and 2.

### Ranking

1. **The Clerk's Hatch** (14, dimension 3 short, no hard-constraint failure).
2. **Stack Wharf** (13, dimension 3 short, one hard-constraint failure).
(The Fault Desk is not taken forward and was not rescored.)

---

## Round 2 author's notes

Round 2, 2026-12-11. Concept 1 and the shared section revised in place; Concepts 2 and 3 and every score section untouched. No self-scores. Applied against the brief's six fixes and the round-1 reviewer's remaining fixes (RR).

1. Nine benches, real decisions (brief 1, RR 1): each now has a one-lamp what-if probe on a test-lane copy (the state itself is never probed, `consequence` of the copy only, an identical copy is refused), a cold-mark stake and, in the two runs, a free order; the table "The nine prediction benches" names the alteration and the failing obvious move per bench.
2. run-loop: set three dials and the flag; what-if cuts, duplicates or re-counts a reply on a copy (duplicating tests the cap of eight on a copy); trap is "follow the roll to its final".
3. attention: shutters, bead or gauge mark as the case asks; what-if moves the query on a copy row, changes a visible weight (rod bar, no digits) or lights one other matrix row.
4. passback (brief 2, RR 3): the move now poses the ask, "what happens with the next request": the capsule is packed as the case states and is dragged to one of six service doors that match the key's `outcome` values; no cloud-dragging build, so "pass every cloud" is no longer a move.
5. prefix-binding (brief 2, RR 3): edit cases crack the waxed blocks the edit invalidates and route the capsule to the service door (matches `invalidated` and the result); trim cases route the rack to the accepted or refused tray (matches `allowed`).
6. kv-work, prefix, cache-share, rule-scope, sop: the move is the existing one (dials, scissors, needles, tray, parcel and extras); each gets a different what-if (another position count; one block changed elsewhere; one receipt restamped; the action token's scope or kind with a count only; one parcel tag changed).
7. Stake and order (brief 1): a wrong commit lights the room's one cold mark, later benches in the room open with one lamp burnt, and in S019-S021 and S025-S026 the player chooses which bench to risk first. Owner question with a fixed-order fallback, written in the shared section.
8. Lamp and replay (brief 3, RR 2): a lamp buys one probe; stars light the family tag and the room lamp; a seal for each beaten counter-case is the reason to replay at three stars; half of the review seeds are counter-cases by seed parity and the bench never says which.
9. Star model (brief 4, RR 4): exactly the PLAN section 4 model (3 lamps, probe and wrong commit burn one, stars are lamps left at the right commit, at least 1); the old "0 to 3" and "two marks" are gone, a probe is refused on the last lamp, and marks and lamps change stars only.
10. First minute (brief 5, RR 5): the "move one capsule within 30 seconds" comparison and its claim are dropped (teardown rules 3 and 5 stay); strict order is 258 book lines (5+33+3+14+38+165), 93 with the S007-first override; both are written in the shared section and in the first two minutes.
11. Reading sheet (brief 6): unchanged at about 80% of the measured height with the live world strip.
12. Open items for others: PLAN section 4 does not say what `reviews[stepId]` counts (read here as counter-cases beaten); the oracle owner should mirror `consequence` and `check` in `oracle/`; Concept 3 lines still say "253" and "no probe" and are left as they were (not mine to edit).

---

## Reviewer scores, round 2

Independent pass, 2026-12-11, Concept 1 only (Concepts 2 and 3 not rescored). Read: this file (shared section, Concept 1, round-1 scores, round-2 notes), `ga-game-design/SKILL.md` stage 4 and `references/mda.md` (rubric), `main-prompt.md` lines 26-85, `docs/PLAN.md` section 4 and interpretations I-14 to I-16, `knowledge-rules.json` K8, K11, K16, K17, K21-K25, and the case and expected files of the nine prediction benches (`run-loop`, `attention`, `reasoning`, `prefix-cache`, `cache-share`, `prompt-rules`). Lead decisions applied, not marked down: fixed order in S019-S021 and S025-S026 (D5), a step is done on the right build committed on up to 3 answer-keyed cases of its family and tag in file order, `reviews[stepId]` counts replays. I opened the author's worker notes only after I had drafted the findings below; they changed no score. Scores are the lowest I can defend.

### Round-1 fixes (applied, partly, not)

1. Nine benches without a choice (dim 3): applied. Each has a one-lamp what-if on a test-lane copy; a probe is refused on the last lamp.
2. What a lamp buys, why a 3-star player replays, whether every seed is a counter-case: applied (hall brightness; seal for a beaten counter-case; half of seeds by parity, never labelled). The seal's stored basis is open (fix 2).
3. Oracle fit for passback and prefix-binding, a right build per family, `consequence` in PLAN: applied. The six doors equal the six `outcome` values in `expected/reasoning.json`; crack plus door equals `invalidated` and `result`; the trim tray equals `allowed`. `consequence` and `check` are in PLAN section 4. Two state gaps remain (fix 3).
4. Star model reconciled with PLAN and the case count per bench: partly. The star model is now the PLAN one. The concept still does not say how many cases a bench plays (PLAN I-15 says up to 3, in file order) or how lamps and stars work across them.
5. First minute (drop the 30-second claim, 253 to 258, desktop sheet height): partly. The claim is gone; 258 and 93 are right (5+33+3+14+38+165 and 5+33+3+14+38). The desktop sheet height is still unstated (only "about 620 px wide").

### The nine benches against the data (does the move pose the ask so `check` can compare with the key?)

| Bench | Data ask and key | Fit | Gap |
|---|---|---|---|
| run-loop | counts and end: `modelCalls`, `toolMessages`, `totalMessages`, `outcome` (answered or round_limit) | yes: three dials and the flag lamp | first three cases in file order never reach the cap; the cap cases are 4 and 5 |
| attention | `missing`, `visible`/`masked`, `firstColumnAverage` | yes: bead, shutters, gauge | mask-3 and sink are cases 4 and 5; "light one other row" in the matrix what-if is undefined if the matrix is already on the bench |
| passback | `outcome`, six values | yes, exactly six doors | what-if menu (tools flag, tool-slip role) fits only some protocols; GLM "reordered" has no what-if move |
| kv-work | `withoutCache`, `withCache` (10/4, 15/5, 5050/100) | yes | the dial must reach 5050 at 1-token steps |
| prefix | `firstChangeAtToken`, `reusedTokens`, `recomputedTokens`; `blockSize` 1 in all seven | yes: scissors on a block edge | none |
| cache-share | `cachePercent`, `hitPercent`, `requestsWithoutVerdict` | yes for the two needles | case 3 has no hit records, so the Hit needle must be absent; the data gives run totals and counts, not per-receipt tokens, so a restamped receipt can move Hit% but never Cache% ("both gauges move" is false) |
| prefix-binding | `invalidated` + `result`; `allowed` | only if the bench shows `prefixMismatchBehavior` | `bind-edit-system` (error) and `bind-edit-tools` (discard) crack the same blocks and differ only by that setting; the six trim cases are cases 5-10 and never appear in a first pass of three |
| rule-scope | `applies` (rule ids) | yes: tray | first three (F1, F2, N1+N2) are easy; the N3 side-effect case and the "retry in file scope = no rule" case are 4 and 5; the count-only what-if says little about which rules apply |
| sop | `endsAt`, `actions` | yes: gate plus extras | first three (missing, config, big log) are easy; exactly-1-MB and big-config are 4 and 5 |

The author's line "First-pass cases are drawn from all of the family's cases, traps included" no longer holds under I-15 for run-loop, attention, rule-scope, sop and prefix-binding trims.

### Rubric (0, 1 or 2; pass is 13 of 16, no zero, dimension 3 at 2)

| # | Dimension | Round 1 | Round 2 | Evidence for the score |
|---|---|---|---|---|
| 1 | Experience target | 2 | 2 | Discovery moment "I moved the clock slip to the bottom of the capsule and the whole pile stayed amber; the Clerk answered before the kettle boiled." |
| 2 | Dynamics chain | 2 | 2 | "A recording shows the test lane: the player alters a copy, fires it, and the wall answers for the copy while the real board stays quiet." |
| 3 | Real decisions | 1 | 2 | See below. The weakest 2. |
| 4 | Knowledge in the rules | 2 | 2 | The what-if is a K-rule function of the copy; remove the law and neither the probe nor a commit from memory has a basis. |
| 5 | Feedback and first minute | 2 | 2 | The false claim is dropped; the real first minute offers one glowing leaflet, a stamp, a shutter and a dropped capsule; the first bench is at about 4 minutes (93 lines) or 9 (258). Kept at 2 as in round 1 (the owner's reading is the first act). |
| 6 | Place, cast, screenshot | 2 | 2 | Night Exchange, the Clerk's reactions, key art and chapter-end shots named. |
| 7 | Fun to watch | 2 | 2 | A watcher can shout "move the query on the copy first"; the lamp sweep and the cracking wax are clip moments. |
| 8 | Replay | 1 | 2 | Both round-1 gaps are closed: a seal for a beaten counter-case at 3 stars; half the seeds are counter-cases by parity and are never labelled, so "flip the first answer" cannot be learned. Thin: the reward is cosmetic and its storage is open (fix 2). |
| | **Total** | **14** | **16** | |
| | **Pass line** | Fail (dim 3 = 1) | **Pass: 16 of 16 against 13, no zero, dim 3 = 2** | |

Why dimension 3 reaches 2, and why it is the weakest. A wrong commit costs a lamp and lights the room's one cold mark; every later bench in the room then opens a lamp short. So "commit from memory" is the move that looks best now and is wrong later (a probe costs a sure lamp; a commit risks one plus the room's later stars, and in the Cache room with eight benches the first bench carries the most). Once the mark is lit a probe is a sure loss against a capped one, so the choice changes with the room's state. That is a priced, state-dependent choice on all 23 benches. What keeps it at the edge: (1) under I-15 the first three cases of run-loop, rule-scope and sop (and mostly attention) hold no trap, so there a careful player never hesitates and never probes (fix 1); (2) the numeric what-ifs sell the answer by arithmetic from a near copy (kv-work at a count next to the real one; run-loop with one reply cut; the hidden-weight rod), so the probe there buys the answer, not a test (fix 4); (3) stars carry no loss state, so the stake is status only.

### Hard constraints

| Constraint | Concept 1 |
|---|---|
| Reading inside the world, paged, sheet fits 390x844 and 1280x800 | PASS (phone 80% sheet, 56 px controls; desktop width 620 px; desktop height unstated, same note as round 1) |
| Book order, one sequence (D3 to D5) | PASS with D5 applied; the "player picks the order" text in the shared section, Concept 1 section 3, section 9 and the round-2 notes is stale and must be struck. S007 before S006 still needs the owner's yes, fallback written |
| Every family a move on things (rule 5) | PASS (dials, scissors, needles, tray, parcel, doors are placed or dragged; keep the run-loop flag lamp a glyph, not a worded button) |
| Thought questions written, then book answer, ungraded | PASS |
| Labs optional, each after its section | PASS |
| Chapter ends on 73 required steps | PASS |
| One world that grows by chapter | PASS |
| Phone 390x844 and desktop 1280x800 given | PASS for the strip and sheet; the test lane has no phone layout (fix 5) |
| Grey shapes until owner images; original | PASS (adds 1 slot) |
| Faithful rules: no rule outside the K rules decides an outcome | PASS. Lamps, marks, the refused identical copy and the refused last-lamp probe change stars and access only; every ruling, door, count and what-if output is a K8, K11, K12-K17, K21-K25 function of the case or its copy. Condition: `solve` must be total on altered copies (see feasibility) |

### Feasibility (static DOM-first, within the plan)

Medium-high, unchanged. The what-if is a second `solve`/`consequence` call on an edited case, so it is cheap in logic for run-loop, attention, kv-work, prefix, cache-share, rule-scope and sop. The cost is that every alteration the lane offers must land on a state the K rules decide: the oracle is tested on 150 cases only, so passback (tools flag on a GLM or Claude capsule), prefix-binding (a pin on an unlisted message) and attention (a changed weight) need solvers total over the alteration space, written from K21-K23 and K11 with no new rule. `consequence` and `check` are in PLAN section 4 but not yet in `oracle/` (open item from round 2, still open). The lane adds a second copy of every one of nine boards to a 390 px screen.

### Remaining fixes (at most 5)

1. First-pass cases: reconcile "drawn from all of the family's cases, traps included" with I-15. Either amend I-15 to name the three keyed cases per bench so each of the nine holds one trap (run-loop: loop-never-final; rule-scope: scope-post-payment-timed-out; sop: sop-exactly-1mb; prefix-binding: one trim), or strike the sentence and say traps come in review. This protects dimension 3.
2. Lamps, stars and the seal over up to 3 cases: say whether the three lamps are per case or pooled, which case's stars set `best[family]`, and what "returns with a new seed" does to the keyed-case count. The seal is read from `reviews[stepId]`, which the lead now defines as replays, not counter-cases beaten: give the seal its own derivation or field, or make it any beaten replay.
3. State and what-if gaps in the data: show `prefixMismatchBehavior` on the prefix-binding bench; in cache-share say what the copy edits (a cached total, or a stamp that moves Hit% only) and hide the Hit needle when there are no hit records; give each protocol its own passback what-if menu.
4. What-if leak: for run-loop, kv-work and the hidden weight, a copy one step from the real state gives the real answer by arithmetic. Offer fixed alterations or refuse copies one step away, so the probe tests a law rather than sells a number.
5. Layout and stale text: give the test lane a phone layout (a drawer or tab that replaces the lower board, with the real bench dimmed) and the desktop sheet height; apply D5 to the stale free-order text.

### Ready for the owner's concept gate?

**Yes.** 16 of 16 against 13, dimension 3 at 2, no hard-constraint failure. The five fixes are text and plan edits; fixes 1 and 2 should land before the gate pack so the first-pass trap claim and the star model stay true, because dimension 3 depends on them. No further revision round is needed for the score.

## Owner verdict, GATE 1

Owner's exact words (2026-12-11): "The Clerk's Hatch"

Applied by the lead:
1. Concept: The Clerk's Hatch. Template `room-management`, style pack `ink-and-paper`, teardown `management-sim.md`. Stack Wharf and Fault Desk are dropped.
2. S007 before S006: the owner did not pick the override, so book order stands (PLAN I-14). The greybox reaches S007 through the test hook. The owner can still choose the override at a later gate.
3. Title: "The Clerk's Hatch" (the owner's words, also the first title candidate).
4. Image slot `cast-clerk.webp` (900 x 1200, transparent): kept, added to D-1. Until the owner sends it, the Clerk is a grey shape. The owner can drop it at any gate.
