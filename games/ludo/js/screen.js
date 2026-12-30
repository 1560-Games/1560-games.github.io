/*
  Ludo, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the board and the die: drawing them, tapping them, and what is said about them.
  Everything around the board is in board-match-screen.js. The top of that file says what these functions are for.
*/

/* ---------- Where everything lies ----------
   Places are [x, y] in squares from the top left corner. We only write them down for the seat at the bottom left.
   For the other seats we turn the board a quarter, once, twice or three times. */

const LAYOUTS = {
  // The first quarter of the round, the own lane, and the places of the pieces that are still at home
  wide: {
    size: 15,
    quarter: [[6, 13], [6, 12], [6, 11], [6, 10], [6, 9], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8], [0, 7], [0, 6]],
    lane: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
    finish: [[6.55, 8.1], [7.45, 8.1], [7, 7.75], [7, 8.45]],
    yard: { at: [0, 9], size: 6, places: [[1.5, 10.5], [3.5, 10.5], [1.5, 12.5], [3.5, 12.5]] }
  },
  european: {
    size: 11,
    quarter: [[4, 10], [4, 9], [4, 8], [4, 7], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 5]],
    lane: [[5, 9], [5, 8], [5, 7], [5, 6]],
    yard: { at: [0, 7], size: 4, places: [[1, 8], [2, 8], [1, 9], [2, 9]] }
  }
};

const variantNow = () => rules.VARIANTS[game.mode];
const layoutNow = () => LAYOUTS[variantNow().european ? 'european' : 'wide'];

// Turns a place around the middle of the board, a quarter to the right per seat. Your own seat is always at the bottom left.
function turnPlace([x, y], seat, size) {
  const quarters = (seat + 4 - game.table.seats[me()]) % 4;
  for (let i = 0; i < quarters; i++) [x, y] = [size - 1 - y, x];
  return [x, y];
}

// The place of a piece that is this far
function placeOf(seat, piece, far) {
  const { size, quarter, lane, finish, yard } = layoutNow(), { last, round } = variantNow();
  let place;
  if (far < 0) place = yard.places[piece];
  else if (far <= last) return turnPlace(quarter[far % (round / 4)], (seat + Math.floor(far / (round / 4))) % 4, size);
  else place = lane[far - last - 1] ?? finish[piece];
  return turnPlace(place, seat, size);
}

/* ---------- Building the board ---------- */

const SHAPES = ['M12 4a8 8 0 1 0 .01 0z', 'M12 3L21 19H3z', 'M5 5H19V19H5z', 'M12 2L21 12L12 22L3 12z'];   // a shape for every colour
const shapeOf = seat => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SHAPES[seat]}"/></svg>`;

let builtFor = null;     // the variant, the players and your seat that the board was made for
let pieces = [];         // pieces[player][piece] is a button

function buildBoard() {
  const wanted = [game.mode, me(), ...game.table.seats].join();
  if (builtFor === wanted) return;
  builtFor = wanted;
  const { size, quarter, lane, yard } = layoutNow(), { round, european } = variantNow();
  const square = ([x, y], name, inside = '') => `<rect class="${name}" x="${x + .04}" y="${y + .04}" width=".92" height=".92" rx=".16"/>${inside}`;
  let drawing = '';
  for (let seat = 0; seat < 4; seat++) {
    const isUsed = game.table.seats.includes(seat), color = isUsed ? `seat${seat}` : 'nobody';
    const [x, y] = turnPlace([yard.at[0] + (yard.size - 1) / 2, yard.at[1] + (yard.size - 1) / 2], seat, size);
    const left = x - (yard.size - 1) / 2, top = y - (yard.size - 1) / 2;
    drawing += `<rect class="yard ${color}" x="${left + .15}" y="${top + .15}" width="${yard.size - .3}" height="${yard.size - .3}" rx=".6"/>`;
    if (isUsed) {
      for (const place of yard.places.slice(0, variantNow().pieces)) {
        const [cx, cy] = turnPlace(place, seat, size);
        drawing += `<circle class="spot" cx="${cx + .5}" cy="${cy + .5}" r="${european ? .42 : .72}"/>`;
      }
    }
    quarter.forEach((place, i) => {
      const at = turnPlace(place, seat, size), isStart = i === 0;
      const star = rules.isSafe(game.mode, seat * round / 4 + i) && !isStart ?
        `<path class="star" transform="translate(${at[0] + .5} ${at[1] + .5}) scale(.034)" d="M0-10L2.9-3.6 10-3 4.6 1.6 6.2 8.6 0 4.8-6.2 8.6-4.6 1.6-10-3-2.9-3.6z"/>` : '';
      drawing += square(at, isStart ? `square ${color}` : 'square', star);
    });
    for (const place of lane) drawing += square(turnPlace(place, seat, size), `square ${color}`);
    if (!european) {
      // The four triangles in the middle
      const corners = [[5.5, 8.5], [8.5, 8.5], [7, 7]].map(place => turnPlace(place, seat, size)).map(([px, py]) => `${px + .5} ${py + .5}`);
      drawing += `<path class="square ${color}" d="M${corners.join('L')}z"/>`;
    }
  }
  find('drawing').setAttribute('viewBox', `0 0 ${size} ${size}`);
  find('drawing').innerHTML = drawing;
  find('board').style.setProperty('--count', size);
  find('board').style.setProperty('--waiting', european ? '84%' : '118%');
  pieces = game.table.tokens.map((list, player) => list.map((_, piece) => {
    const button = document.createElement('button');
    button.className = `piece seat${game.table.seats[player]}`;
    button.innerHTML = shapeOf(game.table.seats[player]);
    button.addEventListener('click', () => tapPiece(player, piece));
    return button;
  }));
  find('pieces').replaceChildren(...pieces.flat());
}

