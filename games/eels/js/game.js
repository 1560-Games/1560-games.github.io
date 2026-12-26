/*
  1560 Games Eel Pond, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, the levels and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'eels';

// rivals, sizes, radius and shrimps: see makePondWorld() in rules.js. skill: see computer.js
const LEVELS = {
  easy:   { rivals: 7, sizes: [8, 40], radius: 36, shrimps: 260, skill: { every: 24, sight: 4, sleepy: .22, hunts: 0 }, about: 'aboutEasy' },
  medium: { rivals: 10, sizes: [10, 80], radius: 40, shrimps: 280, skill: { every: 15, sight: 5, sleepy: .08, hunts: .02 }, about: 'aboutMedium' },
  hard:   { rivals: 13, sizes: [10, 140], radius: 44, shrimps: 300, skill: { every: 8, sight: 8, sleepy: 0, hunts: .04 }, about: 'aboutHard' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and so on.
// The other values change the level, see makePondWorld().
const long = { showScore: n => t('long', { n }) };
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, ...long, change: { rule: 'clock', seconds: 120 } },
  classic: { about: 'aboutClassic', levels: LEVELS, ...long, change: { rule: 'endless' } },
  last:    { about: 'aboutLast', levels: LEVELS, variant: true, noScore: true, change: { rule: 'last', smallest: 2.5 } },
  clock:   { about: 'aboutClock', levels: LEVELS, variant: true, ...long, change: { rule: 'clock', seconds: 180 } },
  giants:  { about: 'aboutGiants', levels: LEVELS, variant: true, ...long, change: { rule: 'endless', sizes: [120, 320] } }
};

const makeWorld = (mode, level, seed) => makePondWorld({ ...MODES[mode].levels[level], ...MODES[mode].change, seed });

// Endless counts how long you once were, the clock how long you are at the end
const sizeOf = ({ rule, eels, most }) => centimetres(rule === 'clock' ? (isIn(eels[0]) ? eels[0].mass : START_MASS) : most);

const detailsOf = ({ mode, world }) => ({
  ...(MODES[mode].noScore ? { won: world.over === 'won' } : { score: sizeOf(world) }),
  eaten: world.eaten, caught: world.caught, most: centimetres(world.most)
});

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statCaught'), sumOf(games, 'caught')],
      [t('statLongest'), t('long', { n: Math.max(...games.map(played => played.most)) })],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf: mode => (MODES[mode].noScore ? ['played', 'won'] : ['played', 'bestScore', 'averageScore']), bestOf: bestScore })
  };
}
