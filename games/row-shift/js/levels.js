/*
  Row shift, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'rowshift';

// the id is width x height.
const LEVELS = { easy: '3x3', medium: '4x4', hard: '4x5', expert: '5x5' };

// m = how many moves the board was mixed with. So it can be put right in that many moves, or fewer.
const describe = (level, id) => `${sizeOf(id)}, ${t('mixedWith', { n: Number(id.match(/m(\d+)/)[1]) })}`;

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  fewMoves: { about: 'aboutFewMoves', rule: 'ruleFewMoves', describe, variant: true, levels: { easy: '3x3m2', medium: '4x4m4', hard: '5x5m6' } }
};

// You drag a row or column along, see drag_the_row() in puzzles/slide-rows.h. A tap on an arrow does one step.
const INPUT = { oneButton: true, drag: true };

const LOOK = {
  smallest: 0,             // you drag over the board, so it cannot be enlarged
  count: 'moves',
  crop: .15,
  textScale: 1.3,
  colours: [
    'var(--tile)',         // tiles
    'var(--number)',       // numbers
    'var(--tray)',         // the tray that the tiles are in
    'var(--tray)',         // the same
    'var(--arrow)',        // arrows
    'var(--accent)'        // the arrow that is picked with the keyboard
  ],
  // Our own tiles with round corners. The puzzle asks for a whole square under a tile, and for a smaller one for the
  // tile itself. A flash at the end comes in the colour of the tray, and then the tiles light up.
  rect(context, x, y, width, height, colour) {
    const square = engine.squareSize(), edge = Math.floor(square / 20);
    context.fillStyle = paper.colours[2];
    if (width >= square) {                         // the whole picture, before the first tile
      context.fillRect(x, y, width, height);
      return true;
    }
    context.fillRect(x - edge, y - edge, square, square);
    context.fillStyle = paper.colours[0];
    context.globalAlpha = colour === 0 ? 1 : .6;
    context.beginPath();
    context.roundRect(x - edge / 2, y - edge / 2, width + edge, height + edge, square * .16);
    context.fill();
    context.globalAlpha = 1;
    return true;
  }
};
