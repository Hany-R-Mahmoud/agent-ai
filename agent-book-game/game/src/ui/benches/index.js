// Bench plugin registry: one line per family. The step machine (src/game.js) runs every bench; a family only supplies what is its own.
// `plugins[family]` is `{ init, legal, act, tags, engineBuild, desk, maxProbes, rulingAnswer?, effects?, won?, after? }`, `ctx` = { case, build, held, fam }:
//   init(c) -> build                  fresh build for a case (kept in state, JSON only)
//   legal(ctx) -> [{id}]              the family's own moves; the machine adds `probe`, `send` (commit), `idle` and the rail's `open:<step>`
//   act(ctx, id) -> false|true|'same' applies one family move to ctx.build / ctx.held; false when id is not the family's,
//                                     true when the arrangement changed (the machine wipes the probe slip),
//                                     'same' when it was legal but nothing changed (pick, cancel): the probe slip stays
//   tags(ctx, id) -> ['K4:follow']    K-rule tags of an action as it would play now ('send' included)
//   engineBuild(ctx) -> engine build  the object engine check / consequence / refusal / applyBuild take
//   desk(game) -> DOM                 the bench view (reads game.state: case, build, held, probe; controls carry data-ga-action)
//   maxProbes                         probes per case (prediction 1, route 1, build 3); the machine refuses one that would burn the last lamp
//   rulingAnswer(r)?                  answer passed to engine ruling (default check().answer)
//   effects(ctx, consequence, left)?  plain lines for the ruling and the probe slip
//   won(ctx, consequence)?            win ruling only: plain lines on what the player's move fixed (first block of the ruling)
//   after(root, game)?                runs after each render (messages draws its ribbons)
// Engine side (engine/families/<f>.js): check, consequence, ruling, generate, and `refusal(c, build)` when a probe can be refused (no lamp burnt).
// `generate(seed, kind, variant)`: `kind` is the step's `tag` in steps.json (unknown or missing = the family's default kind); `variant` is 'review',
// 'retry' or undefined. An odd seed is a counter-case unless variant is 'retry'. The machine passes both at every draw (game.js).
// The run-loop plugin (S009) and the 14 later families add one import and one line below.
import cacheCost from './cache-cost.js';
import messages from './messages.js';
import runLoop from './run-loop.js';
import attention from './attention.js';
import petShop from './pet-shop.js';
import cacheShare from './cache-share.js';
import layout from './layout.js';
import injection from './injection.js';
import prefixCache from './prefix-cache.js';
import delegate from './delegate.js';
import billing from './billing.js';
import reasoning from './reasoning.js';
import promptRules from './prompt-rules.js';
import skills from './skills.js';
import statusBar from './status-bar.js';
import compression from './compression.js';

// One plugin per line, so parallel bench branches merge without a conflict here.
export const plugins = {
  compression,
  skills,
  'prompt-rules': promptRules,
  reasoning,
  messages,
  'run-loop': runLoop,
  attention,
  'cache-cost': cacheCost,
  'cache-share': cacheShare,
  'pet-shop': petShop,
  layout,
  injection,
  'prefix-cache': prefixCache,
  delegate,
  billing,
  'status-bar': statusBar,
};
