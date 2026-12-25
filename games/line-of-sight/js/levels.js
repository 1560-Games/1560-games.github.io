/*
  Line of sight, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'lineofsight';

// the id is width x height. The puzzle has no levels of its own: on a larger board you must look further.
const LEVELS = { easy: '5x7', medium: '7x9', hard: '9x11', expert: '10x13' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '13x17' } }
};

const INPUT = {};

const LOOK = {
  smallest: 26,
  crop: .4,
  // The dot is a small square in the original
  rect(context, x, y, width, height, colour) {
    if (width !== height || width < 2 || width > engine.squareSize() / 4) return false;
    context.beginPath();
    context.arc(x + width / 2, y + height / 2, width * .9, 0, 2 * Math.PI);
    context.fillStyle = paper.colours[colour];
    context.fill();
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--ink)',          // lines, dark squares, numbers and dots
    'var(--wrong)',        // mistakes
    'var(--same)'          // the square of the arrow keys
  ]
};
