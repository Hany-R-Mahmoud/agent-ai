# Chapter 1 sorting bench

The sorting engine applies the five rules in oracle order. All ten authored case answers match the oracle. The bench supports mouse drag through the shared drag helper, tap or click, and keyboard pick and place. Cards show their text, and bins show their labels. Wrong placements name the correct bin and give the rule statement and its common mistake. The shared game handles lamps, stars, capsule progression and retry.

The lead authorized four shared edits. The engine registry now includes sorting. The game supplies the step's first-pass cases to generators, plus the previous case on an immediate retry. Every Chapter 2 generator uses its original three arguments. The ruling sheet passes the engine ruling to the bench's feedback formatter. The chapter builder includes the source misconception in Chapter 1 only, and `build-data` regenerated Chapter 1 rules.

## Verification

- `node --test tests/seq*.test.mjs tests/gate4-harness.test.mjs tests/world.test.mjs tests/sort-bins.test.mjs` passed all 49 tests, including the three sorting tests.
- The 16 existing Chapter 2 family engine test files passed all 116 tests.
- `node tools/check.mjs` checked 82 files with zero failures. `node tools/build-data.mjs` reported zero problems for both chapters. `git diff --check` passed.
- `shasum -a 256 -c .logs/ch1-b1-baseline.txt --quiet` returned exit code 0 with no differences. `git diff --exit-code -- agent-book-game/game/data/ch2/summary.json` returned exit code 0 with no diff.

## Browser

Played `/game/index.html?chapter=ch1&step=C1-S003` through Game-Anything's local server. Dragging put the first card in the wrong bin on desktop. Send changed three lamps to two, and the ruling named Tools, the underlying rule and the common mistake. Try a new capsule showed new cards with two lamps. On phone, tap and placement completed both capsules with three stars each and filed the bench for one point. Enter picked up the first card and focused Model. Two Tab presses and Enter placed the card in Tools and focused it again.

Viewed all four screenshots, saved in `/private/tmp/codex-debug-screenshots/ch1-c1/`.

- `1280x800-before.png` shows all four bins and all six cards in separate rows, with the instruction and disabled Send visible.
- `1280x800-wrong.png` shows the wrong-card explanation and retry action in the ruling, with one dark lamp behind it.
- `390x844-before.png` shows two columns of bins and cards, with readable wrapped labels and the instruction and Send below the cards.
- `390x844-right.png` shows the three-star ruling with the Book and next capsule buttons visible.

The preview tab and server were closed. The service worker rebuild stays with the lead at merge, as assigned in the world plan.
