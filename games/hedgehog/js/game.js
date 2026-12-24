/*
  1560 Games Hedgehog Walk, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'hedgehog';

// traffic: how fast and busy it is, 1 is normal. creep: how fast the screen moves on by itself in an
// endless walk, in rows per second. lives: hedgehogs in a crossing. about: a key in texts.js.
const LEVELS = {
  easy:   { traffic: .75, creep: .25, lives: 5, about: 'aboutEasy' },
  medium: { traffic: 1, creep: .45, lives: 4, about: 'aboutMedium' },
  hard:   { traffic: 1.3, creep: .7, lives: 3, about: 'aboutHard' }
};
// An endless walk always has one hedgehog, so its texts say nothing about that
const WALK_LEVELS = {
  easy:   { ...LEVELS.easy, about: 'aboutQuiet' },
  medium: { ...LEVELS.medium, about: 'aboutUsual' },
  hard:   { ...LEVELS.hard, about: 'aboutBusy' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily and variant.
// walk and kinds: see rules.js. seconds: play against the clock. isDark: you only see what is near.
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: WALK_LEVELS.medium }, daily: true, walk: 'endless' },
  classic: { about: 'aboutClassic', levels: LEVELS, walk: 'crossing' },
  endless: { about: 'aboutEndless', levels: WALK_LEVELS, walk: 'endless' },
  roads:   { about: 'aboutRoads', levels: WALK_LEVELS, variant: true, walk: 'endless', kinds: ['road', 'road', 'road', 'path', 'rail'] },
  river:   { about: 'aboutRiver', levels: WALK_LEVELS, variant: true, walk: 'endless', kinds: ['water'] },
  night:   { about: 'aboutNight', levels: WALK_LEVELS, variant: true, walk: 'endless', isDark: true },
  rush:    { about: 'aboutRush', levels: WALK_LEVELS, variant: true, walk: 'endless', seconds: 120 }
};

function makeWorld(mode, level, seed) {
  const { walk, kinds, levels, seconds = null } = MODES[mode], { traffic, creep, lives } = levels[level];
  return makeWalkWorld({ walk, kinds, seed, level: { traffic, creep }, timeLeft: seconds, lives: walk === 'crossing' ? lives : seconds ? null : 1 });
}

const detailsOf = ({ mode, world }) => ({ score: world.score, ...(mode === 'classic' ? { stage: world.stage } : { rows: world.furthest }) });

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics(), most = name => Math.max(0, ...games.map(played => played[name] ?? 0));
  return {
    facts: games.length ? [
      [t('statFurthest'), t('rows', { n: most('rows') })],
      [t('statStage'), most('stage') || '-'],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf: () => ['played', 'bestScore', 'averageScore'], bestOf: bestScore })
  };
}
