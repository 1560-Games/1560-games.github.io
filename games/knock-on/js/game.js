/*
  1560 Games Knock-On, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'knockon';

// course: which drawn machines, see machines.js. made: how new ones are made, see maker.js.
const LEVELS = {
  easy:   { course: 'easy', made: { links: 2, missing: 1 }, about: 'aboutEasy' },
  medium: { course: 'medium', made: { links: 3, missing: 2 }, about: 'aboutMedium' },
  hard:   { course: 'hard', made: { links: 4, missing: 3, extra: 1 }, about: 'aboutHard' }
};
const ROOMS = {
  attic:  { about: 'aboutAttic' },
  cellar: { about: 'aboutCellar' },
  shed:   { about: 'aboutShed' }
};

/* All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, lowest, isTime, noScore and picksRules.
   isDrawn: the drawn machines of the level. amount: how many new machines, 0 is without end. field: a room in FIELDS, see machines.js.
   rule, lives and counts: see rules.js. */
const MODES = {
  daily:  { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, lowest: true, isTime: true, amount: 1 },
  tour:   { about: 'aboutTour', levels: LEVELS, lowest: true, isTime: true, isDrawn: true },
  detour: { about: 'aboutDetour', levels: ROOMS, picksRules: true, amount: 1, counts: 'parts' },
  fresh:  { about: 'aboutFresh', levels: LEVELS, lowest: true, isTime: true, amount: 5 },
  free:   { about: 'aboutFree', levels: { free: { about: 'aboutFree' } }, noScore: true, amount: 1 },
  careful: { about: 'aboutCareful', levels: LEVELS, variant: true, amount: 0, lives: 5 },
  moon:   { about: 'aboutMoon', levels: LEVELS, variant: true, lowest: true, isTime: true, amount: 5, rule: { pull: 6 } },
  windy:  { about: 'aboutWindy', levels: LEVELS, variant: true, lowest: true, isTime: true, amount: 5, rule: { wind: 2.5 } }
};

function makeWorld(mode, level, seed) {
  const { levels, isDrawn, amount, lives, rule, counts } = MODES[mode], { course, made } = levels[level];
  return makeKnockWorld({ course: made ? (isDrawn ? course : 'new') : level, made, seed, amount, lives, rule, counts });
}

// In the timed ways to play every hint costs you some time
const timeOf = ({ seconds, world }) => Math.round(seconds) + world.hints * HINT_SECONDS;

function detailsOf(played) {
  const { mode, world: { solved, tries, scores } } = played, all = { machines: solved, tries, parts: scores.reduce((sum, parts) => sum + parts, 0) };
  if (MODES[mode].noScore) return all;
  return { ...all, score: MODES[mode].isTime ? timeOf(played) : MODES[mode].counts ? Math.max(0, ...scores) : solved };
}

// What the statistics page shows
function makeStatistics() {
  const games = readStatistics();
  const columnsOf = mode => (MODES[mode].isTime || MODES[mode].noScore ? ['played', 'fastest', 'averageScoreTime'] : ['played', 'bestScore', 'averageScore']);
  return {
    facts: games.length ? [
      [t('statMachines'), sumOf(games, 'machines')],
      [t('statParts'), sumOf(games, 'parts')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf, bestOf: bestScore })
  };
}
COLUMNS.fastest = { text: 'statBest', show: ({ best }) => (best ? formatTime(best) : null) };
COLUMNS.averageScoreTime = { text: 'statAverage', show: ({ games }) => (games[0]?.score ? formatTime(Math.round(averageOf(games, 'score'))) : null) };
