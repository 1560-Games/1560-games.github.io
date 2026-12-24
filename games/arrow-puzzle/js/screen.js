/*
  Arrow puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

let selected = 0;        // the number of the arrow for the keyboard
let hint = null;         // the number of the arrow the hint points at
let making = false;      // true while a new puzzle is being made
let makeNumber = 0;      // goes up with every request, so an outdated puzzle can be ignored
let view = 'home';       // 'home' or the name of a mode, see MODES in game.js

/* ---------- Building the board ----------
   The board is one <svg>. One square is 1 by 1, and the middle of the first square is at 0, 0. */

const EDGE = .75;        // from the middle of the outer squares to the edge of the board
const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // one square up, right, down, left

let arrowParts = [];     // for each arrow its elements and lengths
let builtFor = null;     // the arrows they were made for

const placeOf = cell => [cell % game.cols, Math.floor(cell / game.cols)];
const toPath = points => 'M' + points.map(point => point.join(' ')).join('L');

// Gives neighbours different colours where possible. Returns a number from 0 to 4 for each arrow.
function pickColours() {
  const owner = new Map(game.arrows.flatMap((arrow, number) => arrow.cells.map(cell => [cell, number])));
  const colours = [], used = [0, 0, 0, 0, 0];
  for (const arrow of game.arrows) {
    const near = new Set(arrow.cells.flatMap(cell =>
      [0, 1, 2, 3].map(direction => colours[owner.get(nextCell(cell, direction, game.cols, game.rows))])));
    const free = [0, 1, 2, 3, 4].filter(colour => !near.has(colour));
    const best = (free.length ? free : [0, 1, 2, 3, 4]).reduce((a, b) => (used[b] < used[a] ? b : a));
    used[best]++;
    colours.push(best);
  }
  return colours;
}

