Goal: ship the fonts Outfit and Plus Jakarta Sans inside the game (owner decision O-3; the owner approved this one download). Sized for about 20 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Package: `BF/agent-book-game`.

Files you own (all new): `BF/agent-book-game/game/fonts/` (woff2 files, `fonts.css`, licence texts), `BF/.ga-tmp/fonts-dl/` (download scratch, git-ignored), `BF/docs/worker-notes/fonts.md`. Don't edit anything else: not `package.json`, not `node_modules/`, not other files under `game/`. Two other workers run now (one in `agent-book-game/agents/`, one in `BF/content/`); never touch their files.

Which weights: read `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/assets-other/design-collections/designprompts.dev/components/styles/playful-geometric/prompt.md` (the typography part only, find it with Grep) for the weights it uses. Expected: Outfit for headings (700 and 800, plus 500 if the prompt uses it), Plus Jakarta Sans for body (400, 500, 600, 700). Ship only those weights, normal style, `latin` subset only (the game is English only). No italic unless the prompt uses it.

Do:
1. `npm view @fontsource/outfit version` and `npm view @fontsource/plus-jakarta-sans version`: note the exact versions.
2. Download each package tarball with `npm pack @fontsource/outfit@<version> --pack-destination BF/.ga-tmp/fonts-dl` (same for the other). Don't `npm install`; don't change `package.json` or the lock file.
3. Extract with `tar -xzf <tarball> -C BF/.ga-tmp/fonts-dl/<name>` (make the folder first with `mkdir -p`).
4. Copy only the needed `files/<family>-latin-<weight>-normal.woff2` files into `BF/agent-book-game/game/fonts/`, and each package's licence text as `OFL-Outfit.txt` and `OFL-PlusJakartaSans.txt` (the package's `LICENSE` file; if it lacks the OFL text, say so).
5. Write `BF/agent-book-game/game/fonts/fonts.css`: one `@font-face` per file, `font-family: "Outfit"` / `"Plus Jakarta Sans"`, the weight, `font-style: normal`, `font-display: swap`, the `unicode-range` from the package's `latin-<weight>.css` (or `index.css`), and a relative `url("./<file>.woff2") format("woff2")`. No network URLs.
6. `ls -la BF/agent-book-game/game/fonts/` and note each file's size. Total should stay under about 250 KB.
7. Write `docs/worker-notes/fonts.md`: package names and exact versions, files, sizes, licences, and the two CSS font stacks the restyle worker should use, for example `"Outfit", system-ui, sans-serif` and `"Plus Jakarta Sans", system-ui, sans-serif`.

Rules: no git commits; no sub-agents; no browser checks. One simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`, `killall` or kill by name.
Done when: the woff2 files, `fonts.css` and both licence texts are in `game/fonts/`, and the notes list versions and sizes.
Report in 8 lines or fewer: versions, files with sizes, total size, licence status, open issues.
