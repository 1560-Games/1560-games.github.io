/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-screen.js: what all arcade games do on the screen: the start screen, the pop-ups, pause,
  swiping, keys, and the clock that keeps the game going.
  Every game loads this file from games/shared/, so a change here works in all of them.

  frame() runs before every new picture on the screen. It plays as many small steps as there was time for,
  and then draws the board once. So a game is equally fast on a slow and on a fast phone. The clock sleeps
  while nothing moves: that saves the battery. drawOnce() keeps a drawing that stays the same, such as the background.

  What a game needs, in its own js/screen.js, which is loaded after this file and ends with startArcade():
  - SOUNDS                 see arcade-sound.js
  - boardSize()            { width, height } of the board, in the units the game draws in
  - drawBoard(pen, time)   draws the board. time: seconds since the last picture, 0 while waiting
  - playStep(seconds)      plays one step and returns a list of events: [{ type: 'eat' }, ...]
                           An event 'over' ends the game.
  - statusTexts()          the three texts above the board
  - endTexts()             { title, big, text } for the pop-up at the end. text may be left out.
  - startText()            a key such as 'swipeToStart', shown while the game waits for you
  - describeSaved(saved)   where you were, for the start screen
  And if it needs them:
  - onSwipe(way, goesOn)   'up', 'right', 'down' or 'left': a swipe, an arrow key or an arrow button.
                           goesOn: the finger just goes on the same way, or the key is held down
  - onTap()                a tap on the board that is not a swipe
  - onEvent(event)         something to show, for example a splash
  - onShow()               a game is opened
  A friend on another phone: see arcade-online.js. The view is then 'online', and game.mode says what you play.
*/

const find = id => document.getElementById(id);

const STEP = 1 / 120;       // seconds. Small, so that nothing jumps through anything else
const ARROW_KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

let view = 'home';          // 'home', 'online' or the name of a mode, see MODES in game.js
const hasOnline = typeof onlineTurns !== 'undefined';
let isWaiting = true;       // the game stands still until the first touch
let isEnding = false;       // the game is over, and the pop-up comes in a moment

const isCalm = matchMedia('(prefers-reduced-motion: reduce)');    // no shaking and flying bits for who does not want that

/* ---------- The start screen ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();
  find('mode-title').textContent = (game.place && titleOf(game)) || t(game.mode);
  if (hasOnline) onlineScreen.drawButtons();
  if (find('arrows')) find('arrows').hidden = !settings.showArrows;
  fitBoard();
  drawAround();
}

// One row per mode, with a play button that continues or starts. The variants get the same rows in a
// pop-up, so that the start screen stays short. "New" is only there when a saved game would be replaced.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const { about, daily } = MODES[mode], name = t(mode);
    const saved = readSavedGame(mode), goesOn = canContinue(saved), best = describeBest(mode);
    const text = goesOn ? describeSaved(saved) : daily && saved?.finished ? t('playedToday') : t(about);
    return `<li class="mode">
      <div>
        <h2>${name}</h2>
        <p>${text}</p>
        ${best ? `<p class="best">${best}</p>` : ''}
      </div>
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

// The best scores as text, for example "Best: Easy 51, Hard 14"
function describeBest(mode) {
  const { levels, daily, noScore } = MODES[mode];
  if (noScore) return '';
  if (daily) return bestScore(mode) ? t('bestToday', { n: scoreText(mode, bestScore(mode)) }) : '';
  const played = Object.keys(levels).filter(level => bestScore(mode, level));
  const scores = played.map(level => (Object.keys(levels).length > 1 ? t(level) + ' ' : '') + scoreText(mode, bestScore(mode, level)));
  return scores.length ? t('bestScores', { scores: scores.join(', ') }) : '';
}

/* ---------- The board ----------
   The board is a <canvas>: a sheet that we draw again for every picture. `pen` draws in the units of the
   game, for example squares. It is made sharp for screens with more than one pixel per point. */

const canvas = find('board'), pen = canvas.getContext('2d');
let sharpest = 3;           // the most pixels per point. A phone that cannot keep up gets 2, see keepUp()

function fitBoard() {
  if (view === 'home') return;
  const { width, height } = boardSize(), stage = find('stage');
  const unit = Math.min(stage.clientWidth / width, stage.clientHeight / height), sharp = Math.min(devicePixelRatio || 1, sharpest);
  if (unit <= 0) return;
  canvas.style.width = width * unit + 'px';
  canvas.style.height = height * unit + 'px';
  canvas.width = Math.round(width * unit * sharp);        // this also wipes the sheet
  canvas.height = Math.round(height * unit * sharp);
  pen.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  readColours();
  for (const sheet of madeSheets.values()) sheet.key = null;  // another size or other colours: make them again
  drawBoard(pen, 0);
}

