/*
  1560 Games Pool, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'pool';

// line: how far you see where the balls go after a hit. pocket: how wide the pockets are, 1 is normal.
const LEVELS = {
  easy:   { line: 6, pocket: 1.15, about: 'aboutEasy' },
  medium: { line: 2.6, pocket: 1, about: 'aboutMedium' },
  hard:   { line: 0, pocket: .92, about: 'aboutHard' }
};
const COMPUTER_LEVELS = {
  easy:   { computer: 'easy', line: 6, about: 'aboutComputerEasy' },
  medium: { computer: 'medium', line: 3.5, about: 'aboutComputerMedium' },
  hard:   { computer: 'hard', line: 2, about: 'aboutComputerHard' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, lowest, isTime, noScore and picksRules.
// The other names (rules, table, amount, isLoose, clocked) are explained in rules.js.
const MODES = {
  daily:    { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, lowest: true, rules: 'any', amount: 7, isLoose: true },
  computer: { about: 'aboutComputer', levels: COMPUTER_LEVELS, noScore: true, rules: 'eight' },
  friend:   { about: 'aboutFriend', noScore: true, picksRules: true, levels: {
    eight:  { line: 4, rules: 'eight', about: 'aboutEight' },
    nine:   { line: 4, rules: 'nine', about: 'aboutNine' }
  } },
  alone:    { about: 'aboutAlone', levels: LEVELS, lowest: true, rules: 'any' },
  nineball: { about: 'aboutNine', levels: COMPUTER_LEVELS, variant: true, noScore: true, rules: 'nine' },
  order:    { about: 'aboutOrder', levels: LEVELS, variant: true, lowest: true, rules: 'order', amount: 9 },
  clocked:  { about: 'aboutClocked', levels: LEVELS, variant: true, lowest: true, isTime: true, rules: 'any', amount: 9, isLoose: true, clocked: true },
  hexagon:  { about: 'aboutHexagon', levels: LEVELS, variant: true, lowest: true, rules: 'any', table: 'hexagon' }
};

function makeWorld(mode, level, seed) {
  const { levels, rules, table, amount, isLoose, clocked } = MODES[mode];
  return makePoolWorld({ rules, table, amount, isLoose, clocked, ...levels[level], seed });
}

const timeOf = ({ seconds, world }) => Math.round(seconds) + world.penalty;

// Against the computer you are player 1. With a friend it is player 1 who wins or not.
function detailsOf(played) {
  const { mode, world } = played, { shots, potted, over } = world;
  if (MODES[mode].noScore) return { won: over === 0, balls: potted.length };
  return { score: MODES[mode].isTime ? timeOf(played) : shots, balls: potted.length };
}

// The best score is the lowest one, see statistics-page.js
COLUMNS.fewest = { text: 'statBest', show: ({ best }) => best };
COLUMNS.fastest = { text: 'statBest', show: ({ best }) => (best ? formatTime(best) : null) };
COLUMNS.usualTime = { text: 'statAverage', show: ({ games }) => (games.length ? formatTime(Math.round(sumOf(games, 'score') / games.length)) : null) };
COLUMNS.notWon = { text: 'statLost', show: ({ games }) => games.length - wonOf(games).length };

// What the statistics page shows
function makeStatistics() {
  const games = readStatistics(), computer = games.filter(({ mode }) => mode === 'computer' || mode === 'nineball');
  const columnsOf = mode => (MODES[mode].noScore ? ['played', 'won', 'notWon'] : MODES[mode].isTime ? ['played', 'fastest', 'usualTime'] : ['played', 'fewest', 'averageScore']);
  return {
    facts: games.length ? [
      [t('statBalls'), sumOf(games, 'balls')],
      [t('statComputer'), computer.length ? percent(wonOf(computer).length, computer.length) : '-'],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    // With a friend nobody is "you", so there the two players stand next to each other
    tables: modeTables({ columnsOf, bestOf: bestScore }).map(table => (table.title === t('friend')
      ? { ...table, headings: [t('statPlayed'), t('player', { n: 1 }), t('player', { n: 2 })] } : table))
  };
}
