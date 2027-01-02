/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game-info.js: press and hold a game on the start screen, and a pop-up tells what it is, how hard it is, for which age,
  and how to play. It works for every link to a game with data-game="<id>", also when that link is drawn later.
  Load it after games.js and before menu.js, which sorts by RATINGS. It needs game-info.css. For a new game: add a line to RATINGS, run make-rules.js, and see credits.js.
*/

// For every game: [challenge, age, why that age].
// challenge: how hard it is to play well on a middle level: 1 easy, 2 medium, 3 hard, 4 expert.
// age: 3, 7, 12 or 16. It says what you see in the game and not how hard it is, by the rules of PEGI
//      (https://pegi.info). Above 3 it needs a reason, see TEXTS below.
// Both are our own estimate. No game has an official rating, so never use the name or the signs of PEGI as if it has.
const RATINGS = {
  'sudoku': [2, 3],
  'block-puzzle': [1, 3],
  'queens': [2, 3],
  '2048': [2, 3],
  'minesweeper': [2, 3],
  'hex-minesweeper': [2, 3],
  'water-sort': [2, 3],
  'binary-puzzle': [2, 3],
  'arrow-puzzle': [1, 3],
  'bridges': [2, 3],
  'light-up': [2, 3],
  'loop': [3, 3],
  'tents': [2, 3],
  'towers': [3, 3],
  'fifteen': [2, 3],
  'flip': [3, 3],
  'pegs': [3, 3],
  'same-game': [1, 3],
  'untangle': [1, 3],
  'net': [2, 3],
  'galaxies': [3, 3],
  'signpost': [2, 3],
  'tracks': [2, 3],
  'hidden-dominoes': [2, 3],
  'filling': [3, 3],
  'flood': [1, 3],
  'colour-code': [2, 3],
  'sum-blocks': [3, 3],
  'unequal': [3, 3],
  'singles': [2, 3],
  'rectangles': [2, 3],
  'beams-and-balls': [4, 3],
  'inertia': [3, 3],
  'magnets': [3, 3],
  'colour-map': [2, 3],
  'mosaic': [2, 3],
  'line-of-sight': [3, 3],
  'haunted-mirrors': [3, 3],
  'rolling-cube': [3, 3],
  'row-shift': [3, 3],
  'net-slide': [4, 3],
  'quarter-turn': [4, 3],
  'slant': [2, 3],
  'palisade': [3, 3],
  'pearl-loop': [4, 3],
  'ribbons': [1, 3],
  'sliding-blocks': [2, 3],
  'nonogram': [2, 3],
  'mahjong': [1, 3],
  'cross-sums': [3, 3],
  'physics': [3, 3],
  'target-number': [2, 3],
  'graph-ride': [3, 3],
  'free-body': [3, 3],
  'energy-track': [3, 3],
  'hoist': [3, 3],
  'under-pressure': [3, 3],
  'force-knot': [3, 3],
  'unit-circle': [4, 3],
  'sine-waves': [4, 3],
  'land-survey': [3, 3],
  'fountain': [3, 3],
  'star-curves': [4, 3],
  'secret-word': [2, 3],
  'word-search': [1, 3],
  'hangman': [1, 3],
  'word-scramble': [1, 3],
  'letter-wheel': [2, 3],
  'trivia': [2, 3],
  'land-ahoy': [2, 3],
  'crossword': [2, 3],
  'klondike': [2, 3],
  'spider': [3, 3],
  'freecell': [3, 3],
  'crazy-eights': [1, 3],
  'rummy': [2, 3],
  'hearts': [2, 3],
  'spades': [3, 3],
  'euchre': [3, 3],
  'chess': [4, 3],
  'checkers': [3, 3],
  'four-in-a-row': [2, 3],
  'tic-tac-toe': [1, 3],
  'reversi': [3, 3],
  'morris': [2, 3],
  'mancala': [2, 3],
  'ludo': [1, 3],
  'dominoes': [1, 3],
  'backgammon': [3, 3],
  'go': [4, 3],
  'corners': [2, 3],
  'ramparts': [2, 3],
  'masks': [3, 3],
  'dunes': [3, 3],
  'borders': [3, 7, 'soldiers'],
  'drums': [3, 7, 'soldiers'],
  'caravels': [1, 7, 'cannons'],
  'conspirateurs': [2, 3],
  'army': [3, 7, 'soldiers'],
  'action-game': [2, 12, 'fights'],
  'war-company': [3, 7, 'machines'],
  'cannons': [2, 7, 'towers'],
  'belfries': [2, 7, 'soldiers'],
  'waffles': [2, 3],
  'gables': [2, 3],
  'cheese': [2, 3],
  'guppy': [2, 3],
  'eels': [2, 3],
  'snake': [1, 3],
  'rebound': [1, 3],
  'knife-wheel': [2, 7, 'knives'],
  'jellyfish': [2, 7, 'shooting'],
  'gravel': [2, 3],
  'soap-bubbles': [1, 3],
  'tilt-maze': [2, 3],
  'minigolf': [2, 3],
  'paint-by-numbers': [1, 3],
  'pinball': [2, 3],
  'tower': [1, 3],
  'pool': [3, 3],
  'cans': [2, 3],
  'knock-on': [3, 3],
  'clover': [2, 3],
  'podium': [2, 3],
  'fries': [1, 3],
  'will-it-hold': [3, 3],
  'button-box': [1, 3],
  'hedgehog': [2, 3]
};