// Draws something over the whole board that stays the same for a while. It is made once, on a sheet of its own, and then
// copied in one go. That is much faster than drawing it again for every picture.
//   name    each drawing of a game has its own sheet
//   key     what it depends on: a text, a number or an object that is replaced when it changes. Only another key makes
//           the sheet again. The size and the colours of the page are taken care of
//   draw    draw(pen) draws it, in the units of the board
// Call it before you move or turn the pen, or else the whole sheet moves along.
const madeSheets = new Map();
function drawOnce(to, name, key, draw) {
  if (to !== pen) return draw(to);                        // a small picture, such as the one on the start screen
  if (!madeSheets.has(name)) madeSheets.set(name, { picture: document.createElement('canvas'), key: null });
  const sheet = madeSheets.get(name), { picture } = sheet, { width, height } = boardSize();
  if (sheet.key !== key) {
    sheet.key = key;
    picture.width = canvas.width;                         // this also wipes the sheet
    picture.height = canvas.height;
    const sheetPen = picture.getContext('2d');
    sheetPen.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    draw(sheetPen);
  }
  pen.drawImage(picture, 0, 0, width, height);
}
new ResizeObserver(fitBoard).observe(find('stage'));

// A canvas does not know the colours of the page. So we ask the browser for them, by giving
// an invisible element each colour in turn. `colours.paper` is what --paper is right now.
const colours = {};
function readColours() {
  const probe = find('colour-probe');
  for (const name of ['ground', 'ground-deep', 'on-ground', 'paper', 'ink', 'ink-soft', 'own', 'peer', 'accent', 'on-accent']) {
    probe.style.color = `var(--${name})`;
    colours[name] = getComputedStyle(probe).color;
  }
  colours.font = getComputedStyle(document.body).fontFamily;
  colours.isDark = matchMedia('(prefers-color-scheme: dark)').matches;
  if (document.documentElement.dataset.theme) colours.isDark = document.documentElement.dataset.theme === 'dark';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', fitBoard);

// The words around the board. Changing the page takes more time than drawing on the canvas,
// so this only touches what is really different.
function setText(id, text) {
  if (find(id).textContent !== String(text)) find(id).textContent = text;
}
function drawAround() {
  ['status-left', 'status-middle', 'status-right'].forEach((id, i) => setText(id, statusTexts()[i]));
  const showsWait = isWaiting && !isEnding && !game.finished;
  setText('wait-text', showsWait ? t(startText()) : '');
  find('wait-text').hidden = !showsWait;
  find('pause-button').disabled = isWaiting || isEnding || game.finished;
  if (!hasOnline) return;
  find('online-message').hidden = !game.place;
  if (game.place) setText('online-message', arcadeOnline.messageText());
}

/* ---------- The clock ---------- */

let lastFrame = 0, lastSaved = 0;   // milliseconds
let left = 0;                       // time that did not fill a whole step yet, in seconds
let isAsleep = true;                // no pictures are asked for while nothing moves
let slowPictures = 0;

const isOpen = () => view !== 'home' && !document.hidden && !document.querySelector('dialog[open]');

// Starts the pictures again. Call it after anything that can make the game go on.
function wakeClock() {
  if (!isAsleep) return;
  isAsleep = false;
  lastFrame = performance.now();
  requestAnimationFrame(frame);
}
// Every touch, every key and every pop-up that closes may do so. ("close" does not rise through the page, hence true)
for (const kind of ['pointerdown', 'pointerup', 'click', 'keydown', 'close', 'visibilitychange', 'hashchange']) window.addEventListener(kind, wakeClock, true);

// After many slow pictures in a row the board gets fewer pixels. You hardly see that, and the game runs smoothly again.
function keepUp(milliseconds) {
  slowPictures = Math.max(0, slowPictures + (milliseconds > 26 ? 1 : -1));
  if (slowPictures < 45 || sharpest === 2 || devicePixelRatio <= 2) return;
  sharpest = 2;
  fitBoard();
}

function frame(now) {
  const time = Math.max(0, Math.min(.1, (now - lastFrame) / 1000));      // after a hiccup the game does not rush to catch up
  const isStill = !isOpen() || (!isEnding && (isWaiting || game.finished));
  if (isStill) { isAsleep = true; return; }                 // nothing moves, so there is nothing to draw
  requestAnimationFrame(frame);
  keepUp(now - lastFrame);
  lastFrame = now;
  if (!isWaiting && !isEnding && !game.finished) {
    left += time;
    while (left >= STEP && !isEnding) {
      left -= STEP;
      game.seconds += STEP;
      for (const event of playStep(STEP)) react(event);
    }
    if (game.place) arcadeOnline.goOn(now);
    drawAround();
    if (now - lastSaved > 5000 && !game.finished) { lastSaved = now; saveGame(); }
  }
  drawBoard(pen, time);
}

function react(event) {
  playSound(event.type);
  onEvent(event);
  if (event.type !== 'over' || game.place) return;          // arcade-online.js ends an online game
  isEnding = true;
  finishGame();
  const ended = game;
  // A moment to see what happened
  setTimeout(() => {
    isEnding = false;
    if (game === ended && view === game.mode && !document.querySelector('dialog[open]')) showEnd();
  }, 1100);
}

// Stands still until the next touch. Also when a pop-up opens or the phone is put away.
function pause() {
  if (view === 'home' || isEnding || game.place) return;    // your friend may play on
  isWaiting = true;
  if (!game.finished) saveGame();
  drawAround();
  drawBoard(pen, 0);
}

function goOn() {
  if (!isWaiting || game.finished || !isOpen()) return;
  isWaiting = false;
  left = 0;
  drawAround();
  wakeClock();
}

const canPlay = () => isOpen() && !isEnding && !game.finished && (!game.place || arcadeOnline.canAct());

/* ---------- Swiping ----------
   "Pointer" events cover a finger, a pen and a mouse in one go. A swipe counts as soon as you have gone
   far enough, not when you let go. Without letting go you can swipe on in another direction.
   You can swipe anywhere on the game screen. */

const SWIPE = 22;           // pixels
let swipe = null;           // where the finger came down, or where the last swipe ended

find('game').addEventListener('pointerdown', event => {
  wakeSound();
  if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
  swipe = { pointer: event.pointerId, x: event.clientX, y: event.clientY, way: null };
});

window.addEventListener('pointermove', event => {
  if (swipe?.pointer !== event.pointerId) return;
  const right = event.clientX - swipe.x, down = event.clientY - swipe.y;
  if (Math.max(Math.abs(right), Math.abs(down)) < SWIPE) return;
  const way = Math.abs(right) > Math.abs(down) ? (right > 0 ? 'right' : 'left') : (down > 0 ? 'down' : 'up');
  if (canPlay()) onSwipe(way, way === swipe.way);
  Object.assign(swipe, { x: event.clientX, y: event.clientY, way });
});

window.addEventListener('pointerup', event => {
  if (swipe?.pointer !== event.pointerId) return;
  const isTap = !swipe.way;
  swipe = null;
  if (isTap && canPlay()) onTap();
});
window.addEventListener('pointercancel', () => { swipe = null; });

// After a quick flick the browser thinks the page is still scrolling, and then ignores your next tap.
// preventDefault() tells it that we handle this movement ourselves.
find('game').addEventListener('touchmove', event => {
  if (event.cancelable) event.preventDefault();
}, { passive: false });

// The arrow buttons work when the finger comes down, not when it lets go: that is faster.
// A click without a finger (detail 0) comes from the keyboard or a screen reader.
for (const kind of ['pointerdown', 'click']) {
  find('arrows')?.addEventListener(kind, event => {
    const button = event.target.closest('button');
    if (button && canPlay() && (kind === 'pointerdown' || event.detail === 0)) onSwipe(button.dataset.way, false);
  });
}

document.addEventListener('keydown', event => {
  if (view === 'home' || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey) return;
  if (Object.hasOwn(ARROW_KEYS, event.key)) {
    event.preventDefault();                                 // stops the page from scrolling
    wakeSound();
    if (canPlay()) onSwipe(ARROW_KEYS[event.key], event.repeat);
  } else if (event.key === 'p' || (event.key === ' ' && !event.target.closest('button'))) {
    event.preventDefault();
    if (isWaiting) goOn(); else pause();
  }
});

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#classic. That makes
   the Back button of the phone go to the start screen instead of closing the game. */

let openedFromHome = false;        // is there a start screen behind us in the browser's history?

const addressOf = name => (name === 'home' ? '' : name === 'online' ? onlineTurns.address() : '#' + name);

function show(name) {
  const hash = addressOf(name);
  if (hasOnline) onlineTurns.beforeShow(name);
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    const cameFromHome = view === 'home';
    if (name === 'home' && !game.finished) saveGame();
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
  wakeClock();
  if (hasOnline && name === 'home') onlineScreen.refresh();
}

function enter(mode) {
  isWaiting = true;
  isEnding = false;
  swipe = null;
  find('pause-button').hidden = false;
  onShow();
  show(mode);
}

function newGame(mode, level, number) {
  startGame(mode, level, number);
  enter(mode);
}

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved || saved.finished) return show('home');
  game = saved;
  enter(mode);
}

