/*
  Net slide, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'netslide';

// the id is width x height, b = the chance of a wall between two tiles, w = the cables go on past the edge.
const LEVELS = { easy: '3x3b1', medium: '4x4b1', hard: '4x4', expert: '5x5' };

// m = how many moves the board was mixed with. So it can be put right in that many moves, or fewer.
const describe = (level, id) => `${sizeOf(id)}, ${t('mixedWith', { n: Number(id.match(/m(\d+)/)[1]) })}`;

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  fewMoves: { about: 'aboutFewMoves', rule: 'ruleFewMoves', describe, variant: true, levels: { easy: '3x3m2', medium: '4x4m4', hard: '5x5m6' } },
  roundTheEdge: { about: 'aboutRoundTheEdge', rule: 'ruleRoundTheEdge', variant: true, levels: { easy: '3x3w', medium: '4x4w', hard: '5x5w' } }
};

// You drag a row or column along, see drag_the_row() in puzzles/slide-rows.h. A tap on an arrow does one step.
const INPUT = { oneButton: true, drag: true };

const LOOK = {
  smallest: 0,             // you drag over the board, so it cannot be enlarged
  count: 'moves',
  crop: .15,
  outline: .045,           // makes the cables thicker
  line: .045,
  // The puzzle draws walls and the lines between tiles one pixel wide. That is too thin for a sharp screen.
  rect(context, x, y, width, height, colour) {
    const square = engine.squareSize(), long = Math.max(width, height) > square / 2;
    const thick = Math.max(1, Math.round(square * .07)), thin = Math.max(1, Math.round(square * .025));
    if (colour === 3 && long) return true;         // a dark line under every wall: not needed
    context.fillStyle = paper.colours[colour];
    if (colour === 6) {
      if (width === 1) context.fillRect(x - (thick - 1) / 2, y - thick / 2, thick, height + thick);
      else context.fillRect(x - thick / 2, y - (thick - 1) / 2, width + thick, thick);
      return true;
    }
    if (width !== square - 1) return false;
    context.fillRect(x + (thin - 1) / 2, y + (thin - 1) / 2, width - thin + 1, height - thin + 1);
    return true;
  },
  colours: [
    'var(--paper)',        // tiles
    'var(--same)',         // flash at the end
    'var(--line)',         // lines between the tiles
    'var(--ink)',          // cables, and the block in the middle
    'var(--lamp-off)',     // lamps that are not connected
    'var(--power)',        // cables and lamps that are connected
    'var(--wall)',         // walls
    'var(--line)',         // not used
    'var(--ink)',          // not used
    'var(--arrow)',        // arrows
    'var(--accent)'        // the arrow that is picked with the keyboard
  ]
};
