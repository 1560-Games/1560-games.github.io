/*
  Binary puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch on the board. What this game shares with our other first puzzles is in
  shared/puzzle-screen.js: the start screen, the clock, the pop-ups, and draw(), which calls drawPuzzle() here.
*/

let selected = 0;        // the square for the keyboard

/* ---------- Building the board ---------- */

let cells = [];          // the buttons on the board

// Makes the buttons for a board. Does nothing when they are already there.
function buildBoard(size) {
  if (cells.length === size * size) return;
  cells = Array.from({ length: size * size }, () => document.createElement('button'));
  find('board').replaceChildren(...cells);
  find('board').style.setProperty('--size', size);   // style.css uses this to size everything
}

/* ---------- The size of the squares ---------- */

const EASY_CELL = 26;    // pixels: smaller squares than this are hard to tap

// Makes the board as big as the stage. zoom.js decides if it is enlarged.
function drawSize() {
  const { clientWidth, clientHeight } = find('stage');
  setCellSize(Math.max(8, Math.min(clientWidth, clientHeight) / game.size), EASY_CELL);
}

// Moves an enlarged board so that this square is in the middle, as far as that is possible.
const showCell = cell => showInMiddle(cells[cell]);

/* ---------- Drawing ---------- */

const INFO_TEXTS = ['level-text', 'filled-text', 'time-text'];

function drawPuzzle() {
  const { size } = game;
  buildBoard(size);
  drawSize();
  const clashing = new Set(settings.showClashes ? findClashes().flatMap(clash => clash.cells) : []);
  const target = hint ? hint.changes.map(([cell]) => cell) : [];

  cells.forEach((button, cell) => {
    const value = game.cells[cell], text = value === EMPTY ? '' : String(value);
    if (button.textContent !== text) button.textContent = text;
    // classList.toggle(name, yesOrNo) adds or removes a CSS class
    button.classList.toggle('zero', value === 0);
    button.classList.toggle('one', value === 1);
    button.classList.toggle('given', isGiven(cell));
    button.classList.toggle('clash', clashing.has(cell));
    button.classList.toggle('because', Boolean(hint?.because.includes(cell)));
    button.classList.toggle('target', target.includes(cell));

    // For screen readers, and so that the Tab key stops at one square instead of all of them
    button.tabIndex = cell === selected ? 0 : -1;
    button.setAttribute('aria-label', t('rowColumn', { row: Math.floor(cell / size) + 1, column: cell % size + 1 }) + ', ' +
      (text || t('empty')) + (isGiven(cell) ? ', ' + t('given') : '') +
      (clashing.has(cell) ? ', ' + t('breaksRule') : '') + (target.includes(cell) ? ', ' + t('markedByHint') : ''));
  });

  drawSavePoints();
  find('filled-text').textContent = t('filledOf', { n: cells.length - count(game.cells, EMPTY), total: cells.length });
}

/* ---------- Actions ---------- */

// The text for each rule that findClashes() in game.js can report
const CLASH_TEXTS = { three: 'clashThree', many: 'clashMany', same: 'clashSame' };

// Changes the board (see change() in game.js) and shows the result.
function play(changes) {
  if (!canPlay()) return;
  const clashesBefore = findClashes().length;
  dropHint();
  change(changes);
  draw();
  if (game.finished) return showResult();
  const clashes = findClashes();
  if (settings.showClashes && clashes.length > clashesBefore) say(t(CLASH_TEXTS[clashes[0].rule]));
  else if (!game.cells.includes(EMPTY)) say(t('fullButWrong'));
}

// The first tap explains the next step, the second tap does it.
function askHint() {
  if (!canPlay()) return;
  if (hint) return play(hint.changes);
  hint = findHint();
  game.hints++;
  saveGame();
  say(hint.text, true);
  draw();
  showCell(hint.changes[0][0]);
}

function undoMove() {
  if (!canPlay()) return;
  dropHint();
  const cell = undo();
  if (cell !== null) selected = cell;
  draw();
  showCell(selected);
}

/* ---------- Save points ----------
   See save-points.js */

// The board as a tiny picture: a square of the right colour for every 0 and 1
function drawTiny() {
  const tiny = tinyCanvas(1, 1), context = tiny.getContext('2d'), step = tiny.width / game.size;
  cells.forEach((button, cell) => {
    if (game.cells[cell] === EMPTY) return;
    context.fillStyle = getComputedStyle(button, '::before').backgroundColor;
    context.fillRect(cell % game.size * step + .5, Math.floor(cell / game.size) * step + .5, step - 1, step - 1);
  });
  return tinyAddress(tiny);
}

connectSavePoints({
  canPlay,
  readBoard: () => JSON.stringify({ cells: game.cells, history: game.history }),
  countMoves: () => game.history.length,
  drawTiny,
  openBoard(text, done) {
    dropHint();
    Object.assign(game, JSON.parse(text));
    done();
    draw();
  }
});

/* ---------- Taps on the board ---------- */

connectZoom({
  canZoom: hasPuzzle,
  drawSize,
  onPinch: () => {},     // the browser does not send a click after two fingers
  onButton: () => showCell(selected)
});

// A click also comes from the Enter key, the space bar and screen readers
find('board').addEventListener('click', event => {
  const cell = cells.indexOf(event.target.closest('button'));
  if (cell === -1 || !canPlay()) return;
  selected = cell;
  if (isGiven(cell)) say(t('givenStays'));
  else play([[cell, nextContent(cell)]]);
});

/* ---------- Buttons ---------- */

find('undo-button').addEventListener('click', undoMove);
connectOption('show-clashes', 'showClashes');

/* ---------- Keyboard, for playing on a computer ---------- */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay()) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === 'z') { event.preventDefault(); undoMove(); }
    return;
  }
  const { size } = game, rowOf = cell => Math.floor(cell / size);
  const steps = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1 };
  const key = event.key.toLowerCase();
  if (event.key in steps) {
    event.preventDefault();                              // stops the page from scrolling
    const sideways = Math.abs(steps[event.key]) === 1;
    const next = selected + steps[event.key];
    // Stay on the board, and do not jump to another row at the left and right edge
    if (next < 0 || next >= cells.length || (sideways && rowOf(next) !== rowOf(selected))) return;
    selected = next;
    draw();
    cells[selected].focus();
  } else if (key === '0' || key === '1') play([[selected, Number(key)]]);
  else if (key === 'backspace' || key === 'delete') play([[selected, EMPTY]]);
});

/* ---------- What puzzle-screen.js asks for ---------- */

const makeFor = (mode, level, date) => makePuzzle(MODES[mode].levels[level], date);
const describeLevel = level => t(level.about, { size: t('sizeBy', { n: level.size }) });

function resetScreen() {
  selected = 0;
  pinchedHere = false;
}

function restart() {
  play(game.cells.map((_, cell) => [cell, EMPTY]));   // given digits stay. One move, so Undo brings it all back
}

startPuzzleScreen();
