/*
  1560 Games Tic-tac-toe, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in game.js
let cursor = 0;          // the square for the keyboard
let hint = null;         // the suggested move, or null
let busy = null;         // null, 'thinking' (the computer's move) or 'hint'
let questionNumber = 0;  // goes up when we stop waiting, so a late answer can be ignored

/* ---------- Pictures ---------- */

// A cross or a nought, in the colour of its player (see .one and .two in style.css)
const SHAPES = { [CROSS]: '<path d="M6 6l12 12M18 6L6 18"/>', [NOUGHT]: '<circle cx="12" cy="12" r="6.6"/>' };
const pictureOf = (mark, player) =>
  `<svg class="mark ${player === 1 ? 'one' : 'two'}" viewBox="0 0 24 24" aria-hidden="true">${SHAPES[mark]}</svg>`;

/* ---------- Building the board ---------- */

let cells = [];          // the buttons on the board
let builtFor = null;     // the variant they were made for

// Makes the buttons for a variant. Does nothing when they are already there.
function buildBoard() {
  const { name, size, nested } = position.shape;
  if (builtFor === name) return;
  builtFor = name;
  cursor = Math.floor(size * size / 2);                    // the middle
  cells = Array.from({ length: size * size }, (_, square) => {
    const button = document.createElement('button'), row = Math.floor(square / size), col = square % size;
    button.classList.toggle('line-right', col < size - 1);
    button.classList.toggle('line-below', row < size - 1);
    button.classList.toggle('edge-right', Boolean(nested) && col % 3 === 2 && col < size - 1);
    button.classList.toggle('edge-below', Boolean(nested) && row % 3 === 2 && row < size - 1);
    // Every button names its place. Otherwise the big marks of Ultimate would push the buttons aside.
    button.style.gridArea = `${row + 1} / ${col + 1}`;
    return button;
  });
  find('board').replaceChildren(...cells);
  find('board').className = 'board ' + name;
  find('board').style.setProperty('--size', size);         // style.css uses this to size everything
}

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  buildBoard();
  find('variant-title').textContent = [t(game.variant), game.place && titleOf(game)].filter(Boolean).join(': ');
  drawBoard();
  drawPlayers();
  drawMessage();

  find('mark-choice').hidden = VARIANTS[game.variant].marks !== 'free';
  find('mark-choice').style.visibility = isOver() ? 'hidden' : '';   // keeps its place, so the board does not jump
  // Online the tools stay, because online-screen.js has its buttons there
  const isOnline = Boolean(game.place);
  onlineScreen.drawButtons();
  find('tools').hidden = isOver() && !isOnline;
  find('end-buttons').hidden = !isOver() || isOnline;
  find('new-button').hidden = isOnline && !isOver();       // first finish this one, or give up
  find('undo-button').hidden = isOnline;
  find('undo-button').disabled = !canUndo();
  find('hint-button').hidden = game.mode !== 'computer';   // no secret help against a friend
  find('hint-button').disabled = !isHumanTurn() || busy === 'hint';
  find('hint-button').setAttribute('aria-pressed', hint !== null);
  find('hint-text').textContent = t(hint !== null ? 'doIt' : 'hint');
}

