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
// course, rule and amount: see rules.js.
const MODES = {
  daily:    { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, lowest: true, course: 'new', amount: 6 },
  garden:   { about: 'aboutGarden', levels: LEVELS, lowest: true, course: 'garden' },
  machines: { about: 'aboutMachines', levels: LEVELS, lowest: true, course: 'machines' },
  friends:  { about: 'aboutFriends', levels: PLAYER_LEVELS, noScore: true, asksPlayers: true, course: 'new', amount: 6 },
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
  const games = readStatistics();
  return {
    facts: games.length ? [
      [t('statHoles'), sumOf(games, 'holes')],
      [t('statAces'), sumOf(games, 'aces')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: modeTables({
      columnsOf: mode => (MODES[mode].noScore ? ['played'] : ['played', 'fewest', 'averageScore']),
      bestOf: bestScore
    })
  };
}
