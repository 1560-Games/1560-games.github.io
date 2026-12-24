/*
  1560 Games Snake, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'snake';

// width and height in squares, pace in squares per second. about: the key of the description in texts.js.
const LEVELS = {
  easy:   { width: 11, height: 14, pace: 4.5, about: 'aboutEasy' },
  medium: { width: 13, height: 17, pace: 6.5, about: 'aboutMedium' },
  hard:   { width: 15, height: 20, pace: 9, about: 'aboutHard' }
};
// Without a clock only the size of the board counts
const CALM_LEVELS = {
  easy:   { ...LEVELS.easy, about: 'aboutSmall' },
  medium: { ...LEVELS.medium, about: 'aboutMiddle' },
  hard:   { ...LEVELS.hard, about: 'aboutLarge' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily and variant.
// rule: see rules.js
const MODES = {
  daily:     { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'walls' },
  classic:   { about: 'aboutClassic', levels: LEVELS, rule: 'walls' },
  open:      { about: 'aboutOpen', levels: LEVELS, variant: true, rule: 'open' },
  stones:    { about: 'aboutStones', levels: LEVELS, variant: true, rule: 'stones' },
  turnabout: { about: 'aboutTurnabout', levels: LEVELS, variant: true, rule: 'turnabout' },
  calm:      { about: 'aboutCalm', levels: CALM_LEVELS, variant: true, rule: 'calm' }
};

const makeWorld = (mode, level, seed) =>
  makeSnakeWorld({ ...MODES[mode].levels[level], rule: MODES[mode].rule, daily: MODES[mode].daily, seed });

const detailsOf = ({ world }) => ({ score: world.score, eaten: world.eaten, length: world.snake.length });

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statApples'), sumOf(games, 'eaten')],
      [t('statLongest'), Math.max(...games.map(played => played.length))],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf: () => ['played', 'bestScore', 'averageScore'], bestOf: bestScore })
  };
}
