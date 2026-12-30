/*
  Nine Men's Morris, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the board: drawing it, tapping it, and what is said about it.
  Everything around the board is in board-match-screen.js. The top of that file says what these functions are for.
*/

/* ---------- Building the board ---------- */

let buttons = [];        // one button per point, in the order of rules.boardOf()
let builtFor = '';       // the variant the board was made for

const boardNow = () => rules.boardOf(game.mode);

// The board is a drawing of the lines, with a button on every point. All places are percentages of the board.
function buildBoard() {
  if (builtFor === game.mode) return;
  builtFor = game.mode;
  const { size, places, lines, links } = boardNow(), width = size * 2 + 1;
  const where = value => (value + size + .5) / width * 100;
  const draw = (from, to) => `M${where(places[from][0])} ${where(-places[from][1])}L${where(places[to][0])} ${where(-places[to][1])}`;
  find('lines').innerHTML = `<path d="${links.map(([a, b]) => draw(a, b)).join('')}"/>` +
    lines.map(line => `<path class="mill" data-line="${line}" d="${draw(line[0], line[2])}"/>`).join('');
  buttons = places.map(([x, y]) => {
    const button = document.createElement('button');
    button.style.left = where(x) + '%';
    button.style.top = where(-y) + '%';
    return button;
  });
  find('points').replaceChildren(...buttons);
  find('board').style.setProperty('--count', width);
}

/* ---------- What you have tapped so far ----------
   A move can take up to three taps: a piece, where it goes, and which piece you take. */

let picked = -1;         // the point of the piece that you picked up
let pending = null;      // { from, to }: a mill is made, now pick a piece to take
let isPlaced = false;    // the move that is shown now was already on the board, because of `pending`

function forgetTaps() {
  picked = -1;
  pending = null;
}

const movesNow = () => (canAct() ? allowedMoves().map(text => rules.textToMove(game.mode, text)) : []);

// The points you can tap now, and what a tap there means
function meanings() {
  const moves = movesNow(), meaning = new Map();
  if (pending) {
    for (const { from, to, take } of moves) if (from === pending.from && to === pending.to) meaning.set(take, 'take');
    return meaning;
  }
  for (const { from, to } of moves) {
    if (from >= 0) meaning.set(from, 'pick');
    if (from === picked) meaning.set(to, 'goal');          // picked is -1 when nothing is, and so is `from` of a new piece
  }
  return meaning;
}

function tap(point) {
  const meaning = meanings().get(point);
  if (meaning === 'take') {
    isPlaced = true;
    return act(rules.moveToText(game.mode, { ...pending, take: point }));
  }
  if (meaning === 'goal') {
    const choices = movesNow().filter(({ from, to }) => from === picked && to === point);
    if (choices.length === 1) return act(rules.moveToText(game.mode, choices[0]));
    hint = null;
    pending = { from: picked, to: point };
    picked = -1;
  } else {
    const isOff = pending || picked === point || meaning !== 'pick';
    forgetTaps();
    if (!isOff) picked = point;
  }
  draw();
}

/* ---------- Drawing ---------- */

function drawTable() {
  buildBoard();
  const { last, turn } = game.table, points = [...game.table.points], meaning = meanings();
  if (pending) {
    if (pending.from >= 0) points[pending.from] = rules.EMPTY;
    points[pending.to] = turn;
  }
  const shown = hint === null ? null : rules.textToMove(game.mode, hint);
  buttons.forEach((button, point) => {
    const piece = points[point], what = meaning.get(point);
    if (button.dataset.piece !== String(piece)) {
      button.dataset.piece = piece;
      button.innerHTML = piece < 0 ? '' : `<i class="piece mark p${piece}"></i>`;
    }
    const states = {
      picked: point === picked,
      last: !pending && point === last?.to,
      goal: what === 'goal' && settings.showMoves,
      victim: what === 'take',
      movable: what === 'pick' && settings.showMoves && picked < 0,
      hinted: Boolean(shown) && [shown.from, shown.to].includes(point),
      'hinted-take': shown?.take === point
    };
    for (const [name, isOn] of Object.entries(states)) button.classList.toggle(name, isOn);
    button.disabled = !what && picked < 0 && !pending;
    const label = [boardNow().names[point], t(piece < 0 ? 'empty' : piece ? 'black' : 'white')];
    if (what === 'goal' && settings.showMoves) label.push(t('canGoHere'));
    if (what === 'take') label.push(t('canTake'));
    button.setAttribute('aria-label', label.join(', '));
  });
  // Light up the mills of the last move
  const to = pending ? pending.to : last?.to;
  for (const line of find('lines').querySelectorAll('.mill')) {
    const on = line.dataset.line.split(',').map(Number);
    line.classList.toggle('on', on.includes(to) && on.every(point => points[point] >= 0 && points[point] === points[to]));
  }
}

