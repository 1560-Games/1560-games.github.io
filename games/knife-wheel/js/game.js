/*
  1560 Games Knife Wheel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'knifewheel';

// Against the computer. about: the key of the description in texts.js.
const LEVELS = {
  easy:   { about: 'aboutEasy' },
  medium: { about: 'aboutMedium' },
  hard:   { about: 'aboutHard' },
  expert: { about: 'aboutExpert' }
};
// Two people on one phone choose the rules instead of a level
const FRIEND_RULES = {
  classic: { rule: 'plain', about: 'aboutPlain' },
  turns:   { rule: 'turns', about: 'aboutTurns' },
  apples:  { rule: 'apples', about: 'aboutApples' },
  gentle:  { rule: 'gentle', about: 'aboutGentle' },
  wild:    { rule: 'wild', about: 'aboutWild' }
};
const ALONE_LEVELS = {
  easy:   { about: 'aboutAloneEasy' },
  medium: { about: 'aboutAloneMedium' },
  hard:   { about: 'aboutAloneHard' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and noScore.
// rule: see rules.js. friend: for two people.
const MODES = {
  friend:   { about: 'aboutFriend', levels: FRIEND_RULES, noScore: true, picksRules: true, friend: true },
  computer: { about: 'aboutComputer', levels: LEVELS, noScore: true, rule: 'plain' },
  alone:    { about: 'aboutAlone', levels: ALONE_LEVELS, rule: 'alone' },
  daily:    { about: 'aboutDaily', levels: { medium: { about: 'aboutAloneMedium' } }, daily: true, rule: 'alone' },
  turns:    { about: 'aboutTurns', levels: LEVELS, noScore: true, variant: true, rule: 'turns' },
  apples:   { about: 'aboutApples', levels: LEVELS, noScore: true, variant: true, rule: 'apples' },
  gentle:   { about: 'aboutGentle', levels: LEVELS, noScore: true, variant: true, rule: 'gentle' },
  wild:     { about: 'aboutWild', levels: LEVELS, noScore: true, variant: true, rule: 'wild' }
};

function makeWorld(mode, level, seed) {
  const { friend, rule } = MODES[mode];
  return makeKnifeWorld(friend ? { rule: FRIEND_RULES[level].rule, level: null, seed } : { rule, level, seed });
}

// won: did the player at the bottom win? Alone, score is the number of points.
const detailsOf = ({ world }) => (world.rule === 'alone' ? { score: world.score[0], wheels: world.round - 1 } :
  { won: world.over === 0, points: world.score, clashes: world.clashes });

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. */

// Three more columns than the ones in statistics-page.js. With a friend we count who won: the bottom or the top.
COLUMNS.lostGames = { text: 'statLost', show: ({ games }) => games.length - wonOf(games).length };
COLUMNS.bottom = { text: 'statBottom', show: ({ games }) => wonOf(games).length };
COLUMNS.top = { text: 'statTop', show: ({ games }) => games.length - wonOf(games).length };

function makeStatistics() {
  const games = readStatistics(), isAlone = mode => MODES[mode]?.rule === 'alone';
  const computer = games.filter(({ mode }) => !isAlone(mode) && mode !== 'friend');
  const columnsOf = mode => (isAlone(mode) ? ['played', 'bestScore', 'averageScore'] :
    mode === 'friend' ? ['played', 'bottom', 'top'] : ['played', 'won', 'lostGames']);
  const tables = modeTables({ columnsOf, bestOf: (mode, level) => (mode === 'alone' ? bestScore(mode, level) : 0) });
  // Daily has one level, so modeTables() put it in the table for the variants. Here it gets its own name.
  tables.at(-1).title = t('daily');
  return {
    facts: games.length ? [
      [t('statPlayed'), games.length],
      [t('statWon'), percent(wonOf(computer).length, computer.length)],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables
  };
}
