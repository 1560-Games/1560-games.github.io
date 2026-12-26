/*
  1560 Games Runaway Cheese, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, the levels and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'cheese';

// speed and gap: see makeCheeseWorld() in rules.js. mice: seconds that the mice stay close after a bump.
// busy: after how many metres the path is as full as it gets.
const LEVELS = {
  easy:   { speed: { start: 8, most: 17, per: 1200 }, gap: { start: 1.6, least: .95 }, mice: 5, busy: 2500, about: 'aboutEasy' },
  medium: { speed: { start: 11, most: 23, per: 1000 }, gap: { start: 1.3, least: .75 }, mice: 8, busy: 1500, about: 'aboutMedium' },
  hard:   { speed: { start: 15, most: 28, per: 900 }, gap: { start: 1.05, least: .62 }, mice: 12, busy: 800, about: 'aboutHard' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and so on.
// rule: see rules.js. isFoggy: you only see what is near.
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'plain' },
  classic: { about: 'aboutClassic', levels: LEVELS, rule: 'plain' },
  sprint:  { about: 'aboutSprint', levels: LEVELS, variant: true, rule: 'sprint', lowest: true, showScore: tenths => sprintTime(tenths) },
  fog:     { about: 'aboutFog', levels: LEVELS, variant: true, rule: 'plain', isFoggy: true },
  mirror:  { about: 'aboutMirror', levels: LEVELS, variant: true, rule: 'mirror' }
};

const makeWorld = (mode, level, seed) => makeCheeseWorld({ ...MODES[mode].levels[level], rule: MODES[mode].rule, seed });

// The Sprint counts in tenths of a second: 754 becomes "1:15.4"
const sprintTime = tenths => `${formatTime(Math.floor(tenths / 10))}.${tenths % 10}`;

const detailsOf = ({ mode, world }) => ({
  score: mode === 'sprint' ? Math.round(world.time * 10) : world.score, grapes: world.grapes, far: world.far
});

// The best Sprint is the fastest one, see statistics-page.js
COLUMNS.fastest = { text: 'statBest', show: ({ best }) => (best ? sprintTime(best) : null) };
COLUMNS.usualTime = { text: 'statAverage', show: ({ games }) => (games.length ? sprintTime(Math.round(sumOf(games, 'score') / games.length)) : null) };

// What the statistics page shows
function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statGrapes'), sumOf(games, 'grapes')],
      [t('statFar'), t('metres', { n: Math.max(...games.map(played => played.far)) })],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({ columnsOf: mode => (mode === 'sprint' ? ['played', 'fastest', 'usualTime'] : ['played', 'bestScore', 'averageScore']), bestOf: bestScore })
  };
}