Object.assign(TEXTS, {
  holdForInfo: { en: 'Press and hold a game for its info and rules.', nl: 'Houd een spel ingedrukt voor de info en de regels.', fr: 'Appuyez longuement sur un jeu pour voir ses infos et ses règles.', de: 'Halte ein Spiel gedrückt, um Infos und Regeln zu sehen.' },
  playGame: { en: 'Play', nl: 'Spelen', fr: 'Jouer', de: 'Spielen' },
  dailyPuzzle: { en: 'New every day', nl: 'Elke dag een nieuw', fr: 'Un nouveau chaque jour', de: 'Jeden Tag neu' },
  challenge: { en: 'Challenge', nl: 'Uitdaging', fr: 'Difficulté', de: 'Anspruch' },
  age: { en: 'Age', nl: 'Leeftijd', fr: 'Âge', de: 'Alter' },
  ageFrom: { en: '{n} and up', nl: 'Vanaf {n} jaar', fr: 'Dès {n} ans', de: 'Ab {n} Jahren' },
  soldiers: { en: 'Soldiers fight, without blood', nl: 'Soldaten vechten, zonder bloed', fr: 'Des soldats se battent, sans sang', de: 'Soldaten kämpfen, ohne Blut' },
  shooting: { en: 'You shoot at space jellyfish', nl: 'Je schiet op ruimtekwallen', fr: 'On tire sur des méduses de l’espace', de: 'Du schießt auf Weltraum\u00ADquallen' },
  towers: { en: 'Cannons shoot towers to pieces', nl: 'Kanonnen schieten torens kapot', fr: 'Des canons démolissent des tours', de: 'Kanonen schießen Türme kaputt' },
  cannons: { en: 'Ships sink each other with cannons', nl: 'Schepen schieten elkaar tot zinken', fr: 'Des navires se coulent au canon', de: 'Schiffe versenken sich mit Kanonen' },
  knives: { en: 'You throw knives at a wheel', nl: 'Je gooit messen naar een rad', fr: 'On lance des couteaux sur une roue', de: 'Du wirfst Messer auf ein Rad' },
  machines: { en: 'Machines shoot at each other', nl: 'Machines beschieten elkaar', fr: 'Des machines se tirent dessus', de: 'Maschinen beschießen sich' },
  fights: { en: 'Fights between people, without blood', nl: 'Gevechten tussen mensen, zonder bloed', fr: 'Des combats entre personnes, sans sang', de: 'Kämpfe zwischen Menschen, ohne Blut' },
  ratingsAbout: {
    en: 'Both are our own estimate. The challenge is that of a middle level. The age only says what you see in the game, not how hard it is.',
    nl: 'Allebei zijn het onze eigen schatting. De uitdaging geldt voor een gemiddeld niveau. De leeftijd zegt alleen wat je in het spel te zien krijgt, niet hoe moeilijk het is.',
    fr: 'Les deux sont notre propre estimation. La difficulté est celle d’un niveau moyen. L’âge indique seulement ce que l’on voit dans le jeu, pas sa difficulté.',
    de: 'Beides ist unsere eigene Einschätzung. Der Anspruch gilt für eine mittlere Stufe. Das Alter sagt nur, was im Spiel zu sehen ist, nicht wie schwer es ist.'
  },
  aboutGame: { en: 'About this game', nl: 'Over dit spel', fr: 'À propos de ce jeu', de: 'Über dieses Spiel' },
  noRules: { en: 'The rules could not be loaded. You also find them in the game itself.', nl: 'De regels konden niet geladen worden. Je vindt ze ook in het spel zelf.', fr: 'Impossible de charger les règles. Vous les trouvez aussi dans le jeu.', de: 'Die Regeln konnten nicht geladen werden. Du findest sie auch im Spiel selbst.' }
});

// One line under the slogan, because nobody can see that you can hold a game
document.getElementById('slogan').insertAdjacentHTML('afterend', `<p class="hold-tip" data-text="holdForInfo"></p>`);
document.body.insertAdjacentHTML('beforeend', `
  <dialog id="info-dialog" aria-labelledby="info-title">
    <img id="info-picture" alt="">
    <h2 id="info-title"></h2>
    <p id="info-about"></p>
    <ul id="info-tags"></ul>
    <dl class="ratings">
      <div><dt data-text="challenge"></dt><dd><b id="info-challenge"></b><span id="info-steps" aria-hidden="true"></span></dd></div>
      <div><dt data-text="age"></dt><dd><b id="info-age"></b><small id="info-because"></small></dd></div>
    </dl>
    <p class="ratings-about" data-text="ratingsAbout"></p>
    <h3 data-text="howToPlay"></h3>
    <div id="info-rules"></div>
    <h3 data-text="aboutGame"></h3>
    <dl id="info-credits" class="credits"></dl>
    <div class="info-buttons">
      <button id="info-close" data-text="close" autofocus></button>
      <a id="info-play" data-text="playGame"></a>
    </div>
  </dialog>`);

