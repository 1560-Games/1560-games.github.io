/*
  Dominoes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the line on the table and your own tiles: drawing them, tapping them, and what is said about them.
  Everything around the table is in board-match-screen.js. The top of that file says what these functions are for.
*/

/* ---------- One tile ---------- */

// Which of the nine places of a half have a dot, from the top left to the bottom right
const PIPS = ['', '4', '08', '048', '0268', '02468', '023568', '0234568', '01235678', '012345678'];

const halfHtml = number => `<span class="half">${Array.from({ length: 9 }, (_, i) => `<i${PIPS[number].includes(i) ? ' class="pip"' : ''}></i>`).join('')}</span>`;
const tileHtml = (a, b) => halfHtml(a) + halfHtml(b);
const nameOfTile = (a, b) => t('tileName', { a, b });

/* ---------- The line ----------
   The line starts in the middle. One arm grows to the right, and turns down and back when there is no room.
   The other one grows to the left and turns up. Everything is measured in half tiles: a tile is 2 long and 1 wide.

   An arm is at a point (x, y), the middle of the edge where the next tile goes, and it goes on in the
   direction (dx, dy). `half` is how far it may go from the middle before it turns. */

function layArm(numbers, x, y, dx, half, down) {
  const places = [];
  let dy = 0, isTurning = false, along = dx;
  for (const [near, far] of numbers) {
    const isDouble = near === far, last = places.at(-1);
    if (dy) {
      // One tile went down: now go back the other way, next to its far half
      along = -along;
      x = last.x + along * .5;
      y = last.y + dy * .5;
      dy = 0;
      isTurning = false;
    } else if (last && !isDouble && Math.abs(x + along * 2) > half && x * along > 0) isTurning = true;
    if (isTurning) {
      dy = down;
      // Leave the row at the last half tile. A double lies across, so it sticks out further
      const from = { x: last.x + (last.isDouble ? 0 : along * .5), y: y + dy * (last.isDouble ? 1 : .5) };
      places.push({ x: from.x, y: from.y + dy, dx: 0, dy, isDouble });
      continue;
    }
    const long = isDouble ? 1 : 2;
    places.push({ x: x + along * long / 2, y, dx: along, dy: 0, isDouble });
    x += along * long;
  }
  return places;
}

// The places of all tiles: { x, y, angle } of their middles
function layLine(line, first, half) {
  if (!line.length) return [];
  const [a, b] = line[first], start = { x: 0, y: 0, dx: 1, dy: 0, isDouble: a === b }, reach = start.isDouble ? .5 : 1;
  const right = layArm(line.slice(first + 1), reach, 0, 1, half, 1);
  // In the left arm the second number of a tile is the one against the line
  const left = layArm(line.slice(0, first).reverse().map(([far, near]) => [near, far]), -reach, 0, -1, half, -1);
  const angleOf = ({ dx, dy, isDouble }, isLeft) => {
    // A tile stands upright with its first number at the top. Turn it so that the right number is against the line.
    const angle = dy > 0 ? 0 : dy < 0 ? 180 : dx > 0 ? -90 : 90;
    return angle + (isLeft ? 180 : 0) + (isDouble ? 90 : 0);
  };
  return [...left.map(place => ({ ...place, angle: angleOf(place, true) })).reverse(),
    { ...start, angle: angleOf(start, false) }, ...right.map(place => ({ ...place, angle: angleOf(place, false) }))];
}

// The box around all places, in half tiles
function boxOf(places) {
  const box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (const { x, y, dy, isDouble } of places) {
    const isUpright = Boolean(dy) !== isDouble, wide = isUpright ? .5 : 1, high = isUpright ? 1 : .5;
    box.left = Math.min(box.left, x - wide); box.right = Math.max(box.right, x + wide);
    box.top = Math.min(box.top, y - high); box.bottom = Math.max(box.bottom, y + high);
  }
  return box;
}

// Tries a few widths, and takes the one that gives the biggest tiles on this screen
function bestLayout(line, first, width, height) {
  let best = null;
  for (let half = 4; half <= 24; half++) {
    const places = layLine(line, first, half), box = boxOf(places);
    const unit = Math.min(width / (box.right - box.left), height / (box.bottom - box.top), 32);
    if (!best || unit > best.unit + .2) best = { places, box, unit };
  }
  return best;
}

/* ---------- What you have tapped so far ---------- */

let picked = null;       // a tile that fits at both ends, now choose one

function forgetTaps() { picked = null; }

const isTableEmpty = () => !game.table.line.length;

/* ---------- Drawing ---------- */

let shownTiles = new Map();                  // the elements of the tiles on the table, by the name of the tile
let shownGame = null;

// The ends where a tile can go now: with a picked tile, or for a hint. A list of moves.
function targets() {
  if (hint !== null && hint.length === 3 && !isTableEmpty()) return [hint];
  return picked && canAct() ? allowedMoves().filter(move => move.startsWith(picked)) : [];
}

