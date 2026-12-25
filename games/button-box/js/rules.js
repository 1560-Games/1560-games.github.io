/*
  1560 Games Button Box, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules. Swap two buttons next to each other. Three or more of a colour in a row go away, the buttons above
  them fall down and new ones come in at the top. This file never touches the page, so the tests can use it too.

  The board is a list of buttons, from left to right and from top to bottom: { colour, kind, x, y }.
    colour   0 to 6, or KNOT for a knot, or null for a patchwork button
    kind     '' for an ordinary button. 'row' and 'column' clear a whole line, 'ring' clears everything around it, and
             'patch' (patchwork) clears all buttons of one colour
    x, y     only while it moves: where it comes from, counted in squares
  Everything in the world is plain data, so that it can be saved at any moment.

  The world goes from phase to phase. `clock` says how long the phase has lasted, in seconds.
    'still'  waits for you
    'swap'   two buttons change places
    'back'   they go back, because nothing came in a row
    'clear'  the buttons in `clearing` go away
    'fall'   the buttons above them fall
*/

const SIZE = 8, KNOT = -1;
const SWAP_TIME = .16, CLEAR_TIME = .24, GRAVITY = 55;      // GRAVITY in squares per second, per second

const columnOf = cell => cell % SIZE, rowOf = cell => Math.floor(cell / SIZE);
const isInside = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;
const areNeighbours = (a, b) => Math.abs(columnOf(a) - columnOf(b)) + Math.abs(rowOf(a) - rowOf(b)) === 1;

// Dice that go on where they were after saving. dice(world, 6) gives 0 to 5.
const dice = (world, count) => Math.floor(seededRandom(world.seed, ++world.throws) * count);

/* ---------- A new game ----------
   level: { colours, swaps, time }, see LEVELS in game.js. rule: which ending and which extras:
     'score'    a number of swaps, for the highest score
     'friend'   the same, but two players take turns
     'rush'     against the clock
     'endless'  goes on until no swap is possible
     'knots'    the same, but knots fall in between
     'orders'   collect the buttons that are asked, and then comes the next order
     'patches'  clear every piece of cloth, and then comes the next one */
function makeButtonWorld({ level, rule, seed }) {
  const world = {
    rule, level, seed, throws: 0, phase: 'still', clock: 0, board: [], clearing: [], swapped: null, chain: 0,
    score: 0, swaps: 0, cleared: 0, bestChain: 0, over: null
  };
  if (rule === 'friend') Object.assign(world, { scores: [0, 0], player: 0 });
  if (['score', 'friend', 'orders', 'patches'].includes(rule)) world.swapsLeft = level.swaps * (rule === 'friend' ? 2 : 1);
  if (rule === 'rush') world.timeLeft = level.time;
  fillBoard(world);
  if (rule === 'orders' || rule === 'patches') { world.stage = 0; world.swapsLeft = 0; nextStage(world); }
  return world;
}

const newButton = (world, colour = dice(world, world.level.colours)) => ({ colour, kind: '' });

// A full board without three in a row, on which at least one swap is possible
function fillBoard(world) {
  do {
    world.board = [];
    for (let cell = 0; cell < SIZE * SIZE; cell++) {
      const { board } = world, isThree = (colour, step, place) => place >= 2 && [1, 2].every(n => board[cell - n * step].colour === colour);
      let button;
      do button = newButton(world); while (isThree(button.colour, 1, columnOf(cell)) || isThree(button.colour, SIZE, rowOf(cell)));
      board.push(button);
    }
  } while (!findSwaps(world).length);
}

// Mixes the buttons that are there. If that never gives a good board, new ones come.
function mixBoard(world) {
  const { board } = world, places = board.flatMap(({ colour }, cell) => (colour === KNOT ? [] : [cell]));
  for (let tries = 0; tries < 100; tries++) {
    for (let i = places.length - 1; i > 0; i--) {
      const a = places[i], b = places[dice(world, i + 1)];
      [board[a], board[b]] = [board[b], board[a]];
    }
    if (!findGroups(board).length && findSwaps(world).length) return;
  }
  fillBoard(world);
}

/* ---------- Orders and pieces of cloth ---------- */

