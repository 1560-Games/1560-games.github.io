/*
  1560 Games Button Box, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'buttonbox';

// colours: how many different buttons, at most 7. swaps: how many you get. time: in seconds.
// about: the key of the description in texts.js.
// Careful: other numbers for Medium also change the Daily games from that moment on.
const level = (about, colours, swaps, time) => ({ about, colours, swaps, time });
const LEVELS = { easy: level('fiveColours', 5, 30, 120), medium: level('sixColours', 6, 30, 120), hard: level('sevenColours', 7, 30, 120) };
const ORDER_LEVELS = { easy: level('fiveColours', 5, 14), medium: level('sixColours', 6, 18), hard: level('sevenColours', 7, 22) };
const PATCH_LEVELS = { easy: level('fiveColours', 5, 22), medium: level('sixColours', 6, 28), hard: level('sevenColours', 7, 34) };
const FRIEND_LEVELS = { easy: level('fiveColours', 5, 12), medium: level('sixColours', 6, 12), hard: level('sevenColours', 7, 12) };

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and noScore,
// and online-turns.js for online.
// rule: see rules.js
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'score' },
  classic: { about: 'aboutClassic', levels: LEVELS, rule: 'score' },
  orders:  { about: 'aboutOrders', levels: ORDER_LEVELS, rule: 'orders' },
  friend:  { about: 'aboutFriend', levels: FRIEND_LEVELS, noScore: true, rule: 'friend', online: true },
  patches: { about: 'aboutPatches', levels: PATCH_LEVELS, variant: true, rule: 'patches' },
  rush:    { about: 'aboutRush', levels: LEVELS, variant: true, rule: 'rush' },
  endless: { about: 'aboutEndless', levels: { medium: LEVELS.medium, hard: LEVELS.hard }, variant: true, rule: 'endless' },
  knots:   { about: 'aboutKnots', levels: LEVELS, variant: true, rule: 'knots' }
};

const makeWorld = (mode, level, seed) => makeButtonWorld({ level: MODES[mode].levels[level], rule: MODES[mode].rule, seed });

const detailsOf = ({ world }) => ({
  score: world.score, cleared: world.cleared, chain: world.bestChain, ...(world.stage && { stage: world.stage }), ...(world.scores && { scores: world.scores })
});

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = onlineTurns.otherGames();
  return {
    facts: games.length ? [
      [t('statCleared'), sumOf(games, 'cleared')],
      [t('statChain'), Math.max(...games.map(({ chain }) => chain))],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [...modeTables({
      columnsOf: mode => (mode === 'friend' ? ['played'] : ['played', 'bestScore', 'averageScore']),
      bestOf: bestScore
    }), onlineTurns.table()]
  };
}

/* ---------- Online ----------
   What arcade-online.js has to know. A line is a swap: the numbers of the two squares, such as "27-28". Everything on the board
   is counted in whole numbers, so both phones always get the same buttons. */

const onlineMoves = {
  game: 'button-box',
  play(world, text) {
    const cells = text.match(/^(\d{1,2})-(\d{1,2})$/)?.slice(1).map(Number);
    if (!cells || cells.some(cell => cell >= SIZE * SIZE) || !canSwap(world.board, ...cells)) return null;
    const events = swapButtons(world, ...cells);
    return events.length ? events : null;
  },
  step: playButtons,
  isResting: ({ phase, over }) => phase === 'still' || Boolean(over)
};