// Slides the piece to its new place, and lets a taken piece disappear
async function showMove(text, before) {
  const { from, to, take } = rules.textToMove(game.mode, text), wasPlaced = isPlaced;
  isPlaced = false;
  drawPlayers();
  drawTable();
  if (prefersStill()) return;
  const movements = [];
  if (!wasPlaced) {
    const start = from < 0 ? null : buttons[from], end = buttons[to];
    const frames = start ? [{ translate: `${start.offsetLeft - end.offsetLeft}px ${start.offsetTop - end.offsetTop}px` }, { translate: '0 0' }] :
      [{ scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1 }];
    movements.push(end.firstChild.animate(frames, { duration: start ? 320 : 220, easing: 'ease-in-out' }));
  }
  if (take >= 0) {
    const ghost = document.createElement('i');
    ghost.className = `piece mark p${before.points[take]}`;
    buttons[take].append(ghost);
    const leaving = ghost.animate([{ scale: 1, opacity: 1 }, { scale: 1.25, opacity: 1, offset: .4 }, { scale: 0, opacity: 0 }], { duration: 450, delay: wasPlaced ? 0 : 280, fill: 'both' });
    movements.push(leaving);
    leaving.finished.finally(() => ghost.remove());
  }
  await Promise.all(movements.map(({ finished }) => finished));
}

/* ---------- Words ---------- */

const playerName = player => t(isPerson(player) ? (player ? 'black' : 'white') : 'computer');

function playerText(player) {
  const { hand } = game.table;
  return { text: hand[player] ? t('toPlace', { n: hand[player] }) : t('pieces', { n: rules.countOf(game.table, player) }) };
}

function messageNow() {
  const { table } = game, { turn, hand } = table, { moveEarly } = boardNow();
  let text;
  if (pending) text = t('takeOne');
  else if (picked >= 0) text = t('tapPoint');
  else if (hand[turn]) text = t(moveEarly ? 'placeOrMove' : 'placePiece');
  else text = t(rules.mayFly(table, turn) ? 'mayFly' : 'movePiece');
  return game.people > 1 ? t('someoneDoes', { name: nameOf(turn), what: text }) : text;
}

function describeHint(text) {
  const { from, take } = rules.textToMove(game.mode, text);
  return t(take >= 0 ? 'hintTake' : from < 0 ? 'hintPlace' : 'hintMove');
}

function describeEnd() {
  const { reason, winner } = game.table.over;
  return t({ few: 'endFew', stuck: 'endStuck', mill: 'endMill', full: 'endFull', repeated: 'endRepeated', quiet: 'endQuiet' }[reason],
    { name: winner < 0 ? '' : nameOf(1 - winner) });
}

function rulesText() {
  const { pieces, flying, firstMillWins, moveEarly } = boardNow();
  if (firstMillWins) return [t('ruleThree'), t('ruleThreeMove'), t('ruleThreeStart')];
  return [
    t(moveEarly ? 'rulePlaceOrMove' : 'rulePlace', { pieces }), t('ruleMill'), t(moveEarly ? 'ruleMoveOn' : 'ruleMove'),
    t(flying ? 'ruleFlying' : 'ruleNoFlying'), t('ruleEnd'), t('ruleDraw'), t('ruleTip'),
    ...(game.mode === 'twelve' ? [t('ruleTwelve')] : [])
  ];
}

/* ---------- Statistics ---------- */

function extraDetails() {
  const { table } = game, { pieces } = boardNow(), other = 1 - me();
  return { turns: table.turns, taken: pieces - table.hand[other] - rules.countOf(table, other) };
}

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends'), wins = wonOf(alone).map(({ turns }) => Math.ceil(turns / 2));
  return [[t('statTaken'), sumOf(alone, 'taken')], [t('statFastest'), wins.length ? t('moves', { n: Math.min(...wins) }) : '-']];
}

/* ---------- Start ---------- */

find('points').addEventListener('click', event => {
  const point = buttons.indexOf(event.target.closest('button'));
  if (point >= 0) tap(point);
});

startScreen();
