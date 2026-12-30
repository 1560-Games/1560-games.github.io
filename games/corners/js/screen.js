/*
  Corner to Corner, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the board and the pieces: drawing them, dragging them, and what is said about them.
  Everything around the board is in board-match-screen.js. The top of that file says what these functions are for.

  You pick a piece below the board, and it appears on the board as a "ghost". You drag it to its place, turn it,
  and put it down with a button. So your finger never has to hit a small square.
*/

/* ---------- The colours ----------
   Every colour also has a sign, for who sees colours differently. The signs are drawn in a square of 1 by 1. */

const SIGNS = [
  '<circle cx=".5" cy=".5" r=".17"/>',
  '<path d="M.5 .28L.72 .68H.28z"/>',
  '<path d="M.34 .34H.66V.66H.34z"/>',
  '<path d="M.5 .26L.74 .5L.5 .74L.26 .5z"/>'
];
const COLOUR_NAMES = ['coral', 'teal', 'amber', 'violet'];

const variantNow = () => rules.VARIANTS[game.mode];
const drawSquare = (x, y, colour) => `<g class="c${colour}" transform="translate(${x} ${y})"><rect x=".03" y=".03" width=".94" height=".94" rx=".14"/>${SIGNS[colour]}</g>`;

/* ---------- The piece in your hand ---------- */

let ghost = null;            // { piece, form, x, y }, with x and y the top left of its box, in squares
let drag = null;             // while a finger moves the ghost: where it started
let kept = null;             // the places of all moves, made once per turn: see placesNow()

const formOf = ({ piece, form }) => rules.PIECES[piece].forms[form];
const boxSize = squares => [Math.max(...squares.map(([x]) => x)) + 1, Math.max(...squares.map(([, y]) => y)) + 1];
const middleOf = held => { const [wide, high] = boxSize(formOf(held)); return [held.x + wide / 2, held.y + high / 2]; };

// The moves by piece: a list of { form, x, y } for each piece that can go somewhere
function placesNow() {
  const moves = allowedMoves();
  if (kept?.moves === moves) return kept.places;
  const { size } = variantNow(), places = new Map();
  for (const move of moves) {
    const { piece, form, at } = rules.parse(move);
    if (!places.has(piece)) places.set(piece, []);
    places.get(piece).push({ piece, form, x: at % size, y: Math.floor(at / size) });
  }
  kept = { moves, places };
  return places;
}

function moveOf(held) {
  if (!held) return null;
  const { size } = variantNow(), { piece, form, x, y } = held;
  return `${piece}.${rules.PIECES[piece].same[form]}.${y * size + x}`;
}
const fits = held => Boolean(held) && allowedMoves().includes(moveOf(held));

// The nearest place where the piece fits in this form, not further than `most` squares. Otherwise null.
function nearest(held, most) {
  const [mx, my] = middleOf(held), same = rules.PIECES[held.piece].same[held.form];
  let best = null, shortest = most;
  for (const place of placesNow().get(held.piece) ?? []) {
    if (place.form !== same) continue;
    const [x, y] = middleOf(place), far = Math.hypot(x - mx, y - my);
    if (far <= shortest) { shortest = far; best = place; }
  }
  return best && { ...held, x: best.x, y: best.y };
}

// Keeps the piece on the board
function inside(held) {
  const { size } = variantNow(), [wide, high] = boxSize(formOf(held));
  return { ...held, x: Math.max(0, Math.min(size - wide, held.x)), y: Math.max(0, Math.min(size - high, held.y)) };
}

function pick(piece) {
  if (!canAct()) return;
  hint = null;
  if (ghost?.piece === piece) return turn(1);
  const places = placesNow().get(piece);
  if (!places) return;
  // Start at a place that is allowed, as close as possible to where you were, or to the middle
  const { size } = variantNow(), [mx, my] = ghost ? middleOf(ghost) : [size / 2, size / 2];
  const farOf = place => { const [x, y] = middleOf(place); return Math.hypot(x - mx, y - my); };
  ghost = { ...places.reduce((a, b) => (farOf(b) < farOf(a) ? b : a)) };
  draw();
}

