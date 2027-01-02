/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  credits.js: who made each game, when it came out, and what in it was made by others, with their licence.
  The start screen shows this in the info pop-up (game-info.js), every game at the bottom of its own start screen
  (all-games.js). Load it after language.js, and before games.js on the start screen.

  For a new game: put its id in RELEASED. Is there code, a drawing, a font, words or data of somebody else in it?
  Then also add it to MADE_FROM, and to the list in the README.md of the repository.
*/

// The day each game came on the website, in Belgian time, the oldest first. Put a new game at the end, on a line of its
// own. Sorting on new and old uses the order of these lines too, see ADDED in games.js.
const RELEASED = [
  ['2026-12-24', 'sudoku block-puzzle queens 2048 minesweeper water-sort binary-puzzle arrow-puzzle physics target-number klondike spider freecell chess checkers four-in-a-row tic-tac-toe reversi'],
  ['2026-12-24', 'bridges light-up loop tents towers crazy-eights rummy hearts spades euchre'],
  ['2026-12-24', 'army'],
  ['2026-12-24', 'fifteen flip pegs same-game untangle snake rebound hedgehog'],
  ['2026-12-24', 'secret-word word-search hangman word-scramble'],
  ['2026-12-25', 'knife-wheel'],
  ['2026-12-25', 'jellyfish gravel soap-bubbles'],
  ['2026-12-25', 'morris mancala ludo dominoes'],
  ['2026-12-25', 'ribbons sliding-blocks nonogram mahjong'],
  ['2026-12-25', 'action-game'],
  ['2026-12-25', 'net galaxies signpost tracks hidden-dominoes'],
  ['2026-12-25', 'cross-sums letter-wheel button-box tilt-maze minigolf tower'],
  ['2026-12-25', 'backgammon go corners'],
  ['2026-12-25', 'waffles'],
  ['2026-12-25', 'ramparts'],
  ['2026-12-25', 'filling flood colour-code sum-blocks unequal singles rectangles'],
  ['2026-12-25', 'gables'],
  ['2026-12-25', 'masks pool cans will-it-hold'],
  ['2026-12-25', 'beams-and-balls inertia magnets colour-map mosaic line-of-sight haunted-mirrors'],
  ['2026-12-25', 'rolling-cube row-shift net-slide quarter-turn slant palisade pearl-loop'],
  ['2026-12-26', 'cheese'],
  ['2026-12-26', 'eels'],
  ['2026-12-26', 'trivia dunes knock-on'],
  ['2026-12-26', 'crossword'],
  ['2026-12-26', 'clover'],
  ['2026-12-26', 'borders'],
  ['2026-12-26', 'drums'],
  ['2026-12-26', 'belfries'],
  ['2026-12-26', 'graph-ride free-body energy-track hoist under-pressure force-knot'],
  ['2026-12-27', 'hex-minesweeper'],
  ['2026-12-27', 'unit-circle sine-waves land-survey fountain star-curves'],
  ['2026-12-27', 'land-ahoy'],
  ['2026-12-27', 'podium'],
  ['2026-12-27', 'pinball'],
  ['2026-12-29', 'paint-by-numbers'],
  ['2026-12-30', 'caravels'],
  ['2026-12-30', 'conspirateurs'],
  ['2026-12-31', 'war-company'],
  ['2027-01-02', 'fries'],
  ['2027-01-02', 'guppy'],
  ['2027-01-02', 'cannons']
];

