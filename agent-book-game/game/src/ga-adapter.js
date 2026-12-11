// window.__GA__ (Game API v1) for the current step: one read step or one challenge. No loss state; exactly one idle action.
const BEAT = { title: 'opening', read: 'opening', bench: 'bench', ruling: 'ruling', done: 'closing' };

export function installGA(game) {
  const params = new URLSearchParams(location.search);
  const jsonState = () => JSON.parse(JSON.stringify(game.state));
  const idOf = (a) => (typeof a === 'string' ? a : a?.id);
  const api = {
    version: 1,
    withoutNotifications: (run) => game.withoutNotifications(run),
    reset(seed) {
      const want = Number.isInteger(seed) ? seed : Number(params.get('seed')) || 1;
      game.reset(want, params.get('step'));
    },
    state: jsonState,
    // A read step (?step=S001) is won at Done, from the key points or the last page; the greybox then walks on to the bench.
    status: () => (game.state.phase === 'done' || (params.get('step') === 'S001' && game.state.done.includes('S001')) ? 'won' : 'playing'),
    legalActions: () => game.legal().map((a) => ({ id: a.id, label: a.label ?? a.id, type: a.id.split(':')[0], ...(a.idle ? { idle: true } : {}) })),
    step: (a) => game.act(idOf(a)),
    progress: () => ({ title: 0, read: 0.1, bench: 0.3 + (0.2 * game.state.caseIdx) / game.state.nCases, ruling: 0.5, done: 1 })[game.state.phase],
    snapshot: () => game.snapshot(),
    restore: (snap) => game.restore(snap),
    actionTags: (a) => game.tags(idOf(a)),
    phase: () => BEAT[game.state.phase],
  };
  window.__GA__ = api;
  api.reset();
  // Builder-only test hook (?hook=1): jump straight to a step and finish the greybox.
  if (params.get('hook') === '1') {
    window.__abg = {
      jump: (step) => game.reset(game.state.seed, step),
      finishAll: () => game.finishAll(),
      state: jsonState,
    };
  }
}
