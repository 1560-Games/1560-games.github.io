/*
  1560 Games Chess, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: everything you see and touch.
  The pattern is always the same: a tap calls a function in game.js,
  then draw() brings the whole screen up to date. So there is one place
  that decides how the screen looks.
*/

const find = id => document.getElementById(id);

let view = 'home';       // 'home' or the name of a mode, see MODES in game.js
let selected = -1;       // the square of the chosen piece, or -1
let cursor = 60;         // the square for the keyboard
let hint = null;         // the suggested move as text, such as 'g1f3'
let busy = null;         // null, 'thinking' (the computer's move) or 'hint'
let questionNumber = 0;  // goes up when we stop waiting, so a late answer can be ignored

/* ---------- Pieces ---------- */

// The name of a drawing in pieces.js: 5 -> 'wQ', -5 -> 'bQ'
const drawingOf = piece => (piece > 0 ? 'w' : 'b') + ' PNBRQK'[Math.abs(piece)];
const pictureOf = piece =>
  `<svg class="piece ${piece > 0 ? 'white' : 'black'}" viewBox="0 0 45 45" aria-hidden="true">${PIECE_DRAWINGS[drawingOf(piece)]}</svg>`;

// For example "White: queen"
const nameOf = piece => t('pieceOf', { color: t(piece > 0 ? 'white' : 'black'), piece: t('piece' + Math.abs(piece)) });

/* ---------- Building the board ---------- */

// 64 buttons. cells[0] is always a8, also when the board is turned around.
const cells = Array.from({ length: 64 }, (_, square) => {
  const button = document.createElement('button');
  const isLight = (rules.rowOf(square) + rules.colOf(square)) % 2 === 0;
  button.className = isLight ? 'light-square' : 'dark-square';
  return button;
});
let builtFor = 0;        // the side at the bottom, for which the buttons are in order now

function buildBoard(bottom) {
  if (builtFor === bottom) return;
  builtFor = bottom;
  const inOrder = bottom === WHITE ? cells : cells.toReversed();
  find('board').replaceChildren(...inOrder);
  // The numbers go along the left side and the letters along the bottom
  inOrder.forEach((button, place) => {
    const [letter, number] = rules.squareName(cells.indexOf(button));
    if (place % 8 === 0) button.dataset.row = number;
    else delete button.dataset.row;
    button.dataset.letter = place >= 56 ? letter : '';
    button.dataset.picture = '-';                          // makes draw() fill it again
  });
}

// Which side is at the bottom of the screen?
function bottomSide() {
  if (game.human) return game.human;
  return settings.turnBoard && !result ? position.turn : WHITE;
}

/* ---------- Drawing ---------- */

function draw() {
  find('home').hidden = view !== 'home';
  find('game').hidden = view === 'home';
  if (view === 'home') {
    drawHome();
    if (find('online-dialog').open) drawOnlineList();
    return;
  }

  // The other rules online have their own title
  find('mode-title').textContent = game.title || t(game.variant && game.variant !== 'friend' ? game.variant : MODES[view].name);
  const bottom = bottomSide();
  buildBoard(bottom);
  // Two players with the phone between them: the black pieces face the other player
  find('game').classList.toggle('turned', !game.human && !settings.turnBoard);

  const goals = selected >= 0 ? movesFrom(selected).map(rules.toOf) : [];
  const last = game.moves.length ? squaresOf(game.moves.at(-1)) : [];
  const target = hint ? squaresOf(hint) : [];
  const inCheck = rules.isCheck(position) ? position.kings[rules.listOf(position.turn)] : -1;

  cells.forEach((button, square) => {
    const piece = position.board[square], letter = button.dataset.letter;
    const picture = (piece ? pictureOf(piece) : '') + (letter ? `<i aria-hidden="true">${letter}</i>` : '');
    // Only replace a picture that changed. That is faster and keeps the others still.
    if (button.dataset.picture !== String(piece)) {
      button.dataset.picture = piece;
      button.innerHTML = picture;
    }
    const isGoal = goals.includes(square);
    // classList.toggle(name, yesOrNo) adds or removes a CSS class
    button.classList.toggle('selected', square === selected);
    button.classList.toggle('goal', settings.showMoves && isGoal);
    button.classList.toggle('full', piece !== 0);
    button.classList.toggle('last', last.includes(square));
    button.classList.toggle('target', target.includes(square));
    button.classList.toggle('check', square === inCheck);

    // For screen readers, and so that the Tab key stops at one square instead of all 64
    button.tabIndex = square === cursor ? 0 : -1;
    let label = t('squareLabel', { square: rules.squareName(square), content: piece ? nameOf(piece) : t('empty') });
    if (square === selected) label += ', ' + t('selected');
    if (settings.showMoves && isGoal) label += ', ' + t('canGoHere');
    button.setAttribute('aria-label', label);
  });

  drawPlayer('player-bottom', bottom);
  drawPlayer('player-top', -bottom);
  drawMoveList();
  find('message').textContent = messageNow();

  const { place, offer } = game;                            // only online
  find('invite-button').hidden = !place || place.full || Boolean(result) || online.status.gone;
  find('notify-button').hidden = !place || Boolean(result) || !onlinePush.canUse || onlinePush.isOn;
  find('accept-button').hidden = !place || Boolean(result) || offer !== -game.human;
  find('rematch-button').hidden = !place || !result;
  find('undo-button').hidden = Boolean(game.clock || place);   // with a clock it is a serious game: no undo, no hints
  find('undo-button').disabled = !canUndo();
  find('hint-button').hidden = !game.human || Boolean(game.clock || place);   // and no secret help against a friend
  find('hint-button').disabled = !isHumanTurn() || busy === 'hint';
  find('hint-button').setAttribute('aria-pressed', Boolean(hint));
  find('hint-text').textContent = t(hint ? 'doIt' : 'hint');
}