// What others made. For each kind (see CREDIT_TEXTS): the ids of the games, and the makers with their licence and website.
const MADE_FROM = [
  { kind: 'puzzles',
    games: `bridges light-up loop tents towers fifteen flip pegs same-game untangle net galaxies signpost tracks hidden-dominoes
      filling flood colour-code sum-blocks unequal singles rectangles beams-and-balls inertia magnets colour-map mosaic
      line-of-sight haunted-mirrors rolling-cube row-shift net-slide quarter-turn slant palisade pearl-loop`,
    makers: [['Simon Tatham’s Portable Puzzle Collection', 'MIT', 'https://www.chiark.greenend.org.uk/~sgtatham/puzzles/']] },
  { kind: 'computerPlayer', games: 'go',
    makers: [['GNU Go, Free Software Foundation', 'GPL-3.0', 'https://www.gnu.org/software/gnugo/']] },
  { kind: 'pieces', games: 'chess',
    makers: [['Colin M.L. Burnett', 'GPL-2.0', 'https://en.wikipedia.org/wiki/User:Cburnett']] },
  // Only the idea: the code of our 2048 is our own
  { kind: 'idea', games: '2048',
    makers: [['Gabriele Cirulli', '', 'https://github.com/gabrielecirulli/2048']] },
  // More about these lists, and the full licences: source/word-lists/
  { kind: 'wordLists', games: 'secret-word word-scramble letter-wheel',
    makers: [
      ['SCOWL, Kevin Atkinson', 'MIT-like', 'http://wordlist.aspell.net'],
      ['OpenTaal', 'BSD / CC BY 3.0', 'https://github.com/OpenTaal/opentaal-wordlist'],
      ['Grammalecte, Olivier R.', 'MPL 2.0', 'https://grammalecte.net'],
      ['igerman98, Björn Jacke', 'GPL', 'https://www.j3e.de/ispell/igerman98/'],
      ['german-nouns, Wiktionary', 'CC BY-SA 4.0', 'https://github.com/gambolputty/german-nouns'],
      ['FrequencyWords, Hermit Dave', 'CC BY-SA 4.0', 'https://github.com/hermitdave/FrequencyWords'],
      ['LDNOOBW', 'CC BY 4.0', 'https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words']
    ] },
  { kind: 'maps', games: 'land-ahoy',
    makers: [['Natural Earth', 'public domain', 'https://www.naturalearthdata.com']] },
  { kind: 'worldMap', games: 'war-company',
    makers: [['Natural Earth', 'public domain', 'https://www.naturalearthdata.com']] },
  { kind: 'flags', games: 'land-ahoy',
    makers: [['flag-icons, Panayiotis Lipiridis', 'MIT', 'https://github.com/lipis/flag-icons']] },
  { kind: 'paintings', games: 'paint-by-numbers',
    makers: [
      ['The Metropolitan Museum of Art, Open Access', 'CC0', 'https://www.metmuseum.org/openaccess'],
      ['Wikimedia Commons, Google Art Project', 'public domain', 'https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_Children%E2%80%99s_Games_-_Google_Art_Project.jpg']
    ] },
  { kind: 'titleFont', games: 'gables waffles action-game',
    makers: [['Press Start 2P, CodeMan38', 'SIL OFL 1.1', 'https://fonts.google.com/specimen/Press+Start+2P']] }
];

const CREDIT_TEXTS = {
  author: { en: 'Author', nl: 'Auteur', fr: 'Auteur', de: 'Autor' },
  released: { en: 'Released', nl: 'Verschenen', fr: 'Sortie', de: 'Erschienen' },
  licence: { en: 'Licence', nl: 'Licentie', fr: 'Licence', de: 'Lizenz' },
  puzzles: { en: 'Puzzles', nl: 'Puzzels', fr: 'Puzzles', de: 'Rätsel' },
  computerPlayer: { en: 'Computer player', nl: 'Computerspeler', fr: 'Joueur ordinateur', de: 'Computerspieler' },
  pieces: { en: 'Drawings of the pieces', nl: 'Tekeningen van de stukken', fr: 'Dessins des pièces', de: 'Zeichnungen der Figuren' },
  idea: { en: 'Idea', nl: 'Idee', fr: 'Idée', de: 'Idee' },
  wordLists: { en: 'Word lists', nl: 'Woordenlijsten', fr: 'Listes de mots', de: 'Wortlisten' },
  maps: { en: 'Maps and cities', nl: 'Kaarten en steden', fr: 'Cartes et villes', de: 'Karten und Städte' },
  worldMap: { en: 'World map', nl: 'Wereldkaart', fr: 'Carte du monde', de: 'Weltkarte' },
  flags: { en: 'Flags', nl: 'Vlaggen', fr: 'Drapeaux', de: 'Flaggen' },
  paintings: { en: 'Pictures of the paintings', nl: 'Foto’s van de schilderijen', fr: 'Photos des tableaux', de: 'Fotos der Gemälde' },
  titleFont: { en: 'Font of the titles', nl: 'Lettertype van de titels', fr: 'Police des titres', de: 'Schrift der Titel' }
};

// Next to this file, so this works from the start screen and from a game
const LICENCE_FILE = new URL('LICENSE.txt', document.currentScript.src).href;

// The rows for one game, as HTML for inside a <dl class="credits">. look.css has the styling.
function creditRows(id) {
  const link = (address, text) => `<a href="${address}" target="_blank" rel="noopener">${text}</a>`;
  const row = (kind, inside) => `<div><dt>${t(CREDIT_TEXTS[kind])}</dt><dd>${inside}</dd></div>`;
  const has = games => games.split(/\s+/).includes(id);

  // A date without a time would count as midnight in London, which can be the day before elsewhere
  const day = RELEASED.find(([, games]) => has(games))?.[0];
  const date = day && new Date(`${day}T12:00`).toLocaleDateString(language, { day: 'numeric', month: 'long', year: 'numeric' });
  const others = MADE_FROM.filter(({ games }) => has(games)).map(({ kind, makers }) => row(kind,
    makers.map(([name, licence, address]) => link(address, name) + (licence && ` (${licence})`)).join('<br>')));
  return [row('author', '1560 Games'), date && row('released', date), row('licence', link(LICENCE_FILE, 'GPL-3.0')), ...others]
    .filter(Boolean).join('');
}
