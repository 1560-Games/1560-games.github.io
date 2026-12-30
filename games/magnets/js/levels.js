/*
  Magnets, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'magnets';

// The id is width x height, d = how hard the thinking is, S = some of the numbers around the board are missing.
// The size does not change how hard the thinking is:
//   e: the neighbours of a square, or one number that is ready, are enough
//   t: also counting how many magnets still fit in a row, and what that leaves for the others
const DAILY = { easy: '5x6de', medium: '6x7dt', hard: '7x8dt', expert: '8x9dt' };
const DIFFICULTIES = { easy: 'de', medium: 'dt' };
const SIZES = { small: '5x6', medium: '6x7', large: '7x8' };
const FORMERLY = { easy: 'small-easy', medium: 'medium-medium', hard: 'large-medium', expert: 'large-medium' };

const MODES = {
  daily:   { daily: true, levels: DAILY },
  classic: { about: 'aboutClassic', sizes: SIZES, difficulties: DIFFICULTIES, formerly: FORMERLY },
  fewer:   { about: 'aboutFewer', rule: 'ruleFewer', variant: true, sizes: SIZES, difficulties: { easy: 'deS', medium: 'dtS' }, formerly: FORMERLY },
  giant:   { about: 'aboutGiantMode', variant: true, sizes: { large: '8x9', giant: '10x13' }, difficulties: DIFFICULTIES,
    formerly: { giant: 'giant-medium' } }
};

const INPUT = {};

const LOOK = {
  smallest: 26,
  line: .1,
  // The plus and the minus are white on a magnet, and yellow if two equal poles touch
  rect(context, x, y, width, height, colour) {
    const square = engine.squareSize();
    if ((colour !== 0 && colour !== 4) || width >= square || height >= square) return false;
    context.fillStyle = colour === 4 ? '#ffe14d' : '#fff';
    context.fillRect(x, y, width, height);
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--same)',         // the flash at the end
    'var(--empty)',        // dominoes that are still open
    'var(--ink)',          // numbers
    'var(--wrong)',        // numbers that cannot be right any more
    'var(--own)',          // the square of the arrow keys
    'var(--done)',         // numbers you marked as ready
    'var(--neutral)',      // dominoes that are no magnet
    'var(--negative)',     // minus
    'var(--positive)',     // plus
    'var(--own)'           // question mark: this is a magnet, but which way round?
  ]
};
