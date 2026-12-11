// The step machine over the chapter's steps, in book order. No DOM. The UI and window.__GA__ both drive it through act(actionId).
// Phases: title, read, bench, ruling, lab, soon. A bench family plugs in through ui/benches/index.js (interface written there).
// The machine owns lamps, probes, commits, the ruling, retry, the first-pass list, stars, `best`, the room's cold mark and the save.
import { families } from './engine/index.js';
import { plugins } from './ui/benches/index.js';
import { readSave, writeSave, union, isSaved } from './save.js';
import { nextRequired, isOpen, roomOf, roomLit } from './seq/sequence.js';

export const LAMPS = 3;

// chapter: loadChapter() result; cases: {family: {cases}} for every family that has a plugin; labs: data/labs.json `labs`.
export function createGame({ chapter, cases, labs = [] }) {
  const steps = chapter.steps;
  const stepOf = (id) => steps.find((x) => x.step === id);
  // engine rulings read {statement, ranges}; rules.json keeps the ranges as `lines` (none for K36)
  const rules = Object.fromEntries(Object.entries(chapter.rules).map(([k, r]) => [k, { ...r, ranges: r.lines ?? [] }]));
  const listeners = new Set();
  let quiet = false;
  let s;

  const emit = () => { if (!quiet) listeners.forEach((f) => f(s)); };
  const fresh = (seed) => ({
    phase: 'title', step: null, seed, solo: false, finished: false, retries: 0,
    view: 'points', page: 0, pages: 2, block: 0, // a leaflet opens on its key points; 'full' is the pager; `block` = the block to resume at
    family: null, review: false, caseIdx: 0, nCases: 0, case: null, build: null, held: null, probe: null, probes: 0,
    lamps: LAMPS, stake: 0, cold: null, caseStars: [], result: null, stars: 0, counter: false, sealed: false,
    done: [], best: {}, labs: [], saved: true,
  });

  const fam = () => families[s.family];
  const plug = () => plugins[s.family];
  // what a plugin sees: the case, the build, the held item (read and write) and the engine family
  const ctx = () => ({ case: s.case, build: s.build, get held() { return s.held; }, set held(v) { s.held = v; }, fam: fam() });
  const room = () => (s.step ? roomOf(steps, s.step) : null);
  const openable = (id) => s.done.includes(id) || isOpen(steps, s.done, id);

  function persist({ unit, review, seal, step = s.step } = {}) {
    s.saved = writeSave((cur) => ({
      ...cur,
      done: union(cur.done, s.done),
      best: Object.fromEntries(Object.keys({ ...cur.best, ...s.best }).map((k) => [k, Math.max(cur.best[k] ?? 0, s.best[k] ?? 0)])),
      at: { step, block: s.block },
      reads: unit ? { ...cur.reads, [unit]: (cur.reads[unit] ?? 0) + 1 } : cur.reads,
      reviews: review ? { ...cur.reviews, [review]: (cur.reviews[review] ?? 0) + 1 } : cur.reviews,
      seals: seal ? { ...cur.seals, [seal]: (cur.seals[seal] ?? 0) + 1 } : cur.seals, // a beaten counter-case (I-15); local only
    }));
  }

  const caseSeed = (n) => (((Math.imul(s.seed, 2654435761) + n * 40503) >>> 0) % 2147483646) + 1;

  // `counter`: the replay seed is odd (a counter-case); only the bench's first replay case counts for a seal
  function startCase(c, counter = false) {
    s.counter = counter;
    s.sealed = false;
    s.case = c;
    s.build = plug().init(c);
    s.held = null;
    s.probe = null;
    s.probes = 0;
    s.result = null;
    s.phase = 'bench';
  }

  // Opens any step. A finished step reopens: reading from page 1, or a seeded replay of its bench.
  function open(id, { resume = 0 } = {}) {
    const st = stepOf(id);
    if (!st) return false;
    if (s.cold && s.cold !== st.room) s.cold = null; // the mark goes out at the next room's door
    Object.assign(s, { step: id, finished: false, view: resume > 0 ? 'full' : 'points', page: 0, block: resume, result: null, case: null, build: null, held: null, probe: null, family: null, review: s.done.includes(id) });
    if (st.type === 'read') s.phase = 'read';
    else if (st.type === 'lab') s.phase = 'lab';
    else if (st.type === 'challenge' && plugins[st.family] && cases[st.family]) {
      s.family = st.family;
      const list = st.firstPass ?? [];
      Object.assign(s, { caseIdx: 0, nCases: s.review ? 1 : list.length, caseStars: [], retries: 0, stake: !s.review && s.cold === st.room ? 1 : 0 });
      s.lamps = LAMPS - s.stake; // a lit cold mark starts every case of a later bench in this room with one lamp burnt
      const seed = s.review ? caseSeed((readSave().reviews[id] ?? 0) + 1) : 0;
      startCase(s.review ? fam().generate(seed, 'review') : cases[st.family].cases.find((c) => c.id === list[0]), seed % 2 === 1);
    } else s.phase = 'soon'; // no plugin for this family yet (and question steps): the run stops here
    persist();
    return true;
  }

  // Done on a step: counts, saves, then walks on to the next required step (a `?step=` run stays and reports won).
  function finish(st, { unit, review, seal } = {}) {
    s.done = union(s.done, [st.step]);
    persist({ unit, review, seal });
    if (s.solo) s.finished = true;
    else {
      const n = nextRequired(steps, s.done);
      if (n) open(n);
      else Object.assign(s, { phase: 'soon', finished: true });
    }
  }

  function resume() {
    const save = readSave();
    s.done = save.done;
    s.best = save.best;
    s.labs = save.labs;
    s.saved = isSaved();
    if (save.at.step && stepOf(save.at.step)) open(save.at.step, { resume: save.at.block });
  }

  function reset(seed = 1, step = null) {
    s = fresh(Number.isInteger(seed) && seed > 0 ? seed : 1);
    if (step && stepOf(step)) {
      s.solo = true;
      open(step);
    }
    emit();
    return s;
  }

  function send() {
    const st = stepOf(s.step);
    const p = plug();
    const eb = p.engineBuild(ctx());
    const r = fam().check(s.case, eb);
    const consequence = fam().consequence(s.case, eb);
    const ruling = fam().ruling(s.case, p.rulingAnswer ? p.rulingAnswer(r) : r.answer, rules);
    let stars = 0;
    if (r.ok) {
      stars = Math.max(1, s.lamps);
      if (!s.review) s.caseStars.push(stars);
      else if (s.counter && s.retries === 0) s.sealed = true; // beaten on the first send; saved with the replay count at Continue
    } else {
      s.lamps = Math.max(0, s.lamps - 1);
      if (!s.review) s.cold = st.room; // lights the room's cold mark for later benches, not for the next case of this bench
    }
    s.result = { ok: r.ok, left: r.left ?? [], key: r.answer, consequence, ruling, stars, lamps: s.lamps, retry: s.retries > 0 && s.case.synthetic === true };
    s.held = null;
    s.probe = null;
    s.phase = 'ruling';
  }

  function next() {
    const st = stepOf(s.step);
    if (!s.result.ok) {
      s.retries += 1;
      startCase(fam().generate(caseSeed(1000 + s.retries), 'retry')); // same slot, new seed, one lamp lighter
    } else if (s.caseIdx + 1 < s.nCases) {
      s.caseIdx += 1;
      s.lamps = LAMPS - s.stake; // each case of a bench opens with fresh lamps
      startCase(cases[s.family].cases.find((c) => c.id === st.firstPass[s.caseIdx]));
    } else if (s.review) finish(st, { review: st.step, seal: s.sealed ? s.family : null }); // a replay: no new points, one more in `reviews`
    else {
      s.stars = Math.min(...s.caseStars); // the step's stars = the lowest of its cases
      s.best[s.family] = Math.max(s.best[s.family] ?? 0, s.stars);
      finish(st);
    }
  }

  function probe() {
    const eb = plug().engineBuild(ctx());
    const refused = fam().refusal?.(s.case, eb); // a refused probe burns no lamp
    if (refused) s.probe = { refused };
    else {
      s.lamps -= 1;
      s.probes += 1;
      s.probe = { consequence: fam().consequence(s.case, eb) };
    }
  }

  function mark(st) {
    const lab = st.step;
    writeSave((cur) => ({ ...cur, labs: cur.labs.includes(lab) ? cur.labs.filter((x) => x !== lab) : union(cur.labs, [lab]) }));
    s.labs = readSave().labs;
    s.saved = isSaved();
  }

  function act(id) {
    const key = String(id?.id ?? id);
    if (!legal().some((x) => x.id === key)) return false;
    const [kind, a] = key.split(':');
    const st = stepOf(s.step);
    if (kind === 'idle') return true;
    if (kind === 'start') open(nextRequired(steps, s.done) ?? steps[0].step);
    else if (kind === 'open') open(a);
    else if (kind === 'full') Object.assign(s, { view: 'full', page: 0 });
    else if (kind === 'points') s.view = 'points';
    else if (kind === 'next') s.page += 1;
    else if (kind === 'back') s.page -= 1;
    else if (kind === 'done') finish(st, { unit: st.unit });
    else if (kind === 'mark') mark(st);
    else if (kind === 'probe') probe();
    else if (kind === 'send') send();
    else if (kind === 'continue') next();
    else if (plug().act(ctx(), key)) s.probe = null; // a move changes the arrangement: the probe slip is wiped
    emit();
    return true;
  }

  function legal() {
    const idle = { id: 'idle', label: 'Wait', idle: true };
    if (s.phase === 'title') return [{ id: 'start' }, idle];
    if (s.finished) return [idle];
    const r = room();
    const opens = steps.filter((x) => x.room === r && x.step !== s.step && openable(x.step)).map((x) => ({ id: `open:${x.step}` }));
    if (s.phase === 'read') {
      // key points: Done counts the leaflet as read; the pager is one tap away and Back on its first page returns here
      if (s.view === 'points') return [{ id: 'full' }, { id: 'done' }, ...opens, idle];
      return [...(s.page > 0 ? [{ id: 'back' }] : []), { id: 'points' }, ...(s.page < s.pages - 1 ? [{ id: 'next' }] : [{ id: 'done' }]), ...opens, idle];
    }
    if (s.phase === 'ruling') return [{ id: 'continue' }, idle];
    if (s.phase !== 'bench') return [...(s.phase === 'lab' ? [{ id: 'mark' }] : []), ...opens, idle];
    const canProbe = plug().maxProbes > s.probes && s.lamps > 1; // a probe never burns the last lamp
    return [...plug().legal(ctx()), ...(canProbe ? [{ id: 'probe' }] : []), { id: 'send' }, ...opens, idle];
  }

  const tags = (id) => (s.phase === 'bench' ? plug().tags(ctx(), String(id?.id ?? id)) : []);

  reset(1);
  resume();
  return {
    get state() { return s; },
    chapter, labs, rules,
    reset, act, legal, tags, subscribe: (f) => (listeners.add(f), () => listeners.delete(f)),
    isOpen: openable,
    roomLit: (r) => roomLit(steps, s.done, r),
    // the engine build of the capsule as sent (messages ribbons need it)
    sent: () => plug().engineBuild(ctx()),
    setPages: (k, at = s.page) => { s.pages = Math.max(1, k); s.page = Math.min(at, s.pages - 1); },
    // reading.js calls this on every page turn with the first block on the page; saved as `at.block`
    atBlock: (i) => { s.block = i; persist(); },
    snapshot: () => JSON.parse(JSON.stringify(s)),
    restore: (snap) => { s = JSON.parse(JSON.stringify(snap)); emit(); },
    withoutNotifications: (run) => { const was = quiet; quiet = true; try { return run(); } finally { quiet = was; } },
    // the chapter index opens any done or open step (a finished one starts review mode)
    openStep: (id) => { if (!openable(id)) return false; s.solo = false; const ok = open(id); emit(); return ok; },
    // builder hooks (?hook=1)
    jump: (id) => { s.solo = false; const ok = open(id); emit(); return ok; },
    finishAll: () => {
      s.done = steps.map((x) => x.step);
      for (const x of steps) if (x.family) s.best[x.family] = 3;
      Object.assign(s, { step: steps.at(-1).step, block: 0, phase: 'soon', finished: true, case: null });
      persist();
      emit();
    },
  };
}
