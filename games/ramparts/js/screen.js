/*
  Roads and Ramparts, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  screen.js: the map, the tile in your hand, and what is said about them.
  Everything around the map is in board-match-screen.js. The top of that file says what these functions are for.
  How a tile looks is in draw-tile.js.

  You tap a place on the map, and your tile appears there. The same tile lies big below the map: there you tap a
  ring to plant a flag. A button lays the tile. So nothing small has to be hit exactly.
*/

const variantNow = () => rules.VARIANTS[game.mode];

/* ---------- The tile in your hand ---------- */

// slot: which tile, of the ones you can choose from. x and y are null until you tap a place. flag: a part of the tile, or -1
const NOTHING = { slot: 0, x: null, y: null, turn: 0, flag: -1 };
let held = { ...NOTHING };
let kept = null;                       // the free places, worked out once per turn: see spotsNow()

const isPlaced = () => held.x !== null;
const heldKind = () => game.table.hand[held.slot] ?? game.table.hand[0];
const heldMove = () => rules.asText(held);

// The places where the tile you hold can go: { x, y, turns }
function spotsNow() {
  const { table } = game, kind = heldKind();
  if (kept?.table !== table || kept.size !== table.map.length || kept.kind !== kind) {
    const spots = rules.spotsOf(table).map(spot => ({ x: spot.x, y: spot.y, turns: rules.turnsAt(spot, kind) })).filter(({ turns }) => turns.length);
    kept = { table, size: table.map.length, kind, spots };
  }
  return kept.spots;
}

const partsNow = () => rules.preview(game.table, heldKind(), held.x, held.y, held.turn);

function pickSlot(slot) {
  if (!canAct() || slot === held.slot) return;
  hint = null;
  held = { ...NOTHING, slot };
  draw();
}

function pickPlace(x, y) {
  if (!canAct()) return;
  const spot = spotsNow().find(one => one.x === x && one.y === y);
  if (!spot) return;
  if (held.x === x && held.y === y) return turnTile();
  hint = null;
  held = { ...held, x, y, flag: -1, turn: spot.turns.includes(held.turn) ? held.turn : spot.turns[0] };
  draw();
}

// On the map only the turns that fit there, in your hand all of them
function turnTile() {
  if (!canAct()) return;
  hint = null;
  const turns = isPlaced() ? spotsNow().find(({ x, y }) => x === held.x && y === held.y).turns : rules.TILES[heldKind()].turns;
  held = { ...held, flag: -1, turn: turns[(turns.indexOf(held.turn) + 1) % turns.length] };
  draw();
}

function pickFlag(part) {
  if (!canAct() || !isPlaced()) return;
  hint = null;
  held = { ...held, flag: held.flag === part ? -1 : part };
  draw();
}

const layTile = () => { if (isPlaced()) act(heldMove()); };
const forgetTaps = () => { held = { ...NOTHING }; };

/* ---------- Looking around the map ----------
   The map can be bigger than the screen. view of the map: `cell` is the size of a tile in pixels, and x and y say
   which place is in the middle of the screen. As long as you do not move it yourself, it follows the game. */

const SMALLEST = 34, HANDY = 46, LARGEST = 130;            // pixels
const camera = { x: 0, y: 0, cell: 90, follows: true };

// The places in use, with room for one more on every side
function boundsOf({ map, mode }) {
  const { size } = rules.VARIANTS[mode];
  if (size) { const half = size / 2; return { left: -half, right: half, top: -half, bottom: half }; }
  const xs = map.map(({ x }) => x), ys = map.map(({ y }) => y), room = 1.55;
  return { left: Math.min(...xs) - room, right: Math.max(...xs) + room, top: Math.min(...ys) - room, bottom: Math.max(...ys) + room };
}

const stageSize = () => { const { clientWidth, clientHeight } = find('stage'); return [clientWidth || 300, clientHeight || 300]; };

// Keeps the land on the screen
function clampCamera() {
  const { left, right, top, bottom } = boundsOf(game.table), [wide, high] = stageSize();
  const clamp = (value, from, to, room) => { const half = room / camera.cell / 2; return to - from <= half * 2 ? (from + to) / 2 : Math.max(from + half, Math.min(to - half, value)); };
  camera.x = clamp(camera.x, left, right, wide);
  camera.y = clamp(camera.y, top, bottom, high);
}

// The whole map if the tiles stay big enough, otherwise the part around the last tile
function followGame(smallest = HANDY) {
  const { left, right, top, bottom } = boundsOf(game.table), [wide, high] = stageSize();
  const fitting = Math.min(wide / (right - left), high / (bottom - top), 110), last = game.table.map.at(-1);
  camera.cell = Math.max(smallest, fitting);
  Object.assign(camera, { x: last.x, y: last.y });
}

