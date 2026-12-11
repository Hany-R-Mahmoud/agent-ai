// Progress on this device: localStorage["agent-book-game:v1"], PLAN section 4 shape. Every call is wrapped; a failure returns false.
export const KEY = 'agent-book-game:v1';
const blank = () => ({ v: 1, done: [], best: {}, answers: {}, at: { step: null, block: 0 }, reads: {}, reviews: {}, labs: [] });

export function readSave() {
  try {
    const j = JSON.parse(localStorage.getItem(KEY));
    return j && j.v === 1 ? { ...blank(), ...j } : blank();
  } catch {
    return blank();
  }
}

// `update(save)` returns the new save; re-read before write so another tab's progress is not lost.
export function writeSave(update) {
  try {
    localStorage.setItem(KEY, JSON.stringify(update(readSave())));
    return true;
  } catch {
    return false;
  }
}

export const union = (a, b) => [...new Set([...a, ...b])].sort();
