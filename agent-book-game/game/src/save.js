// Progress on this device: localStorage["agent-book-game:v1"], PLAN section 4 shape plus `seals` (I-15, local only).
// Every storage call is wrapped; a failure never throws. `isSaved()` feeds the visible "not saved" note.
// Points and badges are derived from `done`, `answers` and `labs` (seq/sequence.js), never stored (R31).
export const KEY = 'agent-book-game:v1';
const blank = () => ({ v: 1, done: [], best: {}, answers: {}, at: { step: null, block: 0 }, reads: {}, reviews: {}, labs: [], seals: {} });

const strings = (x) => (Array.isArray(x) ? x.filter((s) => typeof s === 'string') : []);
const map = (x, ok) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).filter(([, v]) => ok(v))) : {});
const ints = (x) => map(x, Number.isInteger);
const text = (x) => map(x, (v) => typeof v === 'string');

// Keeps what has the right type, drops the rest, so one bad field never costs the whole save.
function normalize(j) {
  if (!j || typeof j !== 'object' || j.v !== 1) return blank();
  const at = j.at && typeof j.at === 'object' ? j.at : {};
  return {
    v: 1,
    done: union(strings(j.done), []),
    best: ints(j.best),
    answers: text(j.answers),
    // `at.stars` (only while a bench is part won): the stars of the capsules already won, so a reload resumes at capsule stars.length + 1
    at: {
      step: typeof at.step === 'string' ? at.step : null,
      block: Number.isInteger(at.block) && at.block >= 0 ? at.block : 0,
      ...(Array.isArray(at.stars) && at.stars.length && at.stars.every((n) => Number.isInteger(n) && n >= 1 && n <= 3) ? { stars: at.stars } : {}),
      ...(Number.isInteger(at.lamps) && at.lamps >= 0 && at.lamps <= 3 ? { lamps: at.lamps } : {}),
      ...(at.stake === 0 || at.stake === 1 ? { stake: at.stake } : {}),
      ...(Number.isSafeInteger(at.retries) && at.retries > 0 ? { retries: at.retries } : {}),
      ...(Number.isInteger(at.probes) && at.probes > 0 && at.probes < 3 ? { probes: at.probes } : {}),
      ...(typeof at.cold === 'string' ? { cold: at.cold } : {}),
    },
    reads: ints(j.reads),
    reviews: ints(j.reviews),
    labs: union(strings(j.labs), []),
    seals: ints(j.seals),
  };
}

let ok = true; // false after a storage call failed, true again after a write went through
export const isSaved = () => ok;

// Test runs (`?step=`, `?hook=1`) keep their save in memory: reads and writes never reach localStorage.
let mem = null;
export const isScratch = () => mem !== null;
export const scratch = (on, from = null) => { mem = on ? normalize(from ?? blank()) : null; };

export function readSave() {
  if (mem) return normalize(mem);
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    ok = false;
    return blank();
  }
  try {
    return normalize(JSON.parse(raw));
  } catch {
    return blank(); // corrupt JSON: start blank, the next write replaces it
  }
}

// `update(save)` returns the new save; the save is re-read first so another tab's progress is not lost.
// Returns true when stored, false when not (private mode, quota, blocked storage).
export function writeSave(update) {
  if (mem) {
    mem = normalize(update(readSave()));
    return (ok = true);
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(normalize(update(readSave()))));
    ok = true;
  } catch {
    ok = false;
  }
  return ok;
}

// Calls `fn(save)` with the fresh save when another tab changes or clears it. Returns a stop function.
export function onSaveChange(fn) {
  if (typeof window === 'undefined') return () => {};
  const h = (e) => {
    if (e.key === KEY || e.key === null) fn(readSave());
  };
  window.addEventListener('storage', h);
  return () => window.removeEventListener('storage', h);
}

export const union = (a, b) => [...new Set([...a, ...b])].sort();
