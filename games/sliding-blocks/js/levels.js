/*
  Sliding blocks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  levels.js: the levels and variants, and how the board reacts and looks.
  ../../shared/logic-game.js and logic-screen.js explain what everything means.
  Careful: a change in pickBoard() or in boards.js also changes the Daily puzzles from that moment on.
*/

const STORAGE_NAME = 'slidingblocks';

// Takes a board out of a list in boards.js, and mirrors half of them: top to bottom if the exit is on the right,
// and left to right if it is at the bottom.
const pickBoard = list => random => {
  const [size, boards] = BOARDS[list], lines = boards.trim().split('\n'), [fewest, letters] = lines[random(lines.length)].split(':');
  if (!random(2)) return `${size}:${fewest}:${letters}`;
  const rows = letters.match(new RegExp(`.{${parseInt(size, 10)}}`, 'g'));
  const mirrored = size.endsWith('line') ? rows.reverse() : rows.map(row => [...row].reverse().join(''));
  return `${size}:${fewest}:${mirrored.join('')}`;
};

const listOf = (name, level) => name + level[0].toUpperCase() + level.slice(1);
const levelsOf = (name, levels) => Object.fromEntries(levels.map(level => [level, pickBoard(listOf(name, level))]));
const THREE = ['easy', 'medium', 'hard'];

// "6 to 9 moves"
const describe = name => level => {
  const moves = BOARDS[listOf(name, level)][1].trim().split('\n').map(line => parseInt(line, 10));
  return t('movesFromTo', { from: Math.min(...moves), to: Math.max(...moves) });
};

const MODES = {
  daily:   { daily: true, levels: levelsOf('classic', [...THREE, 'expert']) },
  classic: { about: 'aboutClassic', levels: levelsOf('classic', [...THREE, 'expert']), describe: describe('classic') },
  stones:  { about: 'aboutStones', rule: 'ruleStones', variant: true, levels: levelsOf('stones', THREE), describe: describe('stones') },
  big:     { about: 'aboutBig', variant: true, levels: levelsOf('big', THREE), describe: describe('big') },
  square:  { about: 'aboutSquare', rule: 'ruleSquare', variant: true, levels: levelsOf('square', THREE), describe: describe('square') }
};

const INPUT = { oneButton: true, drag: true, dragOnly: true };

const LOOK = {
  smallest: 0,
  count: 'moves',
  // How many moves you took, next to the fewest that are possible
  result() {
    const n = engine.moveNumber() - 1, { fewest } = boardNow().board;
    return n <= fewest ? t('fewestMoves', { n }) : t('moreMoves', { n, fewest });
  },
  colours: [
    'var(--tray)', 'var(--hollow)',                    // the frame, and the empty squares
    'var(--main)',                                     // the block that must get out
    'var(--lying)', 'var(--standing)', 'var(--square)',   // the other blocks
    'var(--stone)', 'var(--mark)', 'var(--main)'       // stones, the lines on a block, and the arrow at the exit
  ]
};
