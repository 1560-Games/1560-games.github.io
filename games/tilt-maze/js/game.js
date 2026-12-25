/*
  1560 Games Tilting maze, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best times.
const STORAGE_NAME = 'tiltmaze';

// cols and rows: squares of the maze. holes: how many. posts: places on the way where you start again after a fall.
const LEVELS = {
  easy:   { cols: 5, rows: 7, holes: 5, posts: 1, about: 'aboutEasy' },
  medium: { cols: 6, rows: 9, holes: 12, posts: 2, about: 'aboutMedium' },
  hard:   { cols: 7, rows: 11, holes: 24, posts: 3, about: 'aboutHard' },
  expert: { cols: 9, rows: 13, holes: 44, posts: 4, about: 'aboutExpert' }
};
// Without holes a maze can be bigger. In a trip, holes is a part of the squares: .2 is one in five.
const OPEN_LEVELS = {
  easy:   { cols: 7, rows: 10, holes: 0, posts: 0, about: 'aboutSmall' },
  medium: { cols: 9, rows: 13, holes: 0, posts: 0, about: 'aboutBig' },
  hard:   { cols: 12, rows: 17, holes: 0, posts: 0, about: 'aboutHuge' }
};
const TRIP_LEVELS = {
  easy:   { holes: .1, about: 'aboutFewHoles' },
  medium: { holes: .2, about: 'aboutSomeHoles' },
  hard:   { holes: .32, about: 'aboutManyHoles' }
};
const TRIP_LIVES = 3;

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, lowest and isTime.
// rule: see rules.js. isDark: you only see what is near.
const RACE = { lowest: true, isTime: true };
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'race', ...RACE },
  classic: { about: 'aboutClassic', levels: LEVELS, rule: 'race', ...RACE },
  trip:    { about: 'aboutTrip', levels: TRIP_LEVELS, rule: 'trip' },
  open:    { about: 'aboutOpen', levels: OPEN_LEVELS, variant: true, rule: 'race', ...RACE },
  stars:   { about: 'aboutStars', levels: LEVELS, variant: true, rule: 'stars', ...RACE },
  twins:   { about: 'aboutTwins', levels: LEVELS, variant: true, rule: 'twins', ...RACE },
  night:   { about: 'aboutNight', levels: LEVELS, variant: true, rule: 'race', isDark: true, ...RACE }
};

function makeWorld(mode, level, seed) {
  const { rule, levels } = MODES[mode], { about, ...size } = levels[level];
  return makeMazeWorld({ rule, size, seed, lives: rule === 'trip' ? TRIP_LIVES : null });
}

// In a trip the score is the number of mazes you got through. In all other modes it is the time.
const detailsOf = ({ mode, world, seconds }) => ({ score: mode === 'trip' ? world.number - 1 : Math.max(1, Math.round(seconds)), won: mode !== 'trip', falls: world.falls });

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics(), races = games.filter(({ mode }) => mode !== 'trip');
  return {
    facts: games.length ? [
      [t('statMazes'), races.length + sumOf(games.filter(({ mode }) => mode === 'trip'), 'score')],
      [t('statNoFalls'), races.filter(({ falls }) => falls === 0).length],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: mode => (mode === 'trip' ? ['played', 'bestScore', 'averageScore'] : ['solved', 'bestTime', 'averageTime']),
      bestOf: (mode, level) => bestScore(mode, level) || undefined
    })
  };
}
