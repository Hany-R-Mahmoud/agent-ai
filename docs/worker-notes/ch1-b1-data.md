# Chapter 1 Stage B1 data

Both chapters build from the catalog. Chapter 1 includes the accepted source files, copied SVG figures and sorting oracle, and derived rooms, first-pass lists, and cited key points. Room rows carry the authored title and an explicit placeholder flag. The entry and hall art paths are reserved in the catalog.

Chapter 1's cited unit bullets keep their text and use one inclusive line span per bullet in the existing game format. The copied sections retain the original individual citations. The answer bullets summarize the local appendix and link to the complete quoted answer range. Source question and case IDs and tags are unchanged. The two supplementary lab references remain in their supplied order, and the game's star map omits that lab.

The 69 pre-existing Chapter 2 output files match the clean rebuild byte for byte. The new summary is the only additional file in that directory. The Vercel branch rule is present in the repository configuration. The live setting was outside this batch.

Verification

- `node tools/build-data.mjs` found zero problems for each chapter. Chapter 1 has 40 steps, 35 required. Chapter 2 has 83 steps, 73 required.
- `diff -u .logs/ch1-b1-baseline.txt .logs/ch1-b1-current.txt` returned 0 with no output.
- `python3 oracle/run.py` reported `TOTAL mismatches: 0 of 170`, including all 19 Chapter 1 cases.
- `python3 oracle/run.py --chapter ch1 sort-bins` reported `TOTAL mismatches: 0 of 10`.
- The five requested Node test files passed 29 tests. `node tools/check.mjs` checked 79 files with zero failures.
- Offline checks generate and inspect a worker in a temporary directory. The lead still needs to regenerate the tracked worker at merge. The sorting bench and owner art are later work.