// Opens the screen that the address asks for. Normally that is the start screen.
function openAddress() {
  const name = location.hash.slice(1);
  if (hasOnline && onlineTurns.openAddress()) return;
  if (isMode(name)) continueGame(name);
  else show('home');
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  if (location.hash !== addressOf(view)) openAddress();    // otherwise we did this ourselves
});

/* ---------- Taps ---------- */

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  wakeSound();
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  const mode = button.dataset.play || button.dataset.new;
  if (mode === 'online') return onlineScreen.openList();
  if (button.dataset.play && canContinue(readSavedGame(mode))) continueGame(mode);
  else askLevel(mode);
}
find('home').addEventListener('click', tapHome);
find('variant-list').addEventListener('click', tapHome);

let dialogMode;                    // the mode the New game pop-up is open for

// Asks for a level, unless there is nothing to choose
function askLevel(mode) {
  const { levels } = MODES[mode], names = Object.keys(levels);
  if (MODES[mode].numbered) return askNumber(mode);           // in arcade-numbers.js
  if (names.length === 1) return newGame(mode, names[0]);
  dialogMode = mode;
  const { picksRules, asksPlayers } = MODES[mode];
  find('new-title').textContent = picksRules ? t(mode) : t('newGameIn', { name: t(mode) });
  find('new-pick').textContent = t(picksRules ? 'pickRules' : asksPlayers ? 'pickPlayers' : 'pickLevel');
  find('level-list').innerHTML = names.map(id =>
    `<button data-level="${id}"><b>${t(id)}</b><small>${t(levels[id].about)}</small></button>`).join('');
  find('new-warning').hidden = !canContinue(readSavedGame(mode));
  find('new-dialog').showModal();
}