// Draws the puzzle. Does nothing when it is already there.
function buildBoard() {
  if (builtFor === game.arrows) return;
  builtFor = game.arrows;
  const { cols, rows, inside, arrows } = game, colours = pickColours();
  const squares = inside.flatMap((yes, cell) => (yes ? [placeOf(cell)] : []));
  const width = cols - 1 + 2 * EDGE, height = rows - 1 + 2 * EDGE;

  find('board').setAttribute('viewBox', `${-EDGE} ${-EDGE} ${width} ${height}`);
  find('board').style.setProperty('--width', width);
  find('board').style.setProperty('--height', height);
  find('cover').style.setProperty('--ratio', width / height);
  find('board').innerHTML =
    `<path class="ground" d="${squares.map(([x, y]) => `M${x - .5} ${y - .5}h1v1h-1Z`).join('')}"/>` +
    `<g class="dots">${squares.map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".06"/>`).join('')}</g>` +
    arrows.map(({ cells, direction }, number) => {
      // The line goes on past the tip, all the way off the board. A dash as long as the arrow
      // shows only the arrow itself. Moving that dash makes the arrow slide along its own line.
      const points = cells.map(placeOf), [x, y] = points.at(-1), [right, down] = STEP[direction];
      const distance = wayOut(cells.at(-1), direction, cols, rows).length + cells.length + 1;
      const track = toPath([...points, [x + right * distance, y + down * distance]]);
      return `<g class="arrow color-${colours[number]}" data-arrow="${number}" data-distance="${distance}" role="button">
        <path class="halo" d="${toPath(points)}"/>
        <path class="line" d="${track}" stroke-dasharray="${cells.length - 1} 999"/>
        <g class="tip-place"><path class="tip" d="M-.24 .04L0 -.3L.24 .04Z" transform="translate(${x} ${y}) rotate(${direction * 90})"/></g>
      </g>`;
    }).join('') + '<path id="way" class="way" d=""/>';

  arrowParts = [...find('board').querySelectorAll('.arrow')].map(group => ({
    group, line: group.querySelector('.line'), tip: group.querySelector('.tip-place'), distance: Number(group.dataset.distance)
  }));
}

/* ---------- The size of the board ---------- */

const EASY_CELL = 20;    // pixels: arrows on smaller squares than this are hard to tap

// Makes the board as big as the stage. zoom.js decides if it is enlarged.
function drawSize() {
  const { clientWidth, clientHeight } = find('stage'), { cols, rows } = game;
  const width = cols - 1 + 2 * EDGE, height = rows - 1 + 2 * EDGE;         // in squares
  setCellSize(Math.max(5, Math.min(clientWidth / width, clientHeight / height)), EASY_CELL);
}

// Moves an enlarged board so that the tip of this arrow is in the middle, as far as that is possible.
const showArrow = number => showInMiddle(arrowParts[number]?.group.querySelector('.tip'));

/* ---------- Moving the arrows ---------- */

const wantsCalm = matchMedia('(prefers-reduced-motion: reduce)');

// Slides an arrow along `stops`: how many squares it has moved at each moment.
// Returns a promise that is kept when the movement is over.
function slide(number, stops, duration, easing) {
  const { line, tip } = arrowParts[number], [right, down] = STEP[game.arrows[number].direction];
  const timing = { duration, easing, fill: 'forwards' };
  const moves = [
    line.animate(stops.map(stop => ({ strokeDashoffset: -stop })), timing),
    tip.animate(stops.map(stop => ({ transform: `translate(${right * stop}px, ${down * stop}px)` })), timing)
  ];
  return Promise.allSettled(moves.map(move => move.finished)).then(() => moves.forEach(move => move.cancel()));
}

// The arrow leaves the board. Until it is off, it has the class "leaving", so draw() still shows it.
async function slideAway(number) {
  if (wantsCalm.matches) return;
  const { group, distance } = arrowParts[number];
  group.classList.add('leaving');
  await slide(number, [0, distance], 180 + distance * 28, 'cubic-bezier(.5, 0, .8, .6)');
  group.classList.remove('leaving');
  group.classList.add('gone');
}

// The arrow goes up to the one in its way, and comes back. Both turn red for a moment.
async function bump(number, { steps, blocker }) {
  const both = [arrowParts[number].group, arrowParts[blocker].group];
  for (const group of both) group.classList.add('bumped');
  if (wantsCalm.matches) await new Promise(resolve => setTimeout(resolve, 600));
  else await slide(number, [0, steps + .3, 0], 320 + steps * 40, 'ease-in-out');
  for (const group of both) group.classList.remove('bumped');
}

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  find('mode-title').textContent = t(view);
  find('cover').hidden = !making;
  find('board').style.display = making ? 'none' : '';
  for (const id of ['hint-button', 'new-button', 'menu-button', 'zoom-button']) find(id).disabled = making;
  find('new-button').hidden = Boolean(MODES[view].daily);
  find('mistakes').hidden = making || !MODES[view].mistakes;
  if (making) {
    find('stage').classList.remove('zoomed');
    for (const id of ['level-text', 'arrows-text', 'time-text']) find(id).textContent = '';
    return;
  }

  buildBoard();
  drawSize();
  const left = arrowsLeft();
  if (isGone(selected) && left.length) selected = left[0];
  arrowParts.forEach(({ group }, number) => {
    // classList.toggle(name, yesOrNo) adds or removes a CSS class
    group.classList.toggle('gone', isGone(number) && !group.classList.contains('leaving'));
    group.classList.toggle('target', number === hint);
    if (isGone(number)) {
      group.setAttribute('aria-hidden', 'true');
      group.removeAttribute('tabindex');
      return;
    }
    // For screen readers, and so that the Tab key stops at one arrow instead of all of them
    group.removeAttribute('aria-hidden');
    group.setAttribute('tabindex', number === selected ? 0 : -1);
    const { cells, direction } = game.arrows[number], [x, y] = placeOf(cells.at(-1));
    group.setAttribute('aria-label', t('arrow' + direction) + ', ' + t('rowColumn', { row: y + 1, column: x + 1 }) + ', ' +
      t(lookAhead(number).blocker === -1 ? 'wayFree' : 'wayBlocked') + (number === hint ? ', ' + t('markedByHint') : ''));
  });

  find('board').classList.toggle('solved', game.finished);
  find('board').classList.toggle('lost', game.lost);
  if (mistakesAllowed()) {
    find('mistakes').innerHTML = Array.from({ length: mistakesAllowed() }, (_, i) =>
      `<svg class="${i < game.bumps ? 'used' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>`).join('');
    find('mistakes').setAttribute('aria-label', t('mistakesOf', { n: game.bumps, total: mistakesAllowed() }));
  }
  find('hint-button').disabled = game.finished || Boolean(game.lost);
  find('hint-button').setAttribute('aria-pressed', hint !== null);
  find('hint-text').textContent = t(hint !== null ? 'doIt' : 'hint');
  find('level-text').textContent = t(game.level);
  find('arrows-text').textContent = t('arrowsLeft', { n: left.length });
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
    const saved = readSavedGame(mode), goesOn = Boolean(saved) && !isOver(saved);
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