function drawCamera() {
  clampCamera();
  const map = find('board'), { x, y, cell } = camera;
  map.style.setProperty('--cell', `${Math.round(cell * 10) / 10}px`);
  map.style.transform = `translate(${Math.round(-x * cell)}px, ${Math.round(-y * cell)}px)`;
}

function connectMap() {
  const stage = find('stage'), fingers = new Map();
  let moved = false, pinch = 0;
  const placeAt = (x, y) => {
    const { left, top, width, height } = stage.getBoundingClientRect();
    return [camera.x + (x - left - width / 2) / camera.cell, camera.y + (y - top - height / 2) / camera.cell];
  };
  // Another size, with the same place under the fingers
  const zoomTo = (cell, x, y) => {
    const [px, py] = placeAt(x, y), { left, top, width, height } = stage.getBoundingClientRect();
    camera.follows = false;
    camera.cell = Math.max(SMALLEST, Math.min(LARGEST, cell));
    camera.x = px - (x - left - width / 2) / camera.cell;
    camera.y = py - (y - top - height / 2) / camera.cell;
    drawCamera();
  };
  const middle = () => { const list = [...fingers.values()]; return [list.reduce((sum, [x]) => sum + x, 0) / list.length, list.reduce((sum, [, y]) => sum + y, 0) / list.length]; };
  const apart = () => { const [[x1, y1], [x2, y2]] = [...fingers.values()]; return Math.hypot(x1 - x2, y1 - y2); };

  stage.addEventListener('pointerdown', event => {
    if (event.button || view === 'home') return;
    if (!fingers.size) moved = false;
    fingers.set(event.pointerId, [event.clientX, event.clientY]);
    if (fingers.size === 2) { pinch = apart(); moved = true; }
  });
  stage.addEventListener('pointermove', event => {
    if (!fingers.has(event.pointerId)) return;
    const before = middle(), [fromX, fromY] = fingers.get(event.pointerId);
    // A finger always trembles a little: that is still a tap
    if (!moved && Math.hypot(event.clientX - fromX, event.clientY - fromY) < 8) return;
    if (!moved) { moved = true; stage.setPointerCapture(event.pointerId); }
    fingers.set(event.pointerId, [event.clientX, event.clientY]);
    const after = middle();
    camera.follows = false;
    camera.x -= (after[0] - before[0]) / camera.cell;
    camera.y -= (after[1] - before[1]) / camera.cell;
    if (fingers.size === 2) { const now = apart(); zoomTo(camera.cell * now / (pinch || now), ...after); pinch = now; }
    else drawCamera();
  });
  const lift = event => { fingers.delete(event.pointerId); };
  for (const name of ['pointerup', 'pointercancel']) window.addEventListener(name, lift);
  // After dragging, the browser still sends a click. That one does not count
  stage.addEventListener('click', event => { if (moved) { event.stopPropagation(); event.preventDefault(); moved = false; } }, true);
  stage.addEventListener('wheel', event => {
    event.preventDefault();
    zoomTo(camera.cell * (event.deltaY < 0 ? 1.12 : .89), event.clientX, event.clientY);
  }, { passive: false });
  new ResizeObserver(() => { if (view !== 'home') { if (camera.follows) followGame(); drawCamera(); } }).observe(stage);
}

/* ---------- Drawing ---------- */

let drawnGame = null, shownTiles = [];                    // the tiles that are on the page now

const flagOnTile = ({ kind, turn, player, flag }) => (flag < 0 ? '' : standing(flagHtml(player), flagPlace(rules.TILES[kind], flag, turn)));

function drawTable() {
  const { table } = game, isTurn = canAct();
  if (hint !== null) held = rules.parse(hint);
  // Only what changed is drawn again: a big map has a thousand little shapes
  const wanted = table.map.map(({ x, y, kind, turn, player, flag }, i) => [x, y, kind, turn, player, flag, i === table.map.length - 1 && i > 0].join());
  const tiles = find('tiles');
  if (drawnGame !== game) { tiles.innerHTML = ''; shownTiles = []; drawnGame = game; Object.assign(camera, { follows: true }); }
  while (tiles.children.length > wanted.length) tiles.lastChild.remove();
  let isNew = shownTiles.length !== wanted.length;
  wanted.forEach((key, i) => {
    if (shownTiles[i] === key && tiles.children[i]) return;
    const tile = table.map[i], html = `<div class="place${key.endsWith('true') ? ` last f${tile.player}` : ''}" style="--x:${tile.x};--y:${tile.y}">${tileSvg(tile.kind, tile.turn, flagOnTile(tile))}</div>`;
    if (tiles.children[i]) tiles.children[i].outerHTML = html;
    else tiles.insertAdjacentHTML('beforeend', html);
  });
  shownTiles = wanted;
  find('sea').hidden = !variantNow().size;
  find('sea').style.setProperty('--size', variantNow().size ?? 0);

  // The free places. Without "Show possible moves" they are there, but you do not see them
  const spots = isTurn ? spotsNow() : [];
  const html = spots.map(({ x, y, turns }) => (held.x === x && held.y === y ? '' :
    `<button class="place spot ${settings.showMoves ? '' : 'unseen'} ${turns.includes(held.turn) ? 'fits' : ''}" style="--x:${x};--y:${y}" data-place="${x},${y}" aria-label="${t('placeLabel', { x, y })}"></button>`)).join('') +
    (isTurn && isPlaced() ? `<button class="place ghost" style="--x:${held.x};--y:${held.y}" data-place="${held.x},${held.y}" aria-label="${t('turnIt')}">${tileSvg(heldKind(), held.turn, flagOnTile({ ...held, kind: heldKind(), player: table.turn }))}</button>` : '');
  if (find('spots').dataset.shown !== html) find('spots').innerHTML = find('spots').dataset.shown = html;
  if (isNew && camera.follows) followGame();
  drawCamera();
  drawHand(isTurn);
}