// Form 0 to 3 are quarter turns, 4 to 7 the same of the mirror image. The middle of the piece stays where it is.
function change(form) {
  if (!ghost || !canAct()) return;
  hint = null;
  const [mx, my] = middleOf(ghost), [wide, high] = boxSize(rules.PIECES[ghost.piece].forms[form]);
  const next = inside({ ...ghost, form, x: Math.round(mx - wide / 2), y: Math.round(my - high / 2) });
  ghost = nearest(next, 2.3) ?? next;
  draw();
}
const turn = steps => change((ghost.form & 4) + ((ghost.form + steps) & 3));
// A mirror image left to right. After a quarter turn, the forms of the mirror image run the other way round
const mirror = () => change((~ghost.form & 4) + (-ghost.form & 3));

const placeGhost = () => { if (fits(ghost)) act(moveOf(ghost)); };

const forgetTaps = () => { ghost = drag = null; };

/* ---------- Dragging ---------- */

function connectBoard() {
  const board = find('board');
  // Where the finger is, in squares
  const squareAt = event => {
    const { left, top, width } = board.getBoundingClientRect(), { size } = variantNow();
    return [(event.clientX - left) / width * size, (event.clientY - top) / width * size];
  };
  board.addEventListener('pointerdown', event => {
    if (!canAct() || !ghost || event.button) return;
    hint = null;
    const [x, y] = squareAt(event), isOnGhost = formOf(ghost).some(([sx, sy]) => Math.abs(ghost.x + sx + .5 - x) < 1.1 && Math.abs(ghost.y + sy + .5 - y) < 1.1);
    if (!isOnGhost) {
      // The piece jumps to your finger
      const [wide, high] = boxSize(formOf(ghost));
      ghost = inside({ ...ghost, x: Math.round(x - wide / 2), y: Math.round(y - high / 2) });
    }
    drag = { fromX: x, fromY: y, x: ghost.x, y: ghost.y, hasMoved: !isOnGhost };
    board.setPointerCapture(event.pointerId);
    drawGhost();
  });
  board.addEventListener('pointermove', event => {
    if (!drag || !ghost) return;
    const [x, y] = squareAt(event), next = inside({ ...ghost, x: Math.round(drag.x + x - drag.fromX), y: Math.round(drag.y + y - drag.fromY) });
    if (next.x === ghost.x && next.y === ghost.y) return;
    drag.hasMoved = true;
    ghost = next;
    drawGhost();
  });
  const drop = () => {
    if (!drag || !ghost) return;
    drag = null;
    // A piece that is nearly right goes to the right place by itself
    if (!fits(ghost)) ghost = nearest(ghost, 1.6) ?? ghost;
    draw();
  };
  board.addEventListener('pointerup', drop);
  board.addEventListener('pointercancel', drop);
  // With the keyboard: the arrows move the piece, R turns it, M mirrors it, Enter puts it down
  document.addEventListener('keydown', event => {
    if (view === 'home' || !ghost || !canAct() || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey) return;
    const step = ARROWS[event.key], key = event.key.toLowerCase(), isOnButton = document.activeElement?.closest('button');
    if (step) { ghost = inside({ ...ghost, x: ghost.x + step[0], y: ghost.y + step[1] }); hint = null; draw(); }
    else if (key === 'r') turn(1);
    else if (key === 'm') mirror();
    else if (key === 'enter' && (!isOnButton || isOnButton.closest('#tray'))) placeGhost();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}

/* ---------- Drawing ---------- */

function drawTable() {
  const { table } = game, { mode, colour, last } = table, { size, starts } = variantNow(), isTurn = canAct();
  const cells = rules.read(table.cells);
  if (hint !== null) {
    const { piece, form, at } = rules.parse(hint);
    ghost = { piece, form, x: at % size, y: Math.floor(at / size) };
  }
  let html = `<path class="grid" d="${Array.from({ length: size - 1 }, (_, i) => `M${i + 1} 0V${size}M0 ${i + 1}H${size}`).join('')}"/>`;
  // Free starts, and the corners from where you can go on
  for (const square of rules.startsOf(mode)) if (!cells[square]) html += `<circle class="start" cx="${square % size + .5}" cy="${Math.floor(square / size) + .5}" r=".28"/>`;
  cells.forEach((cell, square) => {
    const x = square % size, y = Math.floor(square / size);
    if (cell === rules.STONE) html += `<rect class="stone" x="${x}" y="${y}" width="1" height="1"/>`;
    else if (cell) html += drawSquare(x, y, cell - 1);
  });
  if (last) html += `<path class="last" d="${outlineOf(last.squares.map(square => [square % size, Math.floor(square / size)]))}"/>`;
  if (isTurn && settings.showMoves && table.used[colour]) {
    rules.openSquares(mode, cells, colour, false).forEach((open, square) => {
      if (open === 2) html += `<circle class="corner c${colour}" cx="${square % size + .5}" cy="${Math.floor(square / size) + .5}" r=".2"/>`;
    });
  }
  if (find('drawing').dataset.shown !== html) {
    find('drawing').setAttribute('viewBox', `0 0 ${size} ${size}`);
    find('drawing').innerHTML = find('drawing').dataset.shown = html;
  }
  find('board').setAttribute('aria-label', `${t('board')}. ${Array.from({ length: game.players }, (_, player) => `${nameOf(player)}: ${t('points', { n: table.score[player] })}`).join(', ')}`);
  drawGhost();
  drawTray();
}

// The line around a group of squares: every side that has no neighbour
function outlineOf(squares) {
  const has = (x, y) => squares.some(([sx, sy]) => sx === x && sy === y);
  return squares.map(([x, y]) => (has(x, y - 1) ? '' : `M${x} ${y}h1`) + (has(x, y + 1) ? '' : `M${x} ${y + 1}h1`) + (has(x - 1, y) ? '' : `M${x} ${y}v1`) + (has(x + 1, y) ? '' : `M${x + 1} ${y}v1`)).join('');
}

function drawGhost() {
  const isShown = ghost && (canAct() || drag), { colour } = game.table, isRight = isShown && fits(ghost);
  let html = '';
  if (isShown) {
    const squares = formOf(ghost).map(([x, y]) => [ghost.x + x, ghost.y + y]);
    html = `<g class="held ${isRight ? 'right' : 'wrong'}">${squares.map(([x, y]) => drawSquare(x, y, colour)).join('')}<path d="${outlineOf(squares)}"/></g>`;
  }
  if (find('ghost').dataset.shown !== html) {
    find('ghost').setAttribute('viewBox', `0 0 ${variantNow().size} ${variantNow().size}`);
    find('ghost').innerHTML = find('ghost').dataset.shown = html;
  }
  find('board').classList.toggle('holding', Boolean(isShown));
  for (const id of ['turn-button', 'mirror-button']) find(id).disabled = !isShown;
  find('place-button').disabled = !isRight;
}

// The pieces that are left, the largest first. You see your own, also while the others play.
function drawTray() {
  const { table } = game, isTurn = canAct(), mine = isPersonsTurn() ? table.colour : ownColour();
  find('actions').hidden = find('tray').hidden = Boolean(table.over);
  if (table.over) return;
  const places = isTurn ? placesNow() : null, pieces = rules.piecesOf(game.mode).filter(piece => !rules.isUsed(table.used[mine], piece)).reverse();
  const html = pieces.map(piece => {
    const squares = rules.PIECES[piece].forms[0], [wide, high] = boxSize(squares);
    return `<button data-piece="${piece}" aria-label="${t('pieceLabel', { size: rules.PIECES[piece].size, shape: describeShape(squares) })}">
      <svg viewBox="0 0 ${wide} ${high}" style="--wide:${wide};--high:${high}" aria-hidden="true">${squares.map(([x, y]) => drawSquare(x, y, mine)).join('')}</svg></button>`;
  }).join('');
  if (find('tray').dataset.shown !== html) find('tray').innerHTML = find('tray').dataset.shown = html;
  for (const button of find('tray').children) {
    const piece = Number(button.dataset.piece);
    button.disabled = !places?.has(piece);
    button.classList.toggle('unfit', Boolean(places) && !places.has(piece));
    button.setAttribute('aria-pressed', isTurn && ghost?.piece === piece);
  }
}

// The next colour of the person who holds the phone
function ownColour() {
  const { table } = game, { colours } = variantNow();
  for (let step = 0; step < colours; step++) {
    const colour = (table.colour + step) % colours;
    if (isPerson(rules.ownerOf(table, colour)) && !table.out[colour]) return colour;
  }
  return rules.coloursOf(table, me())[0];
}

// For screen readers: the rows of a piece, such as "3, 1" for an L
const describeShape = squares => Array.from({ length: boxSize(squares)[1] }, (_, row) => squares.filter(([, y]) => y === row).length).join(', ');

// The piece lands on the board
async function showMove(move, before, isGone) {
  drawTable();
  find('ghost').innerHTML = find('ghost').dataset.shown = '';
  if (prefersStill()) return;
  const { size } = variantNow(), squares = rules.squaresOf(before.mode, rules.parse(move)).map(square => [square % size, Math.floor(square / size)]);
  const [x, y] = [squares.reduce((sum, [sx]) => sum + sx + .5, 0) / squares.length, squares.reduce((sum, [, sy]) => sum + sy + .5, 0) / squares.length];
  find('ghost').setAttribute('viewBox', `0 0 ${size} ${size}`);
  find('ghost').innerHTML = `<g class="landing" style="transform-origin:${x}px ${y}px">${squares.map(([sx, sy]) => drawSquare(sx, sy, before.colour)).join('')}</g>`;
  await wait(settings.fast ? 180 : 300);
  if (!isGone()) find('ghost').innerHTML = '';
}

const pauseBefore = () => (settings.fast ? 150 : 450);

/* ---------- Words ---------- */

const colourList = player => rules.coloursOf(game.table, player);

// The mark next to a name has the colour of that player, or both colours
const markOf = player => 'm' + colourList(player).join('');

function playerText(player) {
  return { text: game.table.score[player], label: t('points', { n: game.table.score[player] }) };
}

function messageNow() {
  const { table } = game, isFirst = !table.used[table.colour];
  const hasMoreColours = variantNow().colours > game.players || game.people > 1;
  let text;
  if (ghost) text = t(fits(ghost) ? 'putDown' : 'dragIt');
  else if (isFirst) text = t(variantNow().starts ? 'pickFirst' : 'pickAnywhere');
  else text = t('pickPiece');
  if (!hasMoreColours) return text;
  const colour = t(COLOUR_NAMES[table.colour]);
  return t('someoneDoes', { name: game.people > 1 ? `${nameOf(table.turn)}, ${colour}` : colour, what: text });
}

const describeHint = () => t('tryPlace');

function describeEnd() {
  const { score } = game.table, order = score.map((_, player) => player).sort((a, b) => score[b] - score[a]);
  const list = order.map(player => `${nameOf(player)} ${score[player]}`).join(', ');
  return t('endScore', { list });
}

function rulesText() {
  const { starts, stones, partners, largest } = variantNow(), { players } = game;
  return [
    t('ruleTouch'), t(!starts ? 'ruleAnywhere' : variantNow().colours === 4 ? 'ruleStartCorner' : 'ruleStartDot'),
    ...(stones ? [t('ruleStones')] : []), ...(largest ? [t('ruleSmall')] : []),
    ...(partners ? [t('rulePartners')] : variantNow().colours === 4 && players < 4 ? [t(players === 2 ? 'ruleTwo' : 'ruleThree')] : []),
    t('ruleSkip'), t('ruleScore'), t('ruleHow'), t('ruleTip')
  ];
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ squares: game.table.score[me()], full: colourList(me()).filter(colour => rules.hasAll(game.table, colour)).length });

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends');
  return [[t('statMost'), Math.max(0, ...alone.map(({ squares }) => squares ?? 0))], [t('statFull'), sumOf(alone, 'full')]];
}

/* ---------- Start ---------- */

connectBoard();
connectList('tray', 'piece', piece => pick(Number(piece)));
find('turn-button').addEventListener('click', () => turn(1));
find('mirror-button').addEventListener('click', () => mirror());
find('place-button').addEventListener('click', placeGhost);

startScreen();
