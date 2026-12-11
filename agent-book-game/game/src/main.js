import { createGame } from './game.js';
import { setStrings } from './i18n.js';
import { mount } from './ui/app.js';
import { installGA } from './ga-adapter.js';
import { loadChapter } from './seq/chapter.js';
import { plugins } from './ui/benches/index.js';
import { registerOffline } from './ui/update-notice.js';

const [chapter, strings, labs] = await Promise.all([
  loadChapter('data/ch2/'),
  fetch('i18n/en.json').then((r) => r.json()),
  fetch('data/ch2/labs.json').then((r) => r.json()).then((j) => j.labs).catch(() => []), // the lab card still opens without it
]);
setStrings(strings);
// cases of every family that has a bench plugin (the others stop at the "soon" card)
const cases = Object.fromEntries(await Promise.all(Object.keys(plugins).map(async (f) => [f, await chapter.cases(f)])));
const game = createGame({ chapter, cases, labs });
mount(document.getElementById('app'), game);
installGA(game);
registerOffline();