function drawBoard() {
  const { marks, owners, small, past, shape } = position;
  const free = rules.freeSquares(position), last = past.at(-1)?.square, vanishing = isOver() ? -1 : rules.nextToVanish(position);
  const inRow = small ? [] : position.line ?? [];          // in Ultimate drawWonBoards() shows the row

  cells.forEach((button, square) => {
    // Only replace a mark that changed, so that only a new one is drawn with a pen stroke
    const picture = marks[square] ? pictureOf(marks[square], owners[square]) : '';
    if (button.dataset.picture !== picture) {
      button.classList.toggle('new', button.dataset.picture !== undefined && square === last);
      button.dataset.picture = picture;
      button.innerHTML = picture;
    }
    const isTarget = hint !== null && square === rules.squareOf(hint);
    // classList.toggle(name, yesOrNo) adds or removes a CSS class
    button.classList.toggle('last', square === last);
    button.classList.toggle('one', owners[square] === 1);
    button.classList.toggle('two', owners[square] === 2);
    button.classList.toggle('in-row', inRow.includes(square));
    button.classList.toggle('vanishing', square === vanishing);
    button.classList.toggle('target', isTarget);
    // In Ultimate, a square is closed when its small board is not open for this move
    button.classList.toggle('closed', Boolean(small) && !isOver() && !isBoardOpen(rules.boardOf(square)));

    // For screen readers, and so that the Tab key stops at one square instead of all of them
    button.tabIndex = square === cursor ? 0 : -1;
    const label = [t('rowColumn', { row: Math.floor(square / shape.size) + 1, column: square % shape.size + 1 }), nameOf(square)];
    if (small && free.includes(square)) label.push(t('canPlayHere'));
    if (square === vanishing) label.push(t('vanishesNext'));
    if (isTarget) label.push(t('suggested'));
    button.setAttribute('aria-label', label.join(', '));
  });

  drawWonBoards();
}

const nameOf = square => (position.marks[square] ?
  t('ofPlayer', { mark: t(position.marks[square] === CROSS ? 'cross' : 'nought'), n: position.owners[square] }) : t('empty'));

// Ultimate: may the player to move play in this small board?
function isBoardOpen(board) {
  const wanted = rules.boardToPlay(position);
  return wanted === -1 ? position.small[board] === 0 : wanted === board;
}

// Ultimate: a big mark over every small board that somebody won
function drawWonBoards() {
  const { small, line } = position;
  const won = (small ?? []).flatMap((winner, board) => (winner === 1 || winner === 2 ? [{ winner, board }] : []));
  const html = won.map(({ winner, board }) => `<div class="won-board ${board % 3 === 2 ? 'right' : ''} ${board > 5 ? 'bottom' : ''} ${line?.includes(board) ? 'in-row' : ''}"
    style="grid-area: ${Math.floor(board / 3) * 3 + 1} / ${board % 3 * 3 + 1} / span 3 / span 3">${pictureOf(winner, winner)}</div>`).join('');
  const board = find('board');
  if ((board.dataset.won ?? '') === html) return;
  board.dataset.won = html;
  for (const old of board.querySelectorAll('.won-board')) old.remove();
  board.insertAdjacentHTML('beforeend', html);
}

// The name of a player: "You", "Computer", "Player 1" or the name of a friend
function playerName(player) {
  if (game.place) return player === game.human ? t('me') : friendName(game);
  if (game.mode === 'friend') return t('player', { n: player });
  return t(player === COMPUTER ? 'computer' : 'me');
}

// [draws, won by player 1, won by player 2]. Online it is the score between the two of you, in all variants.
function scoreNow() {
  if (!game.place) return readScore();
  const { won, drawn, lost } = countTogether(onlineGames.resultsOf(game));
  return game.human === 1 ? [drawn, won, lost] : [drawn, lost, won];
}

function drawPlayers() {
  const score = scoreNow(), { marks } = VARIANTS[game.variant];
  for (const player of [1, 2]) {
    // With a free choice nobody has a mark, so both show their colour with a dot
    const picture = marks === 'free' ? `<svg class="mark ${player === 1 ? 'one' : 'two'}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" style="stroke-width: 8"/></svg>` :
      pictureOf(marks === 'crosses' ? CROSS : player, player);
    const name = playerName(player), isHere = game.place && player !== game.human && online.status.here;
    const extra = isHere ? t('onlineNow') : player === COMPUTER && game.level ? t(game.level) : '';
    const element = find('player-' + player);
    element.innerHTML = `<span>${asHtml(name)}</span><small>${picture}${extra}</small><b>${score[player]}</b>`;
    element.setAttribute('aria-label', t('score', { name, n: score[player] }));
    element.classList.toggle('on-turn', !isOver() && position.turn === player);
  }
  find('draws').innerHTML = `<b>${score[0]}</b>${t('drawn', { n: score[0] })}`;
}

