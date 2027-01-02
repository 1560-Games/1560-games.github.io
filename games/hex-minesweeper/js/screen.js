/*
  Hexagon Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see of this field. The rest of the screen is the same for squares and hexagons: see
  shared/mines-screen.js, and shared/puzzle-screen.js for the start screen, the clock and the pop-ups.
*/

/* ---------- Building the field ---------- */

let cellAt;              // finds the cell at a place, see cellFinder() in generator.js

// Makes the buttons for a field. Does nothing when they are already there.
function buildBoard() {
  if (builtFor === fieldNow()) return;
  builtFor = fieldNow();
  const level = LEVELS[game.level], mode = MODES[game.mode], ring = ringSize();
  cellAt = cellFinder(game.cells, level, mode);
  cellNumbers = new Map();
  // style.css puts a button in its place with --x and --y
  const makeButton = (x, y, cell) => {
    const button = document.createElement('button');
    button.style.setProperty('--x', x + ring * 2);
    button.style.setProperty('--y', y + ring);
    cellNumbers.set(button, cell);
    return button;
  };
  buttons = game.cells.map(({ x, y }, cell) => makeButton(x, y, cell));
  copies = [];
  if (ring) {
    const right = level.width * 2, bottom = level.height - 1;
    for (let y = -1; y <= bottom; y++) {
      for (let x = Math.abs(y % 2) - 2; x < right + 2; x += 2) {
        if (x >= 0 && x < right && y >= 0 && y < bottom) continue;
        const cell = cellAt(x, y), button = makeButton(x, y, cell);
        copies.push({ button, cell });
        button.tabIndex = -1;
        button.ariaHidden = 'true';                     // a screen reader gets every cell once
      }
    }
  }
  find('board').replaceChildren(...cellNumbers.keys());
}

/* ---------- The size of the cells ----------
   cellSize is the width of a hexagon. It stands on a point: its height is 2 / √3 of its width, and the rows lie
   √3 / 2 of its width apart, because they reach into each other. */

const EASY_CELL = 34;             // pixels: smaller cells than this are hard to tap
const ROW = Math.sqrt(3) / 2, POINT = 2 / Math.sqrt(3) - ROW;

// Works out the size of the cells. zoom.js decides if the field is enlarged.
function drawSize() {
  const stage = find('stage'), board = find('board'), ring = ringSize();
  // The size of the field in cell widths. Gaps may have taken a whole row or column away, but the field keeps its place.
  const wide = Math.max(...game.cells.map(({ x }) => x)) / 2 + 1 + ring * 2;
  const high = (Math.max(...game.cells.map(({ y }) => y)) + 1 + ring * 2) * ROW + POINT;
  const fit = (width, height) => Math.floor(Math.min(stage.offsetWidth / width, stage.offsetHeight / height));
  turned = fit(high, wide) > fit(wide, high);
  setCellSize(Math.max(8, Math.min(60, turned ? fit(high, wide) : fit(wide, high))), EASY_CELL);
  board.classList.toggle('turned', turned);
  board.style.setProperty('--wide', wide);
  board.style.setProperty('--high', high);
}

// The row and column, counted from 1, for screen readers
const placeOf = cell => ({ row: game.cells[cell].y + 1, column: Math.floor(game.cells[cell].x / 2) + 1 });

// The next cell in that direction. There is no cell straight above another one, so going up zigzags: half a cell to the
// one side and then back again. At the edge, or beside a gap, the other side will do too.
function cellBeside(cell, right, down) {
  const { x, y } = game.cells[cell];
  if (right) return cellAt(x + right * 2, y);
  const side = x % 2 ? -1 : 1;
  return cellAt(x + side, y + down) ?? cellAt(x - side, y + down);
}

/* ---------- Levels and rules ---------- */

const makeFor = (mode, level, date) => makePuzzle(LEVELS[level], MODES[mode], date);

// For example "112 cells, 22 mines". With gaps the size differs a little each time, so there it says "about".
function describeSize(level, mode) {
  const size = makeCells(level, mode).length, round = n => Math.round(n / 5) * 5, left = Math.round(size * .83);
  return mode.gaps ? t('aboutSize', { cells: round(left), n: round(mineCount(level, mode, left)) }) : t('fieldSize', { cells: size, n: mineCount(level, mode, size) });
}

const describeLevel = (level, mode) => t(level.about, { field: describeSize(level, MODES[mode]) });

// The extra rule of a variant stands in the Menu
function prepareMenu() {
  const { rule } = MODES[game.mode];
  find('variant-rule').hidden = !rule;
  if (rule) find('variant-rule').textContent = t(rule);
}

startMinesScreen();
