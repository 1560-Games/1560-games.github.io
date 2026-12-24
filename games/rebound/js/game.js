/*
  1560 Games Rebound, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'rebound';

// Against the computer. about: the key of the description in texts.js.
const LEVELS = {
  easy:   { about: 'aboutEasy' },
  medium: { about: 'aboutMedium' },
  hard:   { about: 'aboutHard' },
  expert: { about: 'aboutExpert' }
};
// Two people on one phone choose the rules instead of a level
const FRIEND_RULES = {
  classic:  { rule: 'plain', about: 'aboutPlain' },
  twoBalls: { rule: 'twoBalls', about: 'aboutTwoBalls' },
  blocks:   { rule: 'blocks', about: 'aboutBlocks' },
  shrink:   { rule: 'shrink', about: 'aboutShrink' },
  curve:    { rule: 'curve', about: 'aboutCurve' }
};
const WALL_LEVELS = {
  easy:   { about: 'aboutWallEasy' },
  medium: { about: 'aboutWallMedium' },
  hard:   { about: 'aboutWallHard' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for variant and noScore.
// rule: see rules.js. friend: for two people.
const MODES = {
  classic:  { about: 'aboutClassic', levels: LEVELS, noScore: true, rule: 'plain' },
  friend:   { about: 'aboutFriend', levels: FRIEND_RULES, noScore: true, picksRules: true, friend: true },
  wall:     { about: 'aboutWall', levels: WALL_LEVELS, rule: 'wall' },
  twoBalls: { about: 'aboutTwoBalls', levels: LEVELS, noScore: true, variant: true, rule: 'twoBalls' },
  blocks:   { about: 'aboutBlocks', levels: LEVELS, noScore: true, variant: true, rule: 'blocks' },
  shrink:   { about: 'aboutShrink', levels: LEVELS, noScore: true, variant: true, rule: 'shrink' },
  curve:    { about: 'aboutCurve', levels: LEVELS, noScore: true, variant: true, rule: 'curve' }
};

function makeWorld(mode, level) {
  const { friend, rule } = MODES[mode];
  return makeReboundWorld(friend ? { rule: FRIEND_RULES[level].rule, level: null } : { rule, level });
}

// won: did the player at the bottom win? Against the wall, score is the number of hits.
const detailsOf = ({ mode, world }) => (mode === 'wall' ? { score: world.score[0] } :
  { won: world.over === 0, points: world.score, longest: world.longest });

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. */

// Two more columns than the ones in statistics-page.js
COLUMNS.lostGames = { text: 'statLost', show: ({ games }) => games.length - wonOf(games).length };
COLUMNS.rally = { text: 'statRally', show: ({ games }) => Math.max(0, ...games.map(({ longest }) => longest)) };

function makeStatistics() {
  const games = readStatistics(), computer = games.filter(({ mode }) => mode !== 'wall' && mode !== 'friend');
  const columnsOf = mode => ({ wall: ['played', 'bestScore', 'averageScore'], friend: ['played', 'rally'] })[mode] ?? ['won', 'lostGames', 'rally'];
  return {
    facts: games.length ? [
      [t('statPlayed'), games.length],
      [t('statWon'), percent(wonOf(computer).length, computer.length)],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf, bestOf: (mode, level) => (mode === 'wall' ? bestScore(mode, level) : 0) })
  };
}
