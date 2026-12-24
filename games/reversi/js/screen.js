/*
  1560 Games Reversi, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in game.js
let cursor = null;       // the square for the keyboard: { row, col }
let hint = null;         // the suggested square as text, such as 'd3'
let busy = null;         // null, 'thinking' (the computer's move) or 'hint'
let questionNumber = 0;  // goes up when we stop waiting, so a late answer can be ignored
let endTimer = null;     // the short wait between the last move and the pop-up with the result

/* ---------- Building the board ---------- */

let cells = [];          // one { button, row, col, name, square, isHole } per square, row after row
let builtFor = '';       // the variant the squares were made for

function buildBoard() {
  const { size, holes } = game.variant, wanted = [size, ...holes].join();
  if (builtFor === wanted) return;
  builtFor = wanted;
  cells = Array.from({ length: size * size }, (_, i) => {
    const row = Math.floor(i / size), col = i % size, square = rules.squareAt(position, row, col);
    const button = document.createElement('button'), name = rules.squareName(position, square), isHole = holes.includes(name);
    button.classList.toggle('hole', isHole);
    button.disabled = isHole;
    return { button, row, col, name, square, isHole };
  });
  find('board').style.setProperty('--count', size);
  find('board').replaceChildren(...cells.map(cell => cell.button));
}

const cellAt = (row, col) => cells.find(cell => cell.row === row && cell.col === col);

/* ---------- Drawing ---------- */

const colorOf = side => (side === BLACK ? 'black' : 'white');

// `playedFrom` is the name of the square that was just played. The discs then turn one after the other,
// starting next to that square. Without it, for example after an undo, everything changes at once.
function draw(playedFrom = null) {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  find('mode-title').textContent = t(MODES[view].name);
  buildBoard();
  find('game').classList.toggle('turned', !game.human && settings.faceEachOther);

  const goals = isHumanTurn() ? allowedMoves() : [], last = game.moves.at(-1);
  const played = cells.find(cell => cell.name === playedFrom);
  for (const cell of cells) {
    const { button, square, name, isHole } = cell;
    const disc = isHole ? 0 : position.cells[square], isGoal = goals.includes(square);
    if (!isHole) showDisc(cell, disc, played);
    // classList.toggle(name, yesOrNo) adds or removes a CSS class
    button.classList.toggle('last', name === last);
    button.classList.toggle('goal', settings.showMoves && isGoal && name !== hint);
    button.classList.toggle('target', name === hint);

    // For screen readers, and so that the Tab key stops at one square instead of all of them
    button.tabIndex = cell.row === cursor.row && cell.col === cursor.col ? 0 : -1;
    const content = isHole ? 'hole' : disc ? colorOf(disc) + 'Disc' : 'empty';
    let label = t('squareLabel', { square: name, content: t(content) });
    if (settings.showMoves && isGoal) label += ', ' + t('canGoHere');
    button.setAttribute('aria-label', label);
  }

  const bottom = game.human || BLACK, { black, white } = rules.countDiscs(position);
  drawPlayer('player-bottom', bottom, bottom === BLACK ? black : white);
  drawPlayer('player-top', -bottom, bottom === BLACK ? white : black);
  find('message').textContent = messageNow();
  find('variant').textContent = describeVariant(game.variant);
  find('variant').hidden = isNormal(game.variant);

  find('undo-button').disabled = !canUndo();
  find('hint-button').hidden = !game.human;                // no secret help against a friend
  find('hint-button').disabled = !isHumanTurn() || busy === 'hint';
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
}

// Puts the right disc on a square. Only a disc that changed is touched, so the others keep still.
function showDisc(cell, disc, played) {
  const { button } = cell, before = Number(button.dataset.disc ?? 0);
  if (before === disc) return;
  button.dataset.disc = disc;
  button.innerHTML = disc ? `<i class="disc ${colorOf(disc)}"></i>` : '';
  if (!disc || !played || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!before) {
    button.firstChild.animate([{ scale: 1.25, opacity: .4 }, { scale: 1, opacity: 1 }], { duration: 160, easing: 'ease-out' });
    return;
  }
  // Turning: the old side gets narrower, and in the middle the new side takes over
  const style = getComputedStyle(document.documentElement);
  const old = { background: style.getPropertyValue(`--${colorOf(before)}`), boxShadow: `inset 0 0 0 2px ${style.getPropertyValue(`--${colorOf(before)}-rim`)}` };
  const distance = Math.max(Math.abs(cell.row - played.row), Math.abs(cell.col - played.col));
  button.firstChild.animate([
    { ...old, transform: 'scaleX(1)', offset: 0 },
    { ...old, transform: 'scaleX(0)', offset: .5 },
    { transform: 'scaleX(0)', offset: .5 },
    { transform: 'scaleX(1)', offset: 1 }
  ], { duration: 280, delay: distance * 60, fill: 'backwards' });
}