// The big tile below the map, with rings where a flag may go
function drawHand(isTurn) {
  const { table } = game, kind = heldKind(), hasTile = kind !== undefined;
  find('hand').hidden = !hasTile;
  if (!hasTile) return;
  let rings = '';
  if (isTurn && isPlaced()) {
    const tile = rules.TILES[kind], parts = rules.partsOf(game.mode, kind), free = rules.freeParts(table, partsNow());
    rings = free.map(part => {
      const [x, y] = flagPlace(tile, part, held.turn), isOn = held.flag === part;
      return `<button class="ring f${table.turn}" style="left:${x}%;top:${y}%" data-flag="${part}" aria-pressed="${isOn}" aria-label="${t('flagOn', { what: t(parts[part].kind) })}">${isOn ? `<svg viewBox="-20 -20 40 40" aria-hidden="true">${flagHtml(table.turn)}</svg>` : ''}</button>`;
    }).join('');
  }
  const html = tileSvg(kind, held.turn) + rings;
  if (find('big-tile').dataset.shown !== html) {
    const focus = document.activeElement?.dataset?.flag;
    find('big-tile').innerHTML = find('big-tile').dataset.shown = html;
    if (focus !== undefined) find('big-tile').querySelector(`[data-flag="${focus}"]`)?.focus();
  }
  find('big-tile').classList.toggle('waiting', !isTurn);
  const choice = variantNow().hand ? table.hand.map((one, slot) => `<button data-slot="${slot}" aria-pressed="${slot === held.slot}" aria-label="${t('tileNumber', { n: slot + 1 })}">${tileSvg(one, 0)}</button>`).join('') : '';
  if (find('choice').dataset.shown !== choice) find('choice').innerHTML = find('choice').dataset.shown = choice;
  find('choice').hidden = !choice;
  find('left').textContent = t('tilesLeft', { n: table.pile.length + (table.hands ? table.hands.flat().length : 1) });
  const turns = isPlaced() && isTurn ? spotsNow().find(({ x, y }) => x === held.x && y === held.y)?.turns ?? [] : rules.TILES[kind].turns;
  find('turn-button').disabled = !isTurn || turns.length < 2;
  find('lay-button').disabled = !isTurn || !isPlaced();
  find('lay-button').textContent = t(held.flag >= 0 && isTurn ? 'putWithFlag' : 'putIt');
}

/* ---------- Seeing a move happen ---------- */

async function showMove(move, before, isGone) {
  drawTable();
  const { gains, map } = game.table, isStill = prefersStill(), last = find('tiles').lastElementChild;
  if (!isStill) last?.classList.add('landing');
  if (before.map.length === map.length || !gains.length) { await wait(settings.fast ? 200 : 380); return; }
  await wait(settings.fast ? 150 : 300);
  if (isGone()) return;
  // Light up what is finished. At the end of the game there is too much for that: then the table of points tells it
  const shown = game.table.over ? [] : gains;
  for (const { tiles, players, points } of shown) {
    for (const tile of tiles) find('tiles').children[tile]?.classList.add('done', 'f' + players[0]);
    // The points float above the middle of it
    const x = tiles.reduce((sum, tile) => sum + map[tile].x, 0) / tiles.length, y = tiles.reduce((sum, tile) => sum + map[tile].y, 0) / tiles.length;
    find('spots').insertAdjacentHTML('beforeend', `<div class="place gain" style="--x:${x};--y:${y}">${players.map(player => `<b class="f${player}">+${points}</b>`).join('')}</div>`);
  }
  find('spots').dataset.shown = '';
  await wait(settings.fast ? 700 : 1300);
  for (const tile of find('tiles').querySelectorAll('.done')) tile.classList.remove('done', ...(tile.classList.contains('last') ? [] : ['f0', 'f1', 'f2', 'f3']));
  if (!isGone()) find('spots').innerHTML = '';
}

