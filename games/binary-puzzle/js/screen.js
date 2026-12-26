/*
  Binary puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

let selected = 0;        // the square for the keyboard
let hint = null;         // the hint on the screen, see findHint() in game.js
let making = false;      // true while a new puzzle is being made
let makeNumber = 0;      // goes up with every request, so an outdated puzzle can be ignored
let view = 'home';       // 'home' or the name of a mode, see MODES in game.js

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

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  find('mode-title').textContent = t(view);
  find('cover').hidden = !making;
  find('board').hidden = making;
  for (const id of ['undo-button', 'hint-button', 'new-button', 'menu-button', 'zoom-button', 'points-button']) find(id).disabled = making;
  find('new-button').hidden = Boolean(MODES[view].daily);
  if (making) {
    for (const id of ['level-text', 'filled-text', 'time-text']) find(id).textContent = '';
    find('stage').classList.remove('zoomed');
    return;
  }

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

  find('board').classList.toggle('solved', game.finished);
  find('undo-button').disabled = game.finished || !game.history.length;
  drawSavePoints();
  find('hint-button').disabled = game.finished;
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
  find('level-text').textContent = t(game.level);
  find('filled-text').textContent = t('filledOf', { n: cells.length - count(game.cells, EMPTY), total: cells.length });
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

const canPlay = () => view !== 'home' && !making && Boolean(game) && !game.finished;

// Takes the hint off the screen
function dropHint() {
  if (!hint) return;
  hint = null;
  say('');
}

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

// Makes a puzzle and starts it.
async function makeAndStart(mode, level, date) {
  const myNumber = ++makeNumber;
  making = true;
  hint = null;
  say('');
  show(mode);
  // A short wait gives the browser time to show "Making your puzzle" first.
  await new Promise(resolve => setTimeout(resolve, 50));
  const puzzle = await makePuzzle(MODES[mode].levels[level], date);
  if (myNumber !== makeNumber) return;  // the player went back in the meantime
  startGame(puzzle, mode, level, date);
  making = pinchedHere = false;
  selected = 0;
  draw();
}

let dialogMode;  // the mode the New game pop-up is open for

function openNewDialog(mode) {
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('level-list').innerHTML = Object.entries(MODES[mode].levels).map(([id, level]) =>
    `<button data-level="${id}"><b>${t(id)}</b><small>${t(level.about, { size: t('sizeBy', { n: level.size }) })}</small></button>`).join('');
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !old || old.finished || !old.history.length;
  find('new-dialog').showModal();
}

function showResult() {
  const best = updateBest(), { daily } = MODES[game.mode];
  let text = t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) }) +
    (game.hints ? `, ${t('hints', { n: game.hints })}.` : '.') + (daily ? ' ' + t('newPuzzleTomorrow') : '');
  if (best === game.seconds && !game.hints) text += ' ' + t('yourBestTime');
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
  making = pinchedHere = false;
  makeNumber++;
  game = saved;
  selected = 0;
  show(mode);
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Taps on the board ---------- */

connectZoom({
  canZoom: () => view !== 'home' && !making && Boolean(game),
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
find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', () => openNewDialog(game.mode));
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', () => {
  find('restart-button').textContent = t('restartPuzzle');
  find('restart-button').disabled = game.finished || !game.history.length;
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

// This throws work away, so it asks for a second tap. The clock goes on, so it is no trick for a best time.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('clearSure');
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  play(game.cells.map((_, cell) => [cell, EMPTY]));   // given digits stay. One move, so Undo brings it all back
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
  if (!document.hidden && view === 'home') draw();   // there may be a new Daily puzzle
});

/* ---------- Start ---------- */

// Normally the start screen, or straight into a game when the address says so
useLanguage(draw);      // see language.js; every text is ready after this
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
