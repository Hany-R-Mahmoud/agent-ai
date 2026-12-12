import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const safePath = (path) => typeof path === 'string' &&
  path.split('/').every((part) => /^[\w-][\w.-]*$/.test(part));

export function validateCatalog(catalog) {
  if (!catalog || catalog.v !== 1 || (catalog.hallArt !== null && (!safePath(catalog.hallArt) || !catalog.hallArt.startsWith('art/'))) ||
      !Array.isArray(catalog.chapters) || !catalog.chapters.length) {
    throw new Error('Invalid chapter catalog');
  }
  const ids = new Set();
  for (const [index, entry] of catalog.chapters.entries()) {
    const number = index + 1;
    if (!entry || entry.number !== number || entry.id !== `ch${number}` || ids.has(entry.id) ||
        typeof entry.title !== 'string' || !entry.title.trim() || typeof entry.built !== 'boolean') {
      throw new Error(`Invalid catalog chapter at position ${number}`);
    }
    ids.add(entry.id);
    if (entry.built ? entry.dataFolder !== `data/${entry.id}/` ||
        !safePath(entry.openingArt) || !entry.openingArt.startsWith('art/') :
        entry.dataFolder !== null || entry.openingArt !== null) {
      throw new Error(`Invalid catalog paths for ${entry.id}`);
    }
  }
  return catalog;
}

export function resolveChapterInputs(root, entry) {
  const gameDir = join(root, 'agent-book-game/game');
  const legacy = entry.id === 'ch2';
  const dataRoot = join(root, 'data', legacy ? '' : entry.id);
  const contentDir = join(root, 'content', legacy ? '' : entry.id);
  const contentRoot = existsSync(contentDir) ? contentDir : dataRoot;
  const checks = legacy
    ? { units: 42, notes: 30, questions: 9, labs: 10, steps: 83, required: 73, challenges: 23,
      minPoints: 3, maxPoints: 6, maxWords: 20, currencyLines: [716, 726, 876, 912] }
    : readJson(join(dataRoot, 'build-checks.json'));
  return {
    entry, dataRoot, contentRoot, checks, gameDir,
    outDir: join(gameDir, entry.dataFolder),
    bookFile: join(dataRoot, 'book', `chapter${entry.number}.md`),
    answersFile: join(dataRoot, 'book', `reference-answers-${entry.id}.md`),
    keyPointsFile: join(contentRoot, legacy ? 'ch2-key-points.json' : 'key-points.json'),
    figureFolder: legacy ? '' : `${entry.id}/`,
  };
}

export function chapterInputs(id, base = root) {
  const catalog = validateCatalog(readJson(join(base, 'agent-book-game/game/data/chapters.json')));
  const selected = catalog.chapters.filter((entry) => entry.built && (!id || entry.id === id));
  if (!selected.length) throw new Error(id ? `Unknown or unbuilt chapter: ${id}` : 'No built chapters');
  return selected.map((entry) => resolveChapterInputs(base, entry));
}
