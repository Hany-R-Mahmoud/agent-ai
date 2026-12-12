# Chapter 1 hall screen

Implemented the hall mount contract with ten chapters in catalog order, state labels and icons, keyboard focus, transfer and credits actions, and save recovery confirmation. Retry uses the same chapter callback as entry. The hall uses the shared UI tokens, with a responsive scroll frame and a grey background under the map image.

The existing UI unit tests exercise logic without a DOM. The hall test uses the repository's Playwright setup to mount the real component in Chromium without depending on the runtime worker's changes.

- `node --test tests/hall.test.mjs` passed all three tests.
- `node tools/check.mjs` checked 79 files with zero failures.
- The hall is not reachable from the browser entry until the runtime wiring lands. The lead can take screenshots and rebuild the service worker at integration. The world map image is pending.
