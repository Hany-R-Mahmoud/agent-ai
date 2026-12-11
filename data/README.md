# Data for the Agent Book game, Chapter 2

Everything the build needs. Load these files as they are. Book files come from github.com/bojieli/ai-agent-book at commit `2531d2b58129fb6d625ddcb6f924e068b8fcd076` (Apache-2.0). Case files are written by `../../_writer/gen_ch02.py`; rerun it only when the owner asks.

## Book (unchanged copies)

| File | What it holds |
|---|---|
| `book/chapter2.md` | Chapter 2, Context Engineering, 1,123 lines |
| `book/images/revised/fig2-1.svg` … `fig2-17.svg`, `fig2-7.png` | The chapter's 17 figures. SVGs checked: no scripts, no outside links |
| `book/footnotes.json` | 30 footnotes by id, with the line each is defined on |
| `book/reference-answers-ch2.md` | The book's reference answers to the 9 thought questions |
| `book/LICENSE-book.txt` | Apache License 2.0, as in the book repository |

## Structure

| File | What it holds |
|---|---|
| `sections.json` | 42 reading units (the chapter intro, each `##` part's opening text and each `###` section) with line ranges, word counts, figures, experiments, footnote references, and flags for code, math and tables |
| `coverage-map.json` | The 83 steps in book order: 41 reading, 23 challenge, 9 thought question, 10 optional lab; 73 required |
| `knowledge-rules.json` | 47 rules (K1 to K47) in Game-Anything's knowledge format, each with its book lines, accuracy boundary and tempting mistake; plus `ruleSources` |
| `thought-questions.json` | 9 questions with stars, the book's reference answer and related sections |
| `labs.json` | 10 experiments with links to their folders at the pinned commit; all optional, outside the game |
| `owner-words.md` | The owner's words (U1 to U23) and the writer's assumptions (A1 to A3) |

## Cases and answer keys
Each `cases/<family>.json` has `replay` (what a seeded generator varies) and `cases` (each with `id`, `tag`, `rules`, `ask` and its inputs). The answer for each case id is in `expected/<family>.json`.

| Family | Cases | Rules | Notes |
|---|---|---|---|
| messages | 10 | K4-K7 | Vancouver example and planted defects |
| run-loop | 7 | K8 | Scripted model replies, eight-call limit |
| attention | 5 | K11 | Synthetic weights |
| prefix-cache | 10 | K12-K16, K28 | Tags `prefix`, `tool-loading`, `kv-work`; block size 1 |
| cache-share | 3 | K17 | Numbers from the book's Experiment 2-3 |
| cache-cost | 4 | K18-K19 | Write price factor is a case value; the book gives none |
| layout | 5 | K20 | Includes the book's 2 × 2 × 2 = 8 example |
| reasoning | 19 | K21-K23 | Tags `passback`, `prefix-binding` |
| prompt-rules | 10 | K24-K25 | Tags `rule-scope`, `sop` |
| billing | 17 | K26-K27 | Book's examples; threshold boundaries 0.30 and 0.60 |
| injection | 6 | K29-K30 | High-risk call list set per case |
| skills | 10 | K31-K33 | Tags `skill-routing`, `skill-draft` |
| status-bar | 11 | K35-K38 | Tags `call-count`, `status-cost`; K36 from reference answer 4 |
| pet-shop | 8 | K39-K40 | Uses `cases/petshop-cages.json` (100 cages; which cages hold the 10 white cats is synthetic beyond cages 1-5) |
| compression | 17 | K41-K46 | Tags `compress-trigger`, `compress-keep` |
| delegate | 8 | K47 | Brief and reply fields |

`expected/transfer-code.json` holds the transfer-code format, two sample codes, the merge rule with its merged result, and three codes that must be rejected.

## Synthetic content
Everything under `cases/` and `expected/` is new material built from the book's rules. Numbers marked `fromBook` come from the chapter; cases marked `synthetic` use example data. The only invented prices are the cache write factors in `cache-cost`, which are labelled as case values.
