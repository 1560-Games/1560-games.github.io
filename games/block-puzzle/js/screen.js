/*
  Block puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap or drag calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in game.js
let selected = null;     // the shape that was tapped: its number, or null
let cursor = null;       // the board square under the mouse, or reached with the arrow keys
let hint = null;         // the move that a hint shows now, see getHint() in game.js
let paused = false;      // only in Timed
let drag = null;         // the shape being dragged, see "Dragging" below

/* ---------- Building the board and the tray ---------- */

let cells = [];          // the buttons on the board
let builtFor = null;     // the layout they were made for, see LAYOUTS in shapes.js

// Makes the buttons for a board. Does nothing when they are already there: draw() only changes what they show.
function buildBoard(layout) {
  if (builtFor === layout) return;
  builtFor = layout;
  cells = layout.isInside.map((inside, cell) => {
    const button = document.createElement('button');
    button.disabled = !inside;
    return button;
  });
  find('board').replaceChildren(...cells);
  find('board').style.setProperty('--size', layout.size);   // style.css uses this to size everything
  find('board').classList.toggle('odd', layout.isInside.includes(false));
}

// The classes that say what kind of square it is, whatever lies on it
function squareClasses({ size, isInside, hasBoxes }, cell) {
  if (!isInside[cell]) return 'outside';
  // Every other box is a little darker
  return hasBoxes && (Math.floor(cell / size / 3) + Math.floor(cell % size / 3)) % 2 ? 'shaded ' : '';
}

const cards = Array.from({ length: MAX_SHAPES }, () => document.createElement('button'));
for (const card of cards) card.className = 'card';
find('tray').append(...cards);

/* ---------- Drawing ---------- */

// The CSS classes for one tile. `isSame(rowStep, colStep)` tells if the neighbour
// in that direction belongs to the same shape, so the two are drawn as one piece.
function tileClasses(isSame) {
  const top = isSame(-1, 0), right = isSame(0, 1), bottom = isSame(1, 0), left = isSame(0, -1);
  return 'tile' + (top ? ' join-top' : '') + (right ? ' join-right' : '') +
    (bottom ? ' join-bottom' : '') + (left ? ' join-left' : '') +
    // The shape makes an inner corner here, as in the letter L: that corner gets a small notch
    (top && left && !isSame(-1, -1) ? ' notch-1' : '') + (top && right && !isSame(-1, 1) ? ' notch-2' : '') +
    (bottom && right && !isSame(1, 1) ? ' notch-3' : '') + (bottom && left && !isSame(1, -1) ? ' notch-4' : '');
}

// The same, for a square of a board
function boardTileClasses(board, cell) {
  const { size } = layoutNow(), row = Math.floor(cell / size), col = cell % size;
  return tileClasses((rowStep, colStep) => {
    const r = row + rowStep, c = col + colStep;
    return r >= 0 && r < size && c >= 0 && c < size && board[r * size + c] === board[cell];
  });
}

// A shape as HTML, for the tray and for the piece under your finger
function shapeHtml(drawing, slot) {
  const { tiles } = SHAPES[drawing];
  const has = (row, col) => tiles.some(([r, c]) => r === row && c === col);
  return `<span class="shape colour-${slot % 3}" style="--rows: ${SHAPES[drawing].rows}">` + tiles.map(([row, col]) =>
    `<i class="${tileClasses((r, c) => has(row + r, col + c))}" style="grid-area: ${row + 1} / ${col + 1}"></i>`).join('') + '</span>';
}

const DAILY_SHAPES = DAILY_DEALS * SHAPES_PER_DEAL;   // 60

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  const { daily, timed } = MODES[game.mode];
  find('mode-title').textContent = t(game.mode);
  drawStatus();
  drawBoard();
  drawTray();
  find('game').classList.toggle('paused', paused);
  find('cover').hidden = !paused;
  find('board').inert = find('controls').inert = paused;     // "inert" switches off taps and keyboard focus
  find('pause-button').hidden = !timed;
  find('pause-button').disabled = hasEnded();
  find('undo-button').disabled = !canUndo();
  find('turn-button').hidden = !game.turning;
  find('turn-button').disabled = selected === null;
  find('hint-button').disabled = hasEnded() || hintsLeft() === 0;
  find('hint-text').textContent = game.hints === null ? t('hint') : t('hints', { n: game.hints });
  find('new-button').hidden = Boolean(daily);
}

