/*
  Flood, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'flood';

// the id is width x height, c = number of colours, m = how many moves you get more than the computer needed
const LEVELS = { easy: '7x8c4m4', medium: '9x11c5m3', hard: '11x13c6m2', expert: '12x15c6m1' };
const coloursOf = id => Number(id.match(/c(\d+)/)[1]);
const describe = (level, id) => `${sizeOf(id)}, ${t('colourCount', { n: coloursOf(id) })}`;

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', describe, levels: LEVELS },
  noSpare: { about: 'aboutNoSpare', rule: 'aboutNoSpare', describe, variant: true, levels: { easy: '7x8c4m0', medium: '9x11c5m0', hard: '11x13c6m0' } },
  three:   { about: 'aboutThree', describe, variant: true, levels: { easy: '9x11c3m2', medium: '12x14c3m1', hard: '14x17c3m0' } },
  eight:   { about: 'aboutEight', describe, variant: true, levels: { medium: '8x10c8m3', hard: '10x12c8m2', expert: '11x13c8m1' } },
  giant:   { about: 'aboutGiantMode', describe, variant: true, levels: { giant: '16x20c6m3' } }
};

const INPUT = { oneButton: true, colours: coloursOf };

const LOOK = {
  smallest: 0,             // the colour buttons work just as well when the squares are small
  count: 'movesLeft',
  options: { signs: { standard: true } },
  // A square gets its sign as soon as it gets its colour. The lines come after it.
  rect(context, x, y, width, height, colour) {
    if (colour < 2 || colour > 11 || width !== height || width !== engine.squareSize()) return false;
    context.fillStyle = paper.colours[colour];
    context.fillRect(x, y, width, height);
    if (settings.signs) drawSign(context, colour - 2, x + width / 2, y + height / 2, width);
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--edge)',         // lines between the colours
    ...COLOURS.map(({ colour }) => colour),
    'var(--paper)',        // the edge around the board
    'var(--paper)'
  ]
};