// The two squares of a move as text: 'e2e4' -> [52, 36]
const squaresOf = text => [text.slice(0, 2), text.slice(2, 4)].map(name => cells.findIndex((_, square) => rules.squareName(square) === name));

function drawPlayer(id, side) {
  const [name, captured, ahead, clock] = find(id).children;
  if (!game.human) name.textContent = t(side === WHITE ? 'white' : 'black');
  else if (side === game.human) name.textContent = t('you');
  else if (game.place) name.textContent = online.status.here ? t('onlineHere', { name: friendName(game) }) : friendName(game);
  else name.textContent = MODES[game.mode].practice ? t('againstComputer') : t('computerLevel', { level: t(game.level) });
  captured.innerHTML = capturedBy(side).map(kind => pictureOf(kind * -side)).join('');
  const points = pointsAhead(side);
  ahead.textContent = points > 0 && !position.losing ? `+${points}` : '';
  find(id).classList.toggle('on-turn', !result && position.turn === side);
  clock.hidden = !game.clock;
  if (game.clock) drawClock(clock, side);
}

// 184000 -> "3:04". The last ten seconds also show tenths: "0:07.3"
function formatClock(milliseconds) {
  const tenths = Math.ceil(milliseconds / 100), seconds = milliseconds < 10000 ? tenths / 10 : Math.ceil(milliseconds / 1000);
  const rest = (seconds % 60).toFixed(milliseconds < 10000 ? 1 : 0);
  return `${Math.floor(seconds / 60)}:${rest.padStart(milliseconds < 10000 ? 4 : 2, '0')}`;
}

function drawClock(element, side) {
  const left = game.left[rules.listOf(side)];
  element.textContent = formatClock(left);
  element.classList.toggle('hurry', left < 20000);
}

// "1. e4 e5  2. Nf3", with the last move in the accent colour
function drawMoveList() {
  const names = moveNames(t('pieceLetters')), list = find('move-list');
  list.innerHTML = names.map((name, i) => {
    const text = i === names.length - 1 ? `<b>${name}</b>` : name;
    return i % 2 === 0 ? `<li>${i / 2 + 1}. ${text} ` : `${text}</li>`;
  }).join('');
  list.scrollLeft = list.scrollWidth;
}

// The line below the board
function messageNow() {
  if (game.place) return onlineMessage();
  if (result) return endTitle();
  if (game.clock && !game.moves.length && isHumanTurn()) return t('clockStarts');
  if (busy === 'hint') return t('searchingHint');
  if (hint) return t('tryMove', { move: rules.describeMove(position, rules.textToMove(position, hint), t('pieceLetters')) });
  if (!game.human) return turnMessage(t(position.turn === WHITE ? 'whiteTurn' : 'blackTurn'));
  return turnMessage(t(isHumanTurn() ? 'yourTurn' : 'thinking'));
}

function turnMessage(turn) {
  if (mustCapture()) return t('mustCapture', { turn });
  return rules.isCheck(position) ? t('check', { turn }) : turn;
}

// The same line in an online game. Problems with the connection come first.
function onlineMessage() {
  const { place, offer, next, human } = game, name = friendName(game);
  if (result) return next && next.seat !== place.seat ? t('onlineAgain', { name }) : endTitle();
  if (online.status.gone) return t('onlineGone');
  if (online.status.lost) return t(place.queue.length ? 'onlineUnsent' : 'onlineLost');
  if (!place.full && !isHumanTurn()) return t('onlineWaiting');
  const turn = turnMessage(isHumanTurn() ? t('yourTurn') : t('onlineTurnFriend', { name }));
  if (!offer) return turn;
  return t(offer === human ? 'youOffered' : 'friendOffered', { name, turn });
}

// Antichess: is a capture the only thing you may do?
const mustCapture = () => position.losing && isHumanTurn() && rules.isCapture(position, rules.legalMoves(position)[0]);

function endTitle() {
  const { winner } = result;
  if (!winner) return t('draw');
  if (game.place && winner !== game.human) return t('onlineWins', { name: friendName(game) });
  if (game.human) return t(winner === game.human ? 'youWin' : 'computerWins');
  return t(winner === WHITE ? 'whiteWins' : 'blackWins');
}

// The start screen: one row per mode, with a play button that continues or starts.
// The variants get the same rows in a pop-up, so that the start screen stays short.
// "New" is only there when a saved game would be replaced.
function drawHome() {
  const rows = modes => modes.map(mode => {
    const { name, about, online } = MODES[mode];
    const saved = online ? null : readSavedGame(mode), goesOn = isUnfinished(saved);
    const label = { name: t(name) };
    return `<li class="mode">
      <div><h2>${t(name)}</h2><p>${goesOn ? describeSaved(saved) : online ? describeOnline() : t(about)}</p></div>
      ${goesOn ? `<button class="new" data-new="${mode}" aria-label="${t('newGameIn', label)}">${t('new')}</button>` : ''}
      <button class="play" data-play="${mode}" aria-label="${t(goesOn ? 'continueMode' : 'playMode', label)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
      </button>
    </li>`;
  }).join('');

  const variants = Object.keys(MODES).filter(mode => MODES[mode].variant);
  find('mode-list').innerHTML = rows(Object.keys(MODES).filter(mode => !MODES[mode].variant));
  find('variant-list').innerHTML = rows(variants);
  find('variants-text').textContent = variants.map(mode => t(MODES[mode].name)).join(', ');
}

