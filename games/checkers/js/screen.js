/*
  1560 Games Checkers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.

  A square is a "cell" here: its place in the list position.board, see rules.js.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in game.js
let selected = 0;        // the cell of the chosen piece, or 0
let path = [];           // the jumps you already chose, in a capture that can go on in different ways
let cursor = 0;          // the cell for the keyboard
let hint = null;         // the suggested move, see rules.js
let notice = null;       // the key of a text that explains why a piece may not move
let busy = null;         // null, 'thinking' (the computer's move) or 'hint'
let questionNumber = 0;  // goes up when we stop waiting, so a late answer can be ignored

/* ---------- Pieces ---------- */

const pictureOf = (piece, extra = '') =>
  `<svg class="piece ${piece > 0 ? 'white' : 'black'} ${extra}" viewBox="0 0 40 40" aria-hidden="true"><use href="#${Math.abs(piece) === KING ? 'king' : 'man'}"/></svg>`;

// For example "White: king"
const nameOf = piece => t('pieceOf', { color: t(piece > 0 ? 'white' : 'black'), piece: t('piece' + Math.abs(piece)) });

// For example "International, 10×10" or "Russian, 8×8. Giveaway"
const nameOfRules = ({ rules, goal }) => t(rules) + (goal === 'normal' ? '' : '. ' + t(goal));

/* ---------- Building the board ---------- */

let buttons = new Map();   // from cell to its button. Only the dark squares have one.
let builtFor = '';         // the rules and the side at the bottom that the buttons are for
let bottom = WHITE;        // the side at the bottom of the screen

function buildBoard() {
  if (game.human) bottom = game.human;
  else bottom = settings.turnBoard && !result ? position.turn : WHITE;
  if (builtFor === game.rules + bottom) return;
  builtFor = game.rules + bottom;

  const { size, cells, rows, cols } = position.place;
  buttons = new Map();
  for (const cell of bottom === WHITE ? cells.slice(1) : cells.slice(1).reverse()) {
    const button = document.createElement('button');
    const row = rows[cell], col = cols[cell];
    // Black at the bottom: turn the board around
    button.style.gridArea = bottom === WHITE ? `${row + 1} / ${col + 1}` : `${size - row} / ${size - col}`;
    buttons.set(cell, button);
  }
  find('board').style.setProperty('--count', size);
  find('board').replaceChildren(...buttons.values());
}

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') return drawHome();

  find('game-title').textContent = (game.place && titleOf(game)) || t('gameName');
  find('rules-title').textContent = nameOfRules(game);
  buildBoard();
  // Two players with the phone between them: the black side faces the other player
  find('game').classList.toggle('turned', !game.human && !settings.turnBoard);

  // Halfway a capture the piece already stands further on, and the pieces it jumped over are fading
  const board = position.board.slice(), leaving = [];
  if (path.length) {
    leaving.push(...choices()[0].captured.slice(0, path.length));
    board[path.at(-1)] = board[selected];
    board[selected] = 0;
  }
  const standsOn = path.at(-1) ?? selected;
  const goals = selected ? goalCells() : [];
  const last = position.past.at(-1)?.move, lastCells = last ? [last.from, ...last.path, last.to] : [];
  const target = hint ? [hint.from, ...hint.path, hint.to] : [];
  const must = settings.showMoves && !selected && !hint && !busy && isHumanTurn() && mustCapture() ? options.map(move => move.from) : [];

  for (const [cell, button] of buttons) {
    const piece = board[cell], name = rules.squareName(position, cell);
    // Only replace a picture that changed. That is faster and keeps the others still.
    const picture = [piece, leaving.includes(cell), settings.showNumbers].join();
    if (button.dataset.picture !== picture) {
      button.dataset.picture = picture;
      button.innerHTML = (piece ? pictureOf(piece, leaving.includes(cell) ? 'leaving' : '') : '') +
        (settings.showNumbers ? `<i aria-hidden="true">${name}</i>` : '');
    }
    const isGoal = goals.includes(cell);
    // classList.toggle(name, yesOrNo) adds or removes a CSS class
    button.classList.toggle('selected', Boolean(selected) && cell === standsOn);
    button.classList.toggle('goal', settings.showMoves && isGoal);
    button.classList.toggle('last', lastCells.includes(cell));
    button.classList.toggle('target', target.includes(cell));
    button.classList.toggle('must', must.includes(cell));

    // For screen readers, and so that the Tab key stops at one square instead of all of them
    button.tabIndex = cell === cursor ? 0 : -1;
    let label = t('squareLabel', { square: name, content: piece ? nameOf(piece) : t('empty') });
    if (selected && cell === standsOn) label += ', ' + t('selected');
    if (settings.showMoves && isGoal) label += ', ' + t('canGoHere');
    if (must.includes(cell)) label += ', ' + t('canCapture');
    button.setAttribute('aria-label', label);
  }

  drawPlayer('player-bottom', bottom);
  drawPlayer('player-top', -bottom);
  drawMoveList();
  find('message').textContent = messageNow();

  const { place, offer } = game;                            // only online
  onlineScreen.drawButtons();
  find('accept-button').hidden = !place || Boolean(result) || offer !== -game.human;
  find('new-button').hidden = Boolean(place && !result);   // first finish this one, or give up
  find('undo-button').hidden = Boolean(place);
  find('undo-button').disabled = !canUndo();
  find('hint-button').hidden = !game.human || Boolean(place);   // no secret help against a friend
  find('hint-button').disabled = !isHumanTurn() || busy === 'hint';
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
}

