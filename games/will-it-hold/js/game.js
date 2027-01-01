/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'willithold';
const LOOKED_KEY = STORAGE_NAME + '.looked';       // the date on which you looked at the solution of the Daily place

const LEVELS = {
  easy:   { course: 'easy', made: { spans: [4, 6, 8], vehicles: ['van', 'bus', 'truck'] }, margin: 1.4, about: 'aboutEasy' },
  medium: { course: 'medium', made: { spans: [8, 10, 12], vehicles: ['truck', 'bus', 'lorry', 'crane'] }, margin: 1.25, about: 'aboutMedium' },
  hard:   { course: 'hard', made: { spans: [12, 14, 16], vehicles: ['bus', 'lorry', 'crane', 'train'] }, margin: 1.15, about: 'aboutHard' }
};
const PLACES = {
  short:  { made: { spans: [6] }, about: 'aboutShort' },
  middle: { made: { spans: [8] }, about: 'aboutMiddle' },
  long:   { made: { spans: [12] }, about: 'aboutLong' },
  giant:  { made: { spans: [16] }, about: 'aboutGiant' }
};

// With a money sign, in the way of writing numbers of the language
const euros = amount => {
  const number = Math.round(amount).toLocaleString(language);
  return ['fr', 'de'].includes(language) ? number + '\u00A0€' : '€\u00A0' + number;
};

/* All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, lowest, noScore, picksRules and showScore.
   counts, only and vehicle: see rules.js. isDrawn: the drawn places of the level. fixed: the start of a name in COURSES, see sites.js.
   amount: how many new places. made: what they can be, see makeSite(). margin: how much more than the example you may spend. */
const MODES = {
  daily:     { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, lowest: true, amount: 1, counts: 'cost', showScore: euros },
  places:    { about: 'aboutPlaces', levels: LEVELS, lowest: true, amount: 6, counts: 'part', showScore: n => n + '%' },
  strongest: { about: 'aboutStrongest', levels: PLACES, picksRules: true, fixed: 'strong-', counts: 'tonnes', showScore: n => t('tonnes', { n }) },
  free:      { about: 'aboutFree', levels: PLACES, noScore: true, picksRules: true, amount: 1, isRoomy: true, counts: null },
  tour:      { about: 'aboutTour', levels: LEVELS, variant: true, lowest: true, isDrawn: true, counts: 'cost', showScore: euros },
  timber:    { about: 'aboutTimber', levels: LEVELS, variant: true, lowest: true, amount: 4, only: 'timber', counts: 'cost', showScore: euros },
  train:     { about: 'aboutTrain', levels: LEVELS, variant: true, lowest: true, amount: 4, vehicle: 'train', counts: 'cost', showScore: euros },
  fewest:    { about: 'aboutFewest', levels: LEVELS, variant: true, lowest: true, amount: 4, counts: 'bars' }
};

function makeWorld(mode, level, seed) {
  const { levels, isDrawn, isRoomy, fixed, amount, only, vehicle, counts, daily } = MODES[mode];
  let { course, made = {}, margin } = levels[level];
  if (fixed) course = fixed + level;
  else if (!isDrawn) course = 'new';
  // A long bridge of only timber cannot carry the heavy lorry. And a train needs a place where it can ride.
  if (only) made = { spans: { easy: [4, 6], medium: [6, 8], hard: [8, 10] }[level], vehicles: level === 'easy' ? ['van', 'bus'] : ['van', 'bus', 'truck'] };
  if (vehicle) made = { ...made, vehicles: [vehicle] };
  if (isRoomy) made = { ...made, isRoomy, scarce: 0 };
  // Who looked at today's solution and starts again, still knows it
  const looked = Boolean(daily) && load(LOOKED_KEY) === seed;
  return makeBridgeWorld({ course, seed, amount, made, only, vehicle, counts, margin, looked });
}

const totalOf = list => list.reduce((sum, value) => sum + value, 0);

// Who looked at a solution gets no score, so it cannot become the best one
function detailsOf({ mode, world: { done, asked, goals, helped } }) {
  if (MODES[mode].noScore) return { bridges: done.length };
  const score = MODES[mode].counts === 'part' ? Math.round(totalOf(done) / totalOf(asked) * 100) : totalOf(done);
  return { ...(helped ? { help: true } : { score }), bridges: done.length, goals };
}

// The scores as they are shown in this way to play, see statistics-page.js
for (const [name, text, pick] of [['bestShown', 'statBest', ({ best }) => best], ['averageShown', 'statAverage', ({ games }) => averageOf(games.filter(({ score }) => score), 'score')]]) {
  for (const [kind, show] of [['Euros', euros], ['Part', n => Math.round(n) + '%'], ['Plain', n => n]]) COLUMNS[name + kind] = { text, show: row => (pick(row) ? show(pick(row)) : null) };
}

// What the statistics page shows
function makeStatistics() {
  const games = readStatistics();
  const kinds = { cost: 'Euros', part: 'Part' }, kindOf = mode => kinds[MODES[mode].counts] ?? 'Plain';
  const columnsOf = mode => (MODES[mode].noScore ? ['played'] : ['played', 'bestShown' + kindOf(mode), 'averageShown' + kindOf(mode)]);
  return {
    facts: games.length ? [
      [t('statBridges'), sumOf(games, 'bridges')],
      [t('statGoals'), sumOf(games, 'goals')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf, bestOf: bestScore })
  };
}
