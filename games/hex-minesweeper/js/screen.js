/*
  Hexagon Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);
const picture = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${name}"/></svg>`;

let selected = 0;        // the cell for the keyboard
let counted = [];        // in Two rings: the cells that the number you tapped counts
let hint = null;         // the hint on the screen, see findHint() in game.js
let flagsOn = !settings.tapOpens;   // is the Flags button on? Then a tap places a flag, and holding opens
let making = false;      // true while a new field is being made
let makeNumber = 0;      // goes up with every request, so an outdated field can be ignored
let view = 'home';       // 'home' or the name of a mode, see MODES in game.js

/* ---------- Building the field ---------- */

let buttons = [];        // the button of each cell
let copies = [];         // in No edges: { button, cell }, a faded copy of the opposite side around the field
let cellNumbers;         // which cell belongs to a button
let builtFor = null;     // the field they were made for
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

// How many rows and columns of copies there are on each side
const ringSize = () => (MODES[game.mode].noEdges ? 1 : 0);

/* ---------- The size of the cells ----------
   cellSize is the width of a hexagon. It stands on a point: its height is 2 / √3 of its width, and the rows lie
   √3 / 2 of its width apart, because they reach into each other. */

const EASY_CELL = 34;             // pixels: smaller cells than this are hard to tap
const ROW = Math.sqrt(3) / 2, POINT = 2 / Math.sqrt(3) - ROW;
let turned = false;               // on a wide screen a tall field lies on its side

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

// Moves an enlarged field so that this cell is in the middle, as far as that is possible.
const showCell = cell => showInMiddle(buttons[cell]);

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  find('mode-title').textContent = t(view);
  find('cover').hidden = !making;
  find('board').hidden = making;
  for (const id of ['flag-button', 'hint-button', 'new-button', 'menu-button', 'zoom-button']) find(id).disabled = making;
  find('new-button').hidden = Boolean(MODES[view].daily);
  find('flag-button').setAttribute('aria-pressed', flagsOn);
  find('tap-text').textContent = t(flagsOn ? 'tapFlags' : 'tapOpens');
  find('hold-text').textContent = t(flagsOn ? 'holdOpens' : 'holdFlags');
  find('mines-text').hidden = making;
  if (making) {
    for (const id of ['level-text', 'time-text']) find(id).textContent = '';
    find('stage').classList.remove('zoomed');
    return;
  }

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
    const row = game.cells[cell].y + 1, column = Math.floor(game.cells[cell].x / 2) + 1;
    button.setAttribute('aria-label', t('rowColumn', turned ? { row: column, column: row } : { row, column }) + ', ' + label);
  });

  find('board').classList.toggle('solved', game.finished);
  find('flag-button').disabled = isOver();
  find('hint-button').disabled = isOver();
  find('hint-button').hidden = game.lost;
  find('back-button').hidden = !game.lost;
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
  find('level-text').textContent = t(game.level);
  find('mines-number').textContent = minesLeft();
  find('mines-text').setAttribute('aria-label', t('minesLeft', { n: minesLeft() }));
  drawTime();
}

function drawTime() {
  find('time-text').textContent = formatTime(game.seconds);
  find('time-text').setAttribute('aria-label', t('timePlayed', { time: formatTime(game.seconds) }));
}

