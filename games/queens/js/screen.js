/*
  Lone Queens, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch on the board. What this game shares with our other first puzzles is in
  shared/puzzle-screen.js: the start screen, the clock, the pop-ups, and draw(), which calls drawPuzzle() here.
*/

const QUEEN_PICTURE = '<svg class="queen" viewBox="0 0 24 24" aria-hidden="true"><use href="#queen"/></svg>';
const CROSS_PICTURE = '<svg class="cross" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l8 8M16 8l-8 8"/></svg>';
const DOT = '<i class="dot"></i>';

let selected = 0;        // the square for the keyboard

/* ---------- Building the board ---------- */

let cells = [];          // the buttons on the board
let builtFor = null;     // the shape they were made for

// Makes the buttons for a puzzle. Does nothing when they are already there.
function buildBoard(shape) {
  if (builtFor === shape) return;
  builtFor = shape;
  const { size, areaOf, colOf } = shape;
  cells = areaOf.map((area, cell) => {
    const button = document.createElement('button');
    button.className = 'area-' + area;
    // A thick line wherever the neighbour to the right or below is in another area
    button.classList.toggle('line-right', colOf[cell] < size - 1 && areaOf[cell + 1] !== area);
    button.classList.toggle('line-below', cell + size < areaOf.length && areaOf[cell + size] !== area);
    return button;
  });
  find('board').replaceChildren(...cells);
  find('board').style.setProperty('--size', size);   // style.css uses this to size everything
}

/* ---------- Drawing ---------- */

const INFO_TEXTS = ['level-text', 'queens-text', 'time-text'];

function drawPuzzle() {
  const shape = shapeNow();
  buildBoard(shape);
  const guarded = settings.showGuarded ? guardedSquares() : new Set();
  const clashing = settings.showClashes ? clashingQueens() : [];
  const target = hint ? hint.changes.map(([cell]) => cell) : [];

  cells.forEach((button, cell) => {
    const content = game.cells[cell];
    const isGuarded = content === EMPTY && guarded.has(cell);
    const clashes = clashing.includes(cell);
    const picture = content === QUEEN ? QUEEN_PICTURE : content === CROSS ? CROSS_PICTURE : isGuarded ? DOT : '';
    // Only replace a picture that changed, so that a new queen can pop up and the others stay still
    if (button.dataset.picture !== picture) {
      button.dataset.picture = picture;
      button.innerHTML = picture;
    }
    // classList.toggle(name, yesOrNo) adds or removes a CSS class
    button.classList.toggle('clash', clashes);
    button.classList.toggle('because', Boolean(hint?.because.includes(cell)));
    button.classList.toggle('target', target.includes(cell));

    // For screen readers, and so that the Tab key stops at one square instead of all of them
    button.tabIndex = cell === selected ? 0 : -1;
    button.setAttribute('aria-label', t('rowColumn', { row: shape.rowOf[cell] + 1, column: shape.colOf[cell] + 1 }) + ', ' +
      t('areaNumber', { n: shape.areaOf[cell] + 1 }) + ', ' +
      t(content === QUEEN ? 'queen' : content === CROSS ? 'cross' : isGuarded ? 'guarded' : 'empty') +
      (clashes ? ', ' + t('clashes') : '') + (target.includes(cell) ? ', ' + t('markedByHint') : ''));
  });

  find('queens-text').textContent = t('queensOf', { n: placedQueens().length, total: queensNeeded() });
}

/* ---------- Actions ---------- */

// Changes the board (see change() in game.js) and shows the result.
function play(changes, together) {
  if (!canPlay()) return;
  const clashesBefore = clashingQueens().length;
  dropHint();
  change(changes, together);
  draw();
  if (game.finished) return showResult();
  if (settings.showClashes && clashingQueens().length > clashesBefore) say(t('guardEachOther'));
  else if (placedQueens().length === queensNeeded()) say(t('allPlacedClash'));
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
}

function undoMove() {
  if (!canPlay()) return;
  dropHint();
  const cell = undo();
  if (cell !== null) selected = cell;
  draw();
}

/* ---------- Taps and drags on the board ----------
   A tap goes from empty to cross to queen. Dragging over the board puts a cross on
   every empty square it passes, or takes crosses away when you start on a cross. */

