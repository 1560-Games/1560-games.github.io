/*
  Fifteen, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'fifteen';

// the id is width x height.
const LEVELS = { easy: '3x3', medium: '4x4', hard: '5x5', expert: '6x6' };

// A board in order from which the gap makes a number of steps. So it can be put right in that many steps, or fewer.
const nearly = (width, height, steps) => random => {
  const size = width * height, tiles = Array.from({ length: size }, (_, place) => (place + 1) % size);
  let gap = size - 1, before = -1;
  for (let step = 0; step < steps; step++) {
    const x = gap % width;
    const near = [x > 0 && gap - 1, x < width - 1 && gap + 1, gap >= width && gap - width, gap < size - width && gap + width]
      .filter(place => place !== false && place !== before);      // never straight back
    const next = near[random(near.length)];
    [tiles[gap], tiles[next]] = [tiles[next], 0];
    [before, gap] = [gap, next];
  }
  return `${width}x${height}:${tiles.join()}`;
};
const STEPS = { easy: 7, medium: 15, hard: 25 };

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS },
  nearly:  { about: 'aboutNearly', rule: 'ruleNearly', variant: true, describe: level => t('steps', { n: STEPS[level] }),
             levels: { easy: nearly(3, 3, STEPS.easy), medium: nearly(4, 4, STEPS.medium), hard: nearly(4, 4, STEPS.hard) } },
  narrow:  { about: 'aboutNarrow', variant: true, levels: { easy: '2x4', medium: '3x5', hard: '4x7' } },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: '8x8' } }
};

const INPUT = { oneButton: true, swipe: true };

const LOOK = {
  smallest: 26,
  count: 'moves',
  textScale: 1.3,
  colours: [
    'var(--tile)',         // tiles
    'var(--number)',       // numbers
    'var(--tray)',         // the tray that the tiles are in
    'var(--tray)'          // the same
  ],
  // Our own tiles with round corners. The puzzle asks for a whole square for the gap, and for a smaller one
  // for a tile. A flash at the end comes in the colour of the tray, and then the tiles light up.
  rect(context, x, y, width, height, colour) {
    const square = engine.squareSize(), edge = Math.floor(square / 20);
    context.fillStyle = paper.colours[2];
    if (width > square) {                          // the whole board, before the first tile
      context.fillRect(x, y, width, height);
      return true;
    }
    context.fillRect(x - (square - width) / 2, y - (square - height) / 2, square, square);
    if (width === square) return true;
    context.fillStyle = paper.colours[0];
    context.globalAlpha = colour === 0 ? 1 : .6;
    context.beginPath();
    context.roundRect(x - edge / 2, y - edge / 2, width + edge, height + edge, square * .16);
    context.fill();
    context.globalAlpha = 1;
    return true;
  }
};