// The lines below the board: the most important one, and sometimes a smaller one
function drawMessage() {
  const [first, second] = messageNow();
  const html = asHtml(first) + (second ? `<small>${second}</small>` : '');
  // Only when it changed, or a screen reader would say it again
  if (find('message').dataset.html === html) return;
  find('message').dataset.html = html;
  find('message').innerHTML = html;
}

function messageNow() {
  const { winner, turn, small } = position, problem = game.place && onlineMode.problem();
  if (problem) return [problem];
  if (isOver() && game.place) return [onlineMode.endTitle(), describeEnd(game.ended.reason, winner !== game.human)];
  if (isOver()) return [endTitle(winner), game.help ? t('notCounted') : winner === 0 && rules.isRepeated(position) ? t('repeated') : ''];
  if (busy === 'thinking') return [t('thinking')];
  if (busy === 'hint') return [t('searchingHint')];
  if (hint !== null) return [t('tryThis')];
  if (game.place && !isHumanTurn()) return [onlineMode.turnText()];
  const text = game.place ? onlineMode.turnText() : game.mode === 'friend' ? t('playerTurn', { n: turn }) : t('yourTurn');
  if (small && game.moves.length && rules.boardToPlay(position) === -1) return [text, t('anyBoard')];
  if (VARIANTS[game.variant].lineLoses) return [text, t('avoidRow')];
  if (rules.nextToVanish(position) >= 0) return [text, t('oldestGoes')];
  return [text];
}

// Online: what is good to know about the end, if anything
function describeEnd(reason, isLost) {
  if (reason === 'resign') return onlineMode.gaveUpText(isLost);
  return reason === 'repeated' ? t('repeated') : '';
}

function endTitle(winner) {
  if (winner === 0) return t('draw');
  if (game.mode === 'friend') return t('playerWins', { n: winner });
  return t(winner === COMPUTER ? 'computerWins' : 'youWin');
}

