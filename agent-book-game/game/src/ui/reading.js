// Greybox reading sheet: S001 as a leaflet, paged by whole blocks. Spec 1 builds the full pager (sentence splits, footnotes, frames).
import { h, html } from './dom.js';
import { t } from '../i18n.js';

export function readingSheet(game, unit, { room, onClose }) {
  // A figure gets an explicit size from the measured page box (an unloaded image has no height to measure).
  const box = { w: 400, h: 400 };
  const blockNode = (b) => {
    if (b.kind !== 'figure') return html('p.block', null, b.html);
    const k = Math.min(box.w / b.w, box.h / b.h);
    const img = h('img', { src: b.src, alt: b.alt, width: b.w, height: b.h });
    img.style.width = `${Math.floor(b.w * k)}px`;
    img.style.height = `${Math.floor(b.h * k)}px`;
    return h('figure.fig', null, img, h('figcaption', null, b.caption));
  };
  const sheet = h('article.sheet', { 'aria-label': t('read.leaflet', { step: 'S001', room }) });
  const head = h('header', null, h('span.leaf', null, t('read.leaflet', { step: 'S001', room })), h('button.close', { type: 'button', 'aria-label': t('read.close'), onclick: onClose }, '×'));
  const page = h('section.page');
  const controls = h('footer.controls');
  sheet.append(head, page, controls);
  let pages = [[0, unit.blocks.length]]; // [from, to) block ranges

  const title = () => h('h2', null, unit.heading);

  function paint() {
    const s = game.state;
    const [from, to] = pages[Math.min(s.page, pages.length - 1)];
    page.replaceChildren(...(s.page === 0 ? [title()] : []), ...unit.blocks.slice(from, to).map(blockNode));
    const last = s.page >= pages.length - 1;
    controls.replaceChildren(
      h('button.tab.back', { type: 'button', 'data-ga-action': s.page > 0 ? 'back' : null, 'aria-disabled': s.page > 0 ? null : 'true' }, t('read.back')),
      h('div.count', null, h('span.ticks', { 'aria-hidden': 'true' }, ...pages.map((_, i) => h(`i${i === s.page ? '.on' : ''}`))), h('span', null, t('read.page', { n: s.page + 1, total: pages.length }))),
      h('button.tab.next', { type: 'button', 'data-ga-action': last ? 'done' : 'next' }, t(last ? 'read.done' : 'read.next')));
  }

  // Greedy: pack whole blocks into the measured page box. A block taller than a page sits alone.
  function layout() {
    if (!sheet.isConnected) return;
    const probe = h('section.page.probe');
    sheet.append(probe);
    const max = page.clientHeight;
    const cs = getComputedStyle(page);
    box.w = page.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    box.h = max - parseFloat(cs.paddingTop) - 60; // room for the caption
    const out = [];
    let i = 0;
    while (i < unit.blocks.length) {
      const from = i;
      probe.replaceChildren(...(out.length === 0 ? [title()] : []), blockNode(unit.blocks[i]));
      i += 1; // at least one block per page
      while (i < unit.blocks.length) {
        const n = blockNode(unit.blocks[i]);
        probe.append(n);
        if (probe.scrollHeight > max) {
          n.remove();
          break;
        }
        i += 1;
      }
      out.push([from, i]);
    }
    probe.remove();
    pages = out;
    game.setPages(pages.length);
    paint();
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(layout);
  }

  let x0 = null;
  page.addEventListener('pointerdown', (e) => { x0 = [e.clientX, e.clientY]; });
  page.addEventListener('pointerup', (e) => {
    if (!x0) return;
    const dx = e.clientX - x0[0];
    const dy = e.clientY - x0[1];
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dy) < 40) game.act(dx < 0 ? 'next' : 'back');
  });

  paint();
  return { el: sheet, layout };
}