const isOver = played => played.finished || Boolean(played.lost);     // older saved games have no `lost`
const canPlay = () => view !== 'home' && !making && Boolean(game) && !isOver(game);

// Takes the hint off the screen
function dropHint() {
  if (hint === null) return;
  hint = null;
  say('');
}

// The player taps an arrow (see tapArrow() in game.js).
async function play(number) {
  if (!canPlay() || isGone(number)) return;
  const { group } = arrowParts[number];
  if (group.classList.contains('bumped')) return;       // still busy bumping
  const hadFocus = document.activeElement === group, myGame = game;
  dropHint();
  selected = number;
  const ahead = tapArrow(number);
  if (ahead.blocker !== -1) {
    say(mistakesAllowed() ? t('mistakeMessage', { n: game.bumps, total: mistakesAllowed() }) : t('blockedMessage', { n: BUMP_SECONDS }));
    draw();
    await bump(number, ahead);
    if (game === myGame && game.lost && view === game.mode) showLost();
    return;
  }
  say('');
  const away = slideAway(number);
  if (hadFocus) selected = nearestArrow(number) ?? selected;
  draw();
  if (hadFocus && canPlay()) arrowParts[selected].group.focus();
  if (!game.finished) return;
  await away;                                            // first watch the last arrow leave
  if (game === myGame && view === game.mode) showResult();
}

// The first tap points at an arrow, the second tap lets it leave.
function askHint() {
  if (!canPlay()) return;
  if (hint !== null) return play(hint);
  hint = findHint();
  game.hints++;
  saveGame();
  say(t('hintFree'), true);
  draw();
  showArrow(hint);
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
  if (myNumber !== makeNumber) return;  // the player went back in the meantime
  const { levels, withShape } = MODES[mode];
  startGame(makePuzzle(levels[level], { withShape, seed: date }), mode, level, date);
  making = pinchedHere = false;
  selected = 0;
  say(t('tapToStart'));
  draw();
}

let dialogMode;  // the mode the New game pop-up is open for

function openNewDialog(mode) {
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('level-list').innerHTML = Object.entries(MODES[mode].levels).map(([id, { about, cols, rows }]) =>
    `<button data-level="${id}"><b>${t(id)}</b><small>${t(about, { cols, rows })}</small></button>`).join('');
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !old || isOver(old) || !old.gone.length;
  find('new-dialog').showModal();
}

function showResult() {
  const best = updateBest(), { daily } = MODES[game.mode];
  let text = [
    t('levelInTime', { level: t(game.level), time: formatTime(game.seconds) }),
    ...(game.bumps && !mistakesAllowed() ? [t('bumps', { n: game.bumps })] : []),
    ...(game.hints ? [t('hints', { n: game.hints })] : [])
  ].join(', ') + '.' + (daily ? ' ' + t('newPuzzleTomorrow') : '');
  if (best === game.seconds && !game.hints) text += ' ' + t('yourBestTime');
  else if (best !== undefined) text += ' ' + t('yourBest', { time: formatTime(best) });
  find('win-text').textContent = text;
  find('again-button').textContent = t(daily ? 'backToStart' : 'playAnother');
  find('leave-button').hidden = Boolean(daily);
  find('win-dialog').showModal();
}

