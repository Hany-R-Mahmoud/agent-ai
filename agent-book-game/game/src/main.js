import { createGame } from './game.js';
import { setStrings, t } from './i18n.js';
import { bookSaveIssue, chapterStore, onBookSaveChange, readBookSave, writeBookSave } from './save.js';
import { mount, loadNotes } from './ui/app.js';
import { installGA } from './ga-adapter.js';
import { fetchJson, loadChapter } from './seq/chapter.js';
import { chapterStatus, loadCatalog, loadSummaries } from './seq/world.js';
import { plugins } from './ui/benches/index.js';
import { registerOffline } from './ui/update-notice.js';
import { h } from './ui/dom.js';
import { mountHall } from './ui/hall.js';
import { roomOpening } from './ui/room-open.js';
import { creditsView } from './ui/credits.js';
import { progressUi } from './ui/progress-view.js';
import { loadQuestions } from './ui/question.js';
import { loadLabStars } from './ui/lab-card.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const direct = ['chapter', 'step', 'seed', 'hook', 'fast'].some((key) => params.has(key));
const loaded = new Map();
let catalog;
let summaries = {};
let hall;
let busy = false;

async function loadGame(entry) {
  const base = entry.dataFolder;
  if (!loaded.has(entry.id)) {
    const load = (async () => {
      const chapter = await loadChapter(base);
      const families = [...new Set(chapter.steps.map((step) => step.family).filter((family) => Object.hasOwn(plugins, family)))];
      const [cases, questions, labs] = await Promise.all([
        Promise.all(families.map(async (family) => [family, await chapter.cases(family)])),
        loadQuestions(base),
        fetchJson(`${base}labs.json`).then((file) => file.labs),
      ]);
      return { chapter, cases: Object.fromEntries(cases), questions, labs };
    })();
    load.catch(() => loaded.delete(entry.id));
    loaded.set(entry.id, load);
  }
  const [data, notes, labStars] = await Promise.all([
    loaded.get(entry.id), loadNotes(base).catch(() => ({})), loadLabStars(base).catch(() => ({})),
  ]);
  return { ...data, notes, labStars, store: chapterStore(entry.id) };
}

const statusOf = (entry, book) => chapterStatus(entry, catalog, summaries, book);

function hallState() {
  const book = readBookSave();
  return {
    statuses: Object.fromEntries(catalog.chapters.map((entry) => [entry.id, statusOf(entry, book)])),
    issue: bookSaveIssue(),
  };
}

function refreshHall() {
  if (!hall) return;
  const { statuses, issue } = hallState();
  hall.update(statuses, issue);
}

function leaveHall() {
  hall?.destroy();
  hall = null;
}

function showHall(focusChapter) {
  root.replaceChildren();
  hall = mountHall(root, {
    catalog, ...hallState(), focusChapter, onEnter: enterChapter,
    onCredits: () => {
      if (busy) return;
      leaveHall();
      const page = creditsView({ onClose: () => {
        showHall();
        root.querySelector('[data-hall-action="credits"]')?.focus();
      } });
      root.append(page.el);
      page.focus();
    },
    onTransfer: () => {
      if (busy) return;
      leaveHall();
      const host = h('article.sheet', { 'aria-labelledby': 'transfer-title' });
      const back = h('button.pill', { type: 'button', onclick: () => {
        showHall();
        root.querySelector('[data-hall-action="transfer"]')?.focus();
      } }, t('index.back'));
      host.append(h('header', null, h('h2#transfer-title', null, t('hall.transfer')), back));
      host.append(progressUi(null, host).actions);
      root.append(h('main.screen', null, host));
      back.focus();
    },
    onRecover: () => {
      if (busy) return;
      readBookSave();
      if (bookSaveIssue() === 'corrupt') {
        writeBookSave((book) => book, { replaceCorrupt: true });
        refreshHall();
      }
    },
  });
}

async function enterChapter(id) {
  const entry = catalog.chapters.find((item) => item.id === id);
  if (busy || !entry?.built || !hall) return;
  busy = true;
  root.querySelector('.book-entry-error')?.remove();
  try {
    if (statusOf(entry, readBookSave()).unavailable) {
      summaries = await loadSummaries(catalog, summaries);
      refreshHall();
    }
    if (!statusOf(entry, readBookSave()).open) return;
    const data = await loadGame(entry);
    if (!hall || !statusOf(entry, readBookSave()).open) {
      refreshHall();
      return;
    }
    const firstRoom = data.chapter.rooms[0];
    const art = entry.openingArt?.replace(/^art\//, '');
    const sameOpening = art === firstRoom.art;
    const area = sameOpening ? firstRoom : {
      id: entry.id, art, title: entry.title, count: data.chapter.steps.length, placeholder: !art || firstRoom.placeholder,
      text: `${data.chapter.steps.length} steps in this chapter`,
    };
    const opening = roomOpening(data.chapter, area, () => {
      const game = createGame(data);
      if (sameOpening) game.markRoomOpened(firstRoom.id);
      game.startChapter();
      const unmount = mount(root, game, { ...data, onHall: () => {
        unmount();
        game.destroy();
        showHall(id);
      } });
    }, { focusHeading: true });
    leaveHall();
    root.replaceChildren(h('main.screen', null, opening.el));
    opening.focus();
  } catch (error) {
    const notice = h('p.book-entry-error', { role: 'alert' }, 'Could not load this chapter. Select it again to retry.');
    root.querySelector('.book-hall')?.prepend(notice);
    console.error(error);
  } finally {
    busy = false;
  }
}

try {
  const [strings, bookCatalog] = await Promise.all([fetchJson('i18n/en.json'), loadCatalog()]);
  setStrings(strings);
  catalog = bookCatalog;
  if (direct) {
    const entry = catalog.chapters.find((item) => item.id === (params.get('chapter') ?? 'ch2') && item.built);
    if (!entry) throw new Error('Chapter unavailable');
    const data = await loadGame(entry);
    const game = createGame({ ...data, sandboxed: true });
    mount(root, game, data);
    installGA(game, params);
  } else {
    summaries = await loadSummaries(catalog);
    showHall();
    onBookSaveChange(refreshHall);
  }
  registerOffline();
} catch (error) {
  root.replaceChildren(h('p', { role: 'alert' }, 'Could not load the book. Reload to retry.'));
  console.error(error);
}