const isUnfinished = saved => Boolean(saved) && !saved.ended && !rules.findEnd(playMoves(saved));

// Where you were, for example "Medium, 12 moves played". Two moves on the board count as one, as in chess books.
function describeSaved({ level, moves }) {
  const count = t('savedMoves', { n: countMoves(moves) });
  return level ? `${t(level)}, ${count}` : count;
}

// Lets a piece slide from its old square to the new one.
function slide(text) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [from, to] = squaresOf(text).map(square => cells[square]);
  const piece = to.querySelector('.piece'), start = from.getBoundingClientRect(), end = to.getBoundingClientRect();
  to.style.zIndex = 2;                                     // above the squares it passes
  piece?.animate([{ translate: `${start.x - end.x}px ${start.y - end.y}px` }, { translate: '0 0' }], { duration: 200, easing: 'ease-out' })
    .finished.catch(() => {}).then(() => { to.style.zIndex = ''; });
}

/* ---------- Actions ---------- */

const canPlay = () => view !== 'home' && isHumanTurn();

// Forgets the choice, the hint, and an answer of the computer that we no longer need
function clearPlans() {
  selected = -1;
  hint = null;
  if (busy) stopComputer();
  busy = null;
  questionNumber++;
}

// Every move goes through here, of a person and of the computer.
function play(text, animate = true) {
  updateClock();
  if (result) return;                                      // the time was up just before this move
  clearPlans();
  const sideBefore = builtFor;
  playMove(text);
  cursor = squaresOf(text)[1];
  draw();
  if (animate && builtFor === sideBefore) slide(text);
  warnCheck();
  if (result) showEnd();
  else letComputerPlay();
}

// Somebody attacks the king of the player who is to move: a red flash, and a buzz on phones that can.
function warnCheck() {
  if (!settings.warnCheck || !isHumanTurn() || !rules.isCheck(position)) return;
  navigator.vibrate?.([250, 100, 250, 100, 500]);
  const flash = document.createElement('div');
  flash.className = 'check-flash';
  flash.addEventListener('animationend', () => flash.remove());
  document.body.append(flash);
}

// Asks the computer for a move. Returns null when nobody waits for the answer any more.
async function ask(what, settings, wait = 600) {
  const myNumber = ++questionNumber;
  busy = what;
  draw();
  // Answers come at once at the easy levels. A short wait makes the move easier to follow.
  const [answer] = await Promise.all([askComputer({ start: game.start, losing: position.losing, moves: game.moves }, settings), new Promise(resolve => setTimeout(resolve, wait))]);
  if (myNumber !== questionNumber) return null;
  busy = null;
  return answer;
}

// Does nothing when it is a person's turn.
async function letComputerPlay() {
  if (!game.human || game.place || result || isHumanTurn()) return;
  const settings = { ...MODES[game.mode].levels[game.level] };
  let wait = 600;
  if (game.clock) {
    // Spread the time over the moves to come, and play fast when there is little left
    const left = game.left[rules.listOf(position.turn)] / 1000;
    settings.seconds = Math.min(settings.seconds, left / 30);
    wait = Math.min(wait, left * 1000 / 40);
  }
  const answer = await ask('thinking', settings, wait);
  if (answer) play(answer);
}

// The first tap shows a good move, the second tap plays it.
async function askHint() {
  if (!canPlay() || busy || game.clock) return;
  if (hint) return play(hint);
  selected = -1;
  const answer = await ask('hint', { ...COMPUTER_LEVELS.expert, seconds: 1, vary: false });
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

// Plays the move between two squares, if it is allowed. Returns true when it is.
function tryToMove(from, to, animate) {
  const moves = movesFrom(from).filter(move => rules.toOf(move) === to);
  if (!moves.length) return false;
  if (moves.length > 1) askPromotion(moves, animate);      // a pawn at the other side: four possible moves
  else play(rules.moveToText(moves[0]), animate);
  return true;
}

function askPromotion(moves, animate) {
  find('promote-list').innerHTML = moves.map(move => {
    const kind = rules.becomesOf(move);
    return `<button data-move="${rules.moveToText(move)}">${pictureOf(kind * position.turn)}${t('piece' + kind)}</button>`;
  }).join('');
  find('promote-list').dataset.animate = animate ? 'yes' : '';
  find('promote-dialog').showModal();
}

// A tap on a square: choose a piece, or move the chosen piece there
function tapSquare(square) {
  cursor = square;
  if (!canPlay()) return;
  if (selected >= 0 && selected !== square && tryToMove(selected, square, true)) return;
  const isOwn = position.board[square] * position.turn > 0;
  if (busy === 'hint') clearPlans();
  hint = null;
  selected = isOwn && selected !== square ? square : -1;
  draw();
}

/* ---------- The clock ----------
   It runs while you can see the game. It stands still when a menu is open, on the start screen,
   and when you switch to another app. */

let lastLook = performance.now();                          // when we last looked at the clock

function updateClock() {
  const now = performance.now(), passed = now - lastLook;
  lastLook = now;
  if (view === 'home' || !game.clock || result || document.hidden) return;
  if (document.querySelector('dialog[open]:not(#promote-dialog)')) return;
  spendTime(passed);
  if (result) finish();
  else for (const [id, side] of [['player-bottom', builtFor], ['player-top', -builtFor]]) drawClock(find(id).lastElementChild, side);
}
setInterval(updateClock, 100);

// When the player switches to another app: save, because Android may close us after that.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && view !== 'home') saveGame();
  lastLook = performance.now();                            // the time away does not count
});