function drawPlayer(id, side, count) {
  const [disc, name, number] = find(id).children;
  disc.className = `disc ${colorOf(side)}`;
  if (!game.human) name.textContent = t(colorOf(side));
  else if (side === game.human) name.textContent = t('you');
  else name.textContent = t('computerLevel', { level: t(game.level) });
  number.textContent = count;
  number.setAttribute('aria-label', t('discs', { n: count }));
  find(id).classList.toggle('on-turn', !result && position.turn === side);
}

// The line below the board
function messageNow() {
  if (result) return endTitle();
  if (busy === 'hint') return t('searchingHint');
  if (hint) return t('tryMove');
  if (position.passed) {
    if (!game.human) return t(position.passed === BLACK ? 'blackSkips' : 'whiteSkips');
    return t(position.passed === game.human ? 'youSkip' : 'computerSkips');
  }
  if (game.human && !isHumanTurn()) return t('thinking');
  if (position.placing) return t('placeMiddle', { turn: t(game.human ? 'you' : colorOf(position.turn)) });
  if (game.human) return t('yourTurn');
  return t(position.turn === BLACK ? 'blackTurn' : 'whiteTurn');
}

function endTitle() {
  const { winner } = result;
  if (!winner) return t('draw');
  if (game.human) return t(winner === game.human ? 'youWin' : 'computerWins');
  return t(winner === BLACK ? 'blackWins' : 'whiteWins');
}

// For example "10×10, fewest discs wins". `holes` is a list of squares, or 'none' or 'some' in the pop-up.
function describeVariant({ size, goal, start, holes }) {
  const parts = [];
  if (size !== 8) parts.push(`${size}×${size}`);
  if (goal === 'fewest') parts.push(t('fewestWins'));
  if (start === 'free') parts.push(t('ownStart'));
  if (holes === 'some' || (Array.isArray(holes) && holes.length)) parts.push(t('withHoles'));
  return parts.join(', ') || t('normalGame');
}

// The start screen: one row per mode, with a play button that continues or starts.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  find('mode-list').innerHTML = Object.entries(MODES).map(([mode, { name, about }]) => {
    const saved = readSavedGame(mode), goesOn = isUnfinished(saved);
    const label = { name: t(name) };
    return `<li class="mode">
      <div><h2>${t(name)}</h2><p>${goesOn ? describeSaved(saved) : t(about)}</p></div>
      ${goesOn ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', label)}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', label)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');
}

// Where you were, for example "Medium, 10×10, 12 moves played"
function describeSaved({ level, variant, moves }) {
  const parts = [t('savedMoves', { n: moves.length })];
  if (!isNormal(variant)) parts.unshift(describeVariant(variant));
  if (level) parts.unshift(t(level));
  return parts.join(', ');
}

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && isHumanTurn();

// Forgets the hint, and an answer of the computer that we no longer need
function clearPlans() {
  hint = null;
  if (busy) stopComputer();
  busy = null;
  questionNumber++;
  clearTimeout(endTimer);
}

// Every move goes through here, of a person and of the computer.
function play(name) {
  clearPlans();
  playMove(name);
  const { row, col } = cells.find(cell => cell.name === name);
  cursor = { row, col };
  draw(name);
  // First let everybody see the last discs turn
  if (result) endTimer = setTimeout(showEnd, 1300);
  else letComputerPlay();
}

// Asks the computer for a move. Returns null when nobody waits for the answer any more.
async function ask(what, settings, wait) {
  const myNumber = ++questionNumber;
  busy = what;
  draw(game.moves.at(-1));
  // Answers come at once at the easy levels. A short wait makes the move easier to follow.
  const [answer] = await Promise.all([askComputer(game.variant, game.moves, settings), new Promise(resolve => setTimeout(resolve, wait))]);
  if (myNumber !== questionNumber) return null;
  busy = null;
  return answer;
}

// Does nothing when it is a person's turn.
async function letComputerPlay() {
  if (!game.human || result || isHumanTurn()) return;
  // Wait until the discs have turned, and longer when there is a message that you skip a turn
  const answer = await ask('thinking', COMPUTER_LEVELS[game.level], position.passed ? 2200 : 1000);
  if (answer) play(answer);
}

// The first tap shows a good move, the second tap plays it.
async function askHint() {
  if (!canPlay() || busy || !game.human) return;
  if (hint) return play(hint);
  const answer = await ask('hint', { ...COMPUTER_LEVELS.expert, seconds: 1, vary: false }, 400);
  if (!answer) return;
  hint = answer;
  game.help = true;
  saveGame();
  draw();
}

function undoMove() {
  if (view === 'home' || !canUndo()) return;
  clearPlans();
  undo();
  draw();
}

function tapSquare(cell) {
  cursor = { row: cell.row, col: cell.col };
  if (canPlay() && allowedMoves().includes(cell.square)) play(cell.name);
}

/* ---------- Pop-ups ---------- */

let dialogMode;          // the mode the New game pop-up is open for

// The choices for the variants, from VARIANTS in game.js
function drawVariants() {
  const names = { size: 'boardSize', goal: 'goal', start: 'startDiscs', holes: 'holes' };
  find('variant-choices').innerHTML = Object.entries(VARIANTS).map(([variant, values]) => `
    <fieldset class="choice"><legend>${t(names[variant])}</legend>${values.map(value => `
      <label><input type="radio" name="${variant}" value="${value}" ${settings[variant] === value ? 'checked' : ''}>
      <span>${variant === 'size' ? `${value}×${value}` : t(`${variant}_${value}`)}</span></label>`).join('')}
    </fieldset>`).join('');
  find('variant-now').textContent = describeVariant(settings);
}

function openNewDialog(mode) {
  const { levels } = MODES[mode], saved = readSavedGame(mode);
  dialogMode = mode;
  find('new-warning').hidden = !isUnfinished(saved) || !saved.moves.length;
  find('computer-choices').hidden = !levels;
  find('start-button').hidden = Boolean(levels);
  find('level-list').innerHTML = Object.keys(levels ?? {}).map(level =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(level + 'About')}</small></button>`).join('');
  find('color-choice').querySelector(`[value="${settings.color}"]`).checked = true;
  find('new-dialog').querySelector('details').open = false;
  drawVariants();
  find('new-dialog').showModal();
}