function drawLine() {
  const { table } = game, element = find('line'), wanted = targets(), line = [...table.line], key = [game.place?.table, game.place?.round, game.seed, table.round].join();
  if (shownGame !== key) {                                 // another round: start with an empty table
    for (const tile of shownTiles.values()) tile.remove();
    shownTiles = new Map();
    shownGame = key;
  }
  // The free places also lie in the line, so that there is always room for them
  let { first } = table;
  const [leftEnd, rightEnd] = line.length ? rules.endsOf(table) : [];
  const other = (move, end) => (Number(move[0]) === end ? Number(move[1]) : Number(move[0]));
  const left = wanted.find(move => move[2] === 'L'), right = wanted.find(move => move[2] === 'R');
  if (left) { line.unshift([other(left, leftEnd), leftEnd]); first++; }
  if (right) line.push([rightEnd, other(right, rightEnd)]);

  const width = element.clientWidth - 8, height = element.clientHeight - 8, layout = line.length ? bestLayout(line, first, width, height) : null;
  const seen = new Set(), spots = new Map([['L', null], ['R', null]]);
  line.forEach(([a, b], i) => {
    const isLeft = left && i === 0, isRight = right && i === line.length - 1;
    const { x, y, angle } = layout.places[i], { box, unit } = layout;
    const style = {
      left: 4 + (width - (box.right - box.left) * unit) / 2 + (x - box.left) * unit + 'px',
      top: 4 + (height - (box.bottom - box.top) * unit) / 2 + (y - box.top) * unit + 'px',
      rotate: angle + 'deg', width: unit * .94 + 'px', height: unit * 1.94 + 'px'
    };
    if (isLeft || isRight) return spots.set(isLeft ? 'L' : 'R', { style, move: isLeft ? left : right, end: isLeft ? leftEnd : rightEnd });
    const name = `${Math.min(a, b)}${Math.max(a, b)}`;
    seen.add(name);
    let tile = shownTiles.get(name);
    if (!tile) {
      tile = document.createElement('div');
      tile.className = 'tile';
      tile.innerHTML = tileHtml(a, b);
      element.append(tile);
      shownTiles.set(name, tile);
    }
    tile.classList.toggle('last', table.last?.move.slice(0, 2) === name);
    Object.assign(tile.style, style);
  });
  for (const [name, tile] of shownTiles) if (!seen.has(name)) { tile.remove(); shownTiles.delete(name); }
  for (const [side, spot] of spots) {
    const button = find('spot' + side);
    button.hidden = !spot;
    if (!spot) continue;
    Object.assign(button.style, spot.style);
    button.dataset.move = spot.move;
    button.setAttribute('aria-label', t('layAt', { n: spot.end }));
  }
  // For screen readers the whole line is one sentence
  element.setAttribute('aria-label', table.line.length ? t('lineLabel', { ends: rules.endsOf(table).join(', '), n: table.line.length }) : t('lineEmpty'));
}

// The player whose tiles you see: you, or whoever has the phone
const shownHand = () => Math.max(viewer, 0);

function drawHand() {
  const hand = game.table.hands[shownHand()], moves = canAct() ? allowedMoves() : [], element = find('hand');
  // Up to seven next to each other, otherwise two rows
  const perRow = hand.length <= 7 ? 7 : Math.max(7, Math.ceil(hand.length / 2)), room = Math.min(element.clientWidth, 560);
  element.style.setProperty('--width', Math.floor(Math.min(44, room / perRow - 5, element.clientHeight / (hand.length > 7 ? 4.3 : 2.1) - 2)) + 'px');
  const html = hand.map(tile => {
    if (covered) return '<div class="tile back"></div>';
    const fits = moves.some(move => move.startsWith(tile)), isHint = hint?.length === 3 && hint.startsWith(tile);
    const state = [isHint || tile === picked ? 'picked' : '', settings.showMoves && canAct() && !fits ? 'dimmed' : ''].join(' ');
    return `<button class="tile ${state}" data-tile="${tile}" ${fits ? '' : 'disabled'} aria-label="${nameOfTile(tile[0], tile[1])}">${tileHtml(tile[0], tile[1])}</button>`;
  }).join('');
  if (element.dataset.shown === html) return;
  element.dataset.shown = html;
  const focused = element.contains(document.activeElement) ? document.activeElement.dataset.tile : null;
  element.innerHTML = html;
  if (focused) element.querySelector(`[data-tile="${focused}"]`)?.focus();
}

function drawTable() {
  const { mode, stock } = game.table, { keeps } = rules.VARIANTS[mode], mustDraw = canAct() && allowedMoves()[0] === 'draw';
  drawHand();
  drawLine();
  find('pile').hidden = keeps === undefined;
  find('pile').disabled = !mustDraw;
  find('pile').classList.toggle('ready', mustDraw);
  find('pile').querySelector('b').textContent = Math.max(0, stock.length - (keeps ?? 0));
  find('pile').setAttribute('aria-label', t('pileLabel', { n: Math.max(0, stock.length - (keeps ?? 0)) }));
}

/* ---------- Showing a move ---------- */