// The game stopped without a move: the time was up, or somebody gave up.
function finish() {
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  letGo();
  clearPlans();
  draw();
  if (result) showEnd();
}

/* ---------- Pop-ups ---------- */

let dialogMode;          // the mode the New game pop-up is open for

function openNewDialog(mode) {
  const { name, levels, variant, practice, online } = MODES[mode];
  dialogMode = mode;
  find('new-title').textContent = variant ? t('newGameIn', { name: t(name) }) : t('newGame');
  // There is no clock online: your friend may answer tomorrow
  for (const id of ['clock-choice', 'clock-about']) find(id).hidden = Boolean(practice || online);
  find('color-choice').hidden = Boolean(practice);
  find('variant-choice').hidden = !online;
  const saved = online ? null : readSavedGame(mode);        // online, a new game replaces nothing
  find('new-warning').hidden = !isUnfinished(saved) || !saved.moves.length;
  find('computer-choices').hidden = !levels && !online;
  find('new-problem').hidden = true;
  find('start-button').hidden = Boolean(levels);
  find('start-button').disabled = false;
  find('start-button').textContent = t('start');
  find('level-list').innerHTML = Object.keys(levels ?? {}).map(level =>
    `<button data-level="${level}"><b>${t(level)}</b><small>${t(level + 'About')}</small></button>`).join('');
  find('color-choice').querySelector(`[value="${settings.color}"]`).checked = true;
  find('clock-choice').querySelector(`[value="${settings.clock}"]`).checked = true;
  find('new-dialog').showModal();
}

function startNew(mode, level) {
  const { levels, practice } = MODES[mode];
  const clock = practice || settings.clock === 'none' ? null : settings.clock;
  clearPlans();
  if (practice) startGame(mode, level, WHITE);
  else if (levels) startGame(mode, level, pickColor(), clock);
  else startGame(mode, null, 0, clock);
  cursor = game.human === BLACK ? 4 : 60;
  show(mode);
  letComputerPlay();
}

// The side you play, from your choice in the pop-up
function pickColor() {
  const color = settings.color === 'random' ? pickFrom(['white', 'black']) : settings.color;
  return color === 'white' ? WHITE : BLACK;
}

function showEnd() {
  const { winner, reason } = result;
  const gaveUp = reason === 'resign' && winner === -game.human;
  find('end-title').textContent = endTitle();
  find('end-text').textContent = t(gaveUp ? 'youGaveUp' : reason, { n: countMoves(game.moves) });
  const { variant } = rulesOf(game);                               // variants are not in the statistics
  find('end-score').hidden = Boolean(variant);
  if (!variant) find('end-score').textContent = scoreNow();
  // The rating only changes after a game against the computer without help
  const estimate = estimateRating();
  find('end-rating').hidden = game.mode !== 'computer' || game.help || !estimate.rating;
  find('end-rating').textContent = t('ratingNow', { rating: describeRating(estimate) });
  find('end-picture').innerHTML = pictureOf((winner || WHITE) * rules.KING);
  find('end-dialog').showModal();
}

// For example "Easy: 3 won, 1 drawn, 2 lost", or the score between white and black
function scoreNow() {
  const { levels, online, friends } = makeStatistics();
  if (!game.human) return t('scoreFriends', friends);
  if (game.place) return t('scoreLevel', { level: t('online'), ...online });
  return t('scoreLevel', { level: t(game.level), ...levels[game.level] });
}

// The statistics. `clock` is which games to show: 'all', 'with' or 'without'.
function drawStatistics(clock) {
  const { played, total, levels, streak, bestStreak, withoutHelp, fastest, online, friends } = makeStatistics(clock);
  const facts = [
    [t('played'), played],
    [t('wonPart'), played ? Math.round(total.won / played * 100) + '%' : '-'],
    [t('streak'), streak],
    [t('bestStreak'), bestStreak],
    [t('withoutHelp'), withoutHelp],
    [t('fastest'), fastest ?? '-']
  ];
  find('facts').innerHTML = facts.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('');
  const cells = ({ won, drawn, lost }) => [won, drawn, lost].map(n => `<td>${n || '-'}</td>`).join('');
  find('level-results').innerHTML = Object.entries(levels)
    .map(([level, count]) => `<tr><th scope="row">${t(level)}</th>${cells(count)}</tr>`).join('');
  find('online-results').innerHTML = `<tr><th scope="row">${t('games')}</th>${cells(online)}</tr>`;
  find('friend-results').innerHTML = `<tr><th scope="row">${t('games')}</th>${cells(friends)}</tr>`;
}

// For example "1312 (+12)"
const describeRating = ({ rating, change }) => rating + (change ? ` (${change > 0 ? '+' : '−'}${Math.abs(change)})` : '');

function openStatistics() {
  const estimate = estimateRating();
  find('rating').textContent = estimate.rating ? describeRating(estimate) : '-';
  find('rating-text').textContent = estimate.rating ? t('ratingAbout') : t('ratingMissing', { n: estimate.missing });
  find('statistics-choice').querySelector('[value="all"]').checked = true;
  drawStatistics('all');
  find('clear-button').textContent = t('clearStatistics');
  find('clear-button').hidden = !readStatistics().length;
  find('statistics-dialog').showModal();
}

