/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  mines-screen.js: the moves, the hints and the touching of Minesweeper, the same for squares and hexagons.
  Used by Minesweeper and Hexagon Minesweeper. Change it only in games/shared/.

  index.html loads it after zoom.js and puzzle-screen.js, and before the game's own game.js and screen.js. Besides what
  puzzle-screen.js asks for, the game has:
  - in game.js:   neighboursNow()              for each cell the cells that its number counts
  - in screen.js: buildBoard()                 fills buttons, copies and cellNumbers below, when builtFor is another field
                  drawSize()                   see zoom.js. It also decides whether the field is turned
                  placeOf(cell)                { row, column }, counted from 1, for screen readers
                  cellBeside(cell, right, down)  the next cell for the arrow keys, or undefined at the edge
*/

/* ---------- Saving ---------- */

// zoomed and cellSize: enlarge the cells of a big field, and to how many pixels
// tapOpens: what a tap does. That is a flag on a phone, but with a mouse the left button opens, as everywhere. The player
// can choose. A phone with a pen also says that it has a fine pointer, so phones are asked by name.
const MINE_SETTINGS = {
  zoomed: true, cellSize: 42, openAround: true,
  tapOpens: !/Android|iPhone|iPad/.test(globalThis.navigator?.userAgent) && Boolean(globalThis.matchMedia?.('(pointer: fine)').matches)
};

// A game that is over goes into the statistics, see countGame() in statistics-page.js.
function saveGame() {
  if (!game) return;
  if (isOver()) countGame(game, { won: game.finished, seconds: game.seconds, help: hadHelp() });
  save(saveKey(game.mode), game);
}

// Are the saved lists of cells in order, for a field of this size? Used by readSavedGame() in game.js.
function hasCellLists(saved, size) {
  const isCellList = list => Array.isArray(list) && list.every(cell => Number.isInteger(cell) && cell >= 0 && cell < size);
  return size > 0 && [saved.mines, saved.open, saved.flags, saved.lastStep].every(isCellList);
}

// What every new field starts with
const freshGame = () => ({
  open: [],           // the cells that are open
  flags: [],          // the cells with a flag
  lastStep: [],       // the cells opened by the last tap, to take back a mine
  hints: 0,
  mistakes: 0,        // how many mines the player opened
  seconds: 0,
  lost: false,        // true while an opened mine is on the board
  finished: false     // true when the field is cleared
});

// Back to the beginning of this same field. The clock and the hints go on, so it is no trick for a best time.
function clearField() {
  game.open = cellsToOpen(fieldNow(), [], game.start);
  game.flags = [];
  game.lastStep = [];
  game.lost = false;
  saveGame();
}

/* ---------- Questions about the field ---------- */

// The numbers and neighbours (see makeField in mines.js). Made once per game.
let field = null, fieldFor = null;
function fieldNow() {
  if (fieldFor !== game.mines) {
    field = makeField(neighboursNow(), game.mines);
    fieldFor = game.mines;
  }
  return field;
}

const isOpen = cell => game.open.includes(cell);
const isFlag = cell => game.flags.includes(cell);
const minesLeft = () => game.mines.length - game.flags.length;
const isOver = () => game.lost || game.finished;

// A list of cells as a row of zeros and ones, the way mines.js wants it
function marks(cells) {
  const list = new Uint8Array(fieldNow().around.length);
  for (const cell of cells) list[cell] = 1;
  return list;
}

/* ---------- Moves ---------- */

// Opens some cells, and everything around a cell without a number. Flags stay closed.
function openCells(cells) {
  if (isOver()) return;
  const field = fieldNow(), open = marks(game.open), step = [];
  for (const cell of cells) {
    if (isFlag(cell)) continue;
    for (const at of cellsToOpen(field, open, cell)) { open[at] = 1; step.push(at); }
  }
  if (!step.length) return;
  game.open.push(...step);
  game.flags = game.flags.filter(cell => !open[cell]);   // a wrong flag in the middle of an empty area
  game.lastStep = step;
  if (step.some(cell => field.isMine[cell])) {
    game.lost = true;
    game.mistakes++;
  } else if (game.open.length === open.length - game.mines.length) {
    game.finished = true;
    game.flags = [...game.mines];
  }
  saveGame();
}