// The tile flies from the hand, or from the name of the player, to its place in the line
async function showMove(move, before, isGone) {
  const player = before.turn, isOwn = player === shownHand();
  const start = move.length === 3 && isOwn ? find('hand').querySelector(`[data-tile="${move.slice(0, 2)}"]`) : move === 'draw' ? find('pile') : find('players-top').children[player];
  const from = (start ?? find('hand')).getBoundingClientRect();
  drawPlayers();
  drawTable();
  if (move.length !== 3 && !(move === 'draw' && isOwn)) return;
  const target = move === 'draw' ? [...find('hand').children].find(tile => tile.dataset.tile === game.table.hands[player].at(-1)) : shownTiles.get(move.slice(0, 2));
  if (!target || prefersStill()) return;
  const to = target.getBoundingClientRect();
  target.style.zIndex = 3;
  const flight = target.animate([
    { translate: `calc(${from.left + from.width / 2 - to.left - to.width / 2}px${move === 'draw' ? '' : ' - 50%'}) calc(${from.top + from.height / 2 - to.top - to.height / 2}px${move === 'draw' ? '' : ' - 50%'})`, opacity: .6 },
    { translate: move === 'draw' ? '0 0' : '-50% -50%', opacity: 1 }
  ], { duration: settings.fast ? 200 : 380, easing: 'ease-out' });
  await flight.finished.catch(() => {});
  target.style.zIndex = '';
  // Points on the way: give everybody time to read them
  if (game.table.made && !isGone()) {
    say(t('madePoints', { name: nameOf(player), n: game.table.made }));
    await wait(settings.fast ? 700 : 1300);
  }
}

const pauseBefore = move => (move === 'pass' ? 1100 : move === 'draw' ? 450 : 800) * (settings.fast ? .5 : 1);

/* ---------- Tapping ---------- */

function tapTile(tile) {
  if (!canAct()) return;
  const moves = allowedMoves().filter(move => move.startsWith(tile));
  if (!moves.length) return;
  if (moves.length === 1) return act(moves[0]);
  hint = null;
  picked = picked === tile ? null : tile;
  draw();
}

/* ---------- Words ---------- */

function playerText(player) {
  const { hands, scores, mode } = game.table, n = hands[player].length;
  const made = rules.VARIANTS[mode].multiple && scores[player] ? ` +${scores[player]}` : '';
  return { text: `<i class="small-tile"></i>${n}${made}`, label: t('tiles', { n }) + made };
}

function messageNow() {
  const { table } = game, moves = allowedMoves();
  if (moves[0] === 'pass') return t('mustPass');
  if (moves[0] === 'draw') return t('mustDraw');
  if (picked) return t('pickEnd');
  if (table.opening) return t('opening', { tile: nameOfTile(table.opening[0], table.opening[1]) });
  if (isTableEmpty()) return t('startFree');
  // What the others just did
  const { last } = table;
  if (last?.move === 'pass' && last.player !== table.turn) return t('hePassed', { name: nameOf(last.player) });
  return t('tapTile');
}

// For an invitation: nobody knows yet who has that tile
const startText = () => t('highestStarts');

const describeHint = () => t('tryTile');

function describeEnd() {
  const { hands, over } = game.table, left = hands.map((hand, player) => ({ name: nameOf(player), n: rules.handPips(hand) }));
  const list = left.map(({ name, n }) => t('nameAndNumber', { name, n })).join(', ');
  return `${t(over.reason === 'out' ? 'endOut' : 'endBlocked')} ${t('endLeft', { list })}`;
}

function rulesText() {
  const { highest, keeps, multiple, partners } = rules.VARIANTS[game.mode];
  return [
    t('ruleFit', { highest }), t('ruleFirst'),
    keeps === undefined ? t('rulePass') : keeps ? t('ruleDrawKeep', { keeps }) : t('ruleDrawAll'),
    ...(multiple ? [t('ruleMultiple', { n: multiple }), t('ruleMultipleDouble')] : []),
    ...(partners ? [t('rulePartners')] : []),
    t('ruleEnd'), t(partners ? 'rulePointsPartners' : multiple ? 'rulePointsRounded' : 'rulePoints', { n: multiple ?? 1 }), t('ruleTip')
  ];
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ points: totals()[me()], best: Math.max(0, ...game.rounds.map(points => points[me()])) });

function extraFacts(games) {
  const alone = games.filter(({ level }) => level !== 'friends');
  return [[t('statPoints'), sumOf(alone, 'points')], [t('statBestRound'), Math.max(0, ...alone.map(({ best }) => best))]];
}

/* ---------- Start ---------- */

find('hand').addEventListener('click', event => {
  const tile = event.target.closest('button')?.dataset.tile;
  if (tile) tapTile(tile);
});
for (const side of ['L', 'R']) find('spot' + side).addEventListener('click', () => act(find('spot' + side).dataset.move));
find('pile').addEventListener('click', () => act('draw'));
// The tiles get another size when the screen does, for example when you turn the phone
new ResizeObserver(() => { if (view !== 'home' && busy !== 'moving') drawTable(); }).observe(find('line'));

startScreen();