function drawPlayer(id, side) {
  const [name, captured] = find(id).children, count = capturedBy(side);
  if (!game.human) name.textContent = t(side === WHITE ? 'white' : 'black');
  else if (side === game.human) name.textContent = t('you');
  else if (game.place) name.textContent = onlineMode.friendLabel();
  else name.textContent = t('computerLevel', { level: t(game.level) });
  captured.innerHTML = count ? pictureOf(-side) + `<span aria-label="${t('capturedCount', { n: count })}">${count}</span>` : '';
  find(id).classList.toggle('on-turn', !result && position.turn === side);
}

// "1. 32-28 19-23  2. 28×19", with the last move in the accent colour
function drawMoveList() {
  const names = moveNames(), list = find('move-list');
  list.innerHTML = names.map((name, i) => {
    const text = i === names.length - 1 ? `<b>${name}</b>` : name;
    return i % 2 === 0 ? `<li>${i / 2 + 1}. ${text} ` : `${text}</li>`;
  }).join('');
  list.scrollLeft = list.scrollWidth;
}

// The line below the board
function messageNow() {
  const problem = game.place && onlineMode.problem();
  if (problem) return problem;
  if (result) return endTitle();
  if (busy === 'hint') return t('searchingHint');
  if (hint) return t('tryMove', { move: rules.describeMove(position, hint) });
  if (notice) return t(notice);
  if (path.length) return t('goOnCapturing');
  if (game.human && !game.place && !isHumanTurn()) return t('thinking');
  const turn = game.place ? onlineMode.turnText() : t(game.human ? 'yourTurn' : position.turn === WHITE ? 'whiteTurn' : 'blackTurn');
  const now = isHumanTurn() && mustCapture() ? t('hasToCapture', { turn }) : turn;
  return game.offer ? t(game.offer === game.human ? 'youOffered' : 'friendOffered', { name: friendName(game), turn: now }) : now;
}

function endTitle() {
  if (game.place) return onlineMode.endTitle();
  const { winner } = result;
  if (!winner) return t('draw');
  if (game.human) return t(winner === game.human ? 'youWin' : 'computerWins');
  return t(winner === WHITE ? 'whiteWins' : 'blackWins');
}

// The start screen: one row per mode, with a play button that continues or starts.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  find('mode-list').innerHTML = Object.entries(MODES).map(([mode, { name, about }]) => {
    const saved = mode === 'online' ? null : readSavedGame(mode), goesOn = isUnfinished(saved);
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

const isUnfinished = saved => Boolean(saved) && !saved.ended && !rules.findEnd(playMoves(saved));

// Where you were, for example "International, 10×10. Medium, 12 moves played"
function describeSaved(saved) {
  const count = t('savedMoves', { n: countMoves(saved.moves) });
  return `${nameOfRules(saved)}. ${saved.level ? `${t(saved.level)}, ${count}` : count}`;
}

/* ---------- Showing a move ---------- */

const JUMP_TIME = 220;     // milliseconds for a step or one jump