// The start screen: one row per mode, with a play button that continues or starts.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  find('mode-list').innerHTML = Object.entries(MODES).map(([mode, { name, about }]) => {
    const saved = mode === 'online' ? null : readSavedGame(mode), goesOn = isUnfinished(saved) && saved.moves.length > 0;
    const label = { name: t(name) };
    return `<li class="mode">
      <div><h2>${t(name)}</h2><p>${goesOn ? describeSaved(saved) : mode === 'online' ? onlineScreen.describeAll() : t(about)}</p></div>
      ${goesOn ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', label)}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', label)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');
}

// Where you were, for example "Ultimate, Medium"
const describeSaved = ({ variant, level }) => [variant, level].filter(Boolean).map(key => t(key)).join(', ');

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && isHumanTurn();

// Forgets the hint, and an answer of the computer that we no longer need
function clearPlans() {
  hint = null;
  if (busy) stopComputer();
  busy = null;
  questionNumber++;
}

// Every move goes through here, of a person and of the computer.
function play(move) {
  clearPlans();
  playMove(move);
  cursor = rules.squareOf(move);
  draw();
  showEnd();
  letComputerPlay();
}

// The end has no pop-up here: the line below the board says it
function showEnd() {
  if (game.place && isOver()) onlineScreen.sawEnd();
}

function tapSquare(square) {
  if (!canPlay()) return;
  const { marks } = VARIANTS[game.variant];
  const chosen = marks === 'free' ? Number(document.querySelector('[name="mark"]:checked').value) : rules.marksFor(position)[0];
  const move = rules.makeMove(square, chosen);
  if (rules.isLegal(position, move)) play(move);
}

// Asks the computer for a move. Returns null when nobody waits for the answer any more.
async function ask(what, level) {
  const myNumber = ++questionNumber;
  busy = what;
  draw();
  // On a small board the answer comes at once. A short wait makes the move easier to follow.
  const [move] = await Promise.all([askComputer(game, level), new Promise(resolve => setTimeout(resolve, 450))]);
  if (myNumber !== questionNumber) return null;
  busy = null;
  return move;
}

// Does nothing when it is a person's turn.
async function letComputerPlay() {
  if (game.mode !== 'computer' || isOver() || isHumanTurn()) return;
  const move = await ask('thinking', COMPUTER_LEVELS[game.level]);
  if (move !== null) play(move);
}

// The first tap shows a good move, the second tap plays it.
async function askHint() {
  if (!canPlay() || busy || game.mode !== 'computer') return;
  if (hint !== null) return play(hint);
  const move = await ask('hint', COMPUTER_LEVELS.hard);
  if (move === null) return;
  hint = move;
  game.help = true;
  saveGame();
  // With a free choice, the hint also says which mark
  if (VARIANTS[game.variant].marks === 'free') chooseMark(rules.markOf(move));
  draw();
}

function undoMove() {
  if (view === 'home' || !canUndo()) return;
  clearPlans();
  undo();
  draw();
}

function chooseMark(mark) {
  document.querySelector(`[name="mark"][value="${mark}"]`).checked = true;
}

function startOnline() {
  const side = dialogFriend?.human ?? 1, { variant, starts } = settings;
  const first = { me: side, computer: rules.other(side) }[starts] ?? (dialogFriend?.first ? rules.other(dialogFriend.first) : side);   // the last one: take turns
  onlineMode.startRound({ variant, first, side });
}

function startNew(mode, variant, level) {
  clearPlans();
  startGame(mode, variant, level);
  builtFor = null;                                         // a clean board, without marks that fade in or out
  show(mode);
  letComputerPlay();
}

/* ---------- Pop-ups ---------- */

let dialogMode;          // the mode the New game pop-up is open for
let dialogFriend;

// `friend` is only for a new online game: the saved game with this friend
function openNewDialog(mode, friend) {
  const isOnline = mode === 'online', saved = isOnline ? null : readSavedGame(mode);   // online, a new game replaces nothing
  dialogMode = mode;
  dialogFriend = friend;
  onlineMode.drawNew(mode, friend);
  find('new-warning').hidden = !isUnfinished(saved) || !saved.moves.length;
  find('computer-choices').hidden = !MODES[mode].levels && !isOnline;
  find('level-choice').hidden = isOnline;
  find('starts-choice').querySelector('[value="computer"] + span').textContent = t(isOnline ? 'onlineFriend' : 'computer');
  for (const name of ['variant', 'level', 'starts']) find(name + '-choice').querySelector(`[value="${settings[name]}"]`).checked = true;
  find('variant-about').textContent = t(settings.variant + 'About');
  find('new-dialog').showModal();
}

// The rules of the variant you are playing. What perfect players reach is proven for the 3x3 boards
// (tests/test-computer.js checks it). For the big board we say nothing.
const TIPS = { classic: 'tipDraw', reverse: 'tipDraw', vanish: 'tipFirst', wild: 'tipFirst', crosses: 'tipFirst' };
const EXTRA_RULES = { ultimate: 'rulesUltimate', vanish: 'rulesVanish' };

function openMenu() {
  const { variant } = game, extra = EXTRA_RULES[variant], tip = TIPS[variant];
  find('rules-variant').textContent = t(variant + 'About');
  find('rules-extra').hidden = !extra;
  find('rules-extra').textContent = extra ? t(extra) : '';
  find('rules-tip').hidden = !tip;
  find('rules-tip').textContent = tip ? t(tip) : '';
  find('rules-score').hidden = Boolean(game.place);        // online there is one score for all variants
  find('clear-button').textContent = t('clearScore');
  find('clear-button').hidden = Boolean(game.place) || !readScore().some(Boolean);
  onlineMode.drawMenu();
  find('menu-dialog').showModal();
}

/* ---------- Going from screen to screen ----------
   show() and openAddress() are in online-mode.js, because the address can also be that of an online game. */

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  clearPlans();
  openGame(saved);
  builtFor = null;
  show(mode);
  letComputerPlay();
}

/* ---------- Buttons ---------- */

// A click also comes from the Enter key, the space bar and screen readers
find('board').addEventListener('click', event => {
  const square = cells.indexOf(event.target.closest('button'));
  if (square >= 0) tapSquare(square);
});

find('undo-button').addEventListener('click', undoMove);
find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', () => openNewDialog(game.mode, game));
find('other-button').addEventListener('click', () => openNewDialog(game.mode));
find('again-button').addEventListener('click', () => startNew(game.mode, game.variant, game.level));
find('home-button').addEventListener('click', () => show('home'));
find('statistics-button').addEventListener('click', () => openStatistics(draw));     // in statistics-page.js
find('menu-button').addEventListener('click', openMenu);

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

// The buttons on the start screen
find('mode-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const mode = button.dataset.play || button.dataset.new, saved = readSavedGame(mode);
  if (mode === 'online') onlineScreen.openList();
  else if (button.dataset.play && isUnfinished(saved) && saved.moves.length) continueGame(mode);
  else openNewDialog(mode);
});

// Your choices are remembered for the next game
for (const name of ['variant', 'level', 'starts']) {
  find(name + '-choice').addEventListener('change', event => {
    settings[name] = event.target.value;
    saveSettings();
    find('variant-about').textContent = t(settings.variant + 'About');
  });
}
find('start-button').addEventListener('click', () => {
  if (dialogMode === 'online') return startOnline();
  find('new-dialog').close();
  startNew(dialogMode, settings.variant, settings.level);
});

// This cannot be undone, so it asks for a second tap.
find('clear-button').addEventListener('click', () => {
  const button = find('clear-button');
  if (button.textContent !== t('tapAgain')) { button.textContent = t('tapAgain'); return; }
  clearScore();
  button.hidden = true;
  draw();
});

/* ---------- Keyboard, for playing on a computer ----------
   The arrow keys walk over the board, Enter or the space bar is a tap. X and O choose a mark. */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || view === 'home') return;
  const key = event.key.toLowerCase();
  if (event.ctrlKey || event.metaKey) {
    if (key === 'z') { event.preventDefault(); undoMove(); }
    return;
  }
  if (key === 'x' || key === 'o') return chooseMark(key === 'x' ? CROSS : NOUGHT);
  const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
  if (!step || document.activeElement?.name === 'mark') return;   // there the arrows choose the mark
  event.preventDefault();                                  // stops the page from scrolling
  const { size } = position.shape, row = Math.floor(cursor / size) + step[0], col = cursor % size + step[1];
  if (row < 0 || row >= size || col < 0 || col >= size) return;
  cursor = row * size + col;
  draw();
  cells[cursor].focus();
});

/* ---------- Start ---------- */

// The choices in the New game pop-up
for (const [name, values] of [['variant', Object.keys(VARIANTS)], ['level', Object.keys(COMPUTER_LEVELS)], ['starts', ['turns', 'me', 'computer']]]) {
  find(name + '-choice').insertAdjacentHTML('beforeend', values.map(value =>
    `<label><input type="radio" name="${name}" value="${value}"><span data-text="${value}"></span></label>`).join(''));
}

onlineMode.start({
  startCursor() { builtFor = null; },                      // a clean board, without marks that fade in or out
  drawMove() { draw(); return 0; },
  showEnd,
  openNew: friend => openNewDialog('online', friend),
  nextSetup: ({ variant, first, human }) => ({ variant, first: rules.other(first), side: human }),       // the other player starts
  isFirst: ({ first, side }) => first === side,
  describeRules: ({ variant }) => t(variant),
  describeSaved,
  describeResult: ({ result, variant, reason }) => [t(variant), describeEnd(reason, result < 0)].filter(Boolean).join('. ')
});
useLanguage(draw);       // see language.js; every text is ready after this

// Normally the start screen, or straight into a game when the address says so
openAddress();