/* ---------- Drawing ---------- */

// Puts all pieces in their place. Pieces on the same square stand next to each other and get smaller.
function placePieces(tokens) {
  const { size } = layoutNow(), { seats } = game.table, groups = new Map();
  tokens.forEach((list, player) => list.forEach((far, piece) => {
    const place = placeOf(seats[player], piece, far), key = place.join();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ button: pieces[player][piece], place, far });
  }));
  for (const group of groups.values()) {
    group.forEach(({ button, place: [x, y], far }, i) => {
      const many = group.length, turn = i / many * 2 * Math.PI + Math.PI / 4, away = many > 1 ? .23 : 0;
      button.style.left = (x + .5 + away * Math.cos(turn)) / size * 100 + '%';
      button.style.top = (y + .5 + away * Math.sin(turn)) / size * 100 + '%';
      button.style.setProperty('--scale', many > 2 ? .55 : many > 1 ? .68 : 1);
      button.classList.toggle('waiting', far < 0);
    });
  }
}

const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];   // which of nine places have a dot
function drawDie(value) {
  if (find('die').dataset.value === String(value)) return;
  find('die').dataset.value = value;
  find('die').innerHTML = value ? Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[value].includes(i) ? 'pip' : ''}"></i>`).join('') : '<b>?</b>';
}

function drawTable() {
  buildBoard();
  const { table } = game, moves = canAct() ? allowedMoves() : [], canThrow = moves[0] === 'roll', mover = rules.moverOf(table);
  placePieces(table.tokens);
  pieces.forEach((list, player) => list.forEach((button, piece) => {
    const far = table.tokens[player][piece], move = moveFor(player, piece, moves);
    button.disabled = move === null;
    button.classList.toggle('movable', move !== null && settings.showMoves);
    button.classList.toggle('hinted', hint !== null && player === mover && hint === String(piece));
    const where = far < 0 ? t('atHome') : rules.isHome(game.mode, far) ? t('finished') : t('steps', { n: far });
    button.setAttribute('aria-label', t('pieceLabel', { name: nameOf(player), n: piece + 1, where }));
  }));
  drawDie(table.shown);
  find('die').className = `die seat${table.seats[table.turn]}`;
  find('die').classList.toggle('ready', canThrow);
  find('die').disabled = !canThrow;
  find('die').setAttribute('aria-label', canThrow ? t('throwDie') : t('dieShows', { n: table.shown ?? 0 }));
}

// Pieces on the same place are one choice. Which move belongs to a tap on this piece? null when there is none.
function moveFor(player, piece, moves) {
  const { tokens } = game.table, mover = rules.moverOf(game.table);
  if (player !== mover || !moves.length || moves[0] === 'roll' || moves[0] === 'pass') return null;
  return moves.find(move => tokens[mover][Number(move)] === tokens[mover][piece]) ?? null;
}

function tapPiece(player, piece) {
  const move = moveFor(player, piece, canAct() ? allowedMoves() : []);
  if (move !== null) act(move);
}

/* ---------- Showing a move ---------- */

// Once all people are home, the computers finish quickly
const onlyComputersLeft = () => game.table.places?.filter(isPerson).length === game.people;
const speed = () => (onlyComputersLeft() ? .15 : settings.fast ? .55 : 1);