// The start screen: one row per mode, with a play button that continues or starts.
// "New" is only there when a saved game would be replaced.
// The variants get the same rows in a pop-up, so that the start screen stays short.
function drawHome() {
  const row = mode => {
    const { about, daily } = MODES[mode], name = t(mode);
    const saved = readSavedGame(mode), goesOn = Boolean(saved) && !saved.finished;
    const text = daily ? describeDaily(saved) : goesOn ? describeSaved(saved) : t(about);
    return `<li class="mode">
      <div><h2>${name}</h2><p>${text}</p></div>
      ${goesOn && !daily ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  };
  const modes = Object.keys(MODES), variants = modes.filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = modes.filter(mode => !variants.includes(mode)).map(row).join('');
  find('variant-list').innerHTML = variants.map(row).join('');
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
}

// Where you were, for example "Medium, 3:12"
const describeSaved = saved => `${t(saved.level)}, ${formatTime(saved.seconds)}`;

// For example "Wednesday, Medium" or "Solved in 6:40, next one tomorrow"
function describeDaily(saved) {
  if (saved?.finished) return t('solvedNextTomorrow', { time: formatTime(saved.seconds) });
  return `${weekdayName()}, ${saved ? describeSaved(saved) : t(dailyLevel())}`;
}

let messageTimer;
// Shows a short message below the board. It goes away after a few seconds, unless `stay` is true.
function say(text, stay = false) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  if (!stay) messageTimer = setTimeout(() => { find('message').textContent = ''; }, 5000);
}

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && !making && Boolean(game) && !isOver();

// Takes the hint off the screen
function dropHint() {
  if (!hint) return;
  hint = null;
  say('');
}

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
    // Which 18 cells does this number count? That is hard to see, so show it. A second tap hides it again.
    const { around, numbers } = fieldNow(), shown = counted.includes(cell);
    counted = MODES[game.mode].twoRings && numbers[cell] && !shown ? [cell, ...around[cell]] : [];
    draw();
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
  counted = [];
  clearField();
  selected = game.start;
  draw();
  showCell(selected);
}

// Makes a puzzle and starts it.
async function makeAndStart(mode, level, date) {
  const myNumber = ++makeNumber;
  making = true;
  counted = [];
  hint = null;
  say('');
  show(mode);
  // A short wait gives the browser time to show "Making your puzzle" first.
  await new Promise(resolve => setTimeout(resolve, 50));
  const puzzle = await makePuzzle(LEVELS[level], MODES[mode], date);
  if (myNumber !== makeNumber) return;  // the player went back in the meantime
  startGame(puzzle, mode, level, date);
  making = false;
  flagsOn = !settings.tapOpens;
  pinchedHere = false;
  selected = game.start;
  draw();
  showCell(selected);
}

let dialogMode;  // the mode the New game pop-up is open for

function openNewDialog(mode) {
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('level-list').innerHTML = Object.entries(LEVELS).map(([id, level]) =>
    `<button data-level="${id}"><b>${t(id)}</b><small>${t(level.about, { field: describeSize(level, MODES[mode]) })}</small></button>`).join('');
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !old || old.finished || !old.lastStep.length && !old.flags.length;
  find('new-dialog').showModal();
}

// For example "112 cells, 22 mines". With gaps the size differs a little each time, so there it says "about".
function describeSize(level, mode) {
  const size = makeCells(level, mode).length, round = n => Math.round(n / 5) * 5, left = Math.round(size * .83);
  return mode.gaps ? t('aboutSize', { cells: round(left), n: round(mineCount(level, mode, left)) }) : t('fieldSize', { cells: size, n: mineCount(level, mode, size) });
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

function showResult() {
  const best = updateBest(), { daily } = MODES[game.mode];
  const help = [game.hints && t('hints', { n: game.hints }), game.mistakes && t('minesHit', { n: game.mistakes })].filter(Boolean);
  let text = [t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) }), ...help].join(', ') + '.' +
    (daily ? ' ' + t('newPuzzleTomorrow') : '');
  if (best === game.seconds && !hadHelp()) text += ' ' + t('yourBestTime');
  else if (best !== undefined) text += ' ' + t('yourBest', { time: formatTime(best) });
  find('win-text').textContent = text;
  find('again-button').textContent = t(daily ? 'backToStart' : 'playAnother');
  find('win-dialog').showModal();
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#classic.
   That makes the Back button of the phone go to the start screen instead of
   closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    dropHint();
    counted = [];
    if (name === 'home') {                      // leaving a game: save it, forget unfinished work
      if (!making) saveGame();
      making = false;
      makeNumber++;
    }
    const cameFromHome = view === 'home';
    view = name;
    scrollTo(0, 0);
    if (location.hash !== hash) {
      if (name === 'home' && openedFromHome) history.back();
      else if (name === 'home') location.replace('#');
      else location.hash = hash;
      openedFromHome = name !== 'home' && cameFromHome;
    }
  }
  draw();
}

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  making = false;
  makeNumber++;
  game = saved;
  flagsOn = !settings.tapOpens;
  pinchedHere = false;
  selected = game.lastStep[0] ?? game.start;
  show(mode);
  showCell(selected);
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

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

/* ---------- Enlarging the field, see zoom.js ---------- */

connectZoom({
  canZoom: () => view !== 'home' && !making && Boolean(game),
  drawSize,
  onPinch: () => { endPress(); ignoreClick = true; },
  onButton: () => showCell(selected)
});

/* ---------- Buttons ---------- */

find('flag-button').addEventListener('click', () => { flagsOn = !flagsOn; draw(); });
find('hint-button').addEventListener('click', askHint);
find('back-button').addEventListener('click', takeStepBack);
find('take-back-button').addEventListener('click', takeStepBack);
find('restart-lost-button').addEventListener('click', () => { find('mine-dialog').close(); restart(); });
find('new-button').addEventListener('click', () => openNewDialog(game.mode));
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', () => {
  find('restart-button').textContent = t('restartPuzzle');
  const { rule } = MODES[game.mode];
  find('variant-rule').hidden = !rule;
  if (rule) find('variant-rule').textContent = t(rule);
  find('restart-button').disabled = game.finished || (!game.lastStep.length && !game.flags.length);
  find('menu-dialog').showModal();
});

find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  makeAndStart(dialogMode, button.dataset.level);
});

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

find('again-button').addEventListener('click', () => {
  find('win-dialog').close();
  if (MODES[game.mode].daily) show('home');
  else openNewDialog(game.mode);
});

// The buttons on the start screen
find('statistics-button').addEventListener('click', () => openStatistics(draw));     // in statistics-page.js
find('variants-button').addEventListener('click', () => find('variants-dialog').showModal());

// The buttons of the modes, also those in the pop-up with the variants
function playMode(event) {
  const button = event.target.closest('button');
  if (!button) return;
  find('variants-dialog').close();
  const mode = button.dataset.play || button.dataset.new;
  const saved = readSavedGame(mode);
  if (button.dataset.play && saved && (MODES[mode].daily || !saved.finished)) continueGame(mode);
  else if (MODES[mode].daily) makeAndStart(mode, dailyLevel(), today());
  else openNewDialog(mode);
}
for (const id of ['mode-list', 'variant-list']) find(id).addEventListener('click', playMode);

// This throws work away, so it asks for a second tap.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('clearSure');
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  restart();
});

// Connects a checkbox to a setting.
function connectOption(id, name) {
  find(id).checked = settings[name];
  find(id).addEventListener('change', () => {
    settings[name] = find(id).checked;
    save(SETTINGS_KEY, settings);
    draw();
  });
}
connectOption('open-around', 'openAround');
connectOption('tap-opens', 'tapOpens');
find('tap-opens').addEventListener('change', () => { flagsOn = !settings.tapOpens; draw(); });

/* ---------- Keyboard, for playing on a computer ---------- */

const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

// The next cell in that direction. There is no cell straight above another one, so going up zigzags: half a cell to the
// one side and then back again. At the edge, or beside a gap, the other side will do too.
function cellBeside(cell, right, down) {
  if (turned) [right, down] = [down, right];             // on its side, the rows of the field are the columns on the screen
  const { x, y } = game.cells[cell];
  if (right) return cellAt(x + right * 2, y);
  const side = x % 2 ? -1 : 1;
  return cellAt(x + side, y + down) ?? cellAt(x - side, y + down);
}

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay() || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (event.key in ARROWS) {
    event.preventDefault();                              // stops the page from scrolling
    const next = cellBeside(selected, ...ARROWS[event.key]);
    if (next === undefined) return;                      // stay on the field
    buttons[selected].tabIndex = -1;
    selected = next;
    buttons[selected].tabIndex = 0;
    buttons[selected].focus();
  } else if (key === 'f') flagCell(selected);
  else if (key === 'h') askHint();
});

/* ---------- The clock ---------- */

// Counts only while you can really play: no pop-up open and the page visible.
setInterval(() => {
  if (!canPlay() || document.hidden || document.querySelector('dialog[open]')) return;
  tick();
  drawTime();
}, 1000);

// Save when the player switches to another app. Android may close us after that.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && view !== 'home' && !making) saveGame();
  if (!document.hidden && view === 'home') draw();   // there may be a new Daily field
});

/* ---------- Start ---------- */

// Normally the start screen, or straight into a game when the address says so
useLanguage(draw);      // see language.js; every text is ready after this
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
