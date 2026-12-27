/*
  1560 Games Pinball, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, the stars and the statistics.
  The rules are in rules.js, the tables in makers.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'pinball';

// 12345 -> "12 345", "12,345" or "12.345", as people write it in the language of the player
const writePoints = score => score.toLocaleString(language);

// What easy, medium and hard change is in PHYSICS in rules.js
const LEVELS = {
  easy:   { about: 'aboutEasy' },
  medium: { about: 'aboutMedium' },
  hard:   { about: 'aboutHard' }
};
const PLAYER_LEVELS = {
  two:   { players: 2, about: 'aboutPlayers' },
  three: { players: 3, about: 'aboutPlayers' },
  four:  { players: 4, about: 'aboutPlayers' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, numbered and noScore.
// rules: goes to makePinballWorld() in rules.js. isMirrored and isDark only change what you see, see screen.js.
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, showScore: writePoints },
  classic: { about: 'aboutClassic', levels: LEVELS, showScore: writePoints },
  tables:  { about: 'aboutTables', levels: { tables: {} }, numbered: MOST_TABLES, noScore: true },
  friends: { about: 'aboutFriends', levels: PLAYER_LEVELS, noScore: true, asksPlayers: true },
  clock:   { about: 'aboutClock', levels: LEVELS, variant: true, showScore: writePoints, rules: { seconds: 120 } },
  single:  { about: 'aboutSingle', levels: LEVELS, variant: true, showScore: writePoints, rules: { balls: 1, save: false } },
  twin:    { about: 'aboutTwin', levels: LEVELS, variant: true, showScore: writePoints, rules: { isTwin: true } },
  mirror:  { about: 'aboutMirror', levels: LEVELS, variant: true, showScore: writePoints, isMirrored: true },
  night:   { about: 'aboutNight', levels: LEVELS, variant: true, showScore: writePoints, isDark: true }
};

function makeWorld(mode, level, seed) {
  const { daily, numbered, rules, levels } = MODES[mode], number = daily ? numberOfDay(seed) : numbered ? seed : 0;
  return makePinballWorld({
    plan: number ? makePlan(number) : OWL_TABLE,
    level: numbered ? levelOfNumber(number) : Object.hasOwn(PHYSICS, level) ? level : 'medium',
    players: levels[level].players, ...rules
  });
}

/* ---------- Stars ----------
   For a numbered table. GOALS in goals.js has what a computer player usually gets there, in hundreds of points. */

const goalsOf = number => {
  const usual = parseInt(GOALS.split(' ')[number - 1], 36) * 100;
  return [.3, .8, 1.8].map(times => Math.round(usual * times / 500) * 500);
};
const starsFor = (number, score) => goalsOf(number).filter(goal => score >= goal).length;

// What the statistics keep of a finished game
function detailsOf({ number, world: { players } }) {
  const [{ score, allLights }] = players;
  if (players.length > 1) return { top: Math.max(...players.map(player => player.score)) };
  if (!number) return { score, allLights };
  const stars = starsFor(number, score);
  return { score, allLights, number, stars, won: stars > 0 };
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. */

COLUMNS.highest = { text: 'statBest', show: ({ games, best }) => writePoints(Math.max(best ?? 0, ...games.map(({ score }) => score ?? 0))).replace(/^0$/, '') };
COLUMNS.usual = { text: 'statAverage', show: ({ games }) => (games.length ? writePoints(Math.round(sumOf(games, 'score') / games.length)) : null) };

function makeStatistics() {
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statPlayed'), games.length],
      [t('statAllLights'), sumOf(games, 'allLights')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: withNumberTable(modeTables({
      columnsOf: mode => (MODES[mode].asksPlayers ? ['played'] : ['played', 'highest', 'usual']),
      bestOf: (mode, level) => (MODES[mode].noScore ? 0 : bestScore(mode, level))
    }), 'tables')
  };
}
