// Game state for the greybox slice: title, S001 read, S007 messages bench, ruling, retry, done.
// No DOM. The UI and window.__GA__ both drive it through act(actionId).
import { family } from './engine/index.js';
import { writeSave, union } from './save.js';

export const RAIL = [['S001', 'R'], ['S002', 'R'], ['S003', 'R'], ['S004', 'R'], ['S005', 'R'], ['S006', 'R'], ['S007', 'B'], ['S008', 'R'], ['S009', 'B'], ['S010', 'R'], ['S011', 'L']];
export const LAMPS = 3;
const KEEP_OF = { id_swap: 'K7', missing_result: 'K5', unknown_call_id: 'K5', system_not_first: 'K2', bad_arguments_not_reported: 'K6' };

export function createGame({ data }) {
  const fam = family('messages');
  const listeners = new Set();
  let s;

  let quiet = false;
  const emit = () => { if (!quiet) listeners.forEach((f) => f(s)); };
  const fresh = (seed) => ({
    phase: 'title', step: 'title', seed, retries: 0,
    view: 'points', page: 0, pages: 2, // a leaflet opens on its key points; 'full' is the pager
    caseIdx: 0, nCases: data.firstPass.messages.length, case: null, build: null, held: null,
    lamps: LAMPS, cold: false, caseStars: [], result: null, stars: 0,
    done: [], best: {}, saved: true,
  });

  const n = () => s.case.messages.length;
  const engineBuild = () => ({
    order: s.build.order,
    wires: s.build.wires,
    pins: s.build.pins.map((o) => (o === -1 ? n() : s.build.order.indexOf(o))),
  });
  const sent = () => fam.applyBuild(s.case, engineBuild());

  // `unit`: a reading unit just finished (counts one read). Greybox: `at.block` is the page index.
  function persist(unit) {
    s.saved = writeSave((cur) => ({
      ...cur,
      done: union(cur.done, s.done),
      best: Object.fromEntries(Object.keys({ ...cur.best, ...s.best }).map((k) => [k, Math.max(cur.best[k] ?? 0, s.best[k] ?? 0)])),
      at: { step: s.step, block: s.page },
      reads: unit ? { ...cur.reads, [unit]: (cur.reads[unit] ?? 0) + 1 } : cur.reads,
    }));
  }

  function startCase(c) {
    s.case = c;
    s.build = { order: c.messages.map((_, i) => i), wires: {}, pins: [] };
    s.held = null;
    s.result = null;
    s.phase = 'bench';
  }

  function enterBench() {
    s.step = 'S007';
    s.caseIdx = 0;
    s.caseStars = [];
    s.lamps = LAMPS;
    startCase(data.firstPass.messages[0]);
  }

  function reset(seed = 1, step = null) {
    s = fresh(Number.isInteger(seed) && seed > 0 ? seed : 1);
    if (step === 'S001') Object.assign(s, { phase: 'read', step: 'S001' });
    if (step === 'S007') {
      s.done = ['S001'];
      enterBench();
    }
    emit();
    return s;
  }

  function retrySeed() {
    return (((Math.imul(s.seed, 2654435761) + (s.retries + 1) * 40503) >>> 0) % 2147483646) + 1;
  }

  function send() {
    const eb = engineBuild();
    const r = fam.check(s.case, eb);
    const consequence = fam.consequence(s.case, eb);
    // the ruling names the rules behind the key's defects and behind what the player left in the capsule
    const ruling = fam.ruling(s.case, { defects: [...r.left, ...r.answer.defects] }, data.rules);
    let stars = 0;
    if (r.ok) {
      stars = Math.max(1, s.lamps);
      s.caseStars.push(stars);
    } else {
      s.lamps = Math.max(0, s.lamps - 1);
      s.cold = true; // lights the room's cold mark for later benches
    }
    s.result = { ok: r.ok, left: r.left, consequence, ruling, key: r.answer, stars, lamps: s.lamps, retry: s.retries > 0 && s.case.synthetic === true };
    s.held = null;
    s.phase = 'ruling';
  }

  function next() {
    if (!s.result.ok) {
      s.retries += 1;
      startCase(fam.generate(retrySeed(), 'retry')); // same slot, new seed, one lamp lighter
    } else if (s.caseIdx + 1 < s.nCases) {
      s.caseIdx += 1;
      s.lamps = LAMPS; // each case of a bench opens with fresh lamps
      startCase(data.firstPass.messages[s.caseIdx]);
    } else {
      s.stars = Math.min(...s.caseStars);
      s.done = union(s.done, ['S007']);
      s.best.messages = Math.max(s.best.messages ?? 0, s.stars);
      s.phase = 'done';
      persist();
    }
  }

  function toggleOf(pos) {
    const o = pos === n() ? -1 : s.build.order[pos];
    const at = s.build.pins.indexOf(o);
    if (at >= 0) s.build.pins.splice(at, 1);
    else s.build.pins.push(o);
  }

  function act(id) {
    const [kind, a, b] = String(id?.id ?? id).split(':');
    const ok = legal().some((x) => x.id === (id?.id ?? id));
    if (!ok) return false;
    if (kind === 'idle') return true;
    if (kind === 'start') Object.assign(s, { phase: 'read', step: 'S001', view: 'points', page: 0 });
    else if (kind === 'full') Object.assign(s, { view: 'full', page: 0 });
    else if (kind === 'points') s.view = 'points';
    else if (kind === 'next') s.page += 1;
    else if (kind === 'back') s.page -= 1;
    else if (kind === 'done') {
      s.done = union(s.done, ['S001']);
      persist('intro');
      enterBench(); // greybox: S002 to S006 are skipped
    } else if (kind === 'pick') s.held = a === 'ribbon' ? { kind: 'ribbon', tool: +b } : { kind: 'slip', pos: +b };
    else if (kind === 'cancel') s.held = null;
    else if (kind === 'wire') {
      s.build.wires[+a] = b;
      s.held = null;
    } else if (kind === 'move') {
      const order = s.build.order;
      const [x] = order.splice(+a, 1);
      order.splice(+b, 0, x);
      s.held = null;
    } else if (kind === 'pin') toggleOf(+a);
    else if (kind === 'send') send();
    else if (kind === 'continue') next();
    emit();
    return true;
  }

  function legal() {
    const idle = { id: 'idle', label: 'Wait', idle: true };
    if (s.phase === 'title') return [{ id: 'start' }, idle];
    if (s.phase === 'read') {
      // key points: Done counts the leaflet as read; the pager is one tap away and Back on its first page returns here
      if (s.view === 'points') return [{ id: 'full' }, { id: 'done' }, idle];
      return [...(s.page > 0 ? [{ id: 'back' }] : []), { id: 'points' }, ...(s.page < s.pages - 1 ? [{ id: 'next' }] : [{ id: 'done' }]), idle];
    }
    if (s.phase === 'ruling') return [{ id: 'continue' }, idle];
    if (s.phase !== 'bench') return [idle];
    const msgs = s.build.order.map((i) => s.case.messages[i]);
    const calls = s.case.messages.filter((m) => m.role === 'assistant').flatMap((m) => m.tool_calls ?? []);
    const out = [idle];
    if (!s.held) {
      msgs.forEach((m, p) => {
        if (m.role === 'tool') out.push({ id: `pick:ribbon:${s.build.order[p]}` });
        out.push({ id: `pick:slip:${p}` });
      });
    } else if (s.held.kind === 'ribbon') {
      out.push(...calls.map((c) => ({ id: `wire:${s.held.tool}:${c.id}` })), { id: 'cancel' });
    } else {
      for (let to = 0; to < msgs.length; to++) if (to !== s.held.pos) out.push({ id: `move:${s.held.pos}:${to}` });
      out.push({ id: 'cancel' });
    }
    for (let p = 0; p <= msgs.length; p++) out.push({ id: `pin:${p}` });
    out.push({ id: 'send' });
    return out;
  }

  function tags(id) {
    const [kind, a, b] = String(id?.id ?? id).split(':');
    if (s.phase !== 'bench') return [];
    if (kind === 'wire') {
      const m = s.case.messages[+a];
      const call = s.case.messages.flatMap((x) => x.tool_calls ?? []).find((c) => c.id === b);
      return [m.result_of === call?.name || m.result_of === 'error' ? 'K4:follow' : 'K7:violate'];
    }
    if (kind === 'move') return s.build.order[+a] !== undefined && s.case.messages[s.build.order[+a]].role === 'system' && +b === 0 ? ['K2:follow'] : [];
    if (kind === 'pin') {
      const d = fam.consequence(s.case, engineBuild()).find((x) => x.index === +a);
      return d ? [`${KEEP_OF[d.defect]}:follow`] : [];
    }
    if (kind === 'send') {
      const r = fam.check(s.case, engineBuild());
      const d = r.left.find((x) => !engineBuild().pins.includes(x.index));
      return r.ok ? [] : [`${KEEP_OF[(d ?? r.left[0])?.defect] ?? 'K5'}:violate`];
    }
    return [];
  }

  reset(1);
  return {
    get state() { return s; },
    reset, act, legal, tags, sent, subscribe: (f) => (listeners.add(f), () => listeners.delete(f)),
    setPages: (k, at = s.page) => { s.pages = Math.max(1, k); s.page = Math.min(at, s.pages - 1); },
    snapshot: () => JSON.parse(JSON.stringify(s)),
    restore: (snap) => { s = JSON.parse(JSON.stringify(snap)); emit(); },
    withoutNotifications: (run) => { const was = quiet; quiet = true; try { return run(); } finally { quiet = was; } },
    finishAll: () => { s.done = ['S001', 'S007']; s.stars = 3; s.best.messages = Math.max(s.best.messages ?? 0, 3); s.phase = 'done'; s.step = 'S007'; persist(); emit(); },
  };
}
