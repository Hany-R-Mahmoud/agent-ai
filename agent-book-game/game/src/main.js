import { createGame } from './game.js';
import { setStrings } from './i18n.js';
import { mount } from './ui/app.js';
import { installGA } from './ga-adapter.js';

const [data, strings] = await Promise.all([
  fetch('data/greybox.json').then((r) => r.json()),
  fetch('i18n/en.json').then((r) => r.json()),
]);
setStrings(strings);
const game = createGame({ data });
mount(document.getElementById('app'), game, data);
installGA(game);