// Puts a flag on a closed cell, or takes it away.
function toggleFlag(cell) {
  if (isOver() || isOpen(cell)) return;
  game.flags = isFlag(cell) ? game.flags.filter(other => other !== cell) : [...game.flags, cell];
  saveGame();
}

// The cells that open when you tap an open number: everything around it that has no flag,
// but only if it has as many flags as its number says.
function cellsAround(cell) {
  const { around, numbers } = fieldNow();
  if (!isOpen(cell) || !numbers[cell]) return [];
  if (around[cell].filter(isFlag).length !== numbers[cell]) return [];
  return around[cell].filter(next => !isOpen(next) && !isFlag(next));
}

// After a mine: closes the cells of the last tap again, so the player can go on.
function takeBack() {
  if (!game.lost) return;
  game.open = game.open.filter(cell => !game.lastStep.includes(cell));
  game.lastStep = [];
  game.lost = false;
  saveGame();
}

/* ---------- Hints ---------- */

// Finds out what the player could do next, and why. Returns:
//   text:    the explanation
//   because: the numbers that prove it
//   target:  the cells it is about
//   action:  'open', 'flag' or 'unflag'
function findHint() {
  const field = fieldNow();

  // First the mistakes, because reasoning from a wrong flag leads nowhere
  const wrong = game.flags.find(cell => !field.isMine[cell]);
  if (wrong !== undefined) return { text: t('wrongFlag'), because: [], target: [wrong], action: 'unflag' };

  const step = findNextStep(field, marks(game.open), marks(game.flags), 3, true);
  if (!step) {                           // should not happen, but a hint must always help
    const cell = field.numbers.findIndex((_, i) => !field.isMine[i] && !isOpen(i));
    return { text: t('safeHere'), because: [], target: [cell], action: 'open' };
  }
  const safe = step.safe.length > 0, target = safe ? step.safe : step.mines;
  return { text: explain(step, safe, target.length), because: step.because, target, action: safe ? 'open' : 'flag' };
}

// Puts a step from findNextStep() into words
function explain({ reason, counts }, safe, n) {
  if (reason === 'one') return t(safe ? 'hintOneSafe' : 'hintOneMine', { n });
  if (reason === 'two') return t(safe ? 'hintTwoSafe' : 'hintTwoMine', { n });
  if (reason === 'count') return t(safe ? 'hintCountSafe' : 'hintCountMine', { n });
  return (counts ? t('hintCountToo') + ' ' : '') + t(safe ? 'hintSupposeSafe' : 'hintSupposeMine', { n });
}

function doHint({ target, action }) {
  if (action === 'open') openCells(target);
  else target.forEach(toggleFlag);       // puts flags on, or takes a wrong one away
}

/* ---------- Statistics ---------- */

// Only a field cleared without help counts for a best time.
function hadHelp() { return game.hints > 0 || game.mistakes > 0; }
function hasMoves(saved) { return saved.lastStep.length > 0 || saved.flags.length > 0; }
function resultParts() {
  return [game.hints && t('hints', { n: game.hints }), game.mistakes && t('minesHit', { n: game.mistakes })].filter(Boolean);
}

// A mine counts as lost, until you take it back and clear the field after all.
const makeStatistics = () => ({
  facts: puzzleFacts({ helpText: 'statNoHelp', canLose: true }),
  tables: modeTables({
    columnsOf: () => ['played', 'won', 'bestTime', 'averageTime'],
    bestOf: bestTimeOf, levelsOf: () => LEVELS
  })
});

/* ---------- Drawing ---------- */

const INFO_TEXTS = ['level-text', 'time-text'];
const picture = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${name}"/></svg>`;

let selected = 0;        // the cell for the keyboard
let counted = [];        // in Two rings: the cells that the number you tapped counts
let flagsOn = false;     // is the Flags button on? Then a tap places a flag, and holding opens

let buttons = [];        // the button of each cell
let copies = [];         // in No edges: { button, cell }, a faded copy of the opposite side around the field
let cellNumbers;         // which cell belongs to a button
let builtFor = null;     // the field they were made for
let turned = false;      // on a wide screen a tall field lies on its side

// How many rows and columns of copies there are on each side
const ringSize = () => (MODES[game.mode].noEdges ? 1 : 0);