// A new order or a new piece of cloth. Swaps that you had left stay yours.
function nextStage(world) {
  const { level, rule } = world, stage = ++world.stage;
  world.swapsLeft += Math.max(level.swaps - stage + 1, Math.ceil(level.swaps * .6));
  if (rule === 'orders') {
    const colours = Array.from({ length: level.colours }, (_, colour) => colour);
    world.orders = Array.from({ length: stage < 3 ? 2 : stage < 7 ? 3 : 4 }, () =>
      ({ colour: colours.splice(dice(world, colours.length), 1)[0], left: Math.min(30, 8 + stage * 2) }));
    return;
  }
  // The cloth is the same on the left and on the right. Further on some of it lies double.
  world.cloth = Array(SIZE * SIZE).fill(0);
  const half = [...world.cloth.keys()].filter(cell => columnOf(cell) < SIZE / 2), mirror = cell => rowOf(cell) * SIZE + SIZE - 1 - columnOf(cell);
  let toDo = Math.min(half.length, 3 + stage * 2);
  for (; toDo > 0; toDo--) {
    const [cell] = half.splice(dice(world, half.length), 1);
    world.cloth[cell] = world.cloth[mirror(cell)] = stage > 3 && dice(world, 4) === 0 ? 2 : 1;
  }
}

const isStageDone = ({ orders, cloth }) => (orders ? orders.every(({ left }) => !left) : Boolean(cloth) && !cloth.some(Boolean));

/* ---------- Three in a row ---------- */

// All groups of buttons that go away: { cells, longest, isCross, way }. Lines of one colour that share a square are one group.
function findGroups(board) {
  const lines = [];
  for (const [step, isRow] of [[1, true], [SIZE, false]]) {
    for (let line = 0; line < SIZE; line++) {
      let cells = [];
      for (let place = 0; place <= SIZE; place++) {
        const cell = isRow ? line * SIZE + place : place * SIZE + line, colour = place < SIZE ? board[cell].colour : null;
        if (cells.length && colour === board[cells[0]].colour) { cells.push(cell); continue; }
        if (cells.length >= 3) lines.push({ cells, longest: cells.length, isCross: false, way: isRow ? 'row' : 'column' });
        cells = colour === null || colour === KNOT ? [] : [cell];
      }
    }
  }
  const groups = [];
  for (const line of lines) {
    const touching = groups.filter(({ cells }) => cells.some(cell => line.cells.includes(cell)));
    for (const group of touching) {
      groups.splice(groups.indexOf(group), 1);
      line.cells = [...new Set([...line.cells, ...group.cells])];
      if (group.longest > line.longest) Object.assign(line, { longest: group.longest, way: group.way });
      line.isCross = true;
    }
    groups.push(line);
  }
  return groups;
}

// Which special button does a group leave behind?
const kindFor = ({ longest, isCross, way }) => (longest >= 5 ? 'patch' : isCross ? 'ring' : longest === 4 ? way : '');

// Is this button in three of a colour in a row?
function isInRow(board, cell) {
  const { colour } = board[cell];
  if (colour === null || colour === KNOT) return false;
  return [[1, 0], [0, 1]].some(([right, down]) => {
    let count = 1;
    for (const way of [1, -1]) {
      for (let x = columnOf(cell) + way * right, y = rowOf(cell) + way * down; isInside(x, y) && board[y * SIZE + x].colour === colour; x += way * right, y += way * down) count++;
    }
    return count >= 3;
  });
}

// Two special buttons always work together. A patchwork button works with every button.
const areMagic = (one, other) => (one.kind === 'patch' && other.colour !== KNOT) || (other.kind === 'patch' && one.colour !== KNOT) || Boolean(one.kind && other.kind);

function canSwap(board, a, b) {
  if (!areNeighbours(a, b) || board[a].colour === KNOT || board[b].colour === KNOT) return false;
  if (areMagic(board[a], board[b])) return true;
  [board[a], board[b]] = [board[b], board[a]];
  const works = isInRow(board, a) || isInRow(board, b);
  [board[a], board[b]] = [board[b], board[a]];
  return works;
}

function findSwaps({ board }) {
  const swaps = [];
  for (let cell = 0; cell < SIZE * SIZE; cell++) {
    if (columnOf(cell) < SIZE - 1 && canSwap(board, cell, cell + 1)) swaps.push([cell, cell + 1]);
    if (rowOf(cell) < SIZE - 1 && canSwap(board, cell, cell + SIZE)) swaps.push([cell, cell + SIZE]);
  }
  return swaps;
}

