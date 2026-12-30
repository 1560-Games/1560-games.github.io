/*
  1560 Games Mini golf, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  game.js: the ways to play, and the statistics.
  The rules are in rules.js, the holes in holes.js. Starting, saving and best scores are in arcade-game.js.
*/

// The start of every name we save under. Do not change it after release:
// players would lose their saved games and best scores.
const STORAGE_NAME = 'minigolf';

// line: how far ahead you see where the ball will go, in squares. pace: how fast the machines move.
const LEVELS = {
  easy:   { line: 9, pace: .75, about: 'aboutEasy' },
  medium: { line: 3, pace: 1, about: 'aboutMedium' },
  hard:   { line: 1, pace: 1.3, about: 'aboutHard' }
};
const PLAYER_LEVELS = {
  two:   { players: 2, line: 4, pace: 1, about: 'aboutPlayers' },
  three: { players: 3, line: 4, pace: 1, about: 'aboutPlayers' },
  four:  { players: 4, line: 4, pace: 1, about: 'aboutPlayers' }
};

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant, lowest and noScore.
// course, rule and amount: see rules.js. online: see online-turns.js.
const MODES = {
  daily:    { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, lowest: true, course: 'new', amount: 6 },
  garden:   { about: 'aboutGarden', levels: LEVELS, lowest: true, course: 'garden' },
  machines: { about: 'aboutMachines', levels: LEVELS, lowest: true, course: 'machines' },
  friends:  { about: 'aboutFriends', levels: PLAYER_LEVELS, noScore: true, asksPlayers: true, online: ['two'], course: 'new', amount: 6 },
  both:     { about: 'aboutBoth', levels: LEVELS, variant: true, lowest: true, course: 'both' },
  fresh:    { about: 'aboutFresh', levels: LEVELS, variant: true, lowest: true, course: 'new', amount: 9 },
  ice:      { about: 'aboutIce', levels: LEVELS, variant: true, lowest: true, course: 'garden', rule: 'ice' },
  bank:     { about: 'aboutBank', levels: LEVELS, variant: true, lowest: true, course: 'garden', rule: 'bank' }
};

function makeWorld(mode, level, seed) {
  const { course, amount, rule, levels } = MODES[mode], { pace, players } = levels[level];
  return makeGolfWorld({ course, amount, rule, seed, pace, players });
}

// With friends there is no score: you play each other
function detailsOf({ mode, world: { cards } }) {
  if (MODES[mode].noScore) return { holes: cards[0].length };
  const [card] = cards;
  return { score: totalOf(card), holes: card.length, aces: card.filter(strokes => strokes === 1).length };
}

// The best round is the one with the fewest strokes, see statistics-page.js
COLUMNS.fewest = { text: 'statBest', show: ({ best }) => best };

// What the statistics page shows
function makeStatistics() {
  const games = onlineTurns.otherGames();
  return {
    facts: games.length ? [
      [t('statHoles'), sumOf(games, 'holes')],
      [t('statAces'), sumOf(games, 'aces')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [...modeTables({
      columnsOf: mode => (MODES[mode].noScore ? ['played'] : ['played', 'fewest', 'averageScore']),
      bestOf: bestScore
    }), onlineTurns.table()]
  };
}

/* ---------- Online ----------
   What arcade-online.js has to know. A line is a stroke: the angle, how hard, and what the clock of the machines said:
     shot -1.57080 0.350 12.408
   So while you aim the machines can go on, and that is different on every phone. For that reason a stroke is only over when no
   machine can touch the ball any more: either it lies out of their way, or it was pushed there. */

const onlineMoves = {
  game: 'minigolf',
  about: 'aboutPlayers',
  lowest: true,
  begin: (world, starter) => { world.player = world.first = starter; },
  play(world, text) {
    const [angle, power, time] = text.match(/^shot (-?\d\.\d{5}) ([01]\.\d{3}) (\d{1,6}\.\d{3})$/)?.slice(1).map(Number) ?? [];
    if (angle === undefined || power > 1 || !onlineMoves.isResting(world) || world.over) return null;
    world.time = time;
    return shoot(world, angle, power);
  },
  step(world, seconds) {
    if (!onlineMoves.isResting(world)) return playGolf(world, seconds);
    world.time += seconds * world.pace;
    return [];
  },
  isResting: world => Boolean(world.over) || (canShoot(world) && !(world.since < LONGEST && canBeTouched(world))),
  scoresOf: ({ cards }) => cards.map(totalOf),
  endText: () => t('fewestOnline')
};

const shotLine = ({ time }, angle, power) => `shot ${angle.toFixed(5)} ${power.toFixed(3)} ${time.toFixed(3)}`;
