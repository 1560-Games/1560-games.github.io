/*
  1560 Games Checkers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  statistics.js: remembers every finished game and counts them.
  We keep one small line per game and no totals. The totals are counted when you look at them,
  so later we can add other statistics that also work for old games.
  Like everything else, this stays on the device.
*/

const STATISTICS_KEY = 'checkers.statistics';      // do not change after release, see game.js

// The list of finished games, oldest first. One game looks like this:
//   { mode: 'computer', rules: 'international', goal: 'normal', level: 'easy', human: 1, winner: 1,
//     reason: 'noPieces', moves: 54, help: false, date: '2026-12-24T21:30:00.000Z' }
// `moves` counts a move of white and one of black together, `help` means undo or a hint was used.
function readStatistics() {
  const list = load(STATISTICS_KEY);
  return Array.isArray(list) ? list : [];
}

const addToStatistics = finished => save(STATISTICS_KEY, [...readStatistics(), finished]);
const clearStatistics = () => save(STATISTICS_KEY, []);

// Counts a list of games as won, drawn and lost, seen from one side.
// `sideOf` tells which side that is: the player, or simply white.
function countResults(games, sideOf = finished => finished.human) {
  const count = { won: 0, drawn: 0, lost: 0 };
  for (const finished of games) {
    if (!finished.winner) count.drawn++;
    else if (finished.winner === sideOf(finished)) count.won++;
    else count.lost++;
  }
  return count;
}

// Everything for the statistics screen. `wanted` says which games to count, for example
// { rules: 'russian' }, or {} for all games.
function makeStatistics(wanted = {}, list = readStatistics()) {
  const games = list.filter(finished => Object.entries(wanted).every(([name, value]) => finished[name] === value));
  const computer = games.filter(finished => finished.mode === 'computer');
  const wins = computer.filter(finished => finished.winner === finished.human);

  // Wins in a row: the longest row ever, and the one that is still going on
  let streak = 0, bestStreak = 0;
  for (const finished of computer) {
    streak = finished.winner === finished.human ? streak + 1 : 0;
    bestStreak = Math.max(bestStreak, streak);
  }

  return {
    played: computer.length,
    total: countResults(computer),
    levels: Object.fromEntries(Object.keys(COMPUTER_LEVELS).map(level =>
      [level, countResults(computer.filter(finished => finished.level === level))])),
    online: countResults(games.filter(finished => finished.mode === 'online')),
    streak, bestStreak,
    withoutHelp: wins.filter(finished => !finished.help).length,
    friends: countResults(games.filter(finished => finished.mode === 'friend'), () => 1)   // seen from white
  };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { countResults, makeStatistics };
