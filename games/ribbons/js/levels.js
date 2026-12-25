/*
  Ribbons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: a change in pickBoard() or in boards.js also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'ribbons';

// Takes a board out of a list in boards.js, turns or mirrors it, and mixes the colours.
const pickBoard = list => random => {
  const [size, boards] = BOARDS[list], lines = boards.trim().split('\n');
  const { shape, colours } = readBoard(`${size}:${lines[random(lines.length)]}`);
  const { width, height, kind, count, walls } = shape;
  const ways = Array.from({ length: 5 }, () => random(2)), [byX, byY] = [random(width), random(height)];
  const place = cell => {
    let x = cell % width, y = Math.floor(cell / width);
    if (kind === 'hex') {                                 // rows of hexagons only fit in two ways
      if (ways[0]) y = height - 1 - y;
      if (ways[0] && height % 2 === 0) x = width - 1 - x;
      return y * width + x;
    }
    if (ways[0]) x = width - 1 - x;
    if (ways[1]) y = height - 1 - y;
    if (ways[2]) [x, y] = [y, x];                         // all our boards are as wide as they are high
    if (kind === 'wrap') { x = (x + byX) % width; y = (y + byY) % height; }
    return y * width + x;
  };
  const names = [...Array(Math.max(...colours) + 1).keys()];
  for (let last = names.length - 1; last > 0; last--) {   // shuffle
    const other = random(last + 1);
    [names[last], names[other]] = [names[other], names[last]];
  }
  const letters = Array(count), newWalls = Array(count).fill(0);
  for (let cell = 0; cell < count; cell++) {
    letters[place(cell)] = String.fromCharCode(97 + names[colours[cell]]);
    for (const [side, other] of [[1, cell + 1], [2, cell + width]]) {
      if (!(Number(walls[cell] ?? 0) & side)) continue;
      const [one, two] = [place(cell), place(other)].sort((a, b) => a - b);
      newWalls[one] += two === one + 1 ? 1 : 2;
    }
  }
  return `${size}:${letters.join('')}` + (walls ? ':' + newWalls.join('') : '');
};

const LEVELS = { easy: pickBoard('easy'), medium: pickBoard('medium'), hard: pickBoard('hard'), expert: pickBoard('expert') };
const threeLevels = name => ({ easy: pickBoard(name + 'Easy'), medium: pickBoard(name + 'Medium'), hard: pickBoard(name + 'Hard') });

// "9 by 9, for when Hard is too easy"
const describe = (list, level) => {
  const [, n, m] = BOARDS[list][0].match(/^(\d+)x(\d+)/);
  return `${t('sizeBy', { n, m })}, ${t(ABOUT_LEVEL[level])}`;
};
const describeList = name => level => describe(name + level[0].toUpperCase() + level.slice(1), level);

const MODES = {
  daily:   { daily: true, levels: LEVELS },
  classic: { about: 'aboutClassic', levels: LEVELS, describe: level => describe(level, level) },
  walls:   { about: 'aboutWalls', rule: 'ruleWalls', variant: true, levels: threeLevels('walls'), describe: describeList('walls') },
  wrap:    { about: 'aboutWrap', rule: 'ruleWrap', variant: true, levels: threeLevels('wrap'), describe: describeList('wrap') },
  hex:     { about: 'aboutHex', rule: 'ruleHex', variant: true, levels: threeLevels('hex'), describe: describeList('hex') },
  giant:   { about: 'aboutGiantMode', variant: true, levels: { giant: pickBoard('giant') }, describe: level => describe(level, level) }
};

const INPUT = { oneButton: true, drag: true };

const LOOK = {
  smallest: 0,
  count: 'emptySquares',
  options: { numbers: { standard: true } },
  colours: [
    'var(--square)',         // an empty square
    'var(--ink)',          // walls and arrows
    '#ffffff',             // the number on a dot
    // The ribbons. They stay the same in every theme, and white numbers are readable on all of them.
    '#d62839', '#1f6fd6', '#1b8a4b', '#b8720a', '#7b3fc4', '#c93a96', '#0e8496', '#8a4b2a', '#5b6577',
    '#e0561b', '#3d3aa8', '#6d7d10', '#96173f', '#2f9d8a', '#9a6fd8', '#2b6a58', '#a8895a'
  ]
};