async function showMove(move, before, isGone) {
  if (move === 'pass') return;
  find('die').classList.remove('ready');
  if (move === 'roll') {
    if (!prefersStill()) {
      find('die').animate([{ rotate: '0deg', scale: 1 }, { rotate: '200deg', scale: .8 }, { rotate: '360deg', scale: 1 }], { duration: 420 * speed() });
      for (let i = 0; i < 4; i++) {
        drawDie(1 + (i * 2 + game.table.shown) % 6);
        await wait(105 * speed());
        if (isGone()) return;
      }
    }
    return drawDie(game.table.shown);
  }
  if (prefersStill()) return;
  // Step by step over the squares
  const { player, piece, from, to, hit } = game.table.last, tokens = before.tokens.map(list => [...list]), button = pieces[player][piece];
  for (const list of pieces) for (const other of list) other.classList.remove('movable', 'hinted');
  button.classList.add('moving');
  for (let far = from < 0 ? 0 : from + 1; far <= to; far++) {
    tokens[player][piece] = far;
    placePieces(tokens);
    await wait(130 * speed());
    if (isGone()) return button.classList.remove('moving');
  }
  button.classList.remove('moving');
  if (hit.length) {
    for (const [other, victim] of hit) tokens[other][victim] = -1;
    placePieces(tokens);
    await wait(350 * speed());
  }
}

// The only piece that can move goes by itself, unless you do not want that
const playsItself = moves => settings.autoMove && moves[0] !== 'roll';

const pauseBefore = move => (move === 'roll' ? 380 : move === 'pass' ? 950 : 420) * speed();

/* ---------- Words ---------- */

const COLORS = ['red', 'green', 'yellow', 'blue'];
const playerName = player => t(COLORS[game.table.seats[player]]);
const markOf = player => 'seat' + game.table.seats[player];

function playerText(player) {
  const { mode, tokens, places = [] } = game.table, place = places.indexOf(player) + 1;
  if (place && game.table.playOn) return { text: t('place' + place), label: t('place' + place) };
  const home = tokens[player].filter(far => rules.isHome(mode, far)).length;
  return { text: `${home}/${tokens[player].length}`, label: t('homeCount', { n: home, all: tokens[player].length }) };
}

function messageNow() {
  const { table } = game, { die, turn, sixes, tries } = table, moves = allowedMoves(), isThirdSix = die === 6 && sixes >= 3 && !variantNow().european;
  let text;
  if (moves[0] === 'roll') text = t(sixes ? 'throwAgain' : tries && tries < 3 ? 'tryAgain' : 'throwDie');
  else if (moves[0] === 'pass') text = isThirdSix ? t('threeSixes') : t('cannotMove', { n: die });
  else text = t(rules.moverOf(table) === turn ? 'tapPiece' : 'tapPartner');
  return game.people > 1 ? t('someoneDoes', { name: nameOf(turn), what: text }) : text;
}

const describeHint = () => t('tryPiece');

function describeEnd() {
  const { playOn, places } = game.table;
  if (playOn) return places.map((player, i) => `${t('place' + (i + 1))} ${nameOf(player)}`).join(', ');
  return t(variantNow().partners ? 'endPartners' : 'endHome', { n: variantNow().pieces });
}

function rulesText() {
  const { european, startsOut, hitThrowsAgain, peaceful, partners } = variantNow();
  const playOn = game.table.playOn ? [t('rulePlayOn')] : [];
  if (european) return [t('ruleEuropeanStart'), t('ruleEuropeanLeave'), t('ruleHit'), t('ruleEuropeanFinish'), ...playOn, t('ruleDie')];
  return [
    t(startsOut ? 'ruleQuick' : 'ruleStart'), t(hitThrowsAgain ? 'ruleSixHunt' : 'ruleSix'),
    ...(peaceful ? [t('rulePeaceful')] : [t('ruleHit'), t(hitThrowsAgain ? 'ruleHunt' : 'ruleSafe')]),
    t('ruleFinish'), ...(partners ? [t('rulePartners')] : []), ...playOn, t('ruleDie')
  ];
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ hits: game.table.hits[me()], throws: game.table.throws[me()], sixes: game.table.sixCount[me()] });

const extraFacts = games => [[t('statHits'), sumOf(games, 'hits')], [t('statSixes'), percent(sumOf(games, 'sixes'), sumOf(games, 'throws'))]];

/* ---------- Start ---------- */

find('die').addEventListener('click', () => act('roll'));

startScreen();
