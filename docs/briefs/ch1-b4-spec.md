# Brief: Chapter 1 Stage B4, requirements and knowledge (id `ch1-b4-spec`)

Read `docs/briefs/ch1-common.md` first, then `docs/ch1-world-plan.md` section "Requirements and knowledge".

## Goal

`requirements.json` and `design/knowledge.json` cover the book world and Chapter 1, and `npx ga spec-check agent-book-game --lint` passes.

## Files you own

`agent-book-game/requirements.json`, `agent-book-game/design/knowledge.json`, `docs/PLAN.md` (append a "Chapter 1 and the book world" section only).

## Steps

1. Read the current files' structure (use `rg -n` for keys; read ranges). Read the lint rules in the installed Game-Anything (`node_modules/game-anything`, find the spec-check/lint code with `rg -n "lint"`) for ID, tag and source constraints.
2. Append U24–U27 to `userWords` exactly as written in `PKG/data/owner-words.md` (copy bytes; verify with a script that each string is present in both files).
3. Append R20–R30 as the plan lists. Each `source: "user"` item quotes words present in `userWords`. Repeat Chapter 2's owner exceptions for Chapter 1 with the same `Owner exception to product rule <n>:` prefix (find them in the current file and in `PKG/../01-agent-book-game/main-prompt.md` section 2).
4. Add Chapter 1 rule sources (pinned book commit `2531d2b58129fb6d625ddcb6f924e068b8fcd076`, chapter 1, appendix, labs) and append the 19 `C1-K..` rules from `PKG/data/knowledge-rules.json` to `design/knowledge.json` with the existing fields. Keep claims (`knowledge`, `agents`) as they are.
5. `docs/PLAN.md`: append the chapter world summary (link to `docs/ch1-world-plan.md`), the new family `sort-bins` with the reason from `PKG/STAGE-A-REPORT.md`, and the family per Chapter 1 challenge.
6. Run `npx ga spec-check agent-book-game --lint` once at the end (output to `.logs/ch1-b4-lint.log`); fix what it reports in your files; re-run only if you changed them.

## Done when

Lint passes (print its last lines); both JSON files parse; the U24–U27 byte check passes.