const pauseBefore = () => (settings.fast ? 200 : 600);

/* ---------- Words ---------- */

const FLAG_ICON = '<svg class="small-flag" viewBox="0 0 12 14" aria-hidden="true"><path d="M2 13V1h9L8.5 4.5 11 8H2"/></svg>';

const markOf = player => 'm' + player;

function playerText(player) {
  const { score, flags } = game.table;
  return { text: `${score[player]} <small>${FLAG_ICON}${flags[player]}</small>`, label: t('pointsAndFlags', { points: score[player], flags: flags[player] }) };
}

function messageNow() {
  const text = tellTile();
  return game.people > 1 ? t('someoneDoes', { name: nameOf(game.table.turn), what: text }) : text;
}

function tellTile() {
  const { table } = game;
  if (!isPlaced()) {
    const text = t(variantNow().hand ? 'pickTile' : 'pickPlace');
    return table.thrown ? `${t('thrownAway', { n: table.thrown })} ${text}` : text;
  }
  const parts = partsNow();
  if (held.flag < 0) return t(!table.flags[table.turn] ? 'noFlagsLeft' : rules.freeParts(table, parts).length ? 'pickFlag' : 'noFlagHere');
  const thing = parts[held.flag], { kind, count, open } = thing, what = t(kind);
  if (kind === 'field') {
    const { things } = rules.look(table), near = new Set([...thing.joins].flatMap(({ towns }) => [...towns]));
    // Towns on this tile that go on in one that is already there count once
    const own = [...new Set(thing.towns.map(town => parts[town]))].filter(({ joins }) => ![...joins].some(old => [...near].some(id => things.get(id) === old)));
    return t('flagField', { what, towns: near.size + own.length });
  }
  const points = t('points', { n: rules.pointsFor(kind, count, thing) });
  return open ? t(kind === 'mill' ? 'flagMill' : 'flagOpen', { what, points, open }) : t('flagDone', { what, points });
}

function describeHint(move) {
  const { slot, flag } = rules.parse(move);
  return flag < 0 ? t('tryTile') : t('tryFlag', { what: t(rules.partsOf(game.mode, game.table.hand[slot])[flag].kind) });
}

const describeEnd = () => t(variantNow().goal && Math.max(...game.table.score) >= variantNow().goal ? 'endRace' : 'endScore');

// The points of everybody, by kind
function endDetails() {
  const { by, score } = game.table, players = score.map((_, player) => player), kinds = ['town', 'road', 'mill', 'canal', 'field'].filter(kind => by.some(points => points[kind]));
  const row = (title, values) => `<tr><th scope="row">${title}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`;
  return `<table class="results scores"><thead><tr><td></td>${players.map(player => `<th scope="col">${asHtml(nameOf(player))}</th>`).join('')}</tr></thead>
    <tbody>${kinds.map(kind => row(t(kind), by.map(points => points[kind]))).join('')}</tbody><tfoot>${row(t('total'), score)}</tfoot></table>`;
}

function rulesText() {
  const { flags, meadows, canals, size, hand, goal, partners } = variantNow(), special = { ruleMeadows: meadows, ruleCanals: canals, ruleIsland: size, ruleThree: hand, ruleRace: goal, rulePartners: partners };
  return [
    ...Object.keys(special).filter(key => special[key]).map(key => t(key)),
    ...['ruleLay', 'ruleFlag', 'ruleBack', 'ruleTown', 'ruleRoad', 'ruleMill', 'ruleEnd'].map(key => t(key)), t('ruleFlags', { n: flags }), t('ruleHow'), t('ruleTip')
  ];
}

/* ---------- Statistics ---------- */

const extraDetails = () => ({ points: game.table.score[me()], town: game.table.most[me()] });

function extraFacts(games) {
  const most = name => Math.max(0, ...games.filter(({ level }) => level !== 'friends').map(played => played[name] ?? 0));
  return [[t('statMost'), most('points')], [t('statTown'), most('town')]];
}

/* ---------- Start ---------- */

connectMap();
connectList('stage', 'place', place => pickPlace(...place.split(',').map(Number)));
connectList('big-tile', 'flag', part => pickFlag(Number(part)));
connectList('choice', 'slot', slot => pickSlot(Number(slot)));
find('turn-button').addEventListener('click', turnTile);
find('lay-button').addEventListener('click', layTile);
find('whole-button').addEventListener('click', () => { camera.follows = true; followGame(12); drawCamera(); });
document.addEventListener('keydown', event => {
  if (view === 'home' || document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key.toLowerCase() === 'r') turnTile();
});

startScreen();
