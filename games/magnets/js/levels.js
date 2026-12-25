/*
  Magnets, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'magnets';

// the id is width x height, d = level e or t, S = some of the numbers around the board are missing
const LEVELS = { easy: '5x6de', medium: '6x7dt', hard: '7x8dt', expert: '8x9dt' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  fewer:   { about: 'aboutFewer', rule: 'ruleFewer', variant: true, levels: { easy: '5x6deS', medium: '6x7dtS', hard: '7x8dtS', expert: '8x9dtS' } },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '10x13dt' } }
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
