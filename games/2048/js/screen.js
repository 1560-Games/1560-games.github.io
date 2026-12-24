/*
  2048, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a swipe or tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks. The sliding is added on top of that by animate().
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in game.js

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  const { daily } = MODES[game.mode];
  find('mode-title').textContent = t(game.mode);
  find('goal-text').textContent = t('goal', { n: levelOf().goal });
  find('score-text').textContent = game.score;
  find('score-text').setAttribute('aria-label', t('points', { n: game.score }));
  find('best-text').textContent = t('best', { n: bestScore(game.mode, game.level) });
  drawBoard();
  find('arrows').hidden = !settings.showArrows;
  find('undo-button').disabled = !canUndo();
  find('new-button').hidden = Boolean(daily);
}

// The colours go from pale to strong, with mint for 2048. The tiles of Fibonacci use the same colours:
// mint for the goal, and the others in turn. Returns the class for style.css, such as "v64".
function colourOf(value) {
  if (!MODES[game.mode].fibonacci) return `v${value > 2048 ? 'more' : value}`;
  const { goal } = levelOf(), step = FIBONACCI.indexOf(value);
  return value > goal ? 'vmore' : `v${value === goal ? 2048 : 2 ** (step % 10 + 1)}`;
}

// One tile. Its place is set in percentages, so it fits on every screen.
function makeTile(cell, value) {
  const size = sizeOf(), tile = document.createElement('div');
  tile.style.left = cell % size * 100 / size + '%';
  tile.style.top = Math.floor(cell / size) * 100 / size + '%';
  if (value === STONE) {
    tile.className = 'tile stone';
    tile.innerHTML = '<b></b>';
  } else {
    tile.className = `tile ${colourOf(value)}`;
    tile.innerHTML = `<b class="digits-${Math.min(String(value).length, 6)}">${value}</b>`;
  }
  return tile;
}

function drawBoard() {
  const size = sizeOf(), board = find('board');
  board.style.setProperty('--size', size);
  const slots = game.board.map(() => '<i></i>').join('');
  board.innerHTML = `<div class="slots">${slots}</div>`;
  game.board.forEach((value, cell) => { if (value) board.append(makeTile(cell, value)); });

  // For screen readers: the board as text, row by row
  const rows = Array.from({ length: size }, (_, row) => t('boardRow', {
    row: row + 1, tiles: game.board.slice(row * size, (row + 1) * size).map(value => (value === STONE ? t('aStone') : value || t('empty'))).join(', ')
  }));
  board.setAttribute('aria-label', `${t('board')}. ${rows.join('. ')}`);
}

const SLIDE_TIME = 110;  // milliseconds

// Shows how the tiles slid. draw() already put them in their new places, so every tile
// starts where it was and moves to where it is. The next draw() throws all of this away,
// so somebody who plays fast never has to wait.
function animate({ slides, merged, added }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const size = sizeOf(), board = find('board');
  const tiles = [...board.querySelectorAll('.tile')];
  const filled = game.board.flatMap((value, cell) => value ? [cell] : []);
  const tileAt = cell => tiles[filled.indexOf(cell)];

  // A tile is as wide as one square, so 100% is one square further
  const slideFrom = (tile, from, to) => tile.animate([
    { transform: `translate(${(from % size - to % size) * 100}%, ${(Math.floor(from / size) - Math.floor(to / size)) * 100}%)` },
    { transform: 'none' }
  ], { duration: SLIDE_TIME, easing: 'ease-out' });

  for (const { from, to, value } of slides) {
    if (!merged.includes(to)) { if (from !== to) slideFrom(tileAt(to), from, to); continue; }
    // Two tiles become one: copies of the old two slide, and then make place for the new one
    const copy = makeTile(to, value);
    board.append(copy);
    slideFrom(copy, from, to).onfinish = () => copy.remove();
  }
  const pop = (cell, frames) => tileAt(cell).firstChild.animate(frames, { duration: 140, delay: SLIDE_TIME, fill: 'backwards', easing: 'ease-out' });
  for (const cell of merged) pop(cell, [{ transform: 'scale(1)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }]);
  pop(added, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }]);
}

// Can the player go on with this saved game?
const canContinue = saved => Boolean(saved) && !hasEnded(saved);

// The start screen: one row per mode, with a play button that continues or starts.
// The variants get the same rows in a pop-up, so that the start screen stays short.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const { about, daily } = MODES[mode], name = t(mode);
    const saved = readSavedGame(mode), goesOn = canContinue(saved), best = describeBest(mode);
    const progress = saved && t('points', { n: saved.score });
    const text = daily && saved ? (goesOn ? progress : t('playedToday'))
      : goesOn ? `${t(saved.level)}, ${progress}` : t(about);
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
  find('mode-list').innerHTML = rows(Object.keys(MODES).filter(mode => !MODES[mode].variant));
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(mode)).join(', ');
}

// The best scores as text, for example "Best: Easy 5120, Hard 1400"
function describeBest(mode) {
  if (MODES[mode].daily) return bestScore(mode) ? t('bestToday', { n: bestScore(mode) }) : '';
  const scores = Object.keys(MODES[mode].levels).filter(level => bestScore(mode, level))
    .map(level => `${t(level)} ${bestScore(mode, level)}`);
  return scores.length ? t('bestScores', { scores: scores.join(', ') }) : '';
}

let messageTimer;
// Shows a short message below the board for a few seconds.
function say(text) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { find('message').textContent = ''; }, 5000);
}

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && !document.querySelector('dialog[open]') && !hasEnded();

function play(direction) {
  if (!canPlay()) return;
  const result = move(direction);
  if (!result) return say(t('cannotMove'));
  draw();
  animate(result);
  say(result.points ? `+${result.points}` : '');
  if (result.justWon || hasEnded()) endSoon(result.justWon);
}

function undoMove() {
  if (view === 'home' || !undo()) return;
  say('');
  draw();
}

// Starts a new game. Daily always has the same level.
function newGame(mode, level = 'medium') {
  startGame(mode, level);
  show(mode);
  say(t('swipeToMove'));
}

/* ---------- Swiping ----------
   "Pointer" events cover a finger, a pen and a mouse in one go.
   The move is made as soon as you have gone far enough, not when you let go.
   One swipe is one move. You can swipe anywhere on the game screen. */