function startNew(mode, level = null) {
  clearPlans();
  let human = 0;
  if (level) human = settings.color === 'random' ? (Math.random() < .5 ? BLACK : WHITE) : settings.color === 'white' ? WHITE : BLACK;
  startGame(mode, level, human, makeVariant(settings));
  startCursor();
  show(mode);
  letComputerPlay();
}

// The keyboard starts in the middle
function startCursor() {
  const middle = game.variant.size / 2;
  cursor = { row: middle, col: middle };
}

function showEnd() {
  const { black, white } = rules.countDiscs(position), { winner, reason } = result;
  const text = { most: 'count', fewest: 'countFewest', resign: winner === -game.human ? 'youGaveUp' : 'resign' }[reason];
  find('end-title').textContent = endTitle();
  find('end-text').textContent = t(text, { black, white });
  find('end-score').textContent = scoreNow();
  for (const [id, count] of [['end-black', black], ['end-white', white]]) {
    find(id).textContent = count;
    find(id).style.flex = count;
    find(id).hidden = !count;
  }
  find('end-dialog').showModal();
}

// For example "Easy: 3 won, 1 drawn, 2 lost", or the score between black and white
function scoreNow() {
  const { levels, friends } = makeStatistics();
  if (!game.human) return t('scoreFriends', friends);
  return t('scoreLevel', { level: t(game.level), ...levels[game.level] });
}

// `which` is 'all', 'normal' or 'variants'
function drawStatistics(which) {
  const { played, total, levels, withoutHelp, friends } = makeStatistics(which);
  const facts = [
    [t('played'), played],
    [t('wonPart'), played ? Math.round(total.won / played * 100) + '%' : '-'],
    [t('withoutHelp'), withoutHelp]
  ];
  find('facts').innerHTML = facts.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('');
  const numbers = ({ won, drawn, lost }) => [won, drawn, lost].map(n => `<td>${n || '-'}</td>`).join('');
  find('level-results').innerHTML = Object.entries(levels)
    .map(([level, count]) => `<tr><th scope="row">${t(level)}</th>${numbers(count)}</tr>`).join('');
  find('friend-results').innerHTML = `<tr><th scope="row">${t('games')}</th>${numbers(friends)}</tr>`;
}

