/*
  1560 Games Waffle Watch, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, the levels, the stars and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'waffles';

// coins: what you begin with. strength and growth: see maps.js. about: the key of the description in texts.js.
const LEVELS = {
  easy:   { coins: 240, strength: .85, growth: 1.1, about: 'aboutEasy' },
  medium: { coins: 200, strength: 1, growth: 1.12, about: 'aboutMedium' },
  hard:   { coins: 180, strength: 1.15, growth: 1.14, about: 'aboutHard' }
};
const PURSE = { easy: 1500, medium: 1200, hard: 1000 };      // the coins in Full purse

// The list of markets shows your stars, so `about` is worked out again every time it is asked for
const JOURNEY = Object.fromEntries(Object.keys(MARKETS).map(id => [id, { get about() { return 'stars' + bestStars(id); } }]));

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and so on.
// numbered: how many markets the game can make itself, see markets.js and arcade-numbers.js.
// rule: see rules.js. coins and strength: times those of the level, because some ways to play are harder.
const MODES = {
  daily:    { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'road' },
  journey:  { about: 'aboutJourney', levels: JOURNEY, picksRules: true, noScore: true },
  markets:  { about: 'aboutMarkets', levels: { markets: {} }, numbered: 999, noScore: true },
  classic:  { about: 'aboutClassic', levels: LEVELS, rule: 'road' },
  open:     { about: 'aboutOpen', levels: LEVELS, variant: true, rule: 'open', coins: 1.6, strength: .75 },
  double:   { about: 'aboutDouble', levels: LEVELS, variant: true, rule: 'road', coins: 1.8, strength: .8 },
  surprise: { about: 'aboutSurprise', levels: LEVELS, variant: true, rule: 'surprise' },
  purse:    { about: 'aboutPurse', levels: LEVELS, variant: true, rule: 'purse' }
};

const LOOK_NAMES = ['village', 'town', 'harbour', 'snow', 'night'];

function makeWorld(mode, level, seed) {
  if (mode === 'journey') return makeWaffleWorld(MARKETS[level]);
  if (mode === 'markets') return makeWaffleWorld(makeMarket(seed));
  const { coins, strength, growth } = MODES[mode].levels[level], { rule } = MODES[mode];
  let step = 0;
  const dice = () => seededRandom(seed, 1000000 + step++);
  const look = LOOK_NAMES[Math.floor(dice() * LOOK_NAMES.length)];
  const rows = mode === 'open' ? makeOpenMap(dice) : mode === 'double' ? makeDoubleMap(dice) : makeWindingMap(dice);
  return makeWaffleWorld({
    rows, rule, growth, look, seed,
    strength: strength * (MODES[mode].strength ?? 1),
    coins: rule === 'purse' ? PURSE[level] : rule === 'surprise' ? 0 : Math.round(coins * (MODES[mode].coins ?? 1))
  });
}

// Does this way to play have a last wave?
const hasEnd = mode => mode === 'journey' || mode === 'markets';

// For the pop-up of arcade-numbers.js
function describeNumber(mode, number) {
  const { waves, shape } = planMarket(number);
  return t('wavesLong', { n: waves }) + (shape === 'winding' ? '' : ' · ' + t(shape));
}

/* ---------- Stars for the markets ---------- */

// One star for getting through, three if you lost two waffles at most
const starsOf = world => (world.over !== 'won' ? 0 : world.waffles >= WAFFLES - 2 ? 3 : world.waffles >= WAFFLES / 2 ? 2 : 1);

// The most stars you ever got in a market
const bestStars = market => readStatistics().reduce((most, { mode, level, stars }) => (mode === 'journey' && level === market ? Math.max(most, stars) : most), 0);

/* ---------- Statistics ---------- */

const detailsOf = ({ mode, number, world }) => ({
  score: world.score, scared: world.scared, wave: world.paid,
  ...(number && { number }),
  ...(hasEnd(mode) && { stars: starsOf(world), won: world.over === 'won' })
});

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics(), stars = Object.keys(MARKETS).reduce((sum, market) => sum + bestStars(market), 0);
  return {
    facts: games.length ? [
      [t('statScared'), sumOf(games, 'scared')],
      [t('statStars'), `${stars}/${Object.keys(MARKETS).length * 3}`],
      [t('statWave'), Math.max(...games.map(played => played.wave))],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: withNumberTable(modeTables({ columnsOf: mode => (mode === 'journey' ? ['played', 'won'] : ['played', 'bestScore', 'averageScore']), bestOf: bestScore }), 'markets')
  };
}
