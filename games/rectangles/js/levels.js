/*
  Rectangles, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'rectangles';

// the id is width x height, e = how much larger the rectangles get
const LEVELS = { easy: '5x6', medium: '7x9', hard: '9x11', expert: '11x13' };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  large:   { about: 'aboutLarge', variant: true, levels: { easy: '7x9e0.5', medium: '9x11e0.5', hard: '11x13e0.5', expert: '13x16e0.5' } },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '15x19' } }
};

const INPUT = { drag: true, edges: [.75, .75, .75, .75] };

const LOOK = {
  smallest: 0,             // you must be able to drag on the whole board
  // The lines of a rectangle are two pixels, which is thin on a sharp screen
  rect(context, x, y, width, height, colour) {
    if (![2, 5, 6].includes(colour) || (width > 2 && height > 2)) return false;
    const more = Math.floor(engine.squareSize() / 32);
    context.fillStyle = paper.colours[colour];
    context.fillRect(x - more, y - more, width + 2 * more, height + 2 * more);
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--ready)',        // rectangles that are right
    'var(--ink)',          // lines of the rectangles
    'var(--ink)',          // numbers
    'var(--line)',         // thin lines
    'var(--own)',          // the rectangle you are drawing
    'var(--wrong)',        // lines you are wiping out
    'var(--same)'          // the square of the arrow keys
  ]
};