let drag = null;         // { start, last, content, moved } while a finger or the mouse is down
let ignoreClick = false; // a drag that ends where it began must not count as a tap

// Which square is at this point of the screen? Returns -1 if it is outside the board.
function cellAt(x, y) {
  const box = find('board').getBoundingClientRect(), { size } = shapeNow();
  const col = Math.floor((x - box.left) / box.width * size), row = Math.floor((y - box.top) / box.height * size);
  return row >= 0 && row < size && col >= 0 && col < size ? row * size + col : -1;
}

find('board').addEventListener('pointerdown', event => {
  ignoreClick = false;
  if (!canPlay() || !event.isPrimary || event.button !== 0) return;
  const start = cellAt(event.clientX, event.clientY);
  if (start === -1 || game.cells[start] === QUEEN) return;     // a queen is never dragged over by accident
  drag = { start, last: [event.clientX, event.clientY], content: game.cells[start] === CROSS ? EMPTY : CROSS, moved: false };
});

window.addEventListener('pointermove', event => {
  if (!drag || !event.isPrimary || !canPlay()) return;
  // A fast finger skips squares, so we look at points in between as well
  const [fromX, fromY] = drag.last, { clientX: x, clientY: y } = event;
  const steps = Math.ceil(Math.hypot(x - fromX, y - fromY) / 8);
  for (let i = 1; i <= steps; i++) {
    const cell = cellAt(fromX + (x - fromX) * i / steps, fromY + (y - fromY) * i / steps);
    if (cell === -1 || (!drag.moved && cell === drag.start)) continue;
    const wanted = drag.content === CROSS ? EMPTY : CROSS;     // only these squares change
    if (!drag.moved) play([[drag.start, drag.content]]);
    drag.moved = true;
    if (game.cells[cell] === wanted) play([[cell, drag.content]], true);
  }
  drag.last = [x, y];
});

function endDrag() {
  ignoreClick = Boolean(drag?.moved);
  drag = null;
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
// Without this, Chrome on Android ignores the first tap after a quick swipe
find('board').addEventListener('touchmove', event => event.preventDefault(), { passive: false });

// A click also comes from the Enter key, the space bar and screen readers
find('board').addEventListener('click', event => {
  const cell = cells.indexOf(event.target.closest('button'));
  if (cell === -1 || ignoreClick) return;
  selected = cell;
  play([[cell, nextContent(cell)]]);
});

/* ---------- Buttons ---------- */

find('undo-button').addEventListener('click', undoMove);
connectOption('show-guarded', 'showGuarded');
connectOption('show-clashes', 'showClashes');

/* ---------- Keyboard, for playing on a computer ---------- */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay()) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === 'z') { event.preventDefault(); undoMove(); }
    return;
  }
  const { size, rowOf } = shapeNow();
  const steps = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1 };
  const key = event.key.toLowerCase();
  if (event.key in steps) {
    event.preventDefault();                              // stops the page from scrolling
    const sideways = Math.abs(steps[event.key]) === 1;
    const next = selected + steps[event.key];
    // Stay on the board, and do not jump to another row at the left and right edge
    if (next < 0 || next >= cells.length || (sideways && rowOf[next] !== rowOf[selected])) return;
    selected = next;
    draw();
    cells[selected].focus();
  } else if (key === 'q') play([[selected, QUEEN]]);
  else if (key === 'x') play([[selected, CROSS]]);
  else if (key === 'backspace' || key === 'delete') play([[selected, EMPTY]]);
});

/* ---------- What puzzle-screen.js asks for ---------- */

const makeFor = (mode, level, date) => makePuzzle(MODES[mode].levels[level], { ...MODES[mode].rules, seed: date });
const describeLevel = level => t(level.about, { size: t('sizeBy', { n: level.size }) });

function resetScreen() {
  selected = 0;
}

function restart() {
  play(game.cells.map((_, cell) => [cell, EMPTY]));   // one move, so Undo brings it all back
}

// The rules in the Menu are those of this variant
function prepareMenu() {
  const { longReach, knight, perGroup } = MODES[view].rules || {};
  find('main-rule').textContent = t(perGroup === 2 ? 'mainRuleTwo' : 'mainRule');
  find('touch-rule').textContent = t(longReach ? 'chessRule' : knight ? 'knightRule' : 'touchRule');
}

startPuzzleScreen();