function openMenu() {
  const canEnd = !result && game.moves.length > 0;
  find('turn-board-option').hidden = Boolean(game.human);
  const { place, offer } = game;
  find('draw-button').hidden = !canEnd || (place ? offer === game.human : Boolean(game.human));
  find('resign-button').hidden = !canEnd;
  find('draw-button').textContent = drawWords();
  find('names-button').hidden = !place;
  find('promise').textContent = t(place ? 'onlinePromise' : 'promise');
  find('resign-button').textContent = t(game.human ? 'giveUp' : position.turn === WHITE ? 'whiteGivesUp' : 'blackGivesUp');
  // Only the rules that count for this game
  const { variant, practice, losing, makeStart } = rulesOf(game);
  const counts = {
    goal: !practice && !losing, shuffled: makeStart === shuffledStart, antichess: losing, ending: practice,
    castling: !variant, passant: !practice, clock: !practice && !place, variant
  };
  for (const [rule, shown] of Object.entries(counts)) find('rules-' + rule).hidden = !shown;
  if (practice) find('rules-ending').textContent = t(game.level + 'Rule');
  find('menu-dialog').showModal();
}

// Two people at one phone agree on a draw. Online you can only offer it, or accept the offer.
function drawWords() {
  if (!game.place) return t('agreeDraw');
  return t(game.offer === -game.human ? 'acceptDraw' : 'offerDraw');
}

// For buttons that cannot be undone: they ask for a second tap.
function connectTwoTaps(id, question, action) {
  find(id).addEventListener('click', () => {
    const button = find(id);
    if (button.textContent !== t(question)) { button.textContent = t(question); return; }
    action();
  });
}
connectTwoTaps('resign-button', 'tapAgain', () => { endGame(game.human ? -game.human : -position.turn, 'resign'); finish(); });
connectTwoTaps('draw-button', 'tapAgain', () => { endGame(0, 'agreed'); finish(); });   // online this may also be only an offer
connectTwoTaps('clear-button', 'tapAgainClear', () => { clearStatistics(); openStatistics(); });

/* ---------- Going from screen to screen ----------
   The part of the address after # holds the screen, for example index.html#friend.
   That makes the Back button of the phone go to the start screen instead of
   closing the game. */

let openedFromHome = false; // is there a start screen behind us in the browser's history?

// What stands after the # for the screen that is open now. An online game has its own address, which is
// also the invitation for the friend.
const placeInAddress = name => (name === 'home' ? '' : name === 'online' ? `online-${game.place.table}` : name);

