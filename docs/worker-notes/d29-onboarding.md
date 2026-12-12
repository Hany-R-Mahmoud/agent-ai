# D-29 onboarding/copy

Cause: R4 hides Done on the first key-points sheet (S001) until the last page; the next prompt data-ga-prompt=done vanished, so onboarding found no next labelled prompt.
Fix: ui/reading.js, Book tab (owns data-ga-action=full) carries data-ga-prompt=full on S001 while Done is locked.
Result: onboarding PASS. copy still FAILS: the prompted next action (Book) opens the full text and the harness reads the book sentence "Chapter 1 compared ... decision-making: every judgment ... at that moment" (26+ words, data/book/chapter2.md, intro unit). Book text is unchanged by rule; options: (a) split that sentence at the colon, (b) let Done count on S001 only, (c) accept in REPORT.md.