// The best swap for a hint: the one that clears most at once, or most of what this game asks for. It does not know
// which buttons will fall in.
function bestSwap(world) {
  let best = null;
  for (const [a, b] of findSwaps(world)) {
    const board = [...world.board];
    [board[a], board[b]] = [board[b], board[a]];
    const { cells, made } = whatGoes(world, board, [a, b]);
    const wanted = cell => (world.orders?.some(({ colour, left }) => left && colour === board[cell].colour) || world.cloth?.[cell] ? 4 : 1);
    const value = cells.reduce((sum, cell) => sum + wanted(cell), 0) + made.length * 5;
    if (value > (best?.value ?? 0)) best = { value, cells: [a, b] };
  }
  return best?.cells ?? null;
}

/* ---------- Clearing ---------- */

// Works out what goes away on this board: { cells, made, blasts }. `made` are the special buttons that come instead,
// `blasts` the ones that go off, for the screen.
function whatGoes(world, board, swapped) {
  const goes = new Set(), made = [], blasts = [], waiting = [];
  const hit = cell => { if (!goes.has(cell)) { goes.add(cell); waiting.push(cell); } };
  const hitColour = colour => board.forEach((button, cell) => { if (button.colour === colour) hit(cell); });

  if (swapped && areMagic(board[swapped[0]], board[swapped[1]])) {
    const [one, other] = swapped.map(cell => board[cell]), [a, b] = swapped;
    goes.add(a).add(b);
    if (one.kind === 'patch' && other.kind === 'patch') {                         // everything goes
      board.forEach((_, cell) => goes.add(cell));
      blasts.push({ kind: 'patch', cell: a });
    } else if (one.kind === 'patch' || other.kind === 'patch') {                  // all buttons of that colour
      const partner = one.kind === 'patch' ? b : a;
      blasts.push({ kind: 'patch', cell: partner === a ? b : a });
      waiting.push(partner);
      hitColour(board[partner].colour);
    } else waiting.push(a, b);
  }
  for (const group of findGroups(board)) {
    group.cells.forEach(hit);
    const kind = kindFor(group);
    if (!kind) continue;
    // It comes where you moved a button, or else in the middle
    const cell = swapped?.find(place => group.cells.includes(place)) ?? group.cells[Math.floor(group.cells.length / 2)];
    made.push({ cell, kind, colour: kind === 'patch' ? null : board[cell].colour });
  }
  while (waiting.length) {
    const cell = waiting.shift(), { kind } = board[cell], x = columnOf(cell), y = rowOf(cell);
    if (!kind) continue;
    blasts.push({ kind, cell });
    for (let i = 0; i < SIZE; i++) {
      if (kind === 'row') hit(y * SIZE + i);
      if (kind === 'column') hit(i * SIZE + x);
    }
    if (kind === 'ring') for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (isInside(x + dx, y + dy)) hit((y + dy) * SIZE + x + dx);
    if (kind === 'patch') hitColour(mostOf(board));                               // hit by another one: takes the colour there is most of
  }
  // Knots come loose when a button next to them goes away
  for (const cell of [...goes]) {
    if (board[cell].colour === KNOT) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = columnOf(cell) + dx, y = rowOf(cell) + dy;
      if (isInside(x, y) && board[y * SIZE + x].colour === KNOT) goes.add(y * SIZE + x);
    }
  }
  return { cells: [...goes], made, blasts };
}

function mostOf(board) {
  const counts = Array(8).fill(0);
  for (const { colour } of board) if (colour >= 0 && colour !== null) counts[colour]++;
  return counts.indexOf(Math.max(...counts));
}

/* ---------- Playing ---------- */

const setPhase = (world, phase) => Object.assign(world, { phase, clock: 0 });

// Swaps two buttons. Returns the events, or an empty list if that is not possible now.
function swapButtons(world, a, b) {
  const { board } = world;
  if (world.phase !== 'still' || world.over || !areNeighbours(a, b) || board[a].colour === KNOT || board[b].colour === KNOT) return [];
  const works = canSwap(board, a, b);
  exchange(board, a, b);
  world.swapped = [a, b];
  setPhase(world, works ? 'swap' : 'back');
  return [{ type: works ? 'swap' : 'no' }];
}

function exchange(board, a, b) {
  [board[a], board[b]] = [{ ...board[b], x: columnOf(b), y: rowOf(b) }, { ...board[a], x: columnOf(a), y: rowOf(a) }];
}

