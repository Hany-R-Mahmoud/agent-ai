// S007 messages bench: connect ribbons to hooks, pin faulty slips, drag a misplaced slip, pull the lever.
// Every control carries data-ga-action for the action it triggers right now (tap-pick, then tap-drop); drags are wired in app.js.
import { h } from '../dom.js';
import { t } from '../../i18n.js';
import { strip } from '../strip.js';

const TONE = { system: 'sys', user: 'usr', assistant: 'ast', tool: 'tol' };
const NS = 'http://www.w3.org/2000/svg';

export function messagesDesk(game) {
  const s = game.state;
  const c = s.case;
  const held = s.held;
  const order = s.build.order;
  const pinned = new Set(s.build.pins);
  const len = order.length;
  const dropOf = (q) => {
    if (held?.kind !== 'slip') return null;
    const to = q > held.pos ? q - 1 : q;
    return to === held.pos ? null : `move:${held.pos}:${to}`;
  };

  const items = order.map((orig, pos) => {
    const m = c.messages[orig];
    const wire = s.build.wires[orig] ?? m.tool_call_id;
    const drop = dropOf(pos);
    const head = [
      h('button.grab', { type: 'button', 'data-ga-action': held ? null : `pick:slip:${pos}`, 'data-drag': `slip:${pos}`, 'aria-label': `${m.role} · ${t('bench.slip', { n: pos + 1 })}` }, m.role),
      h('button.pinbtn', { type: 'button', 'data-ga-action': `pin:${pos}`, 'aria-pressed': pinned.has(orig), 'aria-label': `${t(pinned.has(orig) ? 'bench.unpin' : 'bench.pin')} · ${t('bench.slip', { n: pos + 1 })}` }, h('span.pinicon')),
    ];
    let body;
    if (m.role === 'assistant' && m.tool_calls) {
      body = [
        h('code.meta', null, t('bench.calls', { n: m.tool_calls.length })),
        h('div.calls', null, ...m.tool_calls.map((call) => h('div.call', null,
          h('code.nm', null, call.name), h('code.id', null, call.id),
          h('button.hook', { type: 'button', 'data-hook': call.id, 'data-drop': `hook:${call.id}`, 'data-ga-action': held?.kind === 'ribbon' ? `wire:${held.tool}:${call.id}` : null, 'aria-label': t('bench.hook', { id: call.id }) }, h('span.knob'))))),
      ];
    } else if (m.role === 'tool') {
      body = [
        h('code.txt', null, m.content),
        h('code.rid', null, t('bench.rid', { id: wire })),
        h('button.ribbon', { type: 'button', 'data-tool': orig, 'data-drag': `ribbon:${orig}`, 'data-ga-action': held ? null : `pick:ribbon:${orig}`, 'data-held': held?.kind === 'ribbon' && held.tool === orig ? '1' : null, 'aria-label': t('bench.ribbon', { role: t('bench.slip', { n: pos + 1 }) }) }, h('span.knob')),
      ];
    } else body = [h('span.txt', null, m.content ?? '')];
    return {
      tone: TONE[m.role], pinned: pinned.has(orig), head, body,
      attrs: { 'data-drop': `slip:${pos}`, ...(drop ? { 'data-ga-action': drop, 'data-live': '1', role: 'button', tabindex: 0 } : {}), ...(held?.kind === 'slip' && held.pos === pos ? { 'data-held': '1' } : {}) },
    };
  });

  const endAct = held?.kind === 'slip' ? dropOf(len) : `pin:${len}`;
  const end = (cls) => h(`button.endspot${cls}`, { type: 'button', 'data-drop': `slip:${len}`, 'data-ga-action': endAct, 'aria-pressed': pinned.has(-1) }, h('span.pinicon'), t('bench.end'));
  const tail = [end('')];

  const heldHint = held ? h('p.hint.held', null, t(`bench.held.${held.kind}`), h('button.putdown', { type: 'button', 'data-ga-action': 'cancel' }, t('bench.cancel'))) : h('p.hint', null, t('bench.hint'));
  return h('section.desk', { 'aria-label': t('bench.customer') },
    strip({ items, tail }),
    heldHint,
    end('.alt'),
    h('button.lever', { type: 'button', 'data-ga-action': 'send' },
      h('span.lever-art', { 'aria-hidden': 'true' }, h('span.slot-line'), h('span.ball')),
      h('span.lbl', null, t('bench.send'))));
}

const path = (svg, d, ink, w) => {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', ink);
  p.setAttribute('stroke-width', w);
  p.setAttribute('stroke-linecap', 'round');
  svg.append(p);
};
const dot = (svg, x, y, r, fill) => {
  const d = document.createElementNS(NS, 'circle');
  Object.entries({ cx: x, cy: y, r, fill, stroke: '#2e3532', 'stroke-width': 1.5 }).forEach(([k, v]) => d.setAttribute(k, v));
  svg.append(d);
};

// Ribbons are drawn from the live DOM positions so the strip can hold any number of slips.
export function drawRibbons(desk, game) {
  const cap = desk.querySelector('.capsule');
  if (!cap) return;
  cap.querySelector('svg.over')?.remove();
  const box = cap.getBoundingClientRect();
  const phone = matchMedia('(max-width: 600px)').matches;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'over');
  svg.setAttribute('width', box.width);
  svg.setAttribute('height', box.height);
  svg.setAttribute('aria-hidden', 'true');
  const mid = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
  };
  const s = game.state;
  for (const rb of cap.querySelectorAll('button.ribbon')) {
    const tool = +rb.dataset.tool;
    const id = s.build.wires[tool] ?? s.case.messages[tool].tool_call_id;
    const hook = [...cap.querySelectorAll('[data-hook]')].find((e) => e.dataset.hook === id);
    const [x1, y1] = mid(rb);
    if (hook) {
      const [x2, y2] = mid(hook);
      const d = phone ? `M${x1} ${y1} C${x1 + 40} ${y1},${x2 + 40} ${y2},${x2} ${y2}` : `M${x1} ${y1} C${x1} ${y1 + 50 + Math.abs(x1 - x2) * 0.1},${x2} ${y2 + 50 + Math.abs(x1 - x2) * 0.1},${x2} ${y2}`;
      path(svg, d, '#2e3532', 8);
      path(svg, d, '#9e3b2b', 5);
      dot(svg, x2, y2, 5, '#e8c273');
    } else {
      const d = phone ? `M${x1} ${y1} C${x1 + 14} ${y1},${x1 + 20} ${y1 + 6},${x1 + 22} ${y1 + 14}` : `M${x1} ${y1} C${x1} ${y1 + 12},${x1 + 6} ${y1 + 18},${x1 + 6} ${y1 + 26}`;
      path(svg, d, '#2e3532', 8);
      path(svg, d, '#9e3b2b', 5);
    }
    dot(svg, x1, y1, 5, '#e8c273');
  }
  cap.append(svg);
}
