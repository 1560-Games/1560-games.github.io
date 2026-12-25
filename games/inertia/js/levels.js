/*
  Inertia, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants of this puzzle, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: another id for a level also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'inertia';

// the id is width x height
const LEVELS = { easy: '7x8', medium: '9x11', hard: '11x14', expert: '13x17' };

/* The variants have boards of our own. A place where the ball can lie still is a stop, or a square next to a wall.
   From every place we look at all eight slides that do not end on a mine. A gem may lie on a slide between two places
   if you can get to both from the start, and back again. So no gem is ever out of reach. */
const SLIDES = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];

function slidesFrom(board, width, height, place) {
  const at = (x, y) => (x < 0 || y < 0 || x >= width || y >= height ? 'w' : board[y * width + x]);
  const slides = [];
  for (const [dx, dy] of SLIDES) {
    let x = place % width, y = Math.floor(place / width);
    const passed = [];
    while (at(x + dx, y + dy) !== 'w') {
      x += dx; y += dy;
      passed.push(y * width + x);
      if (at(x, y) === 's' || at(x, y) === 'm') break;
    }
    if (passed.length && at(x, y) !== 'm') slides.push({ from: place, to: passed.at(-1), passed });
  }
  return slides;
}

// Follows the slides, forwards or backwards, and gives every place it can get to
function reach(start, slides, from, to) {
  const seen = new Set([start]);
  for (const place of seen) for (const slide of slides) if (slide[from] === place) seen.add(slide[to]);
  return seen;
}

// mines, walls and stops: how much of the board, in hundredths
function ownBoard({ width, height, mines, walls, stops }) {
  const squares = width * height, share = part => Math.round(squares * part / 100);
  const make = random => {
    for (;;) {
      const board = Array(squares).fill('b');
      board.fill('m', 0, share(mines)).fill('w', share(mines), share(mines + walls)).fill('s', share(mines + walls), share(mines + walls + stops));
      for (let i = squares - 1; i > 0; i--) {
        const other = random(i + 1);
        [board[i], board[other]] = [board[other], board[i]];
      }
      const start = board.findIndex((square, place) => square === 'b' && place >= random(squares));
      if (start < 0) continue;
      board[start] = 's';                            // the puzzle also sees the start as a stop
      const slides = [], places = new Set([start]);
      for (const place of places) for (const slide of slidesFrom(board, width, height, place)) { slides.push(slide); places.add(slide.to); }
      const back = reach(start, slides, 'to', 'from');
      const good = new Set(slides.filter(slide => back.has(slide.to)).flatMap(slide => slide.passed).filter(place => board[place] === 'b'));
      const gems = share(16);
      if (good.size < 2 * gems) continue;            // too small a part of the board can be used
      const choice = [...good];
      for (let i = 0; i < gems; i++) board[choice.splice(random(choice.length), 1)[0]] = 'g';
      board[start] = 'S';
      return `${width}x${height}:${board.join('')}`;
    }
  };
  return Object.assign(make, { width, height });
}
const ownLevels = parts => ({
  easy: ownBoard({ width: 7, height: 8, ...parts }), medium: ownBoard({ width: 9, height: 11, ...parts }), hard: ownBoard({ width: 11, height: 14, ...parts })
});
const describe = (level, { width: n, height: m }) => t('sizeBy', { n, m });

const MODES = {
  daily:     { daily: true, levels: LEVELS },
  classic:   { about: 'aboutClassic', levels: LEVELS },
  minefield: { about: 'aboutMinefield', describe, variant: true, levels: ownLevels({ mines: 29, walls: 15, stops: 22 }) },
  noStops:   { about: 'aboutNoStops', rule: 'aboutNoStops', describe, variant: true, levels: ownLevels({ mines: 7, walls: 24, stops: 0 }) },
  giant:     { about: 'aboutGiantMode', variant: true, levels: { giant: '16x21' } }
};

const INPUT = { oneButton: true, flick: true };

const LOOK = {
  smallest: 0,             // you tap or swipe in a direction, so the squares may be small
  count: 'gemsLeft',
  outline: .05,
  line: .03,
  result: () => t('yourSlides', { n: engine.moveNumber() - 1 }),
  // The ball gets a spot of light
  circle(context, x, y, radius, fill) {
    if (fill !== 4) return false;
    for (const [move, size, colour] of [[0, 1, paper.colours[4]], [.3, .25, '#fff']]) {
      context.beginPath();
      context.arc(x - radius * move, y - radius * move, radius * size, 0, 2 * Math.PI);
      context.fillStyle = colour;
      context.fill();
    }
    return true;
  },
  colours: [
    'var(--paper)',        // paper
    'var(--edge)',         // the edge of gems and stops
    'var(--wall-light)',   // the light side of a wall
    'var(--line)',         // thin lines, and the dark side of a wall
    'var(--ball)',         // the ball
    'var(--wrong)',        // the ball on a mine
    'var(--mine)',         // mines
    'var(--gem)',          // gems
    'var(--wall)',         // walls
    'var(--accent)'        // not used
  ]
};
