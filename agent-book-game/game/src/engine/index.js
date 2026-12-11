// Family registry. One line per family; the lead adds lines at merge.
import * as messages from './families/messages.js';
import * as runLoop from './families/run-loop.js';

export const families = { messages, 'run-loop': runLoop };
export const family = (name) => families[name];