// The line above the board: left, middle and right
function drawStatus() {
  const { daily, timed, puzzle, locks } = MODES[game.mode], points = t('points', { n: game.score });
  const best = bestScore(game.mode, game.level, game.turning), middle = find('score-text');
  find('level-text').textContent = daily ? t('shapeOf', { n: Math.min(game.placed + 1, DAILY_SHAPES), total: DAILY_SHAPES }) :
    locks ? t('layerLocks', { layer: game.layer, n: locksLeft() }) : t(game.level);
  middle.textContent = timed ? formatTime(game.timeLeft) : puzzle ? t('shapesLeft', { n: shapesLeft() }) : game.score;
  middle.setAttribute('aria-label', timed ? t('timeLeft', { time: formatTime(game.timeLeft) }) : puzzle ? middle.textContent : points);
  middle.classList.toggle('score', !puzzle);
  middle.classList.toggle('hurry', Boolean(timed) && game.timeLeft <= 15);
  find('best-text').textContent = timed ? points : t(puzzle ? 'solvedCount' : 'best', { n: best });
}

// Where the shape in your hand would land now, or undefined
function landingPlace() {
  if (drag?.moving) return drag.place ?? hint?.place;
  if (hint) return hint.place;
  if (selected !== null && cursor !== null) return placeCovering(game.tray[selected], cursor);
}

const PREVIEW = -1;      // stands for "the shape will land here" in the list below

function drawBoard() {
  const layout = layoutNow();
  buildBoard(layout);
  const place = landingPlace();
  const shown = [...game.board];
  for (const cell of place?.cells ?? []) shown[cell] = PREVIEW;
  const clearing = place && settings.showClears ? boardAfter(layout, game.board, place.cells, PREVIEW).cleared.flat() : [];

  cells.forEach((button, cell) => {
    const id = shown[cell];
    let classes = squareClasses(layout, cell);
    if (id !== 0) classes += boardTileClasses(shown, cell);
    if (isLocked(id)) classes += id % 2 ? ' locked double' : ' locked';
    else if (id >= START_TILE) classes += ' colour-start';
    else if (id > 0) classes += ` colour-${(id - 1) % 3}`;
    if (id === PREVIEW) classes += ' preview';
    if (clearing.includes(cell)) classes += ' clears';
    button.className = classes;

    // For screen readers, and so that the Tab key stops at one square instead of all of them
    button.tabIndex = cell === (cursor ?? 0) ? 0 : -1;
    button.setAttribute('aria-label', t('rowColumn', { row: Math.floor(cell / layout.size) + 1, column: cell % layout.size + 1 }) + ', ' +
      t(id === 0 ? 'empty' : id === PREVIEW ? 'landsHere' : isLocked(id) ? (id % 2 ? 'lockedTwice' : 'locked') : 'filled'));
  });
  find('board').classList.toggle('placing', selected !== null);
}

function drawTray() {
  find('tray').classList.toggle('many', game.tray.length > SHAPES_PER_DEAL);
  cards.forEach((card, slot) => {
    card.hidden = slot >= game.tray.length;
    if (card.hidden) return;
    const drawing = game.tray[slot];
    const fits = drawing !== null && fitsSomewhere(drawing);
    card.innerHTML = drawing === null ? '' : shapeHtml(drawing, slot);
    card.disabled = drawing === null;
    card.classList.toggle('used', drawing === null);
    card.classList.toggle('no-fit', drawing !== null && !fits);
    card.classList.toggle('dragging', Boolean(drag?.moving) && drag.slot === slot);
    card.setAttribute('aria-pressed', slot === selected);
    if (drawing === null) card.setAttribute('aria-label', t('shapeUsed', { n: slot + 1 }));
    else {
      const { tiles, rows, cols } = SHAPES[drawing];
      card.setAttribute('aria-label', t('shapeInfo', {
        number: slot + 1, squares: t('squares', { n: tiles.length }), rows: t('rows', { n: rows }), columns: t('columns', { n: cols })
      }) + (fits ? '' : ', ' + t('noFit')));
    }
  });
}