// Lets the piece go from square to square, and the captured pieces disappear when it jumps over them.
// `from` is where the piece starts on the screen, and `steps` the cells it still has to visit.
// Returns how long it takes.
function showMove(from, steps, captured) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
  const middle = cell => {
    const box = buttons.get(cell).getBoundingClientRect();
    return [box.x, box.y];
  };
  const button = buttons.get(steps.at(-1)), [endX, endY] = middle(steps.at(-1)), duration = steps.length * JUMP_TIME;
  const frames = [from, ...steps].map(cell => {
    const [x, y] = middle(cell);
    return { translate: `${x - endX}px ${y - endY}px`, easing: 'ease-in-out' };
  });
  button.classList.add('moving');                          // above the squares it passes
  button.querySelector('.piece')?.animate(frames, { duration })
    .finished.catch(() => {}).then(() => button.classList.remove('moving'));

  captured.forEach(({ cell, piece }, i) => {
    const holder = document.createElement('template');
    holder.innerHTML = pictureOf(piece);
    const ghost = holder.content.firstChild;
    buttons.get(cell).append(ghost);
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: JUMP_TIME, delay: (i + .4) * JUMP_TIME, fill: 'both' })
      .finished.catch(() => {}).then(() => ghost.remove());
  });
  return duration;
}

// Draws the screen and shows the last move, of a friend online. Returns how long it takes.
function drawMove() {
  const { move, pieces } = position.past.at(-1);
  draw();
  return showMove(move.from, move.captured.length ? move.path : [move.to], move.captured.map((cell, i) => ({ cell, piece: pieces[i] }))) + 300;
}

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && isHumanTurn() && busy !== 'thinking';

// Forgets the choice, the hint, and an answer of the computer that we no longer need
function clearPlans() {
  selected = 0;
  path = [];
  hint = null;
  notice = null;
  if (busy) stopComputer();
  busy = null;
  questionNumber++;
}

// Every move goes through here, of a person and of the computer. `dropped`: the finger already
// brought the piece to its last square, so there is nothing left to show.
function play(move, dropped = false) {
  // What is left to show, when some of the jumps were already chosen
  const done = path.length, from = path.at(-1) ?? move.from;
  const steps = (move.captured.length ? move.path : [move.to]).slice(done);
  const captured = move.captured.slice(done).map(cell => ({ cell, piece: position.board[cell] }));
  clearPlans();
  const builtBefore = builtFor;
  playMove(rules.moveToText(position, move));
  cursor = move.to;
  draw();
  const time = steps.length && !dropped && builtFor === builtBefore ? showMove(from, steps, captured) : 0;
  if (result) showEndAfter(time + 300);
  else letComputerPlay(time);
}

// Does something after a while, unless the player did something else in the meantime
function later(action, milliseconds) {
  const myNumber = questionNumber;
  setTimeout(() => { if (myNumber === questionNumber && view !== 'home') action(); }, milliseconds);
}

const showEndAfter = milliseconds => later(showEnd, milliseconds);

// Asks the computer for a move. Returns null when nobody waits for the answer any more.
async function ask(what, settings, wait) {
  const myNumber = ++questionNumber;
  busy = what;
  draw();
  // Answers come at once at the easy levels. A short wait makes the move easier to follow.
  const [answer] = await Promise.all([askComputer(game, settings), new Promise(resolve => setTimeout(resolve, wait))]);
  if (myNumber !== questionNumber) return null;
  busy = null;
  return rules.textToMove(position, answer);
}

// Does nothing when it is a person's turn. `time`: how long the move before this is still moving.
async function letComputerPlay(time = 0) {
  if (!game.human || game.place || result || isHumanTurn()) return;
  const move = await ask('thinking', COMPUTER_LEVELS[game.level], time + 500);
  if (move) play(move);
}

