// Screens: title, the room (hatch, desk, order rail), the leaflet sheet, the ruling slip, the finish slip.
import { h, html } from './dom.js';
import { t } from '../i18n.js';
import { RAIL, LAMPS } from '../game.js';
import { messagesDesk, drawRibbons } from './benches/messages.js';
import { readingSheet } from './reading.js';

// Owner art, shown as delivered (decorative: the title and the Clerk's lines say what is on screen).
const art = (file, width, height, cls) => h(`img.${cls}`, { src: `art/${file}`, width, height, alt: '' });
const phoneMq = matchMedia('(max-width: 600px)');
// Key points built by tools/build-data.mjs: {units:{<unit id>:{lines, points}}, rules:{<K id>:{points}}}. A missing file leaves the full text.
const kp = await fetch('data/ch2/key-points.json').then((r) => r.json()).catch(() => ({ units: {}, rules: {} }));

export function mount(root, game, data) {
  let sheetOpen = true;
  let reader = null;
  let lastPhase = null;
  let jumpLine = null; // the book line of the bullet just tapped; the pager opens on the page holding it
  let bookOpen = false; // ruling: book lines shown instead of the key points
  let openRules = new Set(); // ruling: further rules whose bullets are open

  function render() {
    const s = game.state;
    if (s.phase !== lastPhase) {
      sheetOpen = true;
      bookOpen = false;
      openRules = new Set();
    }
    lastPhase = s.phase;
    reader = null;
    root.replaceChildren(s.phase === 'title' ? titleView() : roomView(s));
    reader?.layout();
    const desk = root.querySelector('.desk');
    if (desk && s.case && (s.phase === 'bench' || s.phase === 'ruling')) drawRibbons(desk, game);
    (root.querySelector('.sheet .pt') ?? root.querySelector('.sheet .tab.next'))?.focus({ preventScroll: true });
  }

  function titleView() {
    return h('main.screen.title', { 'data-ga-world': '', 'data-ga-art-stage': '' },
      h('picture', null, h('source', { media: '(max-width: 600px)', srcset: 'art/key-art-tall.webp', width: 1080, height: 1920 }), art('key-art.webp', 1600, 1200, 'key')),
      h('section.plate', null,
        h('span.eyebrow', null, t('title.eyebrow')), h('h1', null, t('title.name')),
        h('div.lampline', { 'aria-hidden': 'true' }, ...[0, 1, 2].map(() => h('div.lamp'))),
        h('button.go', { type: 'button', 'data-primary': '', 'data-ga-action': 'start' }, t('title.go'))));
  }

  function hatch(s) {
    const bench = s.phase === 'bench' || s.phase === 'ruling';
    const c = s.case;
    const ask = c ? c.ask.split(/(?<=[.?!]) /)[0] : '';
    const nodes = [
      h('div.window', null, art('cast-clerk.webp', 900, 1200, 'clerk')),
      h('div.sill', null, h('div.pile')),
    ];
    if (bench) {
      nodes.push(
        h('div.ticket', null, h('small', null, t('bench.customer')), ask, c.synthetic || c.Note ? h('span.eg', null, t('example.data')) : null),
        h('div.pipe'), h('div.tube', null, h(`div.lamp${s.phase === 'ruling' && s.result.ok ? '' : '.dark'}`)),
        h('span.lampcap.l1', null, t('bench.tube')), h('span.lampcap.l2', null, t('bench.lamps')),
        h('div.lamps', { role: 'img', 'aria-label': `${t('bench.lamps')} ${s.lamps} / ${LAMPS}` }, ...Array.from({ length: LAMPS }, (_, i) => h(`div.lamp${i < s.lamps ? '' : '.dark'}`))),
        s.cold ? h('span.coldmark', null, t('bench.cold')) : null);
    }
    nodes.push(h('div.hallmap', { 'aria-hidden': 'true' }, h('span', null, t('bench.hall')), ...Array.from({ length: 8 }, (_, i) => h(`div.lamp.dark${i === 0 ? '.here' : ''}`))));
    return h('section.hatch', { 'aria-label': t('title.name') }, ...nodes);
  }

  function rail(s) {
    const next = s.phase === 'read' ? 'S001' : s.phase === 'done' ? 'S006' : 'S007';
    const state = (id) => (s.done.includes(id) ? 'done' : id === next ? 'next' : 'later');
    const doneN = RAIL.filter(([id]) => state(id) === 'done').length;
    let rest = RAIL.filter(([id]) => state(id) !== 'done');
    if (phoneMq.matches) rest = rest.slice(0, doneN ? 6 : 7);
    const tag = ([id, k]) => h(`div.tag.${state(id)}${k === 'L' ? '.lab' : ''}`, { 'aria-label': `${id} ${t(`rail.${state(id)}`)}` }, h('b', null, t(`rail.${k.toLowerCase()}`)), id);
    return h('nav.rail', { 'aria-label': t('rail.label') },
      h('span.skipnote', null, t('rail.skip')),
      doneN && phoneMq.matches ? h('div.tag.grp.done', null, h('b', null, `✓ ${doneN}`), t('rail.done')) : null,
      ...(phoneMq.matches ? rest : RAIL).map(tag));
  }

  function roomView(s) {
    const room = h('div.room', null,
      h('header.bar', null, h('h1', null, t('title.name')), h('span.where', null, t(s.step === 'S001' ? 'room.entry' : 'room.api'))),
      hatch(s),
      s.phase === 'bench' || s.phase === 'ruling' ? messagesDesk(game) : h('section.desk', null, h('div.capsule.empty'), !sheetOpen && s.phase === 'read' ? h('button.openleaf', { type: 'button', onclick: () => { sheetOpen = true; render(); } }, t('read.open', { step: 'S001' })) : null),
      rail(s));
    const main = h('main.screen.bench', { 'data-ga-world': '', 'data-ga-art-stage': '' }, room);
    let overlay = null;
    if (s.phase === 'read' && sheetOpen) {
      reader = readingSheet(game, data.s001, { room: t('room.entry'), points: kp.units[data.s001.id]?.points, jump: jumpLine, onClose: () => { sheetOpen = false; render(); } });
      jumpLine = null;
      overlay = reader.el;
    } else if (s.phase === 'ruling') overlay = rulingSheet(s);
    else if (s.phase === 'done') overlay = doneSheet(s);
    if (overlay) {
      room.inert = true;
      main.append(h('div.dim'), overlay);
    }
    if (!s.saved) main.append(h('p.notsaved', { role: 'status' }, t('save.failed')));
    return main;
  }

  function effectText(s, d) {
    const len = s.case.messages.length;
    const where = d.index < len ? t('bench.slip', { n: d.index + 1 }) : t('bench.end');
    return t(`effect.${d.defect}`, { where, call: d.call, id: d.id, shows: d.shows });
  }

  function rulingSheet(s) {
    const r = s.result;
    const len = s.case.messages.length;
    const heldPos = s.build.pins.map((o) => (o === -1 ? len : s.build.order.indexOf(o)));
    const left = new Set(r.left.map((d) => d.index));
    const effects = [
      ...r.consequence.map((d) => effectText(s, d)),
      ...heldPos.filter((p) => !left.has(p)).map((p) => (p === len ? t('effect.heldEnd') : t('effect.held', { where: t('bench.slip', { n: p + 1 }) }))),
    ];
    if (!effects.length) effects.push(t('effect.clean'));
    const more = s.caseIdx + 1 < s.nCases;
    const lineLabel = (l) => (l.from === l.to ? t('ruling.lineOne', { from: l.from }) : t('ruling.lines', { from: l.from, to: l.to }));
    const items = r.ruling.items;
    const bullets = (it) => (kp.rules[it.id]?.points ?? [{ text: it.statement }]).map((p) => h('li', null, p.text));
    // the first rule shows its key points; each further rule is a collapsed row
    const fold = (it) => {
      const open = openRules.has(it.id);
      const list = h('ul.rpoints', { id: `rp-${it.id}`, hidden: !open }, ...bullets(it));
      const row = h('button.rulerow', { type: 'button', 'aria-expanded': String(open), 'aria-controls': `rp-${it.id}`, onclick: () => {
        const on = list.hidden;
        list.hidden = !on;
        row.setAttribute('aria-expanded', String(on));
        if (on) openRules.add(it.id); else openRules.delete(it.id);
      } }, t('ruling.rule', { id: it.id }));
      return h('div.fold', null, row, list);
    };
    const rules = h('section.rules', { hidden: bookOpen },
      h('article.rule', null, h('h3', null, t('ruling.rule', { id: items[0].id })), h('ul.rpoints', null, ...bullets(items[0]))),
      ...items.slice(1).map(fold));
    // the book lines, exactly as the ruling showed them before key points came first
    const book = h('section.book', { hidden: !bookOpen }, ...items.map((it) => h('article.rule', null,
      h('h3', null, t('ruling.rule', { id: it.id })), h('p.statement', null, it.statement),
      ...it.lines.map((l) => h('div.bookline', null, h('small', null, lineLabel(l)), l.kind === 'code' ? h('pre', null, l.text) : html('p', null, l.html))))));
    const bookBtn = h('button.tab.back', { type: 'button', 'aria-label': t('ruling.bookAria'), 'aria-pressed': String(bookOpen), onclick: () => {
      bookOpen = !bookOpen;
      rules.hidden = bookOpen;
      book.hidden = !bookOpen;
      bookBtn.setAttribute('aria-pressed', String(bookOpen));
      (bookOpen ? book : rules).scrollIntoView({ block: 'start' });
    } }, t('ruling.book'));
    return h('article.sheet.ruling', { 'aria-label': t('ruling.title') },
      h('header', null, h('span.leaf', null, t('ruling.title'))),
      h('section.page', null,
        h('h2', null, t(r.ok ? 'ruling.right' : 'ruling.wrong')),
        h('p.verdict', null, r.ok ? t('ruling.stars', { n: r.stars }) : `${t('ruling.burn')} ${t('ruling.cold')}`, r.ruling.example ? h('span.eg', null, t('example.data')) : null),
        h('ul.effects', null, ...effects.map((e) => h('li', null, e))),
        rules, book),
      h('footer.controls', null, bookBtn, h('button.tab.next.wide', { type: 'button', 'data-ga-action': 'continue' }, t(!r.ok ? 'ruling.retry' : more ? 'ruling.next' : 'ruling.finish'))));
  }

  function doneSheet(s) {
    return h('article.sheet.ruling.compact', { 'aria-label': t('done.title') },
      h('header', null, h('span.leaf', null, t('done.title'))),
      h('section.page', null, h('h2', null, t('done.title')), h('p.verdict', null, t('done.stars', { n: s.stars })), h('p.block', null, t('done.next')), h('p.block.note', null, t('done.skip'))));
  }

  const fast = new URLSearchParams(location.search).get('fast') === '1';
  let stamping = false;
  function fileIt() {
    if (stamping) return;
    stamping = true;
    root.querySelector('.sheet')?.append(h('div.stamp', { 'aria-hidden': 'true' }, t('read.filed')));
    setTimeout(() => { stamping = false; game.act('done'); }, 700);
  }

  // ---- input: taps and clicks on data-ga-action, keys, and mouse/touch drags
  let dragging = null;
  let swallow = 0;
  root.addEventListener('click', (e) => {
    if (Date.now() < swallow) return;
    const el = e.target.closest('[data-ga-action]');
    if (!el || !el.dataset.gaAction) return;
    if (el.dataset.gaAction === 'done' && game.state.phase === 'read' && !fast) return fileIt(); // the stamp thuds first
    if (el.dataset.line) jumpLine = Number(el.dataset.line);
    if (!game.act(el.dataset.gaAction)) jumpLine = null;
  });
  document.addEventListener('keydown', (e) => {
    const s = game.state;
    if (e.key === 'Escape') {
      if (s.held) game.act('cancel');
      else if (s.phase === 'read' && sheetOpen) { sheetOpen = false; render(); }
    } else if (s.phase === 'read' && sheetOpen && s.view === 'full' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) game.act(e.key === 'ArrowRight' ? 'next' : 'back');
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.live) { e.preventDefault(); game.act(e.target.dataset.gaAction); }
  });
  const pairs = (src, dst) => {
    const [sk, sv] = src.split(':');
    const [dk, dv] = dst.split(':');
    if (sk === 'ribbon' && dk === 'hook') return [`pick:ribbon:${sv}`, `wire:${sv}:${dv}`];
    if (sk === 'slip' && dk === 'slip') {
      const p = +sv;
      const q = +dv;
      const to = q > p ? q - 1 : q;
      return to === p ? null : [`pick:slip:${p}`, `move:${p}:${to}`];
    }
    return null;
  };
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-drag]');
    if (el && game.state.phase === 'bench') dragging = { src: el.dataset.drag, x: e.clientX, y: e.clientY, moved: false, ghost: null };
  });
  document.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    if (!dragging.moved && Math.hypot(e.clientX - dragging.x, e.clientY - dragging.y) > 8) {
      dragging.moved = true;
      dragging.ghost = h('div.ghost', { 'aria-hidden': 'true' }, dragging.src.split(':')[0]);
      document.body.append(dragging.ghost);
      root.classList.add('dragging');
    }
    if (dragging.ghost) Object.assign(dragging.ghost.style, { left: `${e.clientX + 12}px`, top: `${e.clientY + 12}px` });
  });
  document.addEventListener('pointerup', (e) => {
    const d = dragging;
    dragging = null;
    if (!d?.moved) return;
    d.ghost.remove();
    root.classList.remove('dragging');
    swallow = Date.now() + 60;
    const dst = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]');
    const acts = dst && pairs(d.src, dst.dataset.drop);
    if (!acts) return;
    if (game.state.held) game.act('cancel');
    if (game.act(acts[0])) game.act(acts[1]);
  });
  addEventListener('resize', () => game.state.phase !== 'title' && render());

  game.subscribe(render);
  render();
}
