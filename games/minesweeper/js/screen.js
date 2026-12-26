/*
  Minesweeper, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);
const picture = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${name}"/></svg>`;

let selected = 0;        // the square for the keyboard
let hint = null;         // the hint on the screen, see findHint() in game.js
let flagsOn = !settings.tapOpens;   // is the Flags button on? Then a tap places a flag, and holding opens
let making = false;      // true while a new field is being made
let makeNumber = 0;      // goes up with every request, so an outdated field can be ignored
let view = 'home';       // 'home' or the name of a mode, see MODES in game.js

/* ---------- Building the field ---------- */

let cells = [];          // the buttons on the field
let copies = [];         // in No edges: { button, cell }, a faded copy of the opposite side around the field
let cellNumbers;         // which square belongs to a button
let builtFor = null;     // the field they were made for

// Makes the buttons for a field. Does nothing when they are already there.
function buildBoard() {
  if (builtFor === fieldNow()) return;
  builtFor = fieldNow();
  const { width, height } = game, ring = ringSize();
  cells = [];
  copies = [];
  cellNumbers = new Map();
  for (let row = -ring; row < height + ring; row++) {
    for (let column = -ring; column < width + ring; column++) {
      const cell = (row + height) % height * width + (column + width) % width;
      const button = document.createElement('button');
      cellNumbers.set(button, cell);
      if (row >= 0 && row < height && column >= 0 && column < width) cells.push(button);
      else {
        copies.push({ button, cell });
        button.tabIndex = -1;
        button.ariaHidden = 'true';                     // a screen reader gets every square once
      }
    }
  }
  find('board').replaceChildren(...cellNumbers.keys());
}

// How many rows and columns of copies there are on each side
const ringSize = () => (MODES[game.mode].noEdges ? 1 : 0);

/* ---------- The size of the squares ---------- */

const EASY_CELL = 36;             // pixels: smaller squares than this are hard to tap
let turned = false;               // on a wide screen a tall field lies on its side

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

// Moves an enlarged field so that this square is in the middle, as far as that is possible.
const showCell = cell => showInMiddle(cells[cell]);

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

  // Shows what is on a square. Returns what screen readers should say about it.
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
      typeof shows === 'number' && 'number-' + shows, isTarget && 'target', hint?.because.includes(cell) && 'because', isCopy && 'copy'];
    const className = names.filter(Boolean).join(' ');
    if (button.className !== className) button.className = className;
    return (wrongFlag ? t('wrongFlagLabel') : typeof shows === 'number' ? shows : t(shows || (closed ? 'closed' : 'empty'))) +
      (isTarget ? ', ' + t('markedByHint') : '');
  };
  for (const { button, cell } of copies) drawCell(button, cell, true);
  cells.forEach((button, cell) => {
    const label = drawCell(button, cell, false);

    // For screen readers, and so that the Tab key stops at one square instead of all of them
    button.tabIndex = cell === selected ? 0 : -1;
    const row = Math.floor(cell / game.width) + 1, column = cell % game.width + 1;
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
function drawHome() {
  find('mode-list').innerHTML = Object.entries(MODES).map(([mode, { about, daily }]) => {
    const name = t(mode);
    const saved = readSavedGame(mode), goesOn = Boolean(saved) && !saved.finished;
    const text = daily ? describeDaily(saved) : goesOn ? describeSaved(saved) : t(about);
    return `<li class="mode">
      <div><h2>${name}</h2><p>${text}</p></div>
      ${goesOn && !daily ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');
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
  action();
  draw();
  if (isOver()) showResultSoon();
}

function openCell(cell) {
  if (isFlag(cell)) return say(t('flagProtects'));
  if (!isOpen(cell)) return play(() => openSquares([cell]));
  const around = settings.openAround ? squaresAround(cell) : [];
  if (around.length) play(() => openSquares(around));
}

function flagCell(cell) {
  if (!isOpen(cell)) play(() => toggleFlag(cell));
}

// What a tap or holding does to a square. An open number has nothing to flag, so a tap there always opens around it.
function useCell(cell, holding = false) {
  if (!canPlay()) return;
  selected = cell;
  if (isOpen(cell)) { if (!holding) openCell(cell); }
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
  selected = game.start;
  draw();
  showCell(selected);
}

// Makes a puzzle and starts it.
async function makeAndStart(mode, level, date) {
  const myNumber = ++makeNumber;
  making = true;
  hint = null;
  say('');
  show(mode);
  // A short wait gives the browser time to show "Making your puzzle" first.
  await new Promise(resolve => setTimeout(resolve, 50));
  const puzzle = await makePuzzle(LEVELS[level], { seed: date, noEdges: MODES[mode].noEdges });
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
    `<button data-level="${id}"><b>${t(id)}</b><small>${t(level.about, { field: t('fieldSize', { width: level.width, height: level.height, n: level.mines }) })}</small></button>`).join('');
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !old || old.finished || !old.lastStep.length && !old.flags.length;
  find('new-dialog').showModal();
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
   On a phone a tap places a flag, and holding a square opens it. The Flags button swaps the two, and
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
  find('edge-rule').hidden = !MODES[game.mode].noEdges;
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
find('home').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  const mode = button.dataset.play || button.dataset.new;
  const saved = readSavedGame(mode);
  if (button.dataset.play && saved && (MODES[mode].daily || !saved.finished)) continueGame(mode);
  else if (MODES[mode].daily) makeAndStart(mode, dailyLevel(), today());
  else openNewDialog(mode);
});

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

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay() || event.ctrlKey || event.metaKey || event.altKey) return;
  const { width } = game;
  // On its side, the rows of the field are the columns on the screen
  const [down, right] = turned ? [1, width] : [width, 1];
  const steps = { ArrowUp: -down, ArrowDown: down, ArrowLeft: -right, ArrowRight: right };
  const key = event.key.toLowerCase();
  if (event.key in steps) {
    event.preventDefault();                              // stops the page from scrolling
    const step = steps[event.key], next = selected + step;
    // Stay on the field, and do not jump to another row at its edge
    const rowOf = cell => Math.floor(cell / width);
    if (next < 0 || next >= cells.length || (Math.abs(step) === 1 && rowOf(next) !== rowOf(selected))) return;
    cells[selected].tabIndex = -1;
    selected = next;
    cells[selected].tabIndex = 0;
    cells[selected].focus();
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
