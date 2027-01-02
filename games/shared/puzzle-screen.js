/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  puzzle-screen.js: what the screens of our own first puzzles have in common: the start screen, the clock, the messages,
  the New game pop-up, the result, and going from screen to screen. Used by Lone Queens, Binary puzzle, Test Tubes,
  Arrow puzzle, Minesweeper and Hexagon Minesweeper. Change it only in games/shared/.

  The pattern is always the same: a tap calls a function in game.js, then draw() brings the whole screen up to date.
  So there is one place that decides how the screen looks.

  index.html loads this file before the game's own game.js and screen.js. What the game needs:
  - in game.js: STORAGE_NAME and the other keys, MODES, game, settings, saveGame(), readSavedGame() and startGame()
  - in screen.js:
      INFO_TEXTS                 the ids of the texts above the board, which are empty while a puzzle is being made
      makeFor(mode, level, date) makes a puzzle for startGame(). It may be async.
      drawPuzzle()               draws the board and everything that only this game has
      describeLevel(level, mode) the words below the name of a level in the New game pop-up
      askHint(), restart()       what those buttons do
      resetScreen()              forgets what was selected, when another puzzle comes on the screen
      startPuzzleScreen()        called at the very end
  The functions marked with "may be replaced" are there for games that need something else. A game replaces one by having
  a function with the same name in its game.js or screen.js.
*/

const find = id => document.getElementById(id);

let hint = null;         // the hint on the screen, see findHint() in game.js
let making = false;      // true while a new puzzle is being made
let makeNumber = 0;      // goes up with every request, so an outdated puzzle can be ignored
let view = 'home';       // 'home' or the name of a mode, see MODES in game.js

/* ---------- What a game may replace ---------- */

function isDone(saved) { return saved.finished; }                       // may be replaced: nothing left to go on with?
function hasMoves(saved) { return saved.history.length > 0; }           // may be replaced: is there something to lose?
function hadHelp() { return game.hints > 0; }                           // may be replaced: then it sets no best time
function resultParts() { return game.hints ? [t('hints', { n: game.hints })] : []; }   // may be replaced: after the time
function beforeDraw() {}                                                // may be replaced: also called on the start screen
function afterStart(isNew) {}                                           // may be replaced: the puzzle is on the screen
function prepareMenu() {}                                               // may be replaced: the Menu is about to open
function afterResult(text) {}                                           // may be replaced: the result is about to show

/* ---------- The memory of the game ---------- */

const isMode = name => Object.hasOwn(MODES, name);

// Called every second while playing. Saves once in a while, in case the phone closes the game.
function tick() {
  game.seconds++;
  if (game.seconds % 10 === 0) saveGame();
}

// Remembers the best time, but not for a puzzle solved with help. Returns the best time so far.
function updateBest() {
  const best = load(BEST_KEY) || {};
  const key = `${game.mode}-${game.level}`;
  if (!hadHelp() && !(best[key] <= game.seconds)) {
    best[key] = game.seconds;
    save(BEST_KEY, best);
  }
  return best[key];
}

// For the button on the statistics page
function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}

/* ---------- Drawing ---------- */

// Is there a puzzle on the screen, and can you still play it?
const hasPuzzle = () => view !== 'home' && !making && Boolean(game);
const canPlay = () => hasPuzzle() && !game.finished && !game.lost;

// The buttons that do nothing while a puzzle is being made. A game has only some of them.
const GAME_BUTTONS = ['undo-button', 'flag-button', 'hint-button', 'new-button', 'menu-button', 'zoom-button', 'points-button'].map(find).filter(Boolean);

function draw() {
  beforeDraw();
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  find('mode-title').textContent = t(view);
  find('cover').hidden = !making;
  find('board').toggleAttribute('hidden', making);
  for (const button of GAME_BUTTONS) button.disabled = making;
  find('new-button').hidden = Boolean(MODES[view].daily);
  if (making) {
    for (const id of INFO_TEXTS) find(id).textContent = '';
    find('stage')?.classList.remove('zoomed');
    return;
  }

  const isOver = game.finished || Boolean(game.lost);
  drawPuzzle();
  find('board').classList.toggle('solved', game.finished);
  if (find('undo-button')) find('undo-button').disabled = isOver || !game.history.length;
  find('hint-button').disabled = isOver;
  find('hint-button').setAttribute('aria-pressed', hint !== null);
  find('hint-text').textContent = t(hint !== null ? 'doIt' : 'hint');
  find('level-text').textContent = t(game.level);
  drawTime();
}

function drawTime() {
  find('time-text').textContent = formatTime(game.seconds);
  find('time-text').setAttribute('aria-label', t('timePlayed', { time: formatTime(game.seconds) }));
}

