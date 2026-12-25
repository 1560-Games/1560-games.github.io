/*
  1560 Games Soap Bubbles, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'soapbubbles';

// colours: how many different ones. rows: how many at the start. patience: after so many shots without popping
// there is a new row. sight: how far you see where your bubble goes, in bubbles. shotsPerRow: only for Few shots.
// about: the key of the description in texts.js.
const LEVELS = {
  easy:   { colours: 4, rows: 5, patience: 7, sight: 99, shotsPerRow: 6, about: 'aboutEasy' },
  medium: { colours: 5, rows: 6, patience: 6, sight: 14, shotsPerRow: 6, about: 'aboutMedium' },
  hard:   { colours: 6, rows: 8, patience: 5, sight: 7, shotsPerRow: 6, about: 'aboutHard' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and noScore.
// rule: see rules.js
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'daily' },
  classic: { about: 'aboutClassic', levels: LEVELS, rule: 'clear' },
  endless: { about: 'aboutEndless', levels: LEVELS, rule: 'endless' },
  friend:  { about: 'aboutFriend', levels: LEVELS, noScore: true, rule: 'friend' },
  rush:    { about: 'aboutRush', levels: LEVELS, variant: true, rule: 'rush' },
  few:     { about: 'aboutFew', levels: LEVELS, variant: true, rule: 'few' },
  stones:  { about: 'aboutStones', levels: LEVELS, variant: true, rule: 'stones' },
  open:    { about: 'aboutOpen', levels: LEVELS, variant: true, rule: 'open' }
};

const makeWorld = (mode, level, seed) => makeBubbleWorld({ level: MODES[mode].levels[level], rule: MODES[mode].rule, seed });

const detailsOf = ({ world }) => ({ score: world.score, popped: world.popped, shots: world.shots, ...(world.scores && { scores: world.scores }) });

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statPopped'), sumOf(games, 'popped')],
      [t('statPerShot'), averageOf([{ n: sumOf(games, 'popped') / Math.max(1, sumOf(games, 'shots')) }], 'n')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: mode => (mode === 'friend' ? ['played'] : ['played', 'bestScore', 'averageScore']),
      bestOf: bestScore
    })
  };
}
