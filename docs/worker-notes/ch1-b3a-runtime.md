# Chapter 1 B3a runtime

Plain entry opens the book hall. Required step counts control access, including the Chapter 2 legacy entry exception. Missing summaries can be retried. Entry rechecks access before and after loading, reuses successful chapter data loads, and loads cases only for a chapter's steps with registered benches. Optional notes and lab stars fall back to empty data and can retry on the next entry.

The area opening runs before the saved step. Chapter 1 uses the catalog title, chapter step count and a grey placeholder. Chapter 2 uses its existing entry room opening and skips a second copy. The end screen returns to the hall and restores chapter tile focus. The chapter index reads the injected chapter save. On exit, the game unsubscribes from storage changes and the view releases its subscriptions, document and window listeners, drag state, stage observer, and animation frames.

The transfer screen exports AB2, accepts AB2 and legacy AB1, previews totals and counts by chapter, then merges all chapters in one write. Confirming an import can replace a corrupt save. Future saves and scratch sessions reject transfer writes.

The manifest entry remains `game/index.html`. The installed harness URL-encodes each entry path segment, so an embedded query would become part of the filename. The harness itself supplies `seed` on every launch and `fast=1` on fast launches. Direct runs bypass the hall and default to Chapter 2, with `?chapter=ch1` selecting Chapter 1. Direct runs use scratch saves. The game keeps the former Chapter 2 store as the default for existing callers that do not pass a store. The browser entry always injects a chapter store.

Verification

- `node --test --test-reporter=dot tests/seq.test.mjs tests/seq-play.test.mjs tests/seq-core-fix.test.mjs tests/seq-ui.test.mjs tests/seq-ui-fix.test.mjs tests/gate4-harness.test.mjs tests/world.test.mjs tests/drag.test.mjs tests/fix-play.test.mjs` exited 0. All 53 tests passed. The initial run exposed three legacy persistence fixtures that used the v1 key. The two affected files now exercise the v2 storage shape with the same assertions.
- `node tools/check.mjs` checked 80 files with zero failures.
- `node tools/build-data.mjs` reported zero problems for each chapter and rebuilt 40 Chapter 1 steps and 83 Chapter 2 steps.
- `git diff --check` passed. The local Vercel config already restricts Git deployments to main. The live setting was outside this batch.

Browser paths still to run

- Plain hall boot, keyboard focus and activation, missing summary retry, and locked and completed tiles at desktop and phone widths.
- Chapter 1 area and room openings, reading and lab display, saved step and block resume, and chapter completion unlocking Chapter 2.
- Legacy Chapter 2 access, original area and room transitions, bench resume, end screen return to the same tile, and repeated entry and exit.
- Hall credits, AB2 export and import, AB1 import to Chapter 2, cancelled or invalid imports, corrupt recovery, future save protection, and cross-tab hall refresh.
- Direct `?step=`, `?hook=1`, `?fast=1`, and `?chapter=ch1` browser boot and action handling. Offline boot and reentry after the lead regenerates the shared service worker.

The Chapter 1 sorting bench is Stage C work. The shared service worker is generated at integration.
