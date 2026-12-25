/*
  Quarter turn, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'quarterturn';

// the id is width x height, n = the size of a block, r = only the rows count, o = every number must stand upright,
// m = how many turns the board was mixed with.
const LEVELS = { easy: '3x3n2', medium: '3x4n2', hard: '4x4n2', expert: '5x5n2' };

const describe = (level, id) => `${sizeOf(id)}, ${t('mixedWith', { n: Number(id.match(/m(\d+)/)[1]) })}`;

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  rowsOnly: { about: 'aboutRowsOnly', rule: 'ruleRowsOnly', variant: true, levels: { easy: '3x3n2r', medium: '4x4n2r', hard: '5x5n2r' } },
  upright: { about: 'aboutUpright', rule: 'ruleUpright', variant: true, levels: { easy: '3x3n2om3', medium: '3x3n2o', hard: '3x4n2o' } },
  bigBlocks: { about: 'aboutBigBlocks', rule: 'ruleBigBlocks', describe, variant: true, levels: { easy: '4x4n3m3', medium: '5x5n3m4', hard: '5x5n3m6' } }
};

const TURN = mirror => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.6-5.4M17 2.6v4.4h-4.4"${mirror ? ' transform="translate(24 0) scale(-1 1)"' : ''}/></svg>`;

// The two buttons below the board choose the direction of a tap. A long press turns the other way.
const INPUT = {
  tools: () => [{ name: 'clockwise', picture: TURN(false) }, { name: 'otherWay', picture: TURN(true) }]
};

const LOOK = {
  smallest: 0,
  count: 'moves',
  crop: .35,
  textScale: 1.3,
  hintText: kind => (kind === 1 ? 'hintClockwise' : 'hintOtherWay'),
  colours: [
    'var(--tile)',         // tiles
    'var(--number)',       // numbers
    'var(--tray)',         // the tray that the tiles are in
    'var(--tray)',         // the same
    'var(--tray)',         // the same
    'var(--up)',           // the triangle that shows what is up
    'var(--accent)',       // the block that is picked with the keyboard
    'var(--accent)'        // the same
  ],
  // Our own tiles with round corners
  rect(context, x, y, width, height, colour) {
    const square = engine.squareSize(), edge = Math.floor(square / 20);
    context.fillStyle = paper.colours[width > square ? 2 : 0];
    context.globalAlpha = colour === 0 || width > square ? 1 : .6;
    context.beginPath();
    if (width > square) context.rect(x, y, width, height);      // behind a block that is turning
    else context.roundRect(x - edge / 2, y - edge / 2, width + edge, height + edge, square * .16);
    context.fill();
    context.globalAlpha = 1;
    return true;
  }
};