// Shows how a cleared line disappears. The real tiles are already gone at this point,
// so we put copies on the board, let those shrink, and remove them.
function showCleared(lines) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { size } = layoutNow();
  for (const line of lines) {
    line.forEach((cell, i) => {
      const copy = document.createElement('i');
      copy.className = 'tile vanishing';
      copy.style.left = cell % size * 100 / size + '%';
      copy.style.top = Math.floor(cell / size) * 100 / size + '%';
      find('board').append(copy);
      copy.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }],
        { duration: 260, delay: i * 25, fill: 'both', easing: 'ease-in' }).onfinish = () => copy.remove();
    });
  }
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
    const progress = saved && (saved.mode === 'timed' ? t('timeLeft', { time: formatTime(saved.timeLeft) })
      : saved.mode === 'clear' ? t('shapesLeft', { n: shapesLeft(saved) }) : t('points', { n: saved.score }));
    const text = daily && saved ? (goesOn ? t('placedOf', { n: saved.placed, total: DAILY_SHAPES }) : t('playedToday'))
      : goesOn ? `${t(saved.level)}, ${progress}` : t(about);
    return `<li class="mode">
      <div>
        <h2>${name}</h2>
        <p>${text}</p>
        ${best.map(line => `<p class="best">${line}</p>`).join('')}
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

// The best scores as a list of lines, for example ["Best: Easy 512, Hard 140"].
// Games with turning have a line of their own.
function describeBest(mode) {
  if (MODES[mode].daily) return bestScore(mode) ? [t('bestToday', { n: bestScore(mode) })] : [];
  const line = (key, turning) => {
    const scores = Object.keys(levelsOf(mode)).filter(level => bestScore(mode, level, turning))
      .map(level => `${t(level)} ${bestScore(mode, level, turning)}`);
    return scores.length ? [t(key, { scores: scores.join(', ') })] : [];
  };
  return MODES[mode].puzzle ? line('solvedScores', false) : [...line('bestScores', false), ...line('bestTurning', true)];
}

let messageTimer;
// Shows a short message above the shapes for a few seconds.
function say(text) {
  find('message').textContent = text;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { find('message').textContent = ''; }, 5000);
}

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && !paused && !hasEnded();

function selectShape(slot) {
  if (!canPlay() || game.tray[slot] === null) return;
  hint = null;
  if (selected !== slot) selected = slot;
  else if (game.turning) return turnSelected();   // a second tap turns the shape
  else selected = null;                                       // or puts it back
  draw();
}

function turnSelected() {
  if (!canPlay() || selected === null || !game.turning) return;
  hint = null;
  turnShape(selected);
  draw();
}

function drop(slot, place) {
  const { cleared, points, isNewLayer } = placeShape(slot, place);
  const { timed, puzzle } = MODES[game.mode];
  selected = hint = null;
  draw();
  showCleared(cleared);
  const won = timed ? ', ' + t('secondsWon', { n: linePoints(cleared.length) }) : puzzle ? '' : `, +${points}`;
  const what = isNewLayer ? t('newLayer', { n: game.layer }) : t(layoutNow().hasBoxes ? 'groupsCleared' : 'linesCleared', { n: cleared.length });
  say(cleared.length ? what + won : '');
  if (hasEnded()) endSoon();
}

function tapSquare(cell) {
  if (!canPlay()) return;
  if (hint?.place.cells.includes(cell)) return drop(hint.slot, hint.place);
  hint = null;
  draw();
  if (selected === null) return say(t('pickAShape'));
  const place = placeCovering(game.tray[selected], cell);
  if (place) drop(selected, place);
  else say(t('doesNotFit'));
}

function undoMove() {
  if (view === 'home' || paused || !undo()) return;
  stopDragging();
  selected = hint = null;
  say('');
  draw();
}

// Shows a good spot in mint, with its shape selected. The player still places it.
function askHint() {
  if (!canPlay() || drag) return;
  hint ??= getHint();                    // asking again for the same move costs nothing
  if (!hint) return say(t('noWayFound'));
  selected = hint.slot;
  draw();
}

// Starts a new game. Daily always has the same level.
function newGame(mode, level = 'medium', turning = false) {
  stopDragging();
  startGame(mode, level, turning);
  openGame();
  say(t(MODES[mode].puzzle ? 'emptyTheBoard' : MODES[mode].locks ? 'freeTheLocks' : 'dragAShape'));
}

// Shows the current game with a clean hand
function openGame() {
  selected = cursor = hint = null;
  paused = false;
  show(game.mode);
}

/* ---------- The clock of Timed ---------- */

function setPaused(value) {
  if (view === 'home' || !MODES[game.mode].timed || hasEnded()) return;
  stopDragging();
  paused = value;
  saveGame();
  draw();
}

// Counts only while you can really play: not paused, no pop-up, page visible.
setInterval(() => {
  if (!canPlay() || !MODES[game.mode].timed || document.hidden || document.querySelector('dialog[open]')) return;
  tick();
  if (!isTimeUp()) return drawStatus();
  stopDragging();
  selected = hint = null;
  saveGame();
  draw();
  showEnd();
}, 1000);

/* ---------- Dragging ----------
   "Pointer" events cover a finger, a pen and a mouse in one go.
   pointerdown: remember which shape. pointermove: after a few pixels it is a drag,
   and not a tap. pointerup: put it on the board, if it is above a free spot. */

const DRAG_START = 6;    // pixels
const LIFT = 50;         // pixels between a finger and the shape, so your hand does not cover it
let justDragged = false; // the browser also sends a click after a drag; that one must be ignored

find('tray').addEventListener('pointerdown', event => {
  justDragged = false;
  const slot = cards.indexOf(event.target.closest('.card'));
  if (slot === -1 || drag || event.button !== 0 || !canPlay() || game.tray[slot] === null) return;
  drag = { slot, pointer: event.pointerId, startX: event.clientX, startY: event.clientY, moving: false };
  cards[slot].setPointerCapture(event.pointerId);   // keep getting events when the finger leaves the card
});

find('tray').addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.pointer) return;
  if (!drag.moving) {
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_START) return;
    startCarrying();
  }
  moveCarried(event);
});

find('tray').addEventListener('pointerup', event => {
  if (!drag || event.pointerId !== drag.pointer) return;
  const { moving, place, slot } = drag;
  stopDragging();
  if (!moving) return;                              // a tap: the click event below takes over
  justDragged = true;
  if (place) drop(slot, place);
  else draw();
});

// After a quick flick the browser thinks the page is still scrolling, and then ignores your next tap.
// preventDefault() tells it that we handle this movement ourselves.
find('tray').addEventListener('touchmove', event => {
  if (event.cancelable) event.preventDefault();
}, { passive: false });

// The phone took over, for example because of an incoming call: put the shape back.
find('tray').addEventListener('pointercancel', () => {
  if (!drag) return;
  stopDragging();
  draw();
});

function startCarrying() {
  drag.moving = true;
  selected = null;
  drag.carried = document.createElement('div');
  drag.carried.className = 'carried';
  drag.carried.innerHTML = shapeHtml(game.tray[drag.slot], drag.slot);
  drag.square = find('board').clientWidth / layoutNow().size;   // as large as on the board
  drag.carried.firstChild.style.setProperty('--tile', drag.square + 'px');
  document.body.append(drag.carried);
  draw();
}

function moveCarried(event) {
  const { square, slot, carried } = drag;
  const { rows, cols } = SHAPES[game.tray[slot]];
  // The top left corner of the shape. A mouse holds it in the middle, a finger stays below it.
  const x = event.clientX - cols * square / 2;
  const y = event.pointerType === 'mouse' ? event.clientY - rows * square / 2 : event.clientY - LIFT - rows * square;
  carried.style.transform = `translate(${x}px, ${y}px)`;

  // From pixels to rows and columns. clientLeft and clientTop are the thickness of the border.
  const board = find('board'), box = board.getBoundingClientRect();
  const place = placeNear(game.tray[slot], (y - box.top - board.clientTop) / square, (x - box.left - board.clientLeft) / square);
  if (place === drag.place) return;                 // nothing new to show
  drag.place = place;
  drawBoard();
}

function stopDragging() {
  drag?.carried?.remove();
  drag = null;
}

/* ---------- The end of a game ---------- */

// Waits a moment, so you can see your last move first.
function endSoon() {
  const endedGame = game;
  setTimeout(() => {
    // Undo makes a new game object, so after an undo this is no longer the same one
    if (game === endedGame && view === game.mode && !document.querySelector('dialog[open]')) showEnd();
  }, 700);
}

function showEnd() {
  const { daily, puzzle } = MODES[game.mode], best = bestScore(game.mode, game.level, game.turning), level = t(game.level);
  let title = 'noRoom', again = daily ? 'todayAgain' : 'newGame';
  if (isTimeUp()) title = 'timeUp';
  else if (isSolved()) title = 'solved';
  else if (isComplete()) title = daily ? 'allPlaced' : 'notEmpty';
  if (puzzle) again = isSolved() ? 'nextPuzzle' : 'restartPuzzle';

  find('end-title').textContent = t(title, { n: DAILY_SHAPES });
  find('end-score').hidden = Boolean(puzzle);
  find('end-score').textContent = game.score;
  if (puzzle) find('end-text').textContent = isSolved() ? t('solvedOnLevel', { n: best, level }) : t('tryAgain');
  else {
    find('end-text').textContent = `${t('shapesPlaced', { n: game.placed })}, ${t(layoutNow().hasBoxes ? 'groupsCleared' : 'linesCleared', { n: game.lines })}. ` +
      (game.layer ? t('reachedLayer', { n: game.layer }) + ' ' : '') +
      (game.score >= best ? t(daily ? 'isBestToday' : 'isBestLevel', { level })
        : t(daily ? 'yourBestToday' : 'yourBestLevel', { n: best, level }));
  }
  find('again-button').textContent = t(again);
  find('end-undo-button').hidden = !canUndo();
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
    stopDragging();
    if (name === 'home') { saveGame(); paused = false; }     // keeps the time on the clock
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
  openGame();
  setPaused(true);                       // Timed waits until you are ready; other modes ignore this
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

// One listener on the whole board instead of 64: we look up which square was tapped.
find('board').addEventListener('click', event => {
  const cell = cells.indexOf(event.target.closest('button'));
  if (cell !== -1) tapSquare(cell);
});

// With a mouse, the selected shape shows where it would land.
find('board').addEventListener('pointerover', event => {
  if (event.pointerType === 'mouse') moveCursor(cells.indexOf(event.target.closest('button')));
});
find('board').addEventListener('pointerleave', () => moveCursor(-1));

function moveCursor(cell) {
  cursor = cell === -1 ? null : cell;
  if (view !== 'home' && !drag) drawBoard();
}

find('tray').addEventListener('click', event => {
  if (justDragged) { justDragged = false; return; }
  const slot = cards.indexOf(event.target.closest('.card'));
  if (slot !== -1) selectShape(slot);
});

find('undo-button').addEventListener('click', undoMove);
find('turn-button').addEventListener('click', turnSelected);
find('hint-button').addEventListener('click', askHint);
find('pause-button').addEventListener('click', () => setPaused(!paused));
find('resume-button').addEventListener('click', () => setPaused(false));
find('new-button').addEventListener('click', () => { setPaused(true); openNewDialog(game.mode); });
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', () => {
  const { daily, fair, timed, puzzle, locks } = MODES[game.mode], { hasBoxes, isInside } = layoutNow();
  setPaused(true);
  find('restart-button').textContent = t(puzzle ? 'restartPuzzle' : 'startAgain');
  find('restart-button').disabled = !game.history.length || isSolved();
  find('hint-rules').textContent = t('hintRule', { n: HINTS });
  // Only the rules that count for this game
  const rules = {
    'clear-rules': !puzzle, 'turn-rules': game.turning, 'fair-rules': fair, 'timed-rules': timed,
    'dig-rules': locks, 'box-rules': hasBoxes, 'odd-rules': isInside.includes(false),
    'board-rules': puzzle, 'daily-rules': daily, 'points-rules': !puzzle, 'hint-rules': !puzzle
  };
  for (const [id, counts] of Object.entries(rules)) find(id).hidden = !counts;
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

// A small picture of a board, for the New game pop-up of Odd boards
function miniBoard(name) {
  const { size, isInside } = LAYOUTS[name];
  const squares = isInside.map((inside, cell) => (inside ? `M${cell % size} ${Math.floor(cell / size)}h1v1h-1z` : '')).join('');
  return `<svg class="mini" viewBox="0 0 ${size} ${size}" aria-hidden="true"><path d="${squares}"/></svg>`;
}

let dialogMode;  // the mode the New game pop-up is open for

function openNewDialog(mode) {
  dialogMode = mode;
  find('new-title').textContent = t('newGameIn', { name: t(mode) });
  find('level-list').innerHTML = Object.entries(levelsOf(mode)).map(([id, level]) =>
    `<button data-level="${id}"><b>${t(id)}</b>${level.layout ? miniBoard(level.layout)
      : `<small>${level.shapes ? t('shapeCount', { n: level.shapes }) : t(level.about)}</small>`}</button>`).join('');
  find('turning-option').hidden = !MODES[mode].canTurn;
  find('turning').checked = settings.turning;
  // Only warn when there is something to lose
  const old = readSavedGame(mode);
  find('new-warning').hidden = !canContinue(old) || !old.history.length;
  find('level-list').classList.toggle('boards', mode === 'odd');
  find('new-text').textContent = t(mode === 'odd' ? 'pickBoard' : 'pickLevel');
  find('new-dialog').showModal();
}

find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  newGame(dialogMode, button.dataset.level, MODES[dialogMode].canTurn && settings.turning);
});

// These two pop-ups stop the clock. Closing them, with a button or with Back, lets it run again.
for (const id of ['new-dialog', 'menu-dialog']) find(id).addEventListener('close', () => setPaused(false));

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (isSolved()) newGame('clear', game.level);
  else if (MODES[game.mode].puzzle) againFromStart();
  else if (MODES[game.mode].daily) newGame(game.mode);
  else openNewDialog(game.mode);
});

find('end-undo-button').addEventListener('click', () => {
  find('end-dialog').close();
  undoMove();
});

// Clear: the same puzzle from the start
function againFromStart() {
  restartPuzzle();
  openGame();
}

// This button throws your game away (except in Clear), so it asks for a second tap. The first tap only changes the text.
find('restart-button').addEventListener('click', () => {
  const button = find('restart-button'), question = t('dropSure');
  if (MODES[game.mode].puzzle) { find('menu-dialog').close(); return againFromStart(); }
  if (button.textContent !== question) { button.textContent = question; return; }
  find('menu-dialog').close();
  newGame(game.mode, game.level, game.turning);
});

find('turning').addEventListener('change', () => {
  settings.turning = find('turning').checked;
  save(SETTINGS_KEY, settings);
});

find('show-clears').checked = settings.showClears;
find('show-clears').addEventListener('change', () => {
  settings.showClears = find('show-clears').checked;
  save(SETTINGS_KEY, settings);
});

/* ---------- Keyboard, for playing on a computer ----------
   The digits pick a shape, the arrows move over the board, Enter places the shape,
   R turns it and H gives a hint. */

document.addEventListener('keydown', event => {
  if (view === 'home' || document.querySelector('dialog[open]') || drag || paused) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.key.toLowerCase() === 'z') { event.preventDefault(); undoMove(); }
    return;
  }
  const steps = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  if (event.key in steps) {
    event.preventDefault();                              // stops the page from scrolling
    const [rowStep, colStep] = steps[event.key];
    const { size, isInside } = layoutNow(), from = cursor ?? isInside.indexOf(true);
    // One step, or more to jump over a gap in the board. At the edge the cursor stays where it is.
    let row = Math.floor(from / size) + rowStep, col = from % size + colStep;
    const onBoard = () => row >= 0 && row < size && col >= 0 && col < size;
    while (onBoard() && !isInside[row * size + col]) { row += rowStep; col += colStep; }
    moveCursor(onBoard() ? row * size + col : from);
    cells[cursor].focus();
  } else if (Number(event.key) >= 1 && Number(event.key) <= game.tray.length) {
    if (selected !== Number(event.key) - 1) selectShape(Number(event.key) - 1);
    // Start near the middle of the board. The ring has a hole there, so take the nearest square after it.
    moveCursor(cursor ?? layoutNow().isInside.indexOf(true, Math.floor(cells.length * .43)));
    cells[cursor].focus();
  } else if (event.key.toLowerCase() === 'r') turnSelected();
  else if (event.key.toLowerCase() === 'h') askHint();
  else if (event.key === 'Escape') { selected = hint = null; draw(); }
});

/* ---------- Start ---------- */

// There may be a new Daily game when the player comes back to the start screen.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && view === 'home') draw();
  if (document.hidden) setPaused(true);                  // Timed: another app is in front
});

// Normally the start screen, or straight into a game when the address says so
useLanguage(draw);      // see language.js; every text is ready after this
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