find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  newGame(dialogMode, button.dataset.level);
});

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

find('home-button').addEventListener('click', () => show('home'));
find('pause-button').addEventListener('click', pause);
find('menu-button').addEventListener('click', () => {
  pause();
  find('restart-button').textContent = t('startAgain');
  find('restart-button').hidden = Boolean(game.place);
  // Rules that only count in some modes have data-mode="wrap calm"
  for (const rule of document.querySelectorAll('#menu-dialog [data-mode]')) {
    rule.hidden = !rule.dataset.mode.split(' ').includes(game.mode);
  }
  find('menu-dialog').showModal();
});

// This button throws your game away, so it asks for a second tap. The first tap only changes the text.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('dropSure');
  if (canContinue(game) && button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  newGame(game.mode, game.level, game.number);
});

for (const [id, name] of [['sound', 'sound'], ['show-arrows', 'showArrows']]) {
  const box = find(id);
  if (!box) continue;              // not every game has arrow buttons
  box.checked = settings[name];
  box.addEventListener('change', () => {
    changeSetting(name, box.checked);
    wakeSound();
    draw();
  });
}

/* ---------- The pop-up at the end ---------- */

function showEnd() {
  const { title, big, text } = game.place ? arcadeOnline.endTexts() : endTexts();
  find('end-title').textContent = title;
  find('end-score').textContent = big;
  find('end-text').textContent = text ?? describeResult();
  const { picksRules, asksPlayers, numbered } = MODES[game.mode];
  find('again-button').textContent = t(game.place ? 'playAnother' : 'playAgain');
  find('other-button').hidden = !numbered && Object.keys(MODES[game.mode].levels).length === 1;
  find('other-button').textContent = t(numbered ? game.mode + 'Other' : picksRules ? 'otherRules' : asksPlayers ? 'otherPlayers' : 'otherLevel');
  find('end-dialog').showModal();
}

// Was it your best score?
function describeResult() {
  const { daily } = MODES[game.mode], { score } = detailsOf(game), level = t(game.level), best = bestScore(game.mode, game.level);
  const n = scoreText(game.mode, best);
  return isAsGood(game.mode, score, best) ? t(daily ? 'isBestToday' : 'isBestLevel', { level }) : t(daily ? 'yourBestToday' : 'yourBestLevel', { n, level });
}

find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (game.place) return find('rematch-button').click();
  newGame(game.mode, game.level, game.number);
});
find('other-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (game.place) return onlineTurns.openChoice(game);
  askLevel(game.mode);
});
find('end-home-button').addEventListener('click', () => show('home'));

/* ---------- Start ---------- */

document.addEventListener('visibilitychange', () => {
  if (view !== 'home') { if (document.hidden) pause(); }
  else if (!document.hidden) draw();               // there may be a new Daily game
});
window.addEventListener('pagehide', pause);

function startArcade() {
  if (hasOnline) arcadeOnline.start();
  useLanguage(draw);                               // see language.js; every text is ready after this
  openAddress();
  wakeClock();
}
