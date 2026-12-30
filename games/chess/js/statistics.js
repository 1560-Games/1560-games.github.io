/*
  1560 Games Chess, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  statistics.js: remembers every finished game and counts them.
  We keep one small line per game and no totals. The totals are counted when you look at them,
  so later we can add other statistics that also work for old games.
  Like everything else, this stays on the device.
*/

const STATISTICS_KEY = 'playfield.chess.statistics';   // do not change after release, see game.js

// The list of finished games, oldest first. One game looks like this:
//   { mode: 'computer', level: 'easy', rating: 900, human: 1, clock: '5+0', winner: 1, reason: 'checkmate',
//     moves: 34, help: false, date: '2026-12-23T21:30:00.000Z' }
// `moves` counts a move of white and one of black together, `help` means undo or a hint was used.
// `rating` is the strength of the level at that moment, because a level can change later.
function readStatistics() {
  try {
    const list = JSON.parse(localStorage.getItem(STATISTICS_KEY));
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}

function addToStatistics(finished) {
  try { localStorage.setItem(STATISTICS_KEY, JSON.stringify([...readStatistics(), finished])); } catch { /* no storage */ }
}

function clearStatistics() {
  try { localStorage.removeItem(STATISTICS_KEY); } catch { /* no storage */ }
}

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

// Everything for the statistics screen. `clock` is 'all', 'with' or 'without'.
function makeStatistics(clock = 'all') {
  const games = readStatistics().filter(finished => clock === 'all' || (clock === 'with') === Boolean(finished.clock));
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
    streak, bestStreak,
    withoutHelp: wins.filter(finished => !finished.help).length,
    fastest: wins.length ? Math.min(...wins.map(finished => finished.moves)) : null,
    online: countResults(games.filter(finished => finished.mode === 'online')),
    friends: countResults(games.filter(finished => finished.mode === 'friend'), () => 1)   // seen from white
  };
}

/* ---------- Estimated rating ----------
   The same idea as the rating of chess players ("Elo"): the difference between two ratings says how
   often you should win. Doing better than expected raises your rating, doing worse lowers it.
   It is worked out again from the list of games every time, so nothing extra is saved. */

const GAMES_NEEDED = 10;       // before that, the number would say very little
const STEP = 32;               // the most points one game can change
const START_RATING = 1200;     // see firstRating()

// How many points you should get on average: 0.5 against an equal player, 0.76 when you are 200 stronger
const expectedPoints = (rating, opponent) => 1 / (1 + 10 ** ((opponent - rating) / 400));

// How strong the computer was in a game. Games from before 26 December 2026 do not have that number.
// The beginner level was stronger then.
const ratingOfOpponent = ({ level, rating }) => rating ?? (level === 'beginner' ? 700 : COMPUTER_LEVELS[level].rating);

// The rating that fits the first games: the one where the expected points match the real points.
// We add two imaginary draws against START_RATING. Otherwise ten wins would mean "endlessly strong".
function firstRating(games) {
  const all = [...games, { opponent: START_RATING, points: 1 }, { opponent: START_RATING, points: 0 }];
  const points = all.reduce((sum, played) => sum + played.points, 0);
  let low = 0, high = 4000;
  while (high - low > .5) {                              // halve the gap until we are close enough
    const middle = (low + high) / 2;
    const expected = all.reduce((sum, { opponent }) => sum + expectedPoints(middle, opponent), 0);
    if (expected < points) low = middle; else high = middle;
  }
  return low;
}

// Returns { rating, change, missing }: the rating (null when there are too few games), what the last game
// changed, and how many games are still missing. Only games against the computer without undo or hint count.
function estimateRating(list = readStatistics()) {
  const games = list
    .filter(finished => finished.mode === 'computer' && !finished.help && COMPUTER_LEVELS[finished.level])
    .map(finished => ({
      opponent: ratingOfOpponent(finished),
      points: !finished.winner ? .5 : finished.winner === finished.human ? 1 : 0
    }));
  if (games.length < GAMES_NEEDED) return { rating: null, change: 0, missing: GAMES_NEEDED - games.length };

  let rating = firstRating(games.slice(0, GAMES_NEEDED)), before = rating;
  for (const { opponent, points } of games.slice(GAMES_NEEDED)) {
    before = rating;
    rating += STEP * (points - expectedPoints(rating, opponent));
  }
  return { rating: Math.round(rating), change: Math.round(rating) - Math.round(before), missing: 0 };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { countResults, expectedPoints, estimateRating };
