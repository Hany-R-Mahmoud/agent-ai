// Offline cache registration and the Update notice. A new worker only waits; nothing changes until the player taps Update.
// The notice sits on <body> (outside #app, which re-renders). It never reads or writes the save.
import { h } from './dom.js';
import { t } from '../i18n.js';

// Shows the notice once (a small mint button over the top bar's free space; icon only on a phone); `onTap` runs when the player taps it.
export function showUpdate(onTap) {
  if (document.querySelector('.upd')) return;
  document.body.append(h('div.upd', { role: 'status' }, h('button.updbtn', { type: 'button', onclick: (e) => { e.currentTarget.disabled = true; onTap(); } }, h('span', { 'aria-hidden': 'true' }, '↻'), h('span.updtx', null, t('update.ready')))));
}

function offer(waiting) {
  showUpdate(() => {
    let done = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { // the new worker took over: reload once
      if (done) return;
      done = true;
      location.reload();
    });
    waiting.postMessage({ type: 'skip' });
  });
}

// Registers sw.js over http(s) only; scratch runs (?hook=1, ?step=) skip it so their cache never outlives them.
export function registerOffline() {
  const q = new URLSearchParams(location.search);
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol) || q.has('hook') || q.has('step')) return;
  const start = () => navigator.serviceWorker.register('sw.js').then((reg) => {
    const check = () => { if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting); }; // no controller = first install: nothing to update
    check();
    reg.addEventListener('updatefound', () => {
      const next = reg.installing;
      next?.addEventListener('statechange', () => { if (next.state === 'installed') check(); });
    });
  }).catch(() => {}); // the game plays online without the worker
  // the 7 MB precache waits for the page load and an idle moment, so it never competes with boot
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(start) : setTimeout(start, 2000));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}