// How long a button takes to fall so many squares
const fallTime = squares => Math.sqrt(2 * squares / GRAVITY);

// Plays one small step. Returns what happened, for the sounds and the screen.
function playButtons(world, seconds) {
  const events = [];
  if (world.over) return events;
  if (world.rule === 'rush') world.timeLeft = Math.max(0, world.timeLeft - seconds);
  world.clock += seconds;
  if (world.phase === 'still') {
    if (world.timeLeft === 0) end(world, 'time', events);
  } else if (world.phase === 'back' && world.clock >= SWAP_TIME * 2) {
    const [a, b] = world.swapped;
    exchange(world.board, a, b);
    rest(world);
    setPhase(world, 'still');
  } else if (world.phase === 'swap' && world.clock >= SWAP_TIME) {
    world.swaps++;
    if ('swapsLeft' in world) world.swapsLeft--;
    world.chain = 0;
    rest(world);
    clear(world, world.swapped, events);
  } else if (world.phase === 'clear' && world.clock >= CLEAR_TIME) fall(world, events);
  else if (world.phase === 'fall' && world.clock >= world.fallTime) {
    rest(world);
    if (findGroups(world.board).length) clear(world, null, events); else afterSwap(world, events);
  }
  return events;
}

// Nothing moves any more
function rest(world) {
  for (const button of world.board) { delete button.x; delete button.y; }
}

function clear(world, swapped, events) {
  const { board } = world, { cells, made, blasts } = whatGoes(world, board, swapped);
  world.chain++;
  world.bestChain = Math.max(world.bestChain, world.chain);
  const points = cells.length * 10 * world.chain;
  world.score += points;
  if (world.scores) world.scores[world.player] += points;
  world.cleared += cells.length;
  for (const cell of cells) {
    const order = world.orders?.find(({ colour }) => colour === board[cell].colour);
    if (order) order.left = Math.max(0, order.left - 1);
    if (world.cloth?.[cell]) world.cloth[cell]--;
  }
  Object.assign(world, { clearing: cells, made });
  setPhase(world, 'clear');
  events.push({ type: 'clear' + Math.min(5, world.chain), cells, points, chain: world.chain, near: swapped?.[1] ?? cells[Math.floor(cells.length / 2)] });
  if (blasts.length) events.push({ type: 'blast', blasts });
  if (made.length) events.push({ type: 'made' });
}

function fall(world, events) {
  const { board, clearing, made } = world, next = [];
  let farthest = 0;
  for (const { cell, kind, colour } of made) board[cell] = { colour, kind };
  const gone = new Set(clearing.filter(cell => !made.some(special => special.cell === cell)));
  for (let x = 0; x < SIZE; x++) {
    let y = SIZE - 1;
    for (let from = SIZE - 1; from >= 0; from--) {
      const cell = from * SIZE + x;
      if (gone.has(cell)) continue;
      next[y * SIZE + x] = from === y ? board[cell] : { ...board[cell], x, y: from };
      farthest = Math.max(farthest, y - from);
      y--;
    }
    const missing = y + 1;                                  // the new ones start above the board, in the same order
    for (; y >= 0; y--) next[y * SIZE + x] = { ...newOne(world), x, y: y - missing };
    farthest = Math.max(farthest, missing);
  }
  Object.assign(world, { board: next, clearing: [], made: [], fallTime: fallTime(farthest) });
  setPhase(world, 'fall');
  events.push({ type: 'fall' });
}

// In the variant Knots, more and more knots come in between
function newOne(world) {
  if (world.rule === 'knots' && dice(world, 1000) < Math.min(220, 20 + world.swaps * 2)) return { colour: KNOT, kind: '' };
  return newButton(world);
}

// Everything lies still again: is it over, is there a new order, can you still go on?
function afterSwap(world, events) {
  setPhase(world, 'still');
  if (world.scores) world.player = 1 - world.player;
  if (isStageDone(world)) {
    nextStage(world);
    events.push({ type: 'stage' });
  }
  if (world.swapsLeft === 0) return end(world, 'swaps', events);
  if (world.timeLeft === 0) return end(world, 'time', events);
  if (findSwaps(world).length) return;
  if (world.rule === 'endless' || world.rule === 'knots') return end(world, 'stuck', events);
  mixBoard(world);
  events.push({ type: 'mix' });
}

function end(world, why, events) {
  world.over = why;
  events.push({ type: 'over' });
}