// After the last wrong tap that is allowed
function showLost() {
  find('lost-text').textContent = t('lostText', { n: arrowsLeft().length });
  find('lost-dialog').showModal();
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
  say('');
  show(mode);
  if (game.finished) showResult();              // the board is empty, so show how it went
  else if (game.lost) showLost();
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Touching the board ----------
   Holding an arrow shows its way out. Letting go on the same arrow is a tap. */

let held = null;           // the number of the arrow under the finger
let lastTouch = -1000;     // when a finger or the mouse was last lifted, in milliseconds

// Which arrow is at this point of the screen? A finger is not precise, so just beside an arrow also counts.
function arrowNear(clientX, clientY) {
  const box = find('board').getBoundingClientRect();
  const scale = (game.cols - 1 + 2 * EDGE) / box.width;                 // squares per pixel
  const x = (clientX - box.left) * scale - EDGE, y = (clientY - box.top) * scale - EDGE;
  let nearest = null, least = .95;                                      // at most this many squares away
  for (const number of arrowsLeft()) {
    for (const cell of game.arrows[number].cells) {
      const [col, row] = placeOf(cell), distance = Math.hypot(col - x, row - y);
      if (distance < least) { nearest = number; least = distance; }
    }
  }
  return nearest;
}

function hold(number) {
  if (held !== null) arrowParts[held]?.group.classList.remove('held');
  held = number;
  let line = '';
  if (held !== null) {
    arrowParts[held].group.classList.add('held');
    if (settings.showWay) {
      const { cells, direction } = game.arrows[held], [x, y] = placeOf(cells.at(-1)), [right, down] = STEP[direction];
      const steps = lookAhead(held).steps + .5;
      line = toPath([[x + right * .5, y + down * .5], [x + right * steps, y + down * steps]]);
    }
  }
  find('way')?.setAttribute('d', line);
}

find('board').addEventListener('pointerdown', event => {
  if (!canPlay() || event.button !== 0) return;
  hold(arrowNear(event.clientX, event.clientY));
});
window.addEventListener('pointerup', event => {
  lastTouch = performance.now();
  if (held === null) return;
  const number = held;
  hold(null);
  if (canPlay() && arrowNear(event.clientX, event.clientY) === number) play(number);
});
window.addEventListener('pointercancel', () => hold(null));
// Holding an arrow must not open the phone's menu
find('board').addEventListener('contextmenu', event => event.preventDefault());

// After a finger or mouse the browser also sends a "click", which we already handled above.
// Any other click comes from a screen reader.
find('board').addEventListener('click', event => {
  const group = event.target.closest('.arrow');
  if (group && performance.now() - lastTouch > 500) play(Number(group.dataset.arrow));
});

connectZoom({
  canZoom: () => view !== 'home' && !making && Boolean(game),
  drawSize,
  onPinch: () => hold(null),
  onButton: () => showArrow(hint ?? selected)
});

/* ---------- Buttons ---------- */

find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', () => openNewDialog(game.mode));
find('home-button').addEventListener('click', () => show('home'));
find('lost-again-button').addEventListener('click', () => {
  find('lost-dialog').close();
  restart();
  say('');
  draw();
});
find('lost-new-button').addEventListener('click', () => {
  find('lost-dialog').close();
  openNewDialog(game.mode);
});
find('leave-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', () => {
  find('restart-button').textContent = t('restartPuzzle');
  find('restart-button').disabled = game.finished || !(game.gone.length || game.lost);
  find('block-rule').textContent = mistakesAllowed() ? t('mistakesRule', { n: mistakesAllowed() }) : t('blockRule', { n: BUMP_SECONDS });
  find('hold-rule').hidden = !settings.showWay;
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
  if (button.dataset.play && saved && (MODES[mode].daily || !isOver(saved))) continueGame(mode);
  else if (MODES[mode].daily) makeAndStart(mode, dailyLevel(), today());
  else openNewDialog(mode);
});

// This throws work away, so it asks for a second tap.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('restartSure');
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  dropHint();
  restart();
  draw();
});

find('show-way').checked = settings.showWay;
find('show-way').addEventListener('change', () => {
  settings.showWay = find('show-way').checked;
  find('hold-rule').hidden = !settings.showWay;
  save(SETTINGS_KEY, settings);
});

/* ---------- Keyboard, for playing on a computer ---------- */

// The nearest arrow, measured from tip to tip. With a direction it only looks that way.
function nearestArrow(from, direction) {
  const tipOf = number => placeOf(game.arrows[number].cells.at(-1));
  const [x, y] = tipOf(from);
  let nearest, least = Infinity;
  for (const number of arrowsLeft()) {
    if (number === from) continue;
    const [col, row] = tipOf(number);
    let distance = Math.hypot(col - x, row - y);
    if (direction !== undefined) {
      const ahead = (col - x) * STEP[direction][0] + (row - y) * STEP[direction][1];
      if (ahead <= 0) continue;
      const aside = Math.abs(direction % 2 ? row - y : col - x);
      distance = ahead + aside * 2;                    // rather straight ahead than to the side
    }
    if (distance < least) { nearest = number; least = distance; }
  }
  return nearest;
}

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || !canPlay() || event.ctrlKey || event.metaKey) return;
  const direction = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(event.key);
  if (direction !== -1) {
    event.preventDefault();                              // stops the page from scrolling
    selected = nearestArrow(selected, direction) ?? selected;
    draw();
    arrowParts[selected].group.focus();
  } else if ((event.key === 'Enter' || event.key === ' ') && document.activeElement.matches('.arrow')) {
    event.preventDefault();
    if (!event.repeat) play(Number(document.activeElement.dataset.arrow));
  }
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
