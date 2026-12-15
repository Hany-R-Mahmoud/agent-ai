# The Clerk's Hatch

The game turns the book's context-engineering examples into physical tasks at a clerk's counter. Players read a leaflet, work with slips, ribbons, dials or cards, and pull Send. The clerk's ruling makes the result and the source rule visible before play moves on.

## Visual language

- The comic, book hall and rooms share warm paper `#EFE8DA`, ink `#0B0A09` and ochre `#A07B41` rules. The lamp’s red `#711A11` marks Send and the main action on each sheet.
- Large headings use italic IM Fell English. Chapter titles use the regular face. Special Elite marks labels and counters. Book pages keep Plus Jakarta Sans at the existing sizes, with system monospace for code.
- Cream cards and pale reading sheets have fine ink borders, small corners and hard offset shadows. Paper mats frame the owner’s full-colour illustrations. The Clerk keeps the original expressions.
- Message slips keep their role words and shapes. System uses mint, user uses amber, assistant uses deep violet and tool uses rose. The assistant label uses cream. The other labels use ink.

## Layout and feedback

- Desktop presents the counter and tools side by side. Phone layouts place the next action earlier, keep touch targets at least 44 px where controls use the shared sizing token, and page the room rail when it cannot fit.
- The clerk reacts to a send. Lamps, text and the ruling explain mistakes without relying on color alone. Reduced motion keeps the scene still.
- Leaflets start with key points. The book opens at the cited text and provides a page count for longer units. The room index shows progress and lets the player resume work.

Shared values live in `agent-book-game/game/tokens.css`. The common room and overlays are styled by `style.css`, and bench layouts live beside their modules under `src/ui/benches/`.
