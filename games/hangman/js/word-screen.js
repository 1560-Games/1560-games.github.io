/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  word-screen.js: what all word games have around the puzzle: the start screen, pop-ups, messages, the letter
  keys, the clock, and going from screen to screen.
  This file is the same in every word game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  The pattern is always the same: a tap changes the game, then draw() brings the whole screen up to date.
  The game's own js/screen.js comes after this file, calls startScreen() on its last line, and has these functions:
    drawGame()               draws the puzzle itself
    clearTaps()              forgets what was tapped or typed but not played yet, such as half a word
    describeSaved(saved)     where you were, for the start screen
    hasProgress(saved)       is there something to lose if a new game replaces this one?
    aboutLevel(mode, level)  one line about a level, for the New game pop-up
    rulesNow()               the keys of the rules of this mode, for the page with the rules
    resultNow(best)          { title, word, text } for the pop-up at the end. word is optional
    typeKey(key)             somebody typed 'A', 'Enter' or 'Backspace', on the screen or on a real keyboard
    askFirst(mode)           optional: true if this mode needs its own pop-up before it starts
    showRound()              only for a game with nextRound(), see word-game.js: a pop-up before the next round
  A friend on another phone: see word-online.js. The view is then 'online', and game.mode says what you play.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home', 'online' or the name of a mode, see MODES in game.js
const hasOnline = typeof onlineTurns !== 'undefined';

const canPlay = () => view !== 'home' && Boolean(game) && !game.finished;

/* ---------- Drawing ---------- */

function draw() {
  if (view === 'online') wordOnline.useLanguageNow();
  // Somebody changed the language in another tab: this game has words in the old one
  else if (view !== 'home' && game?.language !== language) return show('home');
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();
  const { daily, timed, noHints } = MODES[game.mode];
  find('mode-title').textContent = (game.place && titleOf(game)) || t(game.mode);
  find('new-button').hidden = Boolean(daily);
  find('hint-button').hidden = Boolean(timed || noHints);
  find('hint-button').disabled = game.finished;
  drawTime();
  drawGame();
  if (hasOnline) wordOnline.drawPlayers();
}

function drawTime() {
  const { timed } = MODES[game.mode], time = formatTime(timed ? timed - game.seconds : game.seconds);
  find('time-text').textContent = time;
  find('time-text').setAttribute('aria-label', t(timed ? 'timeLeft' : 'timePlayed', { time }));
  find('time-text').classList.toggle('hurry', Boolean(timed) && timed - game.seconds <= 10);
}