// The start screen: one row per mode, with a play button that continues or starts.
// The variants get the same rows in a pop-up, so that the start screen stays short.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const { about, daily } = MODES[mode];
    const name = t(mode);
    const saved = readSavedGame(mode), goesOn = Boolean(saved) && !isDone(saved);
    const text = daily ? describeDaily(saved) : goesOn ? describeSaved(saved) : t(about);
    return `<li class="mode">
      <div><h2>${name}</h2><p>${text}</p></div>
      ${goesOn && !daily ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');

  const variants = Object.keys(MODES).filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(Object.keys(MODES).filter(mode => !MODES[mode].variant));
  if (!variants.length) return;
  find('variant-list').innerHTML = rows(variants);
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

// Takes the hint off the screen
function dropHint() {
  if (hint === null) return;
  hint = null;
  say('');
}

/* ---------- A new puzzle ---------- */

// Makes a puzzle and starts it.
async function makeAndStart(mode, level, date) {
  const myNumber = ++makeNumber;
  making = true;
  hint = null;
  say('');
  show(mode);
  // A short wait gives the browser time to show "Making your puzzle" first.
  await new Promise(resolve => setTimeout(resolve, 50));
  if (myNumber !== makeNumber) return;  // the player went back in the meantime
  const puzzle = await makeFor(mode, level, date);
  if (myNumber !== makeNumber) return;
  startGame(puzzle, mode, level, date);
  making = false;
  resetScreen();
  draw();
  afterStart(true);
}

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  making = false;
  makeNumber++;
  game = saved;
  resetScreen();
  show(mode);
  afterStart(false);
}

let dialogMode;  // the mode the New game pop-up is open for

function openNewDialog(mode) {
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('level-list').innerHTML = Object.entries(MODES[mode].levels ?? LEVELS).map(([id, level]) =>
    `<button data-level="${id}"><b>${t(id)}</b><small>${describeLevel(level, mode)}</small></button>`).join('');
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !old || isDone(old) || !hasMoves(old);
  find('new-dialog').showModal();
}

function showResult() {
  const best = updateBest(), { daily } = MODES[game.mode];
  let text = [t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) }), ...resultParts()].join(', ') + '.' +
    (daily ? ' ' + t('newPuzzleTomorrow') : '');
  if (best === game.seconds && !hadHelp()) text += ' ' + t('yourBestTime');
  else if (best !== undefined) text += ' ' + t('yourBest', { time: formatTime(best) });
  find('win-text').textContent = text;
  find('again-button').textContent = t(daily ? 'backToStart' : 'playAnother');
  afterResult(text);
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

/* ---------- Buttons ---------- */

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  const mode = button.dataset.play || button.dataset.new;
  const saved = readSavedGame(mode);
  if (button.dataset.play && saved && (MODES[mode].daily || !isDone(saved))) continueGame(mode);
  else if (MODES[mode].daily) makeAndStart(mode, dailyLevel(), today());
  else openNewDialog(mode);
}

// Connects a checkbox to a setting.
function connectOption(id, name) {
  find(id).checked = settings[name];
  find(id).addEventListener('change', () => {
    settings[name] = find(id).checked;
    save(SETTINGS_KEY, settings);
    draw();
  });
}

function startPuzzleScreen() {
  find('home').addEventListener('click', tapHome);
  find('variant-list')?.addEventListener('click', tapHome);
  find('hint-button').addEventListener('click', askHint);
  find('new-button').addEventListener('click', () => openNewDialog(game.mode));
  find('home-button').addEventListener('click', () => show('home'));
  find('menu-button').addEventListener('click', () => {
    find('restart-button').textContent = t('restartPuzzle');
    find('restart-button').disabled = game.finished || !hasMoves(game);
    prepareMenu();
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
  // This throws work away, so it asks for a second tap. The clock goes on, so it is no trick for a best time.
  find('restart-button').addEventListener('click', () => {
    const button = find('restart-button'), question = t(TEXTS.restartSure ? 'restartSure' : 'clearSure');
    if (button.textContent !== question) { button.textContent = question; return; }
    find('menu-dialog').close();
    restart();
  });

  // The browser calls this after Back or Forward.
  window.addEventListener('hashchange', () => {
    const name = location.hash.slice(1);
    if (name === view || (!name && view === 'home')) return; // we did this ourselves
    if (isMode(name)) continueGame(name);
    else show('home');
  });

  // The clock counts only while you can really play: no pop-up open and the page visible.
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

  // Normally the start screen, or straight into a game when the address says so
  useLanguage(draw);      // see language.js; every text is ready after this
  const wanted = location.hash.slice(1);
  if (isMode(wanted)) continueGame(wanted);
  else draw();
}