function openStatistics() {
  find('statistics-choice').querySelector('[value="all"]').checked = true;
  drawStatistics('all');
  find('clear-button').textContent = t('clearStatistics');
  find('clear-button').hidden = !readStatistics().length;
  if (!find('statistics-dialog').open) find('statistics-dialog').showModal();
}

function openMenu() {
  find('face-option').hidden = Boolean(game.human);
  find('resign-button').hidden = Boolean(result) || !game.moves.length;
  find('resign-button').textContent = t(game.human ? 'giveUp' : position.turn === BLACK ? 'blackGivesUp' : 'whiteGivesUp');
  find('menu-dialog').showModal();
}

// For buttons that cannot be undone: they ask for a second tap.
function connectTwoTaps(id, question, action) {
  find(id).addEventListener('click', () => {
    const button = find(id);
    if (button.textContent !== t(question)) { button.textContent = t(question); return; }
    action();
  });
}
connectTwoTaps('resign-button', 'tapAgain', () => {
  find('menu-dialog').close();
  if (result) return;                                      // the computer just finished the game
  clearPlans();
  giveUp();
  draw();
  showEnd();
});
connectTwoTaps('clear-button', 'tapAgainClear', () => { clearStatistics(); openStatistics(); });

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#friend.
   That makes the Back button of the phone go to the start screen instead of
   closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

function show(name) {
  const hash = name === 'home' ? '' : '#' + name;
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    if (name === 'home') clearPlans();
    const cameFromHome = view === 'home';
    view = name;
    scrollTo(0, 0);
    if (location.hash !== hash) {
      if (name === 'home' && openedFromHome) window.history.back();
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
  clearPlans();
  openGame(saved);
  startCursor();
  show(mode);
  letComputerPlay();
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  const name = location.hash.slice(1);
  if (name === view || (!name && view === 'home')) return; // we did this ourselves
  if (isMode(name)) continueGame(name);
  else show('home');
});

/* ---------- Buttons ---------- */

// A click also comes from the Enter key, the space bar and screen readers
find('board').addEventListener('click', event => {
  const button = event.target.closest('button'), cell = cells.find(cell => cell.button === button);
  if (cell) tapSquare(cell);
});
find('undo-button').addEventListener('click', undoMove);
find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', () => openNewDialog(game.mode));
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', openMenu);

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

// The buttons on the start screen
find('statistics-button').addEventListener('click', openStatistics);
find('statistics-choice').addEventListener('change', event => drawStatistics(event.target.value));
find('mode-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const mode = button.dataset.play || button.dataset.new;
  if (button.dataset.play && isUnfinished(readSavedGame(mode))) continueGame(mode);
  else openNewDialog(mode);
});

// Your colour and variants are remembered for the next game. The name of every choice is the name of its setting.
find('new-dialog').addEventListener('change', event => {
  const { name, value } = event.target;
  settings[name] = name === 'size' ? Number(value) : value;
  save(SETTINGS_KEY, settings);
  find('variant-now').textContent = describeVariant(settings);
});
find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  startNew(dialogMode, button.dataset.level);
});
find('start-button').addEventListener('click', () => {
  find('new-dialog').close();
  startNew(dialogMode);
});
find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  openNewDialog(game.mode);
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
connectOption('show-moves', 'showMoves');
connectOption('face-each-other', 'faceEachOther');

/* ---------- Keyboard, for playing on a computer ----------
   The arrow keys walk over the board and jump over holes. Enter or the space bar is a tap. */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || view === 'home') return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    return undoMove();
  }
  const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
  if (!step) return;
  event.preventDefault();                                  // stops the page from scrolling
  let next = cursor;
  do next = cellAt(next.row + step[0], next.col + step[1]); while (next?.isHole);
  if (!next) return;
  cursor = { row: next.row, col: next.col };
  draw();
  next.button.focus();
});

/* ---------- Start ---------- */

// The discs in the picture on the start screen: a black disc at the end, and the row it closes in
find('picture-discs').innerHTML = [
  ['white', 0, 0], ['black', 1, 0], ['white', 2, 0],
  ['black', 0, 1], ['black', 1, 1], ['white', 2, 1], ['goal', 3, 1],
  ['white', 1, 2], ['white', 2, 2], ['black', 3, 2],
  ['black', 0, 3], ['white', 2, 3]
].map(([kind, x, y]) => `<circle class="${kind}" cx="${x + .5}" cy="${y + .5}" r="${kind === 'goal' ? .24 : .39}"/>`).join('');

useLanguage(draw);

// Normally the start screen, or straight into a game when the address says so
const wanted = location.hash.slice(1);
if (isMode(wanted)) continueGame(wanted);
else draw();
