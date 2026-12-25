/*
  Mosaic, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'mosaic';

// the id is width x height, h0 = leave more numbers on the board than needed
const LEVELS = { easy: '6x7h0', medium: '8x10', hard: '11x13', expert: '13x16' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '17x22' } }
};

const INPUT = { drag: true, edges: [.5, .5, .5, .5] };

const LOOK = {
  smallest: 22,
  crop: .4,
  // A number that cannot be right any more gets a red spot, so you see it on every square
  text(context, x, y, size, text, colour) {
    if (colour !== 6) return false;
    context.beginPath();
    context.arc(x, y, size * .72, 0, 2 * Math.PI);
    context.fillStyle = paper.colours[6];
    context.fill();
    context.font = `600 ${size}px ${paper.font}`;
    context.fillStyle = paper.colours[4];
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.fillText(text, x, y + context.measureText('0').actualBoundingBoxAscent / 2);
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--open)',         // squares that are still open
    'var(--line)',         // thin lines
    'var(--ink)',          // dark squares, and numbers on the others
    'var(--paper)',        // light squares, and numbers on dark ones
    'var(--faint)',        // numbers that are ready
    'var(--wrong)',        // mistakes
    'var(--own)'           // the square of the arrow keys
  ]
};