// Moves an enlarged field so that this cell is in the middle, as far as that is possible.
const showCell = cell => showInMiddle(buttons[cell]);

function beforeDraw() {
  if (view === 'home') return;
  find('flag-button').setAttribute('aria-pressed', flagsOn);
  find('tap-text').textContent = t(flagsOn ? 'tapFlags' : 'tapOpens');
  find('hold-text').textContent = t(flagsOn ? 'holdOpens' : 'holdFlags');
  find('mines-text').hidden = making;
}

function drawPuzzle() {
  buildBoard();
  drawSize();
  const { isMine, numbers } = fieldNow(), open = marks(game.open), flags = marks(game.flags);

  // Shows what is on a cell. Returns what screen readers should say about it.
  const drawCell = (button, cell, isCopy) => {
    const wrongFlag = game.lost && flags[cell] && !isMine[cell];
    // After a mine the other mines show themselves too, except those with a flag
    const shows = flags[cell] ? 'flag' : isMine[cell] && game.lost ? 'mine' : open[cell] ? numbers[cell] || '' : '';
    const closed = !open[cell] && shows !== 'mine';
    const isTarget = Boolean(hint?.target.includes(cell));

    // Only replace what changed: that is faster, and only a new flag pops up
    if (button.dataset.shows !== String(shows)) {
      button.dataset.shows = shows;
      button.innerHTML = typeof shows === 'string' && shows ? picture(shows) : shows;
    }
    const names = [closed && 'closed', shows === 'flag' && 'flag', open[cell] && isMine[cell] && 'hit', wrongFlag && 'wrong',
      typeof shows === 'number' && 'number-' + Math.min(shows, 8), isTarget && 'target', counted.includes(cell) && 'counted', (hint?.because.includes(cell) || counted[0] === cell) && 'because', isCopy && 'copy'];
    const className = names.filter(Boolean).join(' ');
    if (button.className !== className) button.className = className;
    return (wrongFlag ? t('wrongFlagLabel') : typeof shows === 'number' ? shows : t(shows || (closed ? 'closed' : 'empty'))) +
      (isTarget ? ', ' + t('markedByHint') : '');
  };
  for (const { button, cell } of copies) drawCell(button, cell, true);
  buttons.forEach((button, cell) => {
    const label = drawCell(button, cell, false);

    // For screen readers, and so that the Tab key stops at one cell instead of all of them
    button.tabIndex = cell === selected ? 0 : -1;
    const { row, column } = placeOf(cell);
    button.setAttribute('aria-label', t('rowColumn', turned ? { row: column, column: row } : { row, column }) + ', ' + label);
  });

  find('flag-button').disabled = isOver();
  find('hint-button').hidden = game.lost;
  find('back-button').hidden = !game.lost;
  find('mines-number').textContent = minesLeft();
  find('mines-text').setAttribute('aria-label', t('minesLeft', { n: minesLeft() }));
}

/* ---------- Actions ---------- */

// Does something with the field and shows the result. `action` is a function that changes the game.
function play(action) {
  if (!canPlay()) return;
  dropHint();
  counted = [];
  action();
  draw();
  if (isOver()) showResultSoon();
}

function openCell(cell) {
  if (isFlag(cell)) return say(t('flagProtects'));
  if (!isOpen(cell)) return play(() => openCells([cell]));
  const around = settings.openAround ? cellsAround(cell) : [];
  if (around.length) play(() => openCells(around));
}

function flagCell(cell) {
  if (!isOpen(cell)) play(() => toggleFlag(cell));
}

// What a tap or holding does to a cell. An open number has nothing to flag, so a tap there always opens around it.
function useCell(cell, holding = false) {
  if (!canPlay()) return;
  selected = cell;
  if (isOpen(cell)) {
    if (holding) return;
    if (MODES[game.mode].twoRings) {
      // Which 18 cells does this number count? That is hard to see, so show it. A second tap hides it again.
      const { around, numbers } = fieldNow();
      counted = numbers[cell] && !counted.includes(cell) ? [cell, ...around[cell]] : [];
      draw();
    }
    openCell(cell);
  }
  else if (flagsOn !== holding) flagCell(cell);
  else if (holding && isFlag(cell)) flagCell(cell);      // holding a flag takes it away
  else openCell(cell);
}