const SWIPE = 24;        // pixels
let swipe = null;        // where the finger came down

find('game').addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  swipe = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
});

window.addEventListener('pointermove', event => {
  if (swipe?.pointer !== event.pointerId) return;
  const right = event.clientX - swipe.x, down = event.clientY - swipe.y;
  if (Math.max(Math.abs(right), Math.abs(down)) < SWIPE) return;
  swipe = null;
  if (Math.abs(right) > Math.abs(down)) play(right > 0 ? 'right' : 'left');
  else play(down > 0 ? 'down' : 'up');
});

for (const name of ['pointerup', 'pointercancel']) window.addEventListener(name, () => { swipe = null; });

// After a quick flick the browser thinks the page is still scrolling, and then ignores your next tap.
// preventDefault() tells it that we handle this movement ourselves.
find('game').addEventListener('touchmove', event => {
  if (event.cancelable) event.preventDefault();
}, { passive: false });

/* ---------- The pop-up at the goal and at the end ---------- */

let endIsGoal = false;   // is the pop-up there because the goal was reached?

// Waits a moment, so you can see your last move first.
function endSoon(goalReached = false) {
  const endedGame = game, { moves } = game;
  setTimeout(() => {
    // After an undo, or when you simply played on, there is nothing to show yet
    if (game !== endedGame || view !== game.mode || document.querySelector('dialog[open]')) return;
    if (goalReached || game.moves === moves) showEnd(goalReached);
  }, 700);
}

