// Family registry. One line per family; the lead adds lines at merge.
import * as messages from './families/messages.js';
import * as runLoop from './families/run-loop.js';
import * as attention from './families/attention.js';
import * as cacheShare from './families/cache-share.js';
import * as prefixCache from './families/prefix-cache.js';
import * as cacheCost from './families/cache-cost.js';
import * as layout from './families/layout.js';
import * as injection from './families/injection.js';
import * as delegate from './families/delegate.js';
import * as skills from './families/skills.js';

export const families = {
  messages,
  'run-loop': runLoop,
  attention,
  'cache-share': cacheShare,
  'prefix-cache': prefixCache,
  'cache-cost': cacheCost,
  layout,
  injection,
  delegate,
  skills,
};
export const family = (name) => families[name];
