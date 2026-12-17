# Agent-AI

**Learn how AI agents work by playing through the open-source book *AI Agent* by Bojie Li.**

Agent-AI is a free browser game. You are a new clerk at an underground mail exchange, on your first shift as an AI agent. Each room takes one idea from the book, such as how a context window is built, how tool calls pair with their results, or how prompt caching saves money. You read the passage, sort the mail on your desk, pull **Send**, and the clerk gives you a ruling that shows what was right, what was wrong and where the book explains it.

**Play now: [agent-ai.hrm-agents.workers.dev](https://agent-ai.hrm-agents.workers.dev/)**. It is free, runs in the browser, needs no sign-up and works offline once it has loaded.

![The Agent-AI landing page: a clerk walks through an arched mail hall carrying a stack of letters](docs/readme/landing.jpg)

## Contents

- [What is in the game](#what-is-in-the-game)
- [How a room works](#how-a-room-works)
- [Play online](#play-online)
- [Install it on your phone](#install-it-on-your-phone)
- [Where the idea came from](#where-the-idea-came-from)
- [How it was made](#how-it-was-made)
- [Technology](#technology)
- [Run it locally](#run-it-locally)
- [Deployment](#deployment)
- [Project layout](#project-layout)
- [Credits and licences](#credits-and-licences)

## What is in the game

| | |
| --- | --- |
| Chapters | All 10 chapters of the book |
| Rooms | 54 |
| Steps | 744 |
| Reading units | 409 pages of book text, with the book's own figures |
| Challenge types | More than 30 hands-on benches (message ribbons, run loops, cache costs, prompt rules, skills, billing, compression and more) |
| Language | English |
| Price | Free, no account, no ads |

The ten chapters follow the book:

1. Getting Started with AI Agents
2. Context Engineering
3. User Memory and Knowledge Base
4. Tools
5. Coding Agents and General-Purpose Agents
6. Interaction: Expanding the Observation and Action Spaces
7. Evaluating Agents
8. Model Post-Training
9. Continual Evolution of Agents
10. Multi-Agent Collaboration

<table>
  <tr>
    <td><img src="docs/readme/book-hall.jpg" alt="The Book hall: ten chapter cards on a paper background, with Transfer and Credits buttons"></td>
    <td><img src="docs/readme/leaflet.jpg" alt="A reading leaflet for Context Engineering with highlighted key terms and Back and Next buttons"></td>
  </tr>
  <tr>
    <td align="center">The Book: pick any chapter</td>
    <td align="center">A leaflet: key points first, then the full text</td>
  </tr>
</table>

## How a room works

1. **Read.** A leaflet opens with the key points of a short passage. Tap **Book** to read the full text, page by page, with footnotes, maths and figures.
2. **Work.** Use what you read on the bench in front of you: hang message slips on the right hooks, count the calls in an agent loop, set dials, order rules or trim a prompt.
3. **Send.** Pull the Send lever. Three lamps show how many tries you have left on this capsule; a wrong Send dims one.
4. **Ruling.** The clerk accepts or sends the capsule back and says why. The ruling names the rule from the book and can open the book at the cited lines, so you can read again and try a new capsule.

Chapters also include lab cards (the book's hands-on projects, rated by the book) and thought questions with the book's reference answers.

<table>
  <tr>
    <td><img src="docs/readme/bench.jpg" alt="The Tube Room bench: system, user, assistant and tool message slips with ribbons linking tool calls to their results"></td>
    <td><img src="docs/readme/ruling.jpg" alt="A ruling card: the clerk sends the capsule back because two tool-call IDs were swapped, with the rule Never swap the IDs"></td>
  </tr>
  <tr>
    <td align="center">A bench: link each tool result to its call</td>
    <td align="center">The ruling: what went wrong and the rule behind it</td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/readme/run-loop.jpg" alt="The run-loop bench: two scripted model replies, a test lane, and counters for model calls, tool messages and total messages"></td>
  </tr>
  <tr>
    <td colspan="2" align="center">The run-loop bench: count what one agent loop sends and stores</td>
  </tr>
</table>

## Play online

Open **<https://agent-ai.hrm-agents.workers.dev/>** in any current browser on a computer, tablet or phone, then tap **Play free**.

- **No account.** Your progress is saved in your browser on that device.
- **Move your progress.** In the Book hall, tap **Transfer** to export a transfer code, then import it on another device or browser to carry on there.
- **Pick up where you left off.** The room index and the step rail at the bottom show what is done and let you jump back to any step.
- **Updates.** When a new version is out, an **Update** button appears in the game. Nothing changes until you tap it.

## Install it on your phone

Agent-AI is a Progressive Web App (PWA). You can add it to your home screen, and it opens full screen like an app, with no app store needed. After the first visit it also works without a connection; the game stores about 7 MB for offline play.

<table>
  <tr>
    <td><img src="docs/readme/phone-landing.jpg" alt="The landing page on a phone" width="240"></td>
    <td><img src="docs/readme/phone-hall.jpg" alt="The Book hall on a phone" width="240"></td>
  </tr>
</table>

**Android (Chrome)**

1. Open <https://agent-ai.hrm-agents.workers.dev/> in Chrome.
2. Tap **Install** when Chrome offers it, or open the **⋮** menu and choose **Install app** (on some phones it is **Add to Home screen**).
3. Open **Agent-AI** from your home screen.

**iPhone and iPad (Safari)**

1. Open <https://agent-ai.hrm-agents.workers.dev/> in Safari.
2. Tap the **Share** button, then **Add to Home Screen**.
3. Tap **Add**, then open **Agent-AI** from your home screen.

**Computer (Chrome or Edge)**

Click the install icon at the right end of the address bar, or open the browser menu and choose **Install Agent-AI**.

## Where the idea came from

- **The book.** The content is the *AI Agent* book by **Bojie Li** ([bojieli/ai-agent-book](https://github.com/bojieli/ai-agent-book)), published under the Apache License 2.0. The game shows the book's text, figures and reference answers unchanged, split into pages. The challenges, cases and rulings are new material written for the game, based on each chapter.
- **Learning by doing.** Agent ideas are easy to nod along to and hard to apply. The game turns each idea into a small physical task at a mail counter, so you have to use the rule before the clerk explains it.
- **The look.** Ink on warm paper, with ochre and a red Send lamp, like an old engraved comic. The landing page is a scroll comic whose layout and motion follow [Inkwell Scroll Comic](https://21st.dev/@kedhareswer/components/inkwell-scroll-comic) by Kedhareswer Naidu (MIT). The illustrations are new and were made for this project.

## How it was made

The game was built by AI coding agents working under the owner's direction, using the **Game-Anything** harness ("turn any knowledge into a game"). The owner set the goals, made the art and approved the work at fixed gates; the agents planned, wrote and checked the code.

1. **From book to data.** Build scripts slice each chapter's Markdown into reading units, render footnotes and maths, and write key points, rules, cases and steps as JSON files under `agent-book-game/game/data/`.
2. **Answer keys first.** Every challenge family has an engine that generates cases from a seed and judges an answer. A separate Python oracle (`oracle/`) holds the expected answers, and the engines are checked against it over hundreds of seeds per family.
3. **Chapter by chapter.** Chapter 2 was built first as the full demo. Later chapters reuse its step machine, reader, save system and bench families, and add their own content and room art.
4. **Checks.** Unit tests, browser journeys at phone and desktop sizes, page-layout sweeps at six screen sizes, and Game-Anything's verify suites (launch, restart, input, readability, onboarding and more). Results and known gaps are kept in [`REPORT.md`](REPORT.md).

## Technology

| Part | What it uses |
| --- | --- |
| Game | Plain HTML, CSS and JavaScript (ES modules). No framework and no bundler. |
| Reading | Book Markdown rendered at build time with [markdown-it](https://github.com/markdown-it/markdown-it); maths as MathML with [Temml](https://temml.org/). |
| Saves | `localStorage` on the device, plus transfer codes to move a save between devices. |
| Offline and install | Web App Manifest, a service worker that precaches the game, and a maskable icon for Android. |
| Fonts | IM Fell English, Special Elite, Plus Jakarta Sans and Outfit, served locally. |
| Build and checks | Node.js scripts in `tools/`, `node:test` unit tests, [Playwright](https://playwright.dev/) browser journeys, a Python oracle. |
| Hosting | [Cloudflare Workers static assets](https://developers.cloudflare.com/workers/static-assets/), with security headers (strict Content Security Policy, no framing) set in `_headers`. |

The site has no backend, no database, no analytics and no third-party requests. Everything it loads comes from its own origin.

## Run it locally

You need [Node.js](https://nodejs.org/) 20 or later.

```bash
git clone https://github.com/Hany-R-Mahmoud/agent-ai.git
cd agent-ai
node tools/serve-headers.mjs 8080
```

Then open <http://127.0.0.1:8080/> for the landing page or <http://127.0.0.1:8080/play.html> for the game. The local server has no dependencies and applies the same headers as production.

To run the unit tests:

```bash
node --test tests/*.test.mjs
```

Some build scripts and tests need the dev dependencies. `package.json` also lists the Game-Anything package as a local file in `.ga-tmp/`, which is not in this repository. On a fresh clone, install the two build libraries on their own:

```bash
npm install --no-save markdown-it@15.0.3 temml@0.14.1
```

After you change content or playable files:

```bash
node tools/build-data.mjs
node tools/build-sw.mjs
node tools/check.mjs
```

`build-data.mjs` rebuilds the chapter data, `build-sw.mjs` refreshes the offline file list and version, and `check.mjs` validates the package and its asset records.

## Deployment

Every push to `main` deploys to Cloudflare through Workers Builds. There is no build step; Cloudflare serves the `agent-book-game/game/` folder as it is.

- [`wrangler.jsonc`](wrangler.jsonc) names the Worker (`agent-ai`) and the folder to serve. `html_handling` is `none`, so `/play.html` keeps its real URL, which the service worker needs.
- [`agent-book-game/game/_headers`](agent-book-game/game/_headers) sets the security and cache headers.
- [`agent-book-game/game/_redirects`](agent-book-game/game/_redirects) serves `index.html` at `/`. Missing files return a plain 404.
- The Workers Builds project sets the build variable `SKIP_DEPENDENCY_INSTALL=1`, because the site needs no install.

## Project layout

```text
agent-book-game/
  game/                 the playable site (what Cloudflare serves)
    index.html          landing page (scroll comic)
    play.html           the game
    src/                game code: step machine, reader, engines, benches, UI
    data/ch1 … ch10/    generated chapter data: reading units, steps, rules, cases
    art/, landing/img/  room art, icons and landing illustrations
    assets/book/        the book's figures
    sw.js               service worker (its file list is generated)
  ga.json               Game-Anything package description
content/, data/         source content, answer keys and cases
oracle/                 Python answer checker
tools/                  build, check and local server scripts
tests/                  unit tests; tests/e2e/ holds the browser journeys
docs/                   plans, reviews, worker notes and README images
```

## Credits and licences

- **Game code:** [MIT License](LICENSE). This covers the game's own code and the challenges, cases and rulings written for it, not the book, the artwork or the fonts below.
- **Book text, figures and reference answers:** *AI Agent* by Bojie Li, [Apache License 2.0](agent-book-game/game/LICENSE-book.txt), from [bojieli/ai-agent-book](https://github.com/bojieli/ai-agent-book) at commit `2531d2b`. Changes made for the game: the text keeps its original wording but is split into pages, with footnotes and maths set for the web; Figure 2-7 was converted to WebP and resized; key points are short summaries written from each chapter. This game is not made or endorsed by the book's author.
- **Artwork and illustrations:** made by the project owner with an AI image tool. All rights reserved; used in this game with the owner's permission. They are not licensed for reuse elsewhere.
- **Landing page comic layout:** adapted from Inkwell Scroll Comic by Kedhareswer Naidu, MIT License.
- **Fonts:** IM Fell English, Plus Jakarta Sans and Outfit (SIL Open Font License 1.1), Special Elite (Apache License 2.0). **Maths:** Temml (MIT).

Full notices are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
