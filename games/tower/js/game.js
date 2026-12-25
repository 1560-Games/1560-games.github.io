/*
  1560 Games Stacking tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'tower';

// hasLine: a dotted line shows where the block will come down. width: of the blocks. speed: how fast the crane goes, in radians per second (6.3 is once there and back).
const LEVELS = {
  easy:   { width: 2.8, speed: 1.25, hasLine: true, about: 'aboutEasy' },
  medium: { width: 2.3, speed: 1.7, about: 'aboutMedium' },
  hard:   { width: 1.8, speed: 2.3, about: 'aboutHard' }
};
// When you build yourself there is no crane. The level is then how many blocks you may lose.
const BUILD_LEVELS = {
  easy:   { width: 2.4, speed: 0, lives: 5, about: 'aboutFiveLives' },
  medium: { width: 2.2, speed: 0, lives: 3, about: 'aboutThreeLives' },
  hard:   { width: 2, speed: 0, lives: 1, about: 'aboutOneLife' }
};
const DUEL = { width: 2.1, speed: 2 };

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, noScore and picksRules.
// The other names (rule, shapes, base, wind and so on) are explained in rules.js.
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true },
  classic: { about: 'aboutClassic', levels: LEVELS },
  build:   { about: 'aboutBuild', levels: BUILD_LEVELS, rule: 'build', shapes: true, isHeight: true },
  friend:  { about: 'aboutFriend', noScore: true, picksRules: true, players: true, levels: {
    normal: { ...DUEL, about: 'aboutNormal' },
    shapes: { ...DUEL, about: 'aboutShapes', shapes: true },
    rocking: { ...DUEL, about: 'aboutRocking', base: 'round' }
  } },
  shapes:  { about: 'aboutShapes', levels: LEVELS, variant: true, shapes: true },
  windy:   { about: 'aboutWindy', levels: LEVELS, variant: true, wind: 1.5 },
  rocking: { about: 'aboutRocking', levels: LEVELS, variant: true, base: 'round' },
  moon:    { about: 'aboutMoon', levels: LEVELS, variant: true, pull: 5, drifts: true }
};

function makeWorld(mode, level, seed) {
  const { rule, players, wind, pull, drifts, ...ways } = MODES[mode], { width, speed, lives = 3, ...own } = ways.levels[level];
  return makeTowerWorld({
    rule, wind, pull, drifts, seed, level: { width, speed }, shapes: own.shapes ?? ways.shapes, base: own.base ?? ways.base,
    lives: players ? null : lives, players: players ? [0, 0] : null
  });
}

// Whoever builds plays for height. A block is a toy of 8 centimetres high.
const centimetres = height => Math.round(height * 10);

function detailsOf({ mode, world: { score, height, over, players } }) {
  if (players) return { won: over === 'won' && players[0] > players[1] };
  return { score: MODES[mode].isHeight ? centimetres(height) : score, blocks: score, height: centimetres(height) };
}

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics(), most = name => Math.max(0, ...games.map(played => played[name] ?? 0));
  COLUMNS.firstWon ??= { text: 'statWon', show: ({ games }) => wonOf(games).length };
  COLUMNS.secondWon ??= { text: 'statWon', show: ({ games }) => games.length - wonOf(games).length };
  return {
    facts: games.length ? [
      [t('statBlocks'), sumOf(games, 'blocks')],
      [t('statHighest'), t('height', { n: most('height') })],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: mode => (MODES[mode].noScore ? ['played', 'firstWon', 'secondWon'] : ['played', 'bestScore', 'averageScore']),
      bestOf: bestScore
    }).map(table => (table.columns.includes('firstWon') ? { ...table, headings: [t('statPlayed'), t('player', { n: 1 }), t('player', { n: 2 })] } : table))
  };
}