function showEnd(goalReached) {
  const { daily } = MODES[game.mode], level = t(game.level), highest = highestTile();
  const best = bestScore(game.mode, game.level), isBest = game.score >= best;
  endIsGoal = goalReached && !hasEnded();
  find('end-tile').className = `tile ${colourOf(highest)}`;
  find('end-tile').innerHTML = `<b class="digits-${Math.min(String(highest).length, 6)}">${highest}</b>`;
  find('end-title').textContent = goalReached ? t('goalReached', { n: levelOf().goal }) : t('noMoves');
  find('end-score').textContent = t('points', { n: game.score });
  find('end-text').textContent = `${t('movesMade', { n: game.moves })}. ` +
    (isBest ? t(daily ? 'isBestToday' : 'isBestLevel', { level }) : t(daily ? 'yourBestToday' : 'yourBestLevel', { n: best, level }));
  find('again-button').textContent = t(endIsGoal ? 'keepPlaying' : daily ? 'todayAgain' : 'newGame');
  find('end-undo-button').hidden = endIsGoal || !canUndo();
  find('look-button').hidden = endIsGoal;
  find('end-dialog').showModal();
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
  game = saved;
  say('');
  show(mode);
  if (hasEnded()) endSoon();
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Taps ---------- */

find('arrows').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) play(button.dataset.direction);
});
find('undo-button').addEventListener('click', undoMove);
find('new-button').addEventListener('click', () => openNewDialog(game.mode));
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', () => {
  find('restart-button').textContent = t('startAgain');
  find('restart-button').disabled = !canUndo();
  find('goal-rule').textContent = t('goalRule', { goal: levelOf().goal });
  find('merge-rule').textContent = t(MODES[game.mode].fibonacci ? 'fibonacciRule' : 'mergeRule');
  find('stone-rule').hidden = !MODES[game.mode].stone;
  find('daily-rule').hidden = !MODES[game.mode].daily;
  find('menu-dialog').showModal();
});

// The buttons on the start screen and in the Variants pop-up
function tapHome(event) {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'statistics-button') return openStatistics(draw);     // in statistics-page.js
  if (button.id === 'variants-button') return find('variants-dialog').showModal();
  const mode = button.dataset.play || button.dataset.new, saved = readSavedGame(mode);
  if (MODES[mode].daily) {
    if (saved) continueGame(mode);                      // also to look back at a finished game
    else newGame(mode);
  } else if (button.dataset.play && canContinue(saved)) continueGame(mode);
  else openNewDialog(mode);                             // pick a level first
}
find('home').addEventListener('click', tapHome);
find('variant-list').addEventListener('click', tapHome);

/* ---------- Pop-up windows ---------- */

let dialogMode;  // the mode the New game pop-up is open for

function openNewDialog(mode) {
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('level-list').innerHTML = Object.entries(MODES[mode].levels).map(([id, level]) =>
    `<button data-level="${id}"><b>${t(id)}</b><small>${t(level.about, level)}</small></button>`).join('');
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !canContinue(old) || !old.history.length;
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

find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (endIsGoal) return;                                // keep playing
  if (MODES[game.mode].daily) newGame(game.mode);
  else openNewDialog(game.mode);
});

find('end-undo-button').addEventListener('click', () => {
  find('end-dialog').close();
  undoMove();
});

// This button throws your game away, so it asks for a second tap. The first tap only changes the text.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('dropSure');
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  newGame(game.mode, game.level);
});

find('show-arrows').checked = settings.showArrows;
find('show-arrows').addEventListener('change', () => {
  settings.showArrows = find('show-arrows').checked;
  save(SETTINGS_KEY, settings);
  draw();
});

/* ---------- Keyboard, for playing on a computer ----------
   The arrows move the tiles, and Ctrl+Z takes back a move. */

document.addEventListener('keydown', event => {
  if (view === 'home' || document.querySelector('dialog[open]')) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === 'z') { event.preventDefault(); undoMove(); }
    return;
  }
  const directions = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  if (!Object.hasOwn(directions, event.key) || event.altKey) return;
  event.preventDefault();                                // stops the page from scrolling
  if (!event.repeat) play(directions[event.key]);        // holding a key down is one move
});

/* ---------- Start ---------- */

// There may be a new Daily game when the player comes back to the start screen.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && view === 'home') draw();
});

// Normally the start screen, or straight into a game when the address says so
useLanguage(draw);      // see language.js; every text is ready after this
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
