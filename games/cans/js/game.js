/*
  1560 Games Tumbling Cans, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js, the stands in stands.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'cans';

// line: how far you see the ball fly. course: which drawn stands, see stands.js. stock: balls to begin with in Endless.
const LEVELS = {
  easy:   { line: 9, course: 'easy', stock: 8, about: 'aboutEasy' },
  medium: { line: 5, course: 'medium', stock: 6, about: 'aboutMedium' },
  hard:   { line: 2.5, course: 'hard', stock: 5, about: 'aboutHard' }
};
const PLAYER_LEVELS = {
  two:   { players: 2, line: 6, about: 'aboutPlayers' },
  three: { players: 3, line: 6, about: 'aboutPlayers' },
  four:  { players: 4, line: 6, about: 'aboutPlayers' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, lowest, noScore and asksPlayers.
// amount and rule: see rules.js. isEndless: new stands until your balls are gone.
// online: see online-turns.js.
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, lowest: true, amount: 5 },
  fair:    { about: 'aboutFair', levels: LEVELS, lowest: true, isDrawn: true },
  endless: { about: 'aboutEndless', levels: LEVELS, isEndless: true },
  friends: { about: 'aboutFriends', levels: PLAYER_LEVELS, noScore: true, asksPlayers: true, online: ['two'], amount: 4 },
  single:  { about: 'aboutSingle', levels: LEVELS, variant: true, amount: 10, rule: { single: true } },
  windy:   { about: 'aboutWindy', levels: LEVELS, variant: true, lowest: true, isDrawn: true, rule: { wind: 6 } },
  moon:    { about: 'aboutMoon', levels: LEVELS, variant: true, lowest: true, isDrawn: true, rule: { pull: 5 } },
  big:     { about: 'aboutBig', levels: LEVELS, variant: true, lowest: true, isDrawn: true, rule: { radius: .62 } }
};

function makeWorld(mode, level, seed) {
  const { levels, isDrawn, isEndless, amount, rule } = MODES[mode], { course, stock, players } = levels[level];
  return makeCansWorld({ course: isDrawn ? course : 'new', stock: isEndless ? stock : null, amount, players, rule, seed });
}

// With friends there is no score: you play each other
function detailsOf({ mode, world: { cards, cleared, tumbled } }) {
  if (MODES[mode].noScore) return { cans: tumbled };
  return { score: MODES[mode].isEndless ? cleared : MODES[mode].rule?.single ? tumbled : totalOf(cards[0]), cans: tumbled, aces: cards[0].filter(balls => balls === 1).length };
}

// Where the fewest balls are the best, see statistics-page.js
COLUMNS.fewest = { text: 'statBest', show: ({ best }) => best };

// What the statistics page shows
function makeStatistics() {
  const games = onlineTurns.otherGames();
  return {
    facts: games.length ? [
      [t('statCans'), sumOf(games, 'cans')],
      [t('statAces'), sumOf(games, 'aces')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [...modeTables({
      columnsOf: mode => (MODES[mode].noScore ? ['played'] : ['played', MODES[mode].lowest ? 'fewest' : 'bestScore', 'averageScore']),
      bestOf: bestScore
    }), onlineTurns.table()]
  };
}

/* ---------- Online ----------
   What arcade-online.js has to know. A line is a shot: the angle and how hard, such as "shot -0.70000 0.600". */

const onlineMoves = {
  game: 'cans',
  about: 'aboutPlayers',
  lowest: true,
  begin: (world, starter) => { world.player = world.first = starter; },
  play(world, text) {
    const [angle, power] = text.match(/^shot (-?\d\.\d{5}) ([01]\.\d{3})$/)?.slice(1).map(Number) ?? [];
    return angle === undefined || power > 1 || !canShoot(world) ? null : shoot(world, angle, power);
  },
  step: playCans,
  isResting: world => Boolean(world.over) || canShoot(world),
  scoresOf: ({ cards }) => cards.map(totalOf),
  endText: () => t('fewestOnline'),
  aside: asideSolids
};

const shotLine = (angle, power) => `shot ${allowedAngle(angle).toFixed(5)} ${power.toFixed(3)}`;
