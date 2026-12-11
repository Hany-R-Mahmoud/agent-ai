# Worker notes: knowledge (PLAN P2)

Done: `agent-book-game/design/knowledge.json` K1-K47 each gained `mechanic`, `verification` and `actionTags` (`K<n>:follow`, `K<n>:violate`). Statements, ids, kinds, boundaries, sources and `dependsOn` are unchanged (the only removed diff lines are the `"dependsOn": []` lines that gained a trailing comma).

Schema: `kits/schemas/knowledge.schema.json` allows `mechanic` (string) and `verification` (non-empty string). It has no `actionTags` property; it sets no `additionalProperties: false`, so the key is accepted and `npx ga spec-check agent-book-game --lint` is clean. The `__GA__` adapter emits the same names (`game-api.md`: `K:follow` / `K:violate`).

Method: family and step from `data/coverage-map.json`; rule-to-case links from the `rules` field of `data/cases/*.json`; moves from `docs/concept.md` Concept 1 section 4 and the shared tables; case ids named in `verification` exist in `data/cases/`. The wording `<family>.check(c, build)` follows PLAN section 4 (engine contract). `solve` is the answer key in `data/expected/<family>.json`.

Fact rules with no bench: K1 (S002), K2 (S004), K3 (S005), K9 (S006, the S007 ruling), K10 (S004, S006; cited by K30 on S043), K34 (S049, S050; cited on S046). Their `verification` is the read step reaching Done, with no `check`.

Open issues for the family owners:
1. K37 has two cases (`todo-valid`, `todo-invalid`, tag `call-count`, not in the first-pass list) but the concept's call-count move has no TODO-status stamp. The mechanic assumes a stamp on a docket in review draws. If the owner of Spec 5 drops it, K37 becomes read only (S059, line 983) and the mechanic and verification change.
2. K45 `layer-*` cases ask which of five mechanisms handles a situation; the concept's compress-keep move has four bins plus a join tray. The mechanic assumes the situation card is sent to its layer; the Spec 5 owner confirms the move.
3. K43 lands only on the `keep-sort` case (the paired call, the unfinished operation, the front blocks all in one sort); K13/K14/K15/K28 share the `prefix-cache` family, whose cases all carry K12-K15 and K28 in the data, so `verification` names the case that best isolates each rule.
4. `verification` names families' `check` with answer keys as in `data/expected/*.json`; key lists for kv-work, billing amounts, status-cost and delegate fields are described in words because the files' per-case shapes differ.
