// Family registry. One line per family; the lead adds lines at merge.
import * as messages from './families/messages.js';

export const families = { messages };
export const family = (name) => families[name];
