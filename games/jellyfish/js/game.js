/*
  1560 Games Space Jellyfish, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'jellyfish';

// columns, rows: the size of a swarm. pace: how fast it goes, 1 is normal. stings: how many fall at once.
// shots: how many of your own can fly at once. about: the key of the description in texts.js.
const LEVELS = {
  easy:   { columns: 6, rows: 3, pace: .8, stings: 2, stingSpeed: 36, shots: 3, lives: 4, about: 'aboutEasy' },
  medium: { columns: 7, rows: 4, pace: 1, stings: 3, stingSpeed: 44, shots: 2, lives: 3, about: 'aboutMedium' },
  hard:   { columns: 8, rows: 5, pace: 1.25, stings: 4, stingSpeed: 54, shots: 2, lives: 3, about: 'aboutHard' }
};

// For two: the swarm is in the middle, so rows and stings are per player here.
const TOGETHER = {
  easy:   { ...LEVELS.easy, rows: 2, stingSpeed: 28 },
  medium: { ...LEVELS.medium, rows: 3, pace: .8, stings: 2, stingSpeed: 34 },
  hard:   { ...LEVELS.hard, columns: 7, rows: 3, pace: 1, stings: 3, stingSpeed: 42 }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily and variant.
// rule: see rules.js. players: 2 when a friend plays along on the same phone.
const MODES = {
  daily:    { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'plain' },
  classic:  { about: 'aboutClassic', levels: LEVELS, rule: 'plain' },
  together: { about: 'aboutTogether', levels: TOGETHER, rule: 'duo', players: 2 },
  divers:   { about: 'aboutDivers', levels: LEVELS, variant: true, rule: 'divers' },
  split:    { about: 'aboutSplit', levels: LEVELS, variant: true, rule: 'split' },
  sharp:    { about: 'aboutSharp', levels: LEVELS, variant: true, rule: 'sharp' },
  open:     { about: 'aboutOpen', levels: LEVELS, variant: true, rule: 'open' }
};

// Until December 2026 both rockets were at the bottom in Together. A game saved then goes on with a new swarm in the
// middle, and keeps its points, its rockets and the number of the swarm. screen.js calls this before the start screen appears.
function renewTogether() {
  const key = STORAGE_NAME + '.game.together', saved = load(key), old = saved?.world;
  if (!old || saved.finished || old.rule === 'duo' || !Object.hasOwn(TOGETHER, saved.level)) return;
  const world = makeWorld('together', saved.level, old.seed);
  Object.assign(world, { wave: old.wave - 1, score: old.score, beaten: old.beaten, lives: old.lives });
  nextSwarm(world);
  save(key, { ...saved, world });
}

const makeWorld = (mode, level, seed) =>
  makeJellyWorld({ level: MODES[mode].levels[level], rule: MODES[mode].rule, players: MODES[mode].players, seed });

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
