# The Clerk's Hatch

The game turns the book's context-engineering examples into physical tasks at a clerk's counter. Players read a leaflet, work with slips, ribbons, dials or cards, and pull Send. The clerk's ruling makes the result and the source rule visible before play moves on.

## Visual language

- Warm paper `#FFFDF5` and slate ink `#1E293B` set the base palette. Violet indicates a primary action. Amber, mint and pink distinguish objects and outcomes alongside labels and shapes.
- Outfit is used for headings and Plus Jakarta Sans for body text. The browser uses system monospace for counters and code.
- Strong outlines, rounded paper cards and colored offset shadows separate the tools from the illustrated room. The white reading and ruling sheets sit above a slate backdrop at 82% opacity. Room illustrations remain distinct and are supplied by the owner.

## Layout and feedback

- Desktop presents the counter and tools side by side. Phone layouts place the next action earlier, keep touch targets at least 44 px where controls use the shared sizing token, and page the room rail when it cannot fit.
- The clerk reacts to a send. Lamps, text and the ruling explain mistakes without relying on color alone. Reduced motion keeps the scene still.
- Leaflets start with key points. The book opens at the cited text and provides a page count for longer units. The room index shows progress and lets the player resume work.

Shared values live in `agent-book-game/game/tokens.css`. The common room and overlays are styled by `style.css`, and bench layouts live beside their modules under `src/ui/benches/`.