// The first tap shows a good move, the second tap plays it.
async function askHint() {
  if (!canPlay() || busy) return;
  if (hint) return play(hint);
  clearPlans();
  const move = await ask('hint', { ...COMPUTER_LEVELS.expert, seconds: 1, vary: false }, 300);
  if (!move) return;
  hint = move;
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

/* ---------- Choosing a move ---------- */

// The moves that are still possible with the chosen piece and the jumps so far
const choices = () => options.filter(move => move.from === selected && path.every((cell, i) => move.path[i] === cell));

// The cell where a move goes next, one jump at a time
const nextCell = move => (move.captured.length ? move.path[path.length] : move.to);

// The moves that a tap on this cell can mean: first those whose next jump lands here, and otherwise
// those that end here. Then you can tap the last square of a long capture at once.
function movesTo(cell) {
  const moves = choices(), next = moves.filter(move => nextCell(move) === cell);
  if (next.length) return next;
  const ending = moves.filter(move => move.to === cell);
  return areSame(ending) ? ending : [];
}

// Is this one move, perhaps along different paths?
const areSame = moves => moves.every(move => rules.isSameMove(move, moves[0]));

function goalCells() {
  const moves = choices(), cells = new Set(moves.flatMap(move => [nextCell(move), move.to]));
  return [...cells].filter(cell => movesTo(cell).length);
}

// Moves the chosen piece to a cell, if that is allowed. Returns true when it is.
function goTo(cell, dropped) {
  const moves = movesTo(cell);
  if (!moves.length) return false;
  notice = null;
  if (areSame(moves)) {
    play(moves[0], dropped && moves[0].to === cell);
  } else {                                                 // there is a choice later on: one jump at a time
    const from = path.at(-1) ?? selected, victim = moves[0].captured[path.length];
    path.push(cell);
    cursor = cell;
    draw();
    if (!dropped) showMove(from, [cell], []);
    buttons.get(victim).querySelector('.piece')?.animate([{ opacity: 1 }, { opacity: .35 }], JUMP_TIME);
  }
  return true;
}

// A tap on a square: choose a piece, or move the chosen piece there
function tapCell(cell) {
  cursor = cell;
  if (!canPlay()) return;
  if (selected && goTo(cell)) return;
  if (busy === 'hint') clearPlans();
  const wasSelected = selected === cell && !path.length;
  selected = 0;
  path = [];
  hint = null;
  notice = null;
  if (position.board[cell] * position.turn > 0) {
    if (!options.some(move => move.from === cell)) notice = whyNot(cell);
    else if (!wasSelected) selected = cell;
  }
  draw();
}

// The key of the text that says why this piece may not move
function whyNot(cell) {
  if (mustCapture()) return position.rule.most ? 'mustMost' : 'mustFree';
  const { turn, runCell, runCount, rule, men } = position, own = rules.listOf(turn);
  const isResting = rule.kingRest && men[own] && runCell[own] === cell && runCount[own] >= rule.kingRest;
  return isResting ? 'kingRests' : 'isStuck';
}

/* ---------- Pop-ups ---------- */

let dialogMode;          // the mode the New game pop-up is open for

// Until the player chooses: 8x8 for players in English, and otherwise the 10x10 board of our own region.
// A phone in English in Belgium, the Netherlands or France also gets 10x10.
function usualRules() {
  const isNear = (navigator.languages ?? []).some(name => /-(BE|NL|FR|LU)$/i.test(name));
  return language === 'en' && !isNear ? 'english' : 'international';
}
const chosenRules = () => (RULE_NAMES.includes(settings.rules) ? settings.rules : usualRules());

const listRules = names => names.map(name => `<option value="${name}">${t(name)}</option>`).join('');

// `friend` is only for a new online game: the saved game with this friend
function openNewDialog(mode, friend) {
  const { levels } = MODES[mode], isOnline = mode === 'online', saved = isOnline ? null : readSavedGame(mode);   // online, a new game replaces nothing
  dialogMode = mode;
  find('new-warning').hidden = !isUnfinished(saved) || !saved.moves.length;
  find('computer-choices').hidden = !levels && !isOnline;
  onlineMode.drawNew(mode, friend);
  find('start-button').hidden = Boolean(levels);
  find('level-list').innerHTML = Object.keys(levels ?? {}).map(level =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(level + 'About')}</small></button>`).join('');
  find('rules-choice').innerHTML = listRules(RULE_NAMES);
  find('rules-choice').value = chosenRules();
  find('goal-choice').querySelector(`[value="${settings.goal}"]`).checked = true;
  find('color-choice').querySelector(`[value="${settings.color}"]`).checked = true;
  describeChoices();
  find('new-dialog').showModal();
  find('new-dialog').scrollTop = 0;
}

// The lines below the chosen rules and goal
function describeChoices() {
  const name = chosenRules();
  find('rules-about').textContent = t(name + 'About');
  find('goal-about').hidden = settings.goal === 'normal';
  find('goal-about').textContent = t(settings.goal + 'Goal');
  find('color-choice').querySelector('.who-starts').textContent = t(rules.RULES[name].first === WHITE ? 'whiteFirst' : 'blackFirst');
}

function startNew(mode, level = null) {
  clearPlans();
  startGame(mode, { rules: chosenRules(), goal: settings.goal, level, human: MODES[mode].levels ? pickSide() : 0 });
  startCursor();
  show(mode);
  letComputerPlay();
}

// The side you play, from your choice in the pop-up
function pickSide() {
  const color = settings.color === 'random' ? (Math.random() < .5 ? 'white' : 'black') : settings.color;
  return color === 'white' ? WHITE : BLACK;
}

function startCursor() {
  cursor = options[0]?.from ?? position.place.cells[1];
}

function showEnd() {
  if (document.querySelector('dialog[open]')) return;
  drawEnd();
  find('end-dialog').showModal();
  if (game.place) onlineScreen.sawEnd();
}

function drawEnd() {
  const { winner, reason } = result;
  const text = reason === 'resign' && winner === -game.human ? 'youGaveUp' : endText(reason, position.turn);   // the computer never gives up
  find('end-title').textContent = endTitle();
  find('end-text').textContent = t(text, { n: position.rule.kingMoves });
  find('end-score').textContent = game.place ? onlineScreen.score(game) : `${nameOfRules(game)}. ${scoreNow()}`;
  find('end-picture').innerHTML = pictureOf((winner || WHITE) * KING);
}

// For example "Easy: 3 won, 1 drawn, 2 lost", or the score between white and black. Only with these rules.
function scoreNow() {
  const { levels, friends } = makeStatistics({ rules: game.rules, goal: game.goal });
  if (!game.human) return t('scoreFriends', friends);
  return t('scoreLevel', { level: t(game.level), ...levels[game.level] });
}

// `name` is one of the rules, or 'all'
function drawStatistics(name) {
  const { played, total, levels, bestStreak, withoutHelp, online, friends } = makeStatistics(name === 'all' ? {} : { rules: name });
  const facts = [
    [t('played'), played],
    [t('wonPart'), played ? Math.round(total.won / played * 100) + '%' : '-'],
    [t('bestStreak'), bestStreak],
    [t('withoutHelp'), withoutHelp]
  ];
  find('facts').innerHTML = facts.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('');
  const cells = ({ won, drawn, lost }) => [won, drawn, lost].map(n => `<td>${n || '-'}</td>`).join('');
  find('level-results').innerHTML = Object.entries(levels)
    .map(([level, count]) => `<tr><th scope="row">${t(level)}</th>${cells(count)}</tr>`).join('');
  find('online-results').innerHTML = `<tr><th scope="row">${t('games')}</th>${cells(online)}</tr>`;
  find('friend-results').innerHTML = `<tr><th scope="row">${t('games')}</th>${cells(friends)}</tr>`;
}

function openStatistics() {
  find('statistics-choice').innerHTML = `<option value="all">${t('allRules')}</option>` + listRules(RULE_NAMES);
  drawStatistics('all');
  find('clear-button').textContent = t('clearStatistics');
  find('clear-button').hidden = !readStatistics().length;
  if (!find('statistics-dialog').open) find('statistics-dialog').showModal();
}

function openMenu() {
  const canEnd = !result && game.moves.length > 0, { place, offer, human } = game;
  find('turn-board-option').hidden = Boolean(game.human);
  // Two people at one phone agree on a draw. Online you can only offer it, or accept the offer.
  find('draw-button').hidden = !canEnd || (place ? offer === human : Boolean(human));
  find('draw-button').textContent = t(!place ? 'agreeDraw' : offer === -human ? 'acceptDraw' : 'offerDraw');
  find('resign-button').hidden = !canEnd || Boolean(place);     // online-mode.js has its own
  onlineMode.drawMenu();
  find('resign-button').textContent = t(game.human ? 'giveUp' : position.turn === WHITE ? 'whiteGivesUp' : 'blackGivesUp');
  drawRules();
  find('menu-dialog').showModal();
  find('menu-dialog').scrollTop = 0;
}

// How to play, only the parts that belong to the rules of this game
function drawRules() {
  const { flying, manBack, straight, most, crownInJump, kingRest, first } = position.rule;
  const parts = [
    game.goal + 'Goal',
    'howTap',
    first === WHITE ? 'whiteFirst' : 'blackFirst',
    'howMan',
    game.goal !== 'firstKing' && (flying ? 'howKingFar' : 'howKingShort'),
    'howCapture',
    straight ? 'howStraight' : manBack ? 'howBackward' : 'howForward',
    { count: 'howCount', value: 'howValue' }[most] ?? 'howFree',
    manBack && (crownInJump ? 'howCrownGoesOn' : 'howCrownAtEnd'),
    kingRest > 0 && 'howKingRest'
  ];
  find('how-title').textContent = nameOfRules(game);
  find('how-list').innerHTML = parts.filter(Boolean).map(key => `<li>${t(key)}</li>`).join('');
}

// For buttons that cannot be undone: they ask for a second tap.
function connectTwoTaps(id, question, action) {
  find(id).addEventListener('click', () => {
    const button = find(id);
    if (button.textContent !== t(question)) { button.textContent = t(question); return; }
    action();
  });
}

function stopGame(winner, reason) {
  find('menu-dialog').close();
  clearPlans();
  endGame(winner, reason);
  draw();
  if (result) showEnd();                                   // online it may be only an offer
}
connectTwoTaps('resign-button', 'tapAgain', () => stopGame(game.human ? -game.human : -position.turn, 'resign'));
connectTwoTaps('draw-button', 'tapAgain', () => stopGame(0, 'agreed'));
connectTwoTaps('clear-button', 'tapAgainClear', () => { clearStatistics(); openStatistics(); });

/* ---------- Going from screen to screen ----------
   show() and openAddress() are in online-mode.js, because the address can also be that of an online game. */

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

/* ---------- Taps and drags on the board ---------- */

let drag = null;         // { x, y, moved } while a finger or the mouse holds the chosen piece
let ignoreClick = false; // the end of a drag must not count as a tap

// Which cell does the player mean with this point of the screen? Returns 0 if it is outside the board.
// On a phone the squares of a 10x10 board are smaller than a fingertip. So a tap on a light square
// or an empty dark one counts for the nearest square that is useful now, if that is close enough.
function cellAt(x, y) {
  const box = find('board').getBoundingClientRect(), { size, cells, rows, cols } = position.place;
  let col = (x - box.left) / box.width * size, row = (y - box.top) / box.height * size;
  if (row < 0 || row >= size || col < 0 || col >= size) return 0;
  if (bottom === BLACK) { col = size - col; row = size - row; }
  const useful = new Set(canPlay() ? [...(selected ? goalCells() : []), ...options.map(move => move.from)] : []);
  const hit = cells.slice(1).find(cell => rows[cell] === Math.floor(row) && cols[cell] === Math.floor(col)) ?? 0;
  if (useful.has(hit) || position.board[hit] * position.turn > 0) return hit;
  let nearest = hit, distance = .85;                       // in squares, from the middle of a square
  for (const cell of useful) {
    const away = Math.hypot(rows[cell] + .5 - row, cols[cell] + .5 - col);
    if (away < distance) { nearest = cell; distance = away; }
  }
  return nearest;
}

find('board').addEventListener('pointerdown', event => {
  ignoreClick = false;
  if (!event.isPrimary || event.button !== 0 || !canPlay()) return;
  const cell = cellAt(event.clientX, event.clientY);
  const isHeld = path.length ? cell === path.at(-1) : options.some(move => move.from === cell);
  if (isHeld) drag = { cell, x: event.clientX, y: event.clientY, moved: false };
});

window.addEventListener('pointermove', event => {
  if (!drag || !event.isPrimary) return;
  const right = event.clientX - drag.x, down = event.clientY - drag.y;
  if (!canPlay()) { drag = null; return; }                  // a friend online gave up
  if (!drag.moved) {
    if (Math.hypot(right, down) < 8) return;               // a finger is never completely still
    drag.moved = true;
    if (!path.length) {
      clearPlans();
      selected = drag.cell;                                // shows where it can go
    }
    draw();
    buttons.get(drag.cell).classList.add('dragged');
  }
  const piece = buttons.get(drag.cell).querySelector('.piece');
  if (piece) piece.style.translate = `${right}px ${down}px`;
});

function endDrag(event) {
  if (!drag) return;
  const { cell, moved } = drag, button = buttons.get(cell);
  drag = null;
  button?.classList.remove('dragged');
  button?.querySelector('.piece')?.style.removeProperty('translate');
  if (!moved) return;                                      // it was a tap: the click below handles it
  ignoreClick = true;
  const to = event.type === 'pointerup' ? cellAt(event.clientX, event.clientY) : 0;
  if (!to || !selected || !goTo(to, true)) draw();
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
// Without this, Chrome on Android ignores the first tap after a quick swipe
find('board').addEventListener('touchmove', event => event.preventDefault(), { passive: false });

// A click also comes from the Enter key, the space bar and screen readers. Those have no place on
// the screen (detail is 0), but they do have a button.
find('board').addEventListener('click', event => {
  const pressed = [...buttons].find(([, button]) => button === event.target.closest('button'));
  const cell = event.detail ? cellAt(event.clientX, event.clientY) : pressed?.[0];
  if (cell && !ignoreClick) tapCell(cell);
  ignoreClick = false;
});

/* ---------- Buttons ---------- */

find('undo-button').addEventListener('click', undoMove);
find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', () => openNewDialog(game.mode, game));
find('accept-button').addEventListener('click', () => stopGame(0, 'agreed'));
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
  if (mode === 'online') onlineScreen.openList();
  else if (button.dataset.play && isUnfinished(readSavedGame(mode))) continueGame(mode);
  else openNewDialog(mode);
});

// The rules, the goal and your colour are remembered for the next game
for (const name of ['rules', 'goal', 'color']) {
  find(name + '-choice').addEventListener('change', event => {
    settings[name] = event.target.value;
    save(SETTINGS_KEY, settings);
    describeChoices();
  });
}
find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  startNew(dialogMode, button.dataset.level);
});
find('start-button').addEventListener('click', () => {
  if (dialogMode === 'online') return onlineMode.startRound({ rules: chosenRules(), goal: settings.goal, side: pickSide() });
  find('new-dialog').close();
  startNew(dialogMode);
});
find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (game.place) find('rematch-button').click();
  else openNewDialog(game.mode);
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
connectOption('show-numbers', 'showNumbers');
connectOption('turn-board', 'turnBoard');

// When the player switches to another app: save, because Android may close us after that.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && view !== 'home') saveGame();
});

/* ---------- Keyboard, for playing on a computer ----------
   The arrow keys walk over the dark squares, Enter or the space bar is a tap. */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || view === 'home') return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    return undoMove();
  }
  if (event.key === 'Escape' && selected) { selected = 0; path = []; return draw(); }
  const { size, cells, numbers } = position.place;
  const step = { ArrowUp: -size / 2, ArrowDown: size / 2, ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step || document.activeElement === find('move-list')) return;   // there the arrows scroll
  event.preventDefault();                                  // stops the page from scrolling
  const next = cells[numbers[cursor] + step * bottom];
  if (!next) return;
  cursor = next;
  draw();
  buttons.get(cursor).focus();
});

/* ---------- Start ---------- */

find('goal-choice').insertAdjacentHTML('beforeend', rules.GOALS.map(goal =>
  `<label><input type="radio" name="goal" value="${goal}"><span data-text="${goal}"></span></label>`).join(''));

onlineMode.start({
  startCursor, drawMove, drawEnd,
  showEnd: showEndAfter,
  openNew: friend => openNewDialog('online', friend),
  nextSetup: ({ rules, goal, human }) => ({ rules, goal, side: -human }),
  isFirst: ({ rules: name, side }) => rules.RULES[name].first === side,
  describeRules: nameOfRules,
  describeSaved,
  describeResult({ result, reason, text, ...chosen }) {
    const how = reason === 'resign' ? onlineMode.gaveUpText(result < 0) : t(text, { n: rules.RULES[chosen.rules].kingMoves });
    return `${nameOfRules(chosen)}. ${how}`;
  }
});
useLanguage(draw);

// Normally the start screen, or straight into a game when the address says so
openAddress();
