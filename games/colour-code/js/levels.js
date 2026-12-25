/*
  Colour code, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'colourcode';

// the id is c = number of colours, p = length of the code, g = number of rows, b = you may leave places empty (B = not),
// m = a colour can be in the code more than once (M = not)
const LEVELS = { easy: 'c5p3g8Bm', medium: 'c6p4g10Bm', hard: 'c8p4g10Bm', expert: 'c8p5g12Bm' };
const partOf = (id, letter) => Number(id.match(letter + '(\\d+)')[1]);
const describe = (level, id) => t('codeSize', { n: partOf(id, 'p'), colours: partOf(id, 'c'), rows: partOf(id, 'g') });

const MODES = {
  daily:     { daily: true, rule: 'moreThanOnce', levels: LEVELS },
  classic:   { about: 'aboutClassic', rule: 'moreThanOnce', describe, levels: LEVELS },
  different: { about: 'aboutDifferent', rule: 'aboutDifferent', notReady: 'notReadyDifferent', describe, variant: true, levels: { easy: 'c6p3g8BM', medium: 'c7p4g10BM', hard: 'c9p4g9BM', expert: 'c9p5g10BM' } },
  gaps:      { about: 'aboutGaps', rule: 'ruleGaps', notReady: 'notReadyGaps', describe, variant: true, levels: { easy: 'c5p3g7bm', medium: 'c6p4g8bm', hard: 'c8p4g8bm', expert: 'c8p5g10bm' } },
  giant:     { about: 'aboutGiantCode', rule: 'moreThanOnce', describe, variant: true, levels: { giant: 'c10p6g14Bm' } }
};

const INPUT = { drag: true, oneButton: true, colours: id => partOf(id, 'c'), check: true };

const LOOK = {
  smallest: 0,
  hideLeft: 2,             // the puzzle has its own column of colours at the left. We have buttons instead
  canLose: true,
  count: 'rowsLeft',
  options: { signs: { standard: true } },
  outline: .05,
  // A peg is a round button with its sign. A colour in the wrong place is an open ring.
  circle(context, x, y, radius, fill, outline) {
    if (fill === 17) {
      context.beginPath();
      context.arc(x, y, radius * .75, 0, 2 * Math.PI);
      context.lineWidth = radius * .5;
      context.strokeStyle = paper.colours[1];
      context.stroke();
      return true;
    }
    if (fill < 6 || fill > 15) return false;
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    context.fillStyle = paper.colours[fill];
    context.fill();
    if (settings.signs) drawSign(context, fill - 6, x, y, radius * 2);
    return true;
  },
  // The line in front of the row you are filling in: a little wider
  rect(context, x, y, width, height, colour) {
    if (width !== 2) return false;
    const more = Math.ceil(engine.squareSize() / 20);
    context.fillStyle = paper.colours[colour];
    context.fillRect(x - more, y, width + 2 * more, height);
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--ink)',          // edges
    'var(--own)',          // the place that gets the next colour
    'var(--accent)',       // the row is ready to be checked
    'var(--own)',          // the line in front of your row
    'var(--hole)',         // empty places
    ...COLOURS.map(({ colour }) => colour),
    'var(--ink)',          // right colour in the right place
    'var(--ink)'           // right colour in the wrong place, see circle()
  ]
};
