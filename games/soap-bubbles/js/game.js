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

// All ways to play, in the order of the start screen. See arcade-game.js for daily, variant and noScore,
// and online-turns.js for online.
// rule: see rules.js
const MODES = {
  daily:   { about: 'aboutDaily', levels: { medium: LEVELS.medium }, daily: true, rule: 'daily' },
  classic: { about: 'aboutClassic', levels: LEVELS, rule: 'clear' },
  endless: { about: 'aboutEndless', levels: LEVELS, rule: 'endless' },
  friend:  { about: 'aboutFriend', levels: LEVELS, noScore: true, rule: 'friend', online: true },
  rush:    { about: 'aboutRush', levels: LEVELS, variant: true, rule: 'rush' },
  few:     { about: 'aboutFew', levels: LEVELS, variant: true, rule: 'few' },
  stones:  { about: 'aboutStones', levels: LEVELS, variant: true, rule: 'stones' },
  open:    { about: 'aboutOpen', levels: LEVELS, variant: true, rule: 'open' }
};

const makeWorld = (mode, level, seed) => makeBubbleWorld({ level: MODES[mode].levels[level], rule: MODES[mode].rule, seed });

const detailsOf = ({ world }) => ({ score: world.score, popped: world.popped, shots: world.shots, ...(world.scores && { scores: world.scores }) });

// What the statistics page shows, see statistics-page.js
function makeStatistics() {
  const games = onlineTurns.otherGames();
  return {
    facts: games.length ? [
      [t('statPopped'), sumOf(games, 'popped')],
      [t('statPerShot'), averageOf([{ n: sumOf(games, 'popped') / Math.max(1, sumOf(games, 'shots')) }], 'n')],
      [t('statTime'), describeTime(sumOf(games, 'seconds'))]
    ] : [],
    tables: [...modeTables({
      columnsOf: mode => (mode === 'friend' ? ['played'] : ['played', 'bestScore', 'averageScore']),
      bestOf: bestScore
    }), onlineTurns.table()]
  };
}

/* ---------- Online ----------
   What arcade-online.js has to know. A line is one of these:
     shot -0.4512 3 7    the angle, and the row and the column where the bubble ended
     swap                changes the two bubbles. Your turn goes on
   Two phones can disagree about a bubble that is only just touched, see arcade-online.js. That is why the place is in the line.
   It must be where this angle leads, or an angle that differs less than you can see. */

const NEARLY = 1e-7;               // radians

const onlineMoves = {
  game: 'soap-bubbles',
  play(world, text) {
    if (text === 'swap') return toList(swapBubbles(world));
    const [angle, row, column] = text.match(/^shot (-?\d\.\d{4}) (\d{1,2}) (\d{1,2})$/)?.slice(1).map(Number) ?? [];
    if (angle === undefined || allowAngle(angle) !== angle) return null;
    if (![0, NEARLY, -NEARLY].some(more => String(endOfShot(world, angle + more)) === String([row, column]))) return null;
    return toList(shootBubble(world, angle, [row, column]));
  },
  step: playBubbles,
  isResting: ({ ball }) => !ball
};
const toList = events => (events.length ? events : null);

// The line for a shot at this angle
function shotLine(world, angle) {
  const rounded = allowAngle(angle).toFixed(4), most = Math.PI / 2 - LOWEST;
  // Rounding must not make the flattest shot too flat
  const fits = Math.abs(rounded) <= most ? rounded : (Math.sign(rounded) * (Math.floor(most * 1e4) / 1e4)).toFixed(4);
  return `shot ${fits} ${endOfShot(world, Number(fits)).join(' ')}`;
}
