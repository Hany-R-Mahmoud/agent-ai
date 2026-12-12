import { fetchJson } from './chapter.js';

export const loadCatalog = () => fetchJson('data/chapters.json');

export async function loadSummaries(catalog, previous = {}) {
  return Object.fromEntries(await Promise.all(catalog.chapters.filter((entry) => entry.built).map(async (entry) => {
    const summary = previous[entry.id] ?? await fetchJson(`${entry.dataFolder}summary.json`).catch(() => null);
    return [entry.id, summary];
  })));
}

function counts(id, summaries, book) {
  const required = summaries[id]?.requiredSteps;
  if (!Array.isArray(required)) return null;
  const done = new Set(book.chapters[id]?.done);
  const completedSteps = required.filter((step) => done.has(step)).length;
  return { done: completedSteps === required.length, completedSteps, requiredSteps: required.length };
}

export function chapterStatus(entry, catalog, summaries, book) {
  const empty = { done: false, completedSteps: 0, requiredSteps: 0 };
  if (!entry.built) return { ...empty, open: false, unavailable: false };
  const status = counts(entry.id, summaries, book);
  const predecessor = catalog.chapters.find((item) => item.number === entry.number - 1);
  const prior = predecessor?.built ? counts(predecessor.id, summaries, book) : null;
  const eligible = entry.number === 1 || status?.done || prior?.done || (entry.id === 'ch2' && Object.hasOwn(book.chapters, 'ch2'));
  return {
    ...status ?? empty,
    open: Boolean(status && eligible),
    unavailable: !status || Boolean(!eligible && predecessor?.built && !prior),
  };
}
