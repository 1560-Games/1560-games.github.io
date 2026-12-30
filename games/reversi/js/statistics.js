/*
  1560 Games Reversi, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  statistics.js: remembers every finished game and counts them.
  We keep one small line per game and no totals. The totals are counted when you look at them,
  so later we can add other statistics that also work for old games.
  Like everything else, this stays on the device.
*/

const STATISTICS_KEY = 'reversi.statistics';   // do not change after release, see game.js

// The list of finished games, oldest first. One game looks like this:
//   { mode: 'computer', level: 'easy', human: 1, winner: 1, reason: 'most', black: 38, white: 26,
//     variant: { size: 8, goal: 'most', start: 'classic', holes: [] }, help: false, date: '2026-12-24T09:30:00.000Z' }
// `help` means undo or a hint was used.
function readStatistics() {
  const list = load(STATISTICS_KEY);
  return Array.isArray(list) ? list : [];
}

const addToStatistics = finished => save(STATISTICS_KEY, [...readStatistics(), finished]);
const clearStatistics = () => save(STATISTICS_KEY, []);

// Counts a list of games as won, drawn and lost, seen from one side.
// `sideOf` tells which side that is: the player, or simply black.
function countResults(games, sideOf = finished => finished.human) {
  const count = { won: 0, drawn: 0, lost: 0 };
  for (const finished of games) {
    if (!finished.winner) count.drawn++;
    else if (finished.winner === sideOf(finished)) count.won++;
    else count.lost++;
  }
  return count;
}

// `which` is 'all', 'normal' (8 by 8 with the usual rules) or 'variants'.
function makeStatistics(which = 'all', list = readStatistics()) {
  const games = list.filter(({ variant }) => which === 'all' || isNormal(variant) === (which === 'normal'));
  const computer = games.filter(finished => finished.mode === 'computer');
  return {
    played: computer.length,
    total: countResults(computer),
    withoutHelp: computer.filter(finished => finished.winner === finished.human && !finished.help).length,
    levels: Object.fromEntries(Object.keys(COMPUTER_LEVELS).map(level =>
      [level, countResults(computer.filter(finished => finished.level === level))])),
    online: countResults(games.filter(finished => finished.mode === 'online')),
    friends: countResults(games.filter(finished => finished.mode === 'friend'), () => 1)   // seen from black
  };
}