function show(name) {
  const place = placeInAddress(name), hash = place && '#' + place;
  if (name !== 'online') online.leave();
  if (view === name && name === 'online' && location.hash !== hash) location.replace(hash);    // from one online game to the next
  if (view !== name) {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    if (name === 'home') { clearPlans(); saveGame(); }      // saveGame also keeps the clock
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
  if (name === 'home') refreshOnline();
}

// Opens the saved game of a mode.
function continueGame(mode) {
  const saved = readSavedGame(mode);
  if (!saved) return show('home');
  clearPlans();
  openGame(saved);
  show(mode);
  letComputerPlay();
}

// The browser calls this after Back or Forward.
window.addEventListener('hashchange', () => {
  if (location.hash.slice(1) === placeInAddress(view)) return; // we did this ourselves
  openAddress();
});

// Opens the screen that the address asks for. Normally that is the start screen.
function openAddress() {
  const name = location.hash.slice(1), table = invitedTable();
  if (table) openTable(table);
  else if (name === 'online') { show('home'); openOnline(); }  // a shortcut on the home screen can ask for this
  else if (isMode(name)) continueGame(name);
  else show('home');
}

/* ---------- Online games ----------
   The conversation with the server is in online.js, what the lines mean in game.js. */

const friendName = saved => saved.friend || t('onlineFriend');

// Opens one of our own online games, and stays connected until you leave it
function continueOnline(saved) {
  if (view !== 'home') saveGame();
  clearPlans();
  openGame(saved);
  cursor = game.human === BLACK ? 4 : 60;
  online.connect(game.place, hearNews, noteOnline);
  show('online');
  warnCheck();
  prepareNews(game);
  onlinePush.clear(game.place.table);
}

// Something changed: a move of the friend, an offer, or the connection itself
function hearNews() {
  const before = game.moves.join(), count = game.moves.length, wasOver = Boolean(result);
  replayOnline();
  const isMoved = game.moves.join() !== before;
  if (!wasOver && result) { slideLast(isMoved, count); return finish(); }
  if (isMoved) { letGo(); clearPlans(); }
  draw();
  slideLast(isMoved, count);
  if (isMoved) warnCheck();
}

// Shows the move that just came in, if it was only one
function slideLast(isMoved, countBefore) {
  if (!isMoved || game.moves.length !== countBefore + 1) return;
  draw();
  slide(game.moves.at(-1));
}

// The table from a link: our own game, or an invitation
function openTable(table) {
  const saved = readOnlineGame(table);
  if (saved) return continueOnline(saved);
  if (view !== 'home') {                                   // the link was opened while another game was on the screen
    clearPlans();
    saveGame();
    online.leave();
    view = 'home';
  }
  draw();
  showInvitation(table);
}

let invitation = null;   // { table, setup } while the pop-up of an invitation is open. No setup yet: still asking.

async function showInvitation(table) {
  invitation = { table };
  find('join-text').textContent = t('onlineMaking');
  find('join-button').hidden = true;
  if (!find('join-dialog').open) find('join-dialog').showModal();
  try {
    const { game: name, setup, full } = await online.ask(table), checked = name === 'chess' && readSetup(setup);
    if (invitation?.table !== table) return;               // closed in the meantime
    if (full) throw new Error('onlineFull');
    if (!checked) throw new Error('onlineGone');
    invitation.setup = setup;
    drawInvitation();
  } catch (problem) {
    if (invitation?.table === table) drawInvitation(problem.message);
  }
}

// `problem` is a key in online-texts.js
function drawInvitation(problem = null) {
  const { variant, color } = readSetup(invitation.setup) ?? {};
  find('join-text').textContent = problem ? t(problem) :
    t('invitation', { rules: t(variant === 'friend' ? 'normalRules' : variant), color: t(color === WHITE ? 'black' : 'white').toLowerCase() });
  find('join-button').hidden = ['onlineFull', 'onlineGone'].includes(problem);
  find('join-button').disabled = false;
  find('join-button').textContent = t(problem ? 'onlineTryAgain' : 'onlineAccept');
  find('join-button').focus();
}

async function acceptInvitation() {
  const { table, setup } = invitation;
  if (!setup) return showInvitation(table);
  find('join-button').disabled = true;
  try {
    const { place } = await online.join(table);
    invitation = null;
    startOnlineGame(place, setup);
    continueOnline(game);
  } catch (problem) {
    if (invitation) drawInvitation(problem.message);
  }
}

// Makes a table and shows the link
async function startOnline() {
  const button = find('start-button'), variant = find('variant-choice').querySelector(':checked').value;
  button.disabled = true;
  button.textContent = t('onlineMaking');
  find('new-problem').hidden = true;
  try {
    const setup = makeSetup(variant, pickColor()), place = await online.open('chess', setup);
    find('new-dialog').close();
    startOnlineGame(place, setup);
    continueOnline(game);
    openInvite();
  } catch (problem) {
    find('new-problem').textContent = t(problem.message);
    find('new-problem').hidden = false;
    button.disabled = false;
    button.textContent = t('onlineTryAgain');
  }
}

function openInvite() {
  find('invite-link').value = inviteLink(game.place.table);
  find('send-button').firstElementChild.textContent = t('onlineSend');
  find('invite-dialog').showModal();
}

// Another game with the same friend, with the colours the other way round. Whoever asks first makes the table.
// The other one finds the name of that table in the lines of the old game.
async function playRematch() {
  const old = game, { next, place, variant, human } = old;
  for (const button of [find('rematch-button'), find('again-button')]) button.disabled = true;
  try {
    const saved = next && readOnlineGame(next.table);
    if (saved) continueOnline(saved);
    else if (next && next.seat !== place.seat) {
      const { place: seat, setup } = await online.join(next.table);
      if (!readSetup(setup)) throw new Error('onlineGone');
      if (game !== old) return;                            // you left in the meantime
      startOnlineGame(seat, setup, old);
      continueOnline(game);
    } else {
      const setup = makeSetup(variant, -human), seat = await online.open('chess', setup);
      if (game !== old || view !== 'online') return;
      sayLine('next ' + seat.table);
      startOnlineGame(seat, setup, old);
      saveGame();
      continueOnline(game);
    }
  } catch (problem) {
    if (game === old && view === 'online') find('message').textContent = t(problem.message);
  } finally {
    for (const button of [find('rematch-button'), find('again-button')]) button.disabled = false;
  }
}

/* The list of your online games */

function openOnline() {
  if (!readOnlineGames().length) return openNewDialog('online');
  drawOnlineList();
  find('online-dialog').showModal();
}

// For the start screen: "2 games going on, your turn in 1"
function describeOnline() {
  const going = readOnlineGames().filter(saved => !isOnlineOver(saved)), turns = going.filter(isMyOnlineTurn).length;
  if (!going.length) return t('onlineAbout');
  return t('onlineGames', { n: going.length }) + (turns ? ', ' + t('onlineYourTurns', { n: turns }) : '');
}

function describeOnlineGame(saved) {
  const { ended, human, place, moves } = saved, end = ended ?? rules.findEnd(playMoves(saved));
  if (end) return !end.winner ? t('draw') : end.winner === human ? t('youWin') : t('onlineWins', { name: friendName(saved) });
  if (!place.full && !isMyOnlineTurn(saved)) return t('onlineWaiting');
  const turn = isMyOnlineTurn(saved) ? t('yourTurn') : t('onlineTurnFriend', { name: friendName(saved) });
  return `${turn}, ${t('savedMoves', { n: countMoves(moves) })}`;
}

function drawOnlineList() {
  const games = readOnlineGames();
  find('online-list').innerHTML = games.map(saved => {
    const { table, full } = saved.place;
    // Give up first if you want to remove a game that is still going on. Otherwise your friend keeps waiting.
    const canGo = isOnlineOver(saved) || !full;
    return `<li class="mode ${isMyOnlineTurn(saved) ? 'my-turn' : ''}">
      <div><h2></h2><p></p></div>
      <button class="small-button" data-rename="${table}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/></svg></button>
      ${canGo ? `<button class="small-button" data-remove="${table}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/></svg></button>` : ''}
      <button class="play" data-table="${table}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button>
    </li>`;
  }).join('');
  // A name can hold any character, so it goes in as text and never as HTML
  games.forEach((saved, i) => {
    const row = find('online-list').children[i], name = saved.title || friendName(saved);
    row.querySelector('h2').textContent = name;
    row.querySelector('p').textContent = describeOnlineGame(saved);
    row.querySelector('.play').setAttribute('aria-label', t('continueMode', { name }));
    row.querySelector('[data-rename]').setAttribute('aria-label', t('onlineRename', { name }));
    row.querySelector('[data-remove]')?.setAttribute('aria-label', t('onlineRemove', { name }));
  });
  find('push-option').hidden = !onlinePush.canUse;
  find('push-on').checked = onlinePush.isOn;
  // Browsers on an iPhone can only do this from the home screen
  if (!onlinePush.canUse && /iPhone|iPad/.test(navigator.userAgent)) showPushProblem('pushIPhone');
}

/* Your own names for a game and for your friend */

let renamed = null;      // the game that the pop-up is open for

function openNames(saved) {
  renamed = saved;
  find('game-name').value = saved.title ?? '';
  find('friend-name').value = saved.friend ?? '';
  find('names-dialog').showModal();
}

function saveNames() {
  // The friend may have moved in the meantime, so we take the newest version
  const saved = renamed === game ? game : readOnlineGame(renamed.place.table);
  if (!saved) return;
  saved.title = find('game-name').value.trim();
  saved.friend = find('friend-name').value.trim();
  updateOnlineGame(saved);
  prepareNews(saved);
  draw();
}

/* Notifications, see online-push.js */

const pushWords = saved => {
  const name = friendName(saved), texts = { turn: 'pushTurn', check: 'pushCheck', offer: 'pushOffer', over: 'pushOver', again: 'onlineAgain', joined: 'pushJoined' };
  return Object.fromEntries(Object.entries(texts).map(([note, key]) => [note, t(key, { name })]));
};

// Makes sure that the news of this game can arrive, with the right names. Does nothing while notifications are off.
async function prepareNews(saved) {
  onlinePush.remember(saved.place.table, `${t('gameName')}: ${saved.title || friendName(saved)}`, pushWords(saved));
  if (!await onlinePush.sync(saved.place)) return;
  const { push } = saved.place, newest = saved === game ? game : readOnlineGame(saved.place.table);
  if (!newest) return;
  newest.place.push = push;
  updateOnlineGame(newest);
}

const prepareAllNews = () => Promise.all(readOnlineGames().filter(saved => !isOnlineOver(saved))
  .map(saved => prepareNews(game?.place?.table === saved.place.table && view === 'online' ? game : saved)));

// Returns the key of a text when it did not work
async function switchPush(isWanted) {
  try {
    if (isWanted) await onlinePush.turnOn(); else await onlinePush.turnOff();
  } catch (problem) { return problem.message; }
  prepareAllNews();
  return null;
}

function showPushProblem(key) {
  find('push-problem').hidden = !key;
  find('push-problem').textContent = key ? t(key) : '';
}

// Asks the server for news about all games that go on, at most once a minute.
let lastRefresh = -Infinity;
async function refreshOnline() {
  const going = readOnlineGames().filter(saved => !isOnlineOver(saved));
  if (!going.length || performance.now() - lastRefresh < 60000) return;
  lastRefresh = performance.now();
  await Promise.all(going.map(async ({ place: { table } }) => {
    const saved = readOnlineGame(table);
    try {
      if (!await online.look(saved.place) || view !== 'home') return;
      followLines(saved);
      updateOnlineGame(saved);
    } catch { /* no connection: the list shows what we knew */ }
  }));
  if (view === 'home') draw();
}

/* ---------- Taps and drags on the board ---------- */

let drag = null;         // { from, x, y, moved } while a finger or the mouse holds a piece
let ignoreClick = false; // the end of a drag must not count as a tap

// Which square is at this point of the screen? Returns -1 if it is outside the board.
function squareAt(x, y) {
  const box = find('board').getBoundingClientRect();
  const col = Math.floor((x - box.left) / box.width * 8), row = Math.floor((y - box.top) / box.height * 8);
  if (row < 0 || row > 7 || col < 0 || col > 7) return -1;
  return builtFor === WHITE ? row * 8 + col : 63 - (row * 8 + col);
}

find('board').addEventListener('pointerdown', event => {
  ignoreClick = false;
  if (!event.isPrimary || event.button !== 0 || !canPlay()) return;
  const from = squareAt(event.clientX, event.clientY);
  if (from >= 0 && position.board[from] * position.turn > 0) drag = { from, x: event.clientX, y: event.clientY, moved: false };
});

window.addEventListener('pointermove', event => {
  if (!drag || !event.isPrimary) return;
  const right = event.clientX - drag.x, down = event.clientY - drag.y;
  if (!drag.moved) {
    if (Math.hypot(right, down) < 8) return;               // a finger is never completely still
    drag.moved = true;
    clearPlans();
    selected = drag.from;                                  // shows where it can go
    draw();
    cells[drag.from].classList.add('dragged');
  }
  const piece = cells[drag.from].querySelector('.piece');
  if (piece) piece.style.translate = `${right}px ${down}px`;
});

// Drops the piece without a move, when the game ends during a drag
function letGo() {
  if (!drag) return;
  cells[drag.from].classList.remove('dragged');
  cells[drag.from].querySelector('.piece')?.style.removeProperty('translate');
  drag = null;
}

function endDrag(event) {
  if (!drag) return;
  const { from, moved } = drag;
  letGo();
  if (!moved) return;                                      // it was a tap: the click below handles it
  ignoreClick = true;
  const to = event.type === 'pointerup' ? squareAt(event.clientX, event.clientY) : -1;
  if (to === -1 || !tryToMove(from, to, false)) draw();
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
// Without this, Chrome on Android ignores the first tap after a quick swipe
find('board').addEventListener('touchmove', event => event.preventDefault(), { passive: false });

// A click also comes from the Enter key, the space bar and screen readers
find('board').addEventListener('click', event => {
  const square = cells.indexOf(event.target.closest('button'));
  if (square >= 0 && !ignoreClick) tapSquare(square);
  ignoreClick = false;
});

/* ---------- Buttons ---------- */

find('undo-button').addEventListener('click', undoMove);
find('hint-button').addEventListener('click', askHint);
find('new-button').addEventListener('click', () => openNewDialog(game.mode));
find('invite-button').addEventListener('click', openInvite);
find('notify-button').addEventListener('click', async () => {
  find('notify-button').disabled = true;
  const problem = await switchPush(true);
  find('notify-button').disabled = false;
  if (view !== 'online') return;
  draw();
  find('message').textContent = t(problem ?? 'pushIsOn');
});
find('push-on').addEventListener('change', async () => {
  const box = find('push-on');
  box.disabled = true;
  showPushProblem(await switchPush(box.checked));
  box.disabled = false;
  box.checked = onlinePush.isOn;
});
find('names-button').addEventListener('click', () => {
  find('menu-dialog').close();
  openNames(game);
});
find('names-form').addEventListener('submit', saveNames);
find('accept-button').addEventListener('click', () => { endGame(0, 'agreed'); finish(); });
find('rematch-button').addEventListener('click', playRematch);
find('home-button').addEventListener('click', () => show('home'));
find('menu-button').addEventListener('click', openMenu);

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

// The buttons on the start screen
find('statistics-button').addEventListener('click', openStatistics);
find('statistics-choice').addEventListener('change', event => drawStatistics(event.target.value));
find('variants-button').addEventListener('click', () => find('variants-dialog').showModal());
function tapMode(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const mode = button.dataset.play || button.dataset.new;
  if (MODES[mode].online) openOnline();
  else if (button.dataset.play && isUnfinished(readSavedGame(mode))) continueGame(mode);
  else openNewDialog(mode);
}
find('mode-list').addEventListener('click', tapMode);
find('variant-list').addEventListener('click', tapMode);

// Your colour and clock are remembered for the next game
for (const name of ['color', 'clock']) {
  find(name + '-choice').addEventListener('change', event => {
    settings[name] = event.target.value;
    save(SETTINGS_KEY, settings);
  });
}
find('level-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('new-dialog').close();
  startNew(dialogMode, button.dataset.level);
});
find('start-button').addEventListener('click', () => {
  if (MODES[dialogMode].online) return startOnline();
  find('new-dialog').close();
  startNew(dialogMode);
});
find('again-button').addEventListener('click', () => {
  find('end-dialog').close();
  if (game.place) playRematch();
  else openNewDialog(game.mode);
});
find('promote-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  find('promote-dialog').close();
  play(button.dataset.move, Boolean(find('promote-list').dataset.animate));
});

// Online: the list, the invitation and the name of your friend
find('online-new-button').addEventListener('click', () => {
  find('online-dialog').close();
  openNewDialog('online');
});
find('online-list').addEventListener('click', event => {
  const { table, rename, remove } = event.target.closest('button')?.dataset ?? {};
  if (table) continueOnline(readOnlineGame(table));
  if (rename) openNames(readOnlineGame(rename));
  if (!remove) return;
  removeOnlineGame(remove);
  onlinePush.forget(remove);
  draw();
  if (!readOnlineGames().length) find('online-dialog').close();
});
find('send-button').addEventListener('click', async () => {
  if (await sendInvite(game.place.table)) find('send-button').firstElementChild.textContent = t('onlineCopied');
});
find('invite-link').addEventListener('click', () => find('invite-link').select());
find('join-button').addEventListener('click', acceptInvitation);
find('join-dialog').addEventListener('close', () => {
  if (view !== 'home') return;                             // the game started
  invitation = null;
  history.replaceState(null, '', location.pathname + location.search);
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
connectOption('warn-check', 'warnCheck');
connectOption('turn-board', 'turnBoard');

/* ---------- Keyboard, for playing on a computer ----------
   The arrow keys walk over the board, Enter or the space bar is a tap. */

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || view === 'home') return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    return undoMove();
  }
  if (event.key === 'Escape' && selected >= 0) { selected = -1; return draw(); }
  const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
  if (!step || document.activeElement === find('move-list')) return;   // there the arrows scroll
  event.preventDefault();                                  // stops the page from scrolling
  const row = rules.rowOf(cursor) + step[0] * builtFor, col = rules.colOf(cursor) + step[1] * builtFor;
  if (row < 0 || row > 7 || col < 0 || col > 7) return;
  cursor = row * 8 + col;
  draw();
  cells[cursor].focus();
});

/* ---------- Start ---------- */

// The pieces in the picture on the start screen: [piece, column, row]
find('picture-pieces').innerHTML = [[-rules.KING, 0, 0], [rules.KNIGHT, 1, 1], [-rules.PAWN, 0, 1], [-rules.ROOK, 2, 0], [rules.QUEEN, 3, 2], [rules.KING, 2, 3], [-rules.BISHOP, 0, 3]]
  .map(([piece, x, y]) => `<svg x="${x + .03}" y="${y + .03}" width=".94" height=".94" viewBox="0 0 45 45">${PIECE_DRAWINGS[drawingOf(piece)]}</svg>`).join('');

// The choices for the clock: "Off", "3 + 2", "5" and so on
find('clock-choice').insertAdjacentHTML('beforeend', ['none', ...Object.keys(CLOCKS)].map(clock =>
  `<label><input type="radio" name="clock" value="${clock}"><span ${clock === 'none' ? 'data-text="noClock"' : ''}>${clock.replace('+0', '').replace('+', ' + ')}</span></label>`).join(''));

useLanguage(draw);

// Normally the start screen, or straight into a game when the address says so
openAddress();

onlinePush.start().then(() => {
  if (!onlinePush.isOn) return;
  prepareAllNews();                                        // the browser can change its address, and the player the language
  draw();
});
