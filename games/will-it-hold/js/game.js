/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'willithold';

const LEVELS = {
  easy:   { course: 'easy', made: { spans: [4, 6], vehicles: ['van', 'truck'] }, about: 'aboutEasy' },
  medium: { course: 'medium', made: { spans: [6, 8], vehicles: ['truck', 'truck', 'lorry'] }, about: 'aboutMedium' },
  hard:   { course: 'hard', made: { spans: [10, 12], vehicles: ['truck', 'lorry'] }, about: 'aboutHard' }
};
const PLACES = {
  short:  { about: 'aboutShort' },
  middle: { about: 'aboutMiddle' },
  long:   { about: 'aboutLong' }
};

// With a money sign, in the way of writing numbers of the language
const euros = amount => '€\u00A0' + Math.round(amount).toLocaleString(language);

/* All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, lowest, noScore, picksRules and showScore.
   counts, only and vehicle: see rules.js. isDrawn: the drawn places of the level. fixed: the start of a name in COURSES, see sites.js.
   amount: how many new places. */
const MODES = {
  daily:     { about: 'aboutDaily', levels: { medium: { made: {}, about: 'aboutMedium' } }, daily: true, lowest: true, amount: 1, counts: 'cost', showScore: euros },
  tour:      { about: 'aboutTour', levels: LEVELS, lowest: true, isDrawn: true, counts: 'cost', showScore: euros },
  strongest: { about: 'aboutStrongest', levels: PLACES, picksRules: true, fixed: 'strong-', counts: 'tonnes', showScore: n => t('tonnes', { n }) },
  free:      { about: 'aboutFree', levels: PLACES, noScore: true, picksRules: true, fixed: 'free-', counts: null },
  timber:    { about: 'aboutTimber', levels: LEVELS, variant: true, lowest: true, amount: 4, only: 'timber', counts: 'cost', showScore: euros },
  train:     { about: 'aboutTrain', levels: LEVELS, variant: true, lowest: true, amount: 4, vehicle: 'train', counts: 'cost', showScore: euros },
  fewest:    { about: 'aboutFewest', levels: LEVELS, variant: true, lowest: true, amount: 4, counts: 'bars' }
};

function makeWorld(mode, level, seed) {
  const { levels, isDrawn, fixed, amount, only, vehicle, counts } = MODES[mode];
  let { course, made } = levels[level];
  if (fixed) course = fixed + level;
  else if (!isDrawn) course = 'new';
  // A long bridge of only timber cannot carry the heavy lorry. And a train needs a place where it can ride.
  if (only) made = { spans: made.spans.map(span => Math.min(span, 8)), vehicles: level === 'easy' ? ['van'] : ['truck'] };
  if (vehicle) made = { ...made, vehicles: [vehicle] };
  return makeBridgeWorld({ course, seed, amount, made, only, vehicle, counts });
}

const totalOf = list => list.reduce((sum, value) => sum + value, 0);

function detailsOf({ mode, world: { done, goals } }) {
  if (MODES[mode].noScore) return { bridges: done.length };
  return { score: totalOf(done), bridges: done.length, goals };
}

// The scores as they are shown in this way to play, see statistics-page.js
for (const [name, text, pick] of [['bestShown', 'statBest', ({ best }) => best], ['averageShown', 'statAverage', ({ games }) => averageOf(games, 'score')]]) {
  for (const [kind, show] of [['Euros', euros], ['Plain', n => n]]) COLUMNS[name + kind] = { text, show: row => (pick(row) ? show(pick(row)) : null) };
}

// What the statistics page shows
function makeStatistics() {
  const games = readStatistics();
  const columnsOf = mode => (MODES[mode].noScore ? ['played'] : ['played', ...(MODES[mode].counts === 'cost' ? ['bestShownEuros', 'averageShownEuros'] : ['bestShownPlain', 'averageShownPlain'])]);
  return {
    facts: games.length ? [
      [t('statBridges'), sumOf(games, 'bridges')],
      [t('statGoals'), sumOf(games, 'goals')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf, bestOf: bestScore })
  };
}
