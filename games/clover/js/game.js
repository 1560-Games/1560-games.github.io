/*
  1560 Games Clover and Clay, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js, the numbers in crops.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'clover';

// money: what you begin with. wild: how many bushes and stones. prices: times the normal ones.
const LEVELS = {
  easy:   { money: 80, wild: 8, energy: 21, prices: 1.1, about: 'aboutEasy' },
  medium: { money: 60, wild: 12, energy: 18, prices: 1, about: 'aboutMedium' },
  hard:   { money: 45, wild: 16, energy: 15, prices: .9, about: 'aboutHard' }
};

// With a money sign, in the way of writing numbers of the language
const euros = amount => '€\u00A0' + Math.round(amount).toLocaleString(language);

/* All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, noScore and showScore.
   length: how many days, null is without end. rule: what differs, see rules.js. */
const MODES = {
  year:  { about: 'aboutYear', levels: LEVELS, length: 32, showScore: euros },
  daily: { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, length: 10, rule: { days: 5 }, showScore: euros },
  calm:  { about: 'aboutCalm', levels: LEVELS, noScore: true, length: null },
  tiny:  { about: 'aboutTiny', levels: LEVELS, variant: true, length: 32, rule: { wide: 4, high: 3, prices: 1.6, energy: -4 }, wild: 0, showScore: euros },
  dry:   { about: 'aboutDry', levels: LEVELS, variant: true, length: 32, rule: { dry: true, energy: 4 }, showScore: euros },
  hasty: { about: 'aboutHasty', levels: LEVELS, variant: true, length: 32, rule: { days: 4 }, showScore: euros }
};

function makeWorld(mode, level, seed) {
  const { levels, length, rule = {}, daily, wild } = MODES[mode], start = levels[level];
  return makeFarm({
    seed, length, money: start.money, wild: wild ?? start.wild,
    rule: {
      ...rule, prices: start.prices * (rule.prices ?? 1), energy: start.energy + (rule.energy ?? 0),
      ...(daily && { first: Math.floor(seededRandom(seed, 1) * 4) })         // every Daily farm begins in another season
    }
  });
}

const detailsOf = ({ mode, world: { money, harvested, filled, before } }) => ({
  ...(MODES[mode].noScore ? {} : { score: money }), harvested: harvested - (before?.harvested ?? 0), filled: filled - (before?.filled ?? 0)
});

// A farm without end counts as one game for every year. `before` is what was counted already.
function countYear() {
  const { world, seconds } = game;
  game.counted = undefined;
  countGame(game, { ...detailsOf(game), seconds: Math.round(seconds - (world.before?.seconds ?? 0)) });
  world.before = { harvested: world.harvested, filled: world.filled, earned: world.earned, seconds };
}

// The scores as money, see statistics-page.js
COLUMNS.bestEuros = { text: 'statBest', show: ({ best }) => (best ? euros(best) : null) };
COLUMNS.averageEuros = { text: 'statAverage', show: ({ games }) => (games[0]?.score ? euros(averageOf(games, 'score')) : null) };

// What the statistics page shows
function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statHarvested'), sumOf(games, 'harvested')],
      [t('statOrders'), sumOf(games, 'filled')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf: mode => (MODES[mode].noScore ? ['played'] : ['played', 'bestEuros', 'averageEuros']), bestOf: bestScore })
  };
}