// The start screen: one row per mode, with a play button that continues or starts.
// The variants get the same rows in a pop-up, so that the start screen stays short.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const { about, daily } = MODES[mode], name = t(mode);
    const saved = readSavedGame(mode), goesOn = Boolean(saved) && !saved.finished;
    const text = daily ? describeDaily(mode, saved) : goesOn ? describeSaved(saved) : t(about);
    return `<li class="mode">
      <div><h2>${name}</h2><p>${text}</p></div>
      ${goesOn && !daily ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', { name })}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', { name })}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');

  const variants = Object.keys(MODES).filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(Object.keys(MODES).filter(mode => !MODES[mode].variant)) + (hasOnline ? onlineTurns.homeRow() : '');
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
}

// For example "Wednesday, Medium" or "Solved in 6:40, next one tomorrow"
function describeDaily(mode, saved) {
  if (saved?.finished) return saved.won ? t('solvedNextTomorrow', { time: formatTime(saved.seconds) }) : t('newWordTomorrow');
  const text = saved ? describeSaved(saved) : t(MODES[mode].about ?? onlyLevel(mode));
  return `${weekdayName()}, ${text}`;
}

let messageTimer;
// Shows a short message above the buttons. It goes away after a few seconds, unless `stay` is true.
function say(text, stay = false) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  if (text && !stay) messageTimer = setTimeout(() => { find('message').textContent = ''; }, 5000);
}

/* ---------- The letter keys ---------- */

const ERASE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-6-6zM12 9.5l5 5M17 9.5l-5 5"/></svg>';

// Draws the keyboard in #keys. `lookOf(letter)` gives { name, label, disabled }: a class name, a word for screen
// readers and whether the key still works. With `enter` there are also keys to enter a word and to erase.
function drawKeys(lookOf, { enter = false } = {}) {
  const box = find('keys'), rows = keyboardOf(game.language), wanted = rows.join() + enter;
  if (box.dataset.keys !== wanted) {            // only build the buttons again for another keyboard
    box.dataset.keys = wanted;
    box.innerHTML = rows.map((row, i) => {
      const keys = [...row].map(letter => `<button data-key="${letter}">${letter}</button>`).join('');
      const isLast = enter && i === rows.length - 1;
      return `<div class="key-row">${isLast ? '<button class="wide" data-key="Enter"></button>' : ''}${keys}${
        isLast ? `<button class="wide" data-key="Backspace">${ERASE_ICON}</button>` : ''}</div>`;
    }).join('');
    box.style.setProperty('--most', Math.max(...rows.map((row, i) => row.length + (enter && i === rows.length - 1 ? 3 : 0))));
  }
  for (const button of box.querySelectorAll('button')) {
    const { key } = button.dataset, isLetter = key.length === 1;
    const { name = '', label = '', disabled = false } = isLetter ? lookOf(key) : {};
    if (isLetter) button.className = name;
    button.disabled = game.finished || disabled;
    if (key === 'Enter') button.textContent = t('enter');
    button.setAttribute('aria-label', isLetter ? key + (label && ', ' + label) : t(key === 'Enter' ? 'enter' : 'eraseLetter'));
  }
}

// The choice of keyboard, in the pop-up with the rules. Only for games with a keyboard.
function addKeyboardChoice() {
  const box = document.createElement('div');
  box.innerHTML = `<h2 data-text="keyboard"></h2>
    <div id="keyboard-choice" class="keyboard-choice">${Object.keys(KEYBOARDS).map(name =>
      `<button data-keyboard="${name}">${name.toUpperCase()}</button>`).join('')}</div>
    <p class="promise" data-text="keyboardAbout"></p>`;
  find('rules').after(box);
  box.addEventListener('click', event => {
    const { keyboard } = event.target.dataset;
    if (!keyboard) return;
    save(KEYBOARD_KEY, keyboard);
    drawKeyboardChoice();
    draw();
  });
}

function drawKeyboardChoice() {
  const now = keyboardName(game.language);
  for (const button of document.querySelectorAll('[data-keyboard]')) button.setAttribute('aria-pressed', button.dataset.keyboard === now);
}

/* ---------- Starting and ending a game ---------- */

function startNew(mode, level, extra) {
  startGame(mode, level, extra);
  clearTaps();
  say('');
  show(mode);
  draw();
}

let dialogMode;  // the mode the New game pop-up is open for

// Starts at once if there is nothing to choose and nothing to lose. Otherwise a pop-up asks first.
function askNew(mode) {
  dialogMode = mode;
  if (typeof askFirst === 'function' && askFirst(mode)) return;
  const old = readSavedGame(mode), losesGame = Boolean(old) && !old.finished && hasProgress(old);
  const level = onlyLevel(mode);
  if (level && !losesGame) return startNew(mode, level);
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('level-list').innerHTML = (level ? [level] : Object.keys(MODES[mode].levels)).map(id =>
    `<button data-level="${id}"><b>${t(level ? 'startAgain' : id)}</b><small>${aboutLevel(mode, id)}</small></button>`).join('');
  find('new-about').hidden = Boolean(level);
  find('new-warning').hidden = !losesGame;
  find('new-dialog').showModal();
}

// The usual text at the end of a puzzle with a clock: level, time, hints and the best time
function describeTimes(best) {
  const { daily } = MODES[game.mode];
  let text = t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) }) +
    (game.hints ? `, ${t('hints', { n: game.hints })}.` : '.') + (daily ? ' ' + t('newPuzzleTomorrow') : '');
  if (best === game.seconds && !game.hints) text += ' ' + t('yourBestTime');
  else if (best !== undefined) text += ' ' + t('yourBest', { time: formatTime(best) });
  return text;
}

const describeScore = best => (!game.score ? '' : best === game.score ? t('bestScoreNew') : t('bestScoreOld', { n: best }));

// Call this when a game is over. It waits a moment, so you can first look at the end.
function showResult(wait = 900) {
  const ended = game, best = game.place ? undefined : updateBest();
  setTimeout(() => {
    if (view === 'home' || game !== ended || !game.finished || document.querySelector('dialog[open]')) return;
    fillResult(best);
    find('win-dialog').showModal();
  }, wait);
}

function fillResult(best) {
  const { title, word = '', text } = game.place ? wordOnline.resultNow() : resultNow(best);
  find('win-title').textContent = title;
  find('win-word').textContent = word;
  find('win-word').hidden = !word;
  find('win-text').textContent = text;
  find('again-button').hidden = Boolean(game.place) && !game.isOver;       // your friend is still playing
  find('again-button').textContent = t(MODES[game.mode].daily ? 'backToStart' : 'playAnother');
}

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#classic.
   That makes the Back button of the phone go to the start screen instead of closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

const addressOf = name => (name === 'home' ? '' : name === 'online' ? onlineTurns.address() : '#' + name);

function show(name) {
  const hash = addressOf(name);
  if (hasOnline) onlineTurns.beforeShow(name);
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    clearTaps();
    say('');
    if (name === 'home') saveGame();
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
  if (hasOnline && name === 'home') onlineScreen.refresh();
}

// Opens the screen that the address asks for. Normally that is the start screen.
function openAddress() {
  const name = location.hash.slice(1);
  if (hasOnline && onlineTurns.openAddress()) return;
  if (isMode(name)) continueGame(name);
  else show('home');
}

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  game = saved;
  show(mode);
}

/* ---------- Buttons ---------- */

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  const mode = button.dataset.play || button.dataset.new;
  if (!mode) return;
  if (mode === 'online') return onlineScreen.openList();
  const saved = readSavedGame(mode);
  if (button.dataset.play && saved && (MODES[mode].daily || !saved.finished)) continueGame(mode);
  else askNew(mode);
}

function startScreen() {
  if (find('keys')) addKeyboardChoice();
  find('home').addEventListener('click', tapHome);
  find('variant-list').addEventListener('click', tapHome);
  find('home-button').addEventListener('click', () => show('home'));
  find('new-button').addEventListener('click', () => (game.place ? onlineTurns.openChoice(game) : askNew(game.mode)));
  find('menu-button').addEventListener('click', () => {
    find('rules').innerHTML = rulesNow().map(rule => `<li>${t(rule)}</li>`).join('');
    if (find('keyboard-choice')) drawKeyboardChoice();
    find('menu-dialog').showModal();
  });
  find('level-list').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    find('new-dialog').close();
    startNew(dialogMode, button.dataset.level);
  });
  find('again-button').addEventListener('click', () => {
    find('win-dialog').close();
    if (game.place) find('rematch-button').click();
    else if (MODES[game.mode].daily) show('home');
    else askNew(game.mode);
  });
  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close());
  }
  find('keys')?.addEventListener('click', event => {
    const key = event.target.closest('button')?.dataset.key;
    if (key && canPlay()) typeKey(key);
  });

  // A real keyboard. Enter and the space bar on a button press that button, as they always do.
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || !canPlay() || event.ctrlKey || event.metaKey || event.altKey) return;
    const letter = event.key.length === 1 ? plainWord(event.key, game.language) : '';
    if (lettersOf(game.language).includes(letter)) typeKey(letter);
    else if (event.key === 'Backspace') typeKey('Backspace');
    else if (event.key === 'Enter' && !document.activeElement?.closest('button:not([data-key])')) typeKey('Enter');
    else return;
    event.preventDefault();
  });

  // The browser calls this after Back or Forward.
  window.addEventListener('hashchange', () => {
    if (location.hash !== addressOf(view)) openAddress();   // otherwise we did this ourselves
  });

  // The clock. It counts only while you can really play: no pop-up open and the page visible.
  setInterval(() => {
    if (!canPlay() || document.hidden || document.querySelector('dialog[open]')) return;
    const timeIsUp = tick();
    drawTime();
    if (!timeIsUp) return;
    clearTaps();
    draw();
    if (game.finished) showResult(0);
    else showRound();
  }, 1000);

  // Save when the player switches to another app. Android may close us after that.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && view !== 'home') saveGame();
    if (!document.hidden && view === 'home') draw();   // there may be a new Daily puzzle
  });

  if (hasOnline) wordOnline.start();
  useLanguage(draw);      // see language.js; every text is ready after this
  openAddress();
}
