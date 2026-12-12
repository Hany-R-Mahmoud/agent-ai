import { t } from '../i18n.js';
import { h } from './dom.js';

export function mountHall(root, { catalog, statuses, issue, onEnter, onTransfer, onCredits, onRecover, focusChapter }) {
  const heading = h('h1#book-hall-title', { tabindex: -1 }, t('hall.title'));
  const list = h('ol.book-hall-list', { role: 'list' });
  // Owner art only once it is in the catalog (U26): a missing file must never be requested.
  if (catalog.hallArt) list.style.backgroundImage = `url("${catalog.hallArt}")`;
  const banner = h('div.book-hall-banner');
  const orderMessage = h('p#book-hall-order-message');
  const orderNotice = h('dialog.book-hall-order', { 'aria-labelledby': orderMessage.id }, orderMessage,
    h('div.book-hall-order-actions', null,
      h('button.pill', { type: 'button', 'data-hall-action': 'go' }, t('hall.goAnyway')),
      h('button.pill', { type: 'button', 'data-hall-action': 'back', autofocus: true }, t('hall.orderBack'))));
  const footer = h('footer.book-hall-footer', null,
    h('button.pill', { type: 'button', 'data-hall-action': 'transfer' }, t('hall.transfer')),
    h('button.pill', { type: 'button', 'data-hall-action': 'credits' }, t('hall.credits')));
  const hall = h('main.book-hall', { 'aria-labelledby': heading.id }, heading, banner, list, footer, orderNotice);
  const tiles = new Map();
  let pendingChapter;

  function update(nextStatuses, nextIssue) {
    statuses = nextStatuses;
    const active = hall.ownerDocument.activeElement;
    const chapter = active?.getAttribute('data-hall-chapter');
    const rows = catalog.chapters.map((entry) => {
      const status = nextStatuses[entry.id];
      const number = h('span.book-hall-number', null, t('hall.chapter', { n: entry.number }));
      const title = h('strong.book-hall-name', null, entry.title);
      const done = entry.built && status?.done;
      const retry = entry.built && status?.unavailable && !done;
      const actionable = entry.built && (done || retry || status?.open);
      let label = null;
      if (done) {
        label = h('span.book-hall-label', null, h('i.book-hall-check', { 'aria-hidden': 'true' }),
          t('hall.done', { done: status.completedSteps, total: status.requiredSteps }));
      } else if (retry) {
        label = h('span.book-hall-label', null, t('hall.retry'));
      } else if (actionable && status.completedSteps > 0) {
        label = h('span.book-hall-label', null, t('hall.inProgress', { done: status.completedSteps, total: status.requiredSteps }));
      } else if (!actionable) {
        label = h('span.book-hall-label', null, h('i.book-hall-lock', { 'aria-hidden': 'true' }),
          t('hall.comingLater'));
      }
      const tile = actionable
        ? h('button.book-hall-tile', { type: 'button', 'data-hall-chapter': entry.id }, number, title, label)
        : h('div.book-hall-tile', null, number, title, label);
      if (actionable) tiles.set(entry.id, tile);
      return h('li', null, tile);
    });
    list.replaceChildren(...rows);
    banner.hidden = !nextIssue;
    banner.replaceChildren();
    if (nextIssue) banner.append(h('p', { role: 'status' }, t(`save.recover.${nextIssue}`)));
    if (nextIssue === 'corrupt') {
      banner.append(h('button.pill', { type: 'button', 'data-hall-action': 'recover' }, t('save.recover.start')));
    }
    if (chapter && !active.isConnected) (tiles.get(chapter) ?? heading).focus();
    if (active?.getAttribute('data-hall-action') === 'recover' && !active.isConnected) {
      (banner.querySelector('button') ?? heading).focus();
    }
  }

  function click(event) {
    const button = event.target.closest('button');
    if (!button || !hall.contains(button)) return;
    const chapter = button.getAttribute('data-hall-chapter');
    const action = button.getAttribute('data-hall-action');
    if (chapter) {
      const status = statuses[chapter];
      if (status?.outOfOrder) {
        pendingChapter = chapter;
        orderMessage.textContent = t('hall.orderNotice', { n: status.earlierChapter });
        orderNotice.showModal();
      } else {
        onEnter(chapter);
      }
    }
    if (action === 'back' || action === 'go') {
      orderNotice.close();
      (tiles.get(pendingChapter) ?? heading).focus();
      if (action === 'go') onEnter(pendingChapter);
    }
    if (action === 'transfer') onTransfer();
    if (action === 'credits') onCredits();
    if (action === 'recover' && window.confirm(t('save.recover.confirm'))) onRecover();
  }

  function render(nextStatuses, nextIssue) {
    tiles.clear();
    update(nextStatuses, nextIssue);
  }

  render(statuses, issue);
  root.append(hall);
  hall.addEventListener('click', click);
  (tiles.get(focusChapter) ?? heading).focus();
  return {
    update: render,
    destroy() {
      hall.removeEventListener('click', click);
      hall.remove();
    },
  };
}