// language.js fills in data-text when the page opens and when you choose another language. We come after that first time.
for (const element of document.querySelectorAll('.hold-tip, #info-dialog [data-text]')) element.textContent = t(element.dataset.text);

const infoDialog = document.getElementById('info-dialog');
const findInfo = name => document.getElementById('info-' + name);

// The rules are in rules/en.js, nl.js and so on, made by make-rules.js. Together they are large, so we only
// load the language you play in, and only when you ask for the rules the first time.
const RULES = {};
const loadRules = () => new Promise(done => {
  if (RULES[language]) return done();
  const script = document.createElement('script');
  script.src = `rules/${language}.js`;
  script.onload = script.onerror = () => { script.remove(); done(); };
  document.head.append(script);
});

function openInfo(id) {
  const game = GAMES.find(game => game.id === id);
  if (!game || document.querySelector('dialog[open]')) return;
  const [challenge, age, because] = RATINGS[id] ?? [];
  infoDialog.dataset.shown = id;
  findInfo('picture').src = `pictures/${id}.svg`;
  findInfo('title').textContent = t(game.name).replaceAll('\u00AD', '');       // there is room enough here
  findInfo('about').textContent = t(game.about);
  findInfo('tags').innerHTML = [game.quick && 'quick', game.friend && 'friend', game.daily && 'dailyPuzzle']
    .filter(Boolean).map(name => `<li>${t(name)}</li>`).join('');
  findInfo('challenge').textContent = challenge ? t(['easy', 'medium', 'hard', 'expert'][challenge - 1]) : '–';
  findInfo('steps').innerHTML = [1, 2, 3, 4].map(step => `<i class="${step <= challenge ? 'on' : ''}"></i>`).join('');
  findInfo('age').textContent = age ? t('ageFrom', { n: age }) : '–';
  findInfo('because').textContent = because ? t(because) : '';
  findInfo('play').href = `games/${id}/index.html`;
  findInfo('credits').innerHTML = creditRows(id);                              // see credits.js
  findInfo('rules').replaceChildren();
  infoDialog.showModal();
  infoDialog.scrollTop = 0;

  loadRules().then(() => {
    if (infoDialog.dataset.shown !== id) return;                 // you are looking at another game already
    const rules = RULES[language]?.[id] ?? [t('noRules')];
    findInfo('rules').replaceChildren(...rules.map(rule => {
      const line = document.createElement('p');
      line.textContent = rule.replace(/^• /, '');
      line.classList.toggle('part', rule.startsWith('• '));     // one item of a list
      return line;
    }));
  });
}
findInfo('close').addEventListener('click', () => infoDialog.close());

// Holding is: a finger or the mouse button stays down on a game for half a second without moving.
const HOLD_TIME = 500, HOLD_ROOM = 10;                          // in milliseconds and pixels
let press = null;                                               // { id, x, y, touch, timer } while something is down
let ignoreClick = false;                                        // letting go after holding is not a tap

function hold() {
  clearTimeout(press.timer);
  if (press.held) return;
  press.held = ignoreClick = true;
  openInfo(press.id);
}
function endPress() {
  if (!press) return;
  clearTimeout(press.timer);
  press = null;
  setTimeout(() => { if (!press) ignoreClick = false; }, 400);  // the click comes right after letting go
}

document.addEventListener('pointerdown', event => {
  if (press) clearTimeout(press.timer);                         // a second finger: not holding
  press = null;
  ignoreClick = false;
  const link = event.target.closest('[data-game]');
  if (!link || event.button !== 0 || !event.isPrimary) return;
  press = { id: link.dataset.game, x: event.clientX, y: event.clientY, touch: event.pointerType !== 'mouse', timer: setTimeout(hold, HOLD_TIME) };
});
document.addEventListener('pointermove', event => {
  if (press && !press.held && Math.hypot(event.clientX - press.x, event.clientY - press.y) > HOLD_ROOM) endPress();
});
document.addEventListener('pointerup', endPress);
document.addEventListener('pointercancel', endPress);           // the page scrolls
document.addEventListener('click', event => {
  if (!ignoreClick) return;
  ignoreClick = false;
  event.preventDefault();
  event.stopPropagation();
}, true);

// Phones open their own menu for a link when you hold it. Ours comes instead. The menu key of a keyboard opens
// ours as well. The right mouse button keeps the menu of the browser.
document.addEventListener('contextmenu', event => {
  if (press?.touch || ignoreClick) {
    event.preventDefault();
    if (press) hold();
    return;
  }
  const link = event.target.closest('[data-game]');
  if (!link || (event.button === 2 && event.pointerType !== 'touch')) return;
  event.preventDefault();
  openInfo(link.dataset.game);
});
