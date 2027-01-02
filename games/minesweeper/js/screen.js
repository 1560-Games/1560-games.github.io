/*
  Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: what you see of this field. The rest of the screen is the same for squares and hexagons: see
  shared/mines-screen.js, and shared/puzzle-screen.js for the start screen, the clock and the pop-ups.
*/

/* ---------- Building the field ---------- */

// Makes the buttons for a field. Does nothing when they are already there.
function buildBoard() {
  if (builtFor === fieldNow()) return;
  builtFor = fieldNow();
  const { width, height } = game, ring = ringSize();
  buttons = [];
  copies = [];
  cellNumbers = new Map();
  for (let row = -ring; row < height + ring; row++) {
    for (let column = -ring; column < width + ring; column++) {
      const cell = (row + height) % height * width + (column + width) % width;
      const button = document.createElement('button');
      cellNumbers.set(button, cell);
      if (row >= 0 && row < height && column >= 0 && column < width) buttons.push(button);
      else {
        copies.push({ button, cell });
        button.tabIndex = -1;
        button.ariaHidden = 'true';                     // a screen reader gets every square once
      }
    }
  }
  find('board').replaceChildren(...cellNumbers.keys());
}

/* ---------- The size of the squares ---------- */

const EASY_CELL = 36;             // pixels: smaller squares than this are hard to tap

// Works out the size of the squares. zoom.js decides if the field is enlarged.
function drawSize() {
  const stage = find('stage'), board = find('board');
  const width = game.width + ringSize() * 2, height = game.height + ringSize() * 2;
  const fit = (columns, rows) => Math.floor(Math.min(stage.offsetWidth / columns, stage.offsetHeight / rows));
  turned = fit(height, width) > fit(width, height);
  setCellSize(Math.max(8, Math.min(56, turned ? fit(height, width) : fit(width, height))), EASY_CELL);
  board.classList.toggle('turned', turned);
  board.style.setProperty('--columns', turned ? height : width);
  board.style.setProperty('--rows', turned ? width : height);
}

// The row and column, counted from 1, for screen readers
const placeOf = cell => ({ row: Math.floor(cell / game.width) + 1, column: cell % game.width + 1 });

// The next square in that direction, or undefined at the edge
function cellBeside(cell, right, down) {
  const { width, height } = game, column = cell % width + right, row = Math.floor(cell / width) + down;
  return column >= 0 && column < width && row >= 0 && row < height ? row * width + column : undefined;
}

/* ---------- Levels and rules ---------- */

const makeFor = (mode, level, date) => makePuzzle(LEVELS[level], { seed: date, noEdges: MODES[mode].noEdges });

const describeLevel = ({ about, width, height, mines }) => t(about, { field: t('fieldSize', { width, height, n: mines }) });

function prepareMenu() {
  find('edge-rule').hidden = !MODES[game.mode].noEdges;
}

startMinesScreen();
