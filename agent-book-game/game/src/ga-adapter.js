// window.__GA__ (Game API v1) for the current step: one read step or one challenge. No loss state; exactly one idle action.
const BEAT = { title: 'opening', read: 'opening', bench: 'bench', ruling: 'ruling', lab: 'closing', soon: 'closing' };

export function installGA(game) {
  const params = new URLSearchParams(location.search);
  const jsonState = () => JSON.parse(JSON.stringify(game.state));
  const idOf = (a) => (typeof a === 'string' ? a : a?.id);
  const api = {
    version: 1,
    withoutNotifications: (run) => game.withoutNotifications(run),
    // ?step=<id> starts on that step (any step, open or not) and the run ends when it is done
    reset(seed) {
      const want = Number.isInteger(seed) ? seed : Number(params.get('seed')) || 1;
      // no ?step= and no builder ?hook=1: one bench picked by seed, so an agent episode ends and replays the same every time
      game.reset(want, params.get('step') || (params.get('hook') === '1' ? null : game.episodeStep(want)));
    },
    state: jsonState,
    // won when the current step is done in this run: a `?step=` run stops there; a full run walks on to the next step.
    // A finished step reopened for review is still being played, so `done` alone does not count.
    status: () => (game.state.finished || (game.state.done.includes(game.state.step) && !game.state.review) ? 'won' : 'playing'),
    legalActions: () => game.legal().map((a) => ({ id: a.id, label: a.label ?? a.id, type: a.id.split(':')[0], ...(a.idle ? { idle: true } : {}) })),
    step: (a) => game.act(idOf(a)),
    progress: () => {
      const s = game.state;
      return s.phase === 'title' ? 0 : s.finished ? 1 : Math.min(0.95, (game.chapter.steps.findIndex((x) => x.step === s.step) + (s.phase === 'ruling' ? 0.6 : 0.2)) / game.chapter.steps.length);
    },
    snapshot: () => game.snapshot(),
    restore: (snap) => game.restore(snap),
    actionTags: (a) => game.tags(idOf(a)),
    phase: () => BEAT[game.state.phase],
  };
  window.__GA__ = api;
  if (params.get('step')) api.reset(); // a plain load keeps the game createGame() resumed from the save
  // Builder-only test hook (?hook=1): jump to any step, finish all 83 in order, read the state. Both work on an in-memory copy of the save.
  if (params.get('hook') === '1') {
    window.__abg = { jump: (step) => game.jump(step), finishAll: () => game.finishAll(), state: jsonState };
  }
  // ga verify needs every legal action, idle included, to have a clickable [data-ga-action]. The game has no Wait button: a 1 px control, invisible and outside the tab order, stands for it.
  const idle = document.createElement('button');
  idle.type = 'button';
  idle.tabIndex = -1;
  idle.setAttribute('aria-hidden', 'true');
  idle.dataset.gaAction = 'idle';
  Object.assign(idle.style, { position: 'fixed', left: '0', bottom: '0', width: '1px', height: '1px', padding: '0', border: '0', opacity: '0', zIndex: '1' });
  idle.addEventListener('click', () => game.act('idle'));
  document.body.append(idle);
  // The title screen otherwise holds still (ga verify render wants motion within 1.5 s): its button takes the halo pulse the bench "target" knob already uses (box-shadow only, so the click target never moves). shortcut: inline style, move to style.css (app.js owner) when it can.
  const app = document.getElementById('app');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const pulse = () => { const go = app.querySelector('.title .go'); if (go && motion.matches) go.style.animation = 'target-pulse 1s ease-in-out infinite'; };
  new MutationObserver(pulse).observe(app, { childList: true });
  pulse();
}
