/*
  1560 Games Space Gravel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'gravel';

// rocks: how many in the first wave. pace: how fast they drift, 1 is normal. drone: about how many seconds between
// two drones. miss: how badly a drone aims, in radians. about: the key of the description in texts.js.
const LEVELS = {
  easy:   { rocks: 2, pace: .75, drone: 40, miss: 1, lives: 4, about: 'aboutEasy' },
  medium: { rocks: 3, pace: 1, drone: 28, miss: .6, lives: 3, about: 'aboutMedium' },
  hard:   { rocks: 4, pace: 1.35, drone: 18, miss: .3, lives: 3, about: 'aboutHard' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily and variant.
// rule: see rules.js. players: 2 when a friend plays along on the same phone.
const MODES = {
  daily:    { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'plain' },
  classic:  { about: 'aboutClassic', levels: LEVELS, rule: 'plain' },
  together: { about: 'aboutTogether', levels: LEVELS, rule: 'plain', players: 2 },
  walls:    { about: 'aboutWalls', levels: LEVELS, variant: true, rule: 'walls' },
  star:     { about: 'aboutStar', levels: LEVELS, variant: true, rule: 'star' },
  anchor:   { about: 'aboutAnchor', levels: LEVELS, variant: true, rule: 'anchor' },
  still:    { about: 'aboutStill', levels: LEVELS, variant: true, rule: 'still' }
};

const makeWorld = (mode, level, seed) =>
  makeGravelWorld({ level: MODES[mode].levels[level], rule: MODES[mode].rule, players: MODES[mode].players, seed });

const detailsOf = ({ world }) => ({ score: world.score, beaten: world.beaten, wave: world.wave });

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statBeaten'), sumOf(games, 'beaten')],
      [t('statWave'), Math.max(...games.map(played => played.wave))],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf: () => ['played', 'bestScore', 'averageScore'], bestOf: bestScore })
  };
}