// The first tap explains the next step, the second tap does it.
function askHint() {
  if (!canPlay()) return;
  if (hint) { const now = hint; return play(() => doHint(now)); }
  hint = findHint();
  game.hints++;
  saveGame();
  say(hint.text, true);
  selected = hint.target[0];
  draw();
  showCell(hint.because[0] ?? hint.target[0]);
}

function takeStepBack() {
  find('mine-dialog').close();
  takeBack();
  say('');
  draw();
}

function restart() {
  dropHint();
  clearField();
  resetScreen();
  draw();
  showCell(selected);
}

// Another field comes on the screen, or the same one from the beginning
function resetScreen() {
  counted = [];
  pinchedHere = false;
  selected = game.lastStep[0] ?? game.start;
  flagsOn = !settings.tapOpens;
}

function afterStart() {
  showCell(selected);
}

// A short wait, so the player first sees what happened on the field
function showResultSoon() {
  const ended = game;
  setTimeout(() => {
    if (game !== ended || !isOver() || view === 'home' || document.querySelector('dialog[open]')) return;
    if (game.lost) find('mine-dialog').showModal();
    else showResult();
  }, 700);
}

/* ---------- Taps on the field ----------
   On a phone a tap places a flag, and holding a cell opens it. The Flags button swaps the two, and
   settings.tapOpens decides how a game starts. */

const HOLD_TIME = 350;   // milliseconds
let press = null;        // { cell, x, y, timer } while a finger or the mouse is down
let ignoreClick = false; // after holding, or with two fingers, lifting the finger must not count as a tap

const cellOf = event => cellNumbers.get(event.target.closest('button')) ?? -1;

function endPress() {
  clearTimeout(press?.timer);
  press = null;
}

find('board').addEventListener('pointerdown', event => {
  if (!event.isPrimary) { endPress(); ignoreClick = true; return; }   // a second finger: enlarging
  ignoreClick = false;
  const cell = cellOf(event);
  if (cell === -1) return;
  if (event.button === 2) {                                           // the right mouse button
    selected = cell;
    useCell(cell, true);                                              // does what holding does
  } else if (event.button === 0) {
    const timer = setTimeout(() => { endPress(); ignoreClick = true; useCell(cell, true); }, HOLD_TIME);
    press = { cell, x: event.clientX, y: event.clientY, timer };
  }
});
window.addEventListener('pointermove', event => {
  if (press && event.isPrimary && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) endPress();
});
window.addEventListener('pointerup', endPress);
window.addEventListener('pointercancel', endPress);                   // the finger moves the field
find('board').addEventListener('contextmenu', event => event.preventDefault());

// A click also comes from the Enter key, the space bar and screen readers. Those have detail 0.
find('board').addEventListener('click', event => {
  const cell = cellOf(event);
  if (cell === -1 || (ignoreClick && event.detail)) return;
  useCell(cell);
});

/* ---------- Buttons ---------- */

find('flag-button').addEventListener('click', () => { flagsOn = !flagsOn; draw(); });
find('back-button').addEventListener('click', takeStepBack);
find('take-back-button').addEventListener('click', takeStepBack);
find('restart-lost-button').addEventListener('click', () => { find('mine-dialog').close(); restart(); });

const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay() || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (event.key in ARROWS) {
    event.preventDefault();                              // stops the page from scrolling
    const [right, down] = ARROWS[event.key];
    // On its side, the rows of the field are the columns on the screen
    const next = turned ? cellBeside(selected, down, right) : cellBeside(selected, right, down);
    if (next === undefined) return;                      // stay on the field
    buttons[selected].tabIndex = -1;
    selected = next;
    buttons[selected].tabIndex = 0;
    buttons[selected].focus();
  } else if (key === 'f') flagCell(selected);
  else if (key === 'h') askHint();
});

// The last thing that screen.js calls
function startMinesScreen() {
  connectZoom({
    canZoom: hasPuzzle,
    drawSize,
    onPinch: () => { endPress(); ignoreClick = true; },
    onButton: () => showCell(selected)
  });     // see zoom.js
  flagsOn = !settings.tapOpens;
  connectOption('open-around', 'openAround');
  connectOption('tap-opens', 'tapOpens');
  find('tap-opens').addEventListener('change', () => { flagsOn = !settings.tapOpens; draw(); });
  startPuzzleScreen();
}
