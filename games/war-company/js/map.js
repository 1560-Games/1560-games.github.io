/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  map.js: makes the map of a contract, and finds the way on it.
  Every map comes from its number and level: the same number always gives the same map and the same enemy.
  The dice are only used here. In the battle itself nothing is left to chance.
*/

const BLOCK = 5, BLOCKS_WIDE = 6, BLOCKS_HIGH = 6;      // the land is made of 6 by 6 blocks of 5 by 5 squares
const WIDE = BLOCKS_WIDE * BLOCK, START_ROW = BLOCKS_HIGH * BLOCK + 2, HIGH = START_ROW + 3;       // from START_ROW down is your side of the map

// Building blocks of 5 by 5 squares, turned and mirrored by chance.
//   .  open      f  forest     b  building     r  rock     h  house of the village
// Added later:  w  water   =  road   +  bridge
const BLOCKS = {
  wood:    ['.ff..', 'ffff.', 'fffff', '.fff.', '..f..'],
  copses:  ['ff...', 'ff..f', '.....', '..ff.', 'f.ff.'],
  fields:  ['.....', '.f...', '.....', '...f.', '.....'],
  factory: ['bbb..', 'bbb..', '.....', '..bb.', '..bb.'],
  offices: ['bb.bb', 'b...b', '.....', 'b.b.b', 'b.b.b'],
  ruins:   ['b..b.', '...f.', '.b...', '.f..b', '..b..'],
  hill:    ['.....', '.rr..', '.rrrf', '..rf.', '..f..'],
  crags:   ['r..f.', '...r.', '.f...', 'r..rr', '....r'],
  open:    ['.....', '.....', '.....', '.....', '.....']
};
const COMMON_BLOCKS = ['wood', 'copses', 'fields', 'fields', 'factory', 'offices', 'ruins', 'hill', 'crags', 'open'];
const VILLAGE = ['.h.h.', 'h...h', '.....', 'h...h', '.h.h.'];
const TARGET_BLOCK = ['b...b', '.....', '.....', '.....', 'b...b'];

// A row of numbers from 0 to 1 that is always the same for the same seed (the method is called mulberry32)
function makeDice(seed) {
  let state = seed | 0;
  const roll = () => {
    state = state + 0x6D2B79F5 | 0;
    let mix = Math.imul(state ^ state >>> 15, 1 | state);
    mix = mix + Math.imul(mix ^ mix >>> 7, 61 | mix) ^ mix;
    return ((mix ^ mix >>> 14) >>> 0) / 4294967296;
  };
  const below = n => Math.floor(roll() * n);
  return { roll, below, pick: list => list[below(list.length)] };
}

// Only square roots: these give the same answer in every browser. Math.hypot() and sines do not always.
const distance = (a, b) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
const isInside = (x, y) => x >= 0 && y >= 0 && x < WIDE && y < HIGH;
const groundAt = (map, x, y) => map.ground[Math.floor(y) * WIDE + Math.floor(x)];
const middleOf = cell => ({ x: cell % WIDE + .5, y: Math.floor(cell / WIDE) + .5 });
const cellOf = ({ x, y }) => Math.floor(y) * WIDE + Math.floor(x);

/* ---------- Who can go where ---------- */

const PACE = {                     // 0 means: cannot go there
  wheels: { '.': 1, f: .5, b: 0, h: 0, r: 0, w: 0, '=': 1.25, '+': 1.25 },
  robot:  { '.': 1, f: .8, b: .6, h: .6, r: 0, w: 0, '=': 1.1, '+': 1.1 },
  air:    { '.': 1, f: 1, b: 1, h: 1, r: 1, w: 1, '=': 1, '+': 1 }
};
const paceAt = (map, body, x, y) => (isInside(x, y) ? PACE[body][groundAt(map, x, y)] : 0);

// The fastest way from one square to another (Dijkstra's method). Gives a list of squares, without the first one,
// or null. `costOf` gives the price of a square, or 0 if you cannot go there.
function findWay(from, to, costOf) {
  const costs = new Float64Array(WIDE * HIGH).fill(Infinity), before = new Int16Array(WIDE * HIGH).fill(-1);
  const queue = [[0, from]];                                     // a heap: the cheapest is always first
  costs[from] = 0;
  while (queue.length) {
    const [cost, cell] = takeFirst(queue);
    if (cell === to) break;
    if (cost > costs[cell]) continue;
    const x = cell % WIDE, y = (cell - x) / WIDE;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dy) || !isInside(x + dx, y + dy)) continue;
      const next = cell + dy * WIDE + dx, price = costOf(next);
      // Not diagonally past the corner of something you cannot cross
      if (!price || (dx && dy && (!costOf(cell + dx) || !costOf(cell + dy * WIDE)))) continue;
      const total = cost + price * (dx && dy ? 1.4 : 1);
      if (total < costs[next]) { costs[next] = total; before[next] = cell; addTo(queue, [total, next]); }
    }
  }
  if (costs[to] === Infinity) return null;
  const way = [];
  for (let cell = to; cell !== from; cell = before[cell]) way.push(cell);
  return way.reverse();
}
const isCheaper = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
function addTo(heap, item) {
  let i = heap.push(item) - 1;
  for (let up; i > 0 && isCheaper(item, heap[up = i - 1 >> 1]); i = up) { heap[i] = heap[up]; heap[up] = item; }
}
function takeFirst(heap) {
  const first = heap[0], last = heap.pop();
  if (!heap.length) return first;
  let i = 0;
  for (;;) {
    let child = 2 * i + 1;
    if (child >= heap.length) break;
    if (child + 1 < heap.length && isCheaper(heap[child + 1], heap[child])) child++;
    if (!isCheaper(heap[child], last)) break;
    heap[i] = heap[child];
    i = child;
  }
  heap[i] = last;
  return first;
}

// All squares that a body can reach from your side of the map
function reachFrom(map, body) {
  const seen = new Uint8Array(WIDE * HIGH), list = [START_ROW * WIDE + 2];
  seen[list[0]] = 1;
  for (const cell of list) {
    const x = cell % WIDE, y = (cell - x) / WIDE;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = cell + dy * WIDE + dx;
      if (isInside(x + dx, y + dy) && !seen[next] && PACE[body][map.ground[next]]) { seen[next] = 1; list.push(next); }
    }
  }
  return seen;
}

// The square closest to a point where this body can come
function nearestSquare(map, body, point) {
  let best = 0, least = Infinity;
  for (let cell = 0; cell < WIDE * HIGH; cell++) {
    if (!map.reach[body][cell]) continue;
    const far = distance(middleOf(cell), point);
    if (far < least) { least = far; best = cell; }
  }
  return best;
}

// Takes out the bends that are only there because of the squares: a straight line is fine wherever it is just as fast
function straighten(map, body, from, points) {
  const kept = [];
  for (let i = 0; i < points.length;) {
    let far = i, slowest = paceAt(map, body, points[i].x, points[i].y);
    for (let next = i + 1; next < Math.min(points.length, i + 9); next++) {
      slowest = Math.min(slowest, paceAt(map, body, points[next].x, points[next].y));
      if (isOpenLine(map, body, from, points[next], slowest)) far = next;
    }
    from = points[far];
    kept.push(from);
    i = far + 1;
  }
  return kept;
}
// Room for a machine on both sides of the line, on ground that is not slower than `pace`
function isOpenLine(map, body, a, b, pace) {
  const long = distance(a, b), aside = { x: (a.y - b.y) / long * .35, y: (b.x - a.x) / long * .35 }, steps = Math.ceil(long * 3);
  for (let i = 0; i <= steps; i++) for (const side of [-1, 1]) {
    if (paceAt(map, body, a.x + (b.x - a.x) * i / steps + aside.x * side, a.y + (b.y - a.y) * i / steps + aside.y * side) < pace) return false;
  }
  return true;
}

// A path from a point along other points: { points, lengths, length }. The machines slide along it like beads on a string.
function makePath(map, body, start, stops) {
  const points = [{ x: start.x, y: start.y }];
  let cell = nearestSquare(map, body, start);
  for (const stop of stops) {
    const next = nearestSquare(map, body, stop);
    if (body === 'air') points.push(middleOf(next));
    else {
      const way = findWay(cell, next, at => { const pace = PACE[body][map.ground[at]]; return pace && 1 / pace; }) ?? [];
      points.push(...straighten(map, body, points.at(-1), way.map(middleOf)));
    }
    cell = next;
  }
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + distance(points[i - 1], points[i]));
  return { points, lengths, length: lengths.at(-1) };
}

// The point at some distance along a path, and its direction
function pointAt({ points, lengths, length }, way) {
  if (points.length === 1) return { ...points[0], dx: 0, dy: -1 };
  way = Math.min(Math.max(way, 0), length);
  let low = 1, high = points.length - 1;
  while (low < high) { const half = low + high >> 1; if (lengths[half] < way) low = half + 1; else high = half; }
  const a = points[low - 1], b = points[low], long = lengths[low] - lengths[low - 1] || 1, part = (way - lengths[low - 1]) / long;
  return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part, dx: (b.x - a.x) / long, dy: (b.y - a.y) / long };
}

/* ---------- Making a map ---------- */

// Turns a block a number of quarters, and mirrors it
function turn(rows, quarters, mirror) {
  let grid = rows.map(row => [...row]);
  for (; quarters > 0; quarters--) grid = grid.map((_, y) => grid.map((_, x) => grid[BLOCK - 1 - x][y]));
  return mirror ? grid.map(row => row.toReversed()) : grid;
}

// Targets:  post and depot are taken by robots, workshop and radar are destroyed, the village is freed.
const HOW = { post: 'take', depot: 'take', workshop: 'destroy', radar: 'destroy', village: 'free' };

const LEVEL_SEEDS = { easy: 1, medium: 2, hard: 3, severe: 4, extreme: 5 };

// picked: how strong the enemy is, and which try this is, see picked.js. Only tests/pick-maps.js gives its own.
function makeMap(level, number, picked = pickedFor(level, number)) {
  const dice = makeDice(number * 7919 + LEVEL_SEEDS[level] * 104729 + picked.turn * 15485863);
  const map = { level, number, ground: Array(WIDE * HIGH).fill('.') };
  const put = (column, row, rows) => rows.forEach((line, y) => line.forEach((kind, x) => { map.ground[(row * BLOCK + y) * WIDE + column * BLOCK + x] = kind; }));

  // Which targets, and in which blocks: the main one at the top, one beside or below it, and one halfway
  const main = dice.pick(['post', 'post', 'workshop']);
  const others = ['radar', 'depot', 'village'];
  const optional = main === 'post' ? ['workshop', dice.pick(others)] : [others.splice(dice.below(3), 1)[0], dice.pick(others)];
  if (dice.roll() < .5) optional.reverse();
  const all = Array.from({ length: BLOCKS_WIDE }, (_, column) => column), columns = [dice.below(BLOCKS_WIDE)];
  columns.push(dice.pick(all.filter(column => Math.abs(column - columns[0]) >= 2)));
  columns.push(dice.pick(all.filter(column => column !== columns[1])));
  const places = [[columns[0], 0], [columns[1], 1 + dice.below(2)], [columns[2], 3 + dice.below(2)]];
  map.targets = [main, ...optional].map((kind, i) => {
    const [column, row] = places[i];
    return { kind, how: HOW[kind], main: i === 0, x: column * BLOCK + 2.5, y: row * BLOCK + 2.5 };
  });

  for (let row = 0; row < BLOCKS_HIGH; row++) for (let column = 0; column < BLOCKS_WIDE; column++) {
    const target = places.findIndex(([x, y]) => x === column && y === row);
    const rows = target < 0 ? BLOCKS[dice.pick(COMMON_BLOCKS)] : map.targets[target].kind === 'village' ? VILLAGE : TARGET_BLOCK;
    put(column, row, turn(rows, dice.below(4), dice.roll() < .5));
  }
  for (let x = 0; x < WIDE; x++) if (dice.roll() < .2) map.ground[BLOCKS_HIGH * BLOCK * WIDE + x] = 'f';

  makeBarrier(map, dice);
  makeRoads(map);
  map.reach = Object.fromEntries(Object.keys(PACE).map(body => [body, reachFrom(map, body)]));
  makeEnemy(map, dice, LEVELS[level], picked.strength);
  return map;
}

// A river with two or three bridges, or a ridge with passes, right across the map. Some maps have none.
function makeBarrier(map, dice) {
  const kind = dice.pick(['river', 'river', 'ridge', 'none']);
  if (kind === 'none') return;
  map.barrier = kind;
  // Between two rows of blocks, so that it never runs through a target
  let y = dice.pick([14, 19]);
  const middle = y, gaps = [1 + dice.below(6), 22 + dice.below(6)];
  if (dice.roll() < .7) gaps.push(11 + dice.below(7));
  const isNearTarget = (x, y) => map.targets.some(target => Math.abs(target.x - x - .5) < 2.5 && Math.abs(target.y - y - .5) < 2);
  for (let x = 0; x < WIDE; x++) {
    const isGap = gaps.some(gap => x === gap || x === gap + 1), old = y;
    if (!isGap && !gaps.some(gap => x === gap + 2) && dice.roll() < .3) y = Math.min(middle + 1, Math.max(middle - 1, y + dice.pick([-1, 1])));
    if (isNearTarget(x, y) || isNearTarget(x, y + 1)) y = middle;
    for (let at = Math.min(y, old); at <= Math.max(y, old) + 1; at++) map.ground[at * WIDE + x] = kind === 'river' ? (isGap ? '+' : 'w') : isGap ? '.' : 'r';
    // Free banks at a crossing
    if (isGap) for (const at of [y - 1, y + 2]) if (!'+w'.includes(map.ground[at * WIDE + x])) map.ground[at * WIDE + x] = '.';
  }
  map.gaps = gaps.map(gap => ({ x: gap + 1, y: middle + 1 }));
}

// A road from your side to every target. It goes through woods and houses if it must, so every target can be reached.
function makeRoads(map) {
  const prices = { '.': 2, f: 4, b: 9, h: 30, r: 14, w: 0, '=': 1, '+': 1 };
  const starts = [5, 24];
  for (const { x, y } of [...map.targets].reverse()) {
    const from = START_ROW * WIDE + (Math.abs(x - starts[0]) < Math.abs(x - starts[1]) ? starts[0] : starts[1]);
    const way = findWay(from, cellOf({ x, y }), cell => prices[map.ground[cell]]);
    for (const cell of [from, ...way]) if (map.ground[cell] !== '+') map.ground[cell] = '=';
    // Diagonal steps must not squeeze between two corners: open one of them
    let last = from;
    for (const cell of way) {
      const dx = cell % WIDE - last % WIDE, isDiagonal = dx && Math.floor(cell / WIDE) !== Math.floor(last / WIDE);
      if (isDiagonal) for (const side of [last + dx, cell - dx]) if ('bhr'.includes(map.ground[side])) map.ground[side] = '.';
      last = cell;
    }
  }
}

/* ---------- The enemy ---------- */

// What a group is made of. Each kind has its own best answer, so no single plan is right for every map.
const GROUPS = {
  armour: ['tank', 'tank', 'rifle', 'repair', 'tank'],
  rifles: ['rifle', 'rifle', 'rocket', 'rifle', 'rifle'],
  rockets: ['rocket', 'rifle', 'rocket', 'hunter', 'rifle'],
  air:    ['drone', 'drone', 'rifle', 'drone', 'drone'],
  cars:   ['scout', 'hunter', 'scout', 'hunter', 'scout'],
  siege:  ['siege', 'rifle', 'rifle', 'siege', 'tank']
};
const NEW_MACHINES = [['rifle', 'rifle'], ['scout', 'rifle'], ['rocket', 'rifle'], ['drone', 'rifle'], ['hunter', 'scout']];

function makeEnemy(map, dice, { enemy, scouted, pause }, strength) {
  const [main, ...optional] = map.targets, kinds = Object.keys(GROUPS), groups = [];
  // Every kind once before one comes back
  let left = [];
  const nextKind = () => { if (!left.length) left = [...kinds]; return left.splice(dice.below(left.length), 1)[0]; };
  const add = (share, order, point, extra) => {
    const kind = nextKind(), machines = [];
    let money = enemy * strength * share;
    for (const machine of GROUPS[kind]) if (MACHINES[machine].price <= money + 3) { machines.push(machine); money -= MACHINES[machine].price; }
    if (!machines.length) machines.push('rifle');
    groups.push({ kind, machines, order, ...point, ...extra });
  };
  const near = ({ x, y }, dx, dy) => ({ x: Math.min(WIDE - 1, Math.max(1, x + dx)), y: Math.min(HIGH - 1, Math.max(1, y + dy)) });
  add(.22, 'guard', near(main, -1.5, 1.5));
  add(.14, 'guard', near(main, 2, 1));
  for (const target of optional) add(.16, 'guard', near(target, dice.roll() < .5 ? -1 : 1, 1));
  // Two groups drive back and forth, each on its own half, and one lies in wait at a crossing or in the middle
  const row = 8 + dice.below(5), low = 17 + dice.below(7), half = WIDE / 2;
  add(.11, 'patrol', { x: 3, y: row + .5 }, { to: { x: half + 4, y: row + .5 } });
  add(.11, 'patrol', { x: WIDE - 3, y: low + .5 }, { to: { x: half - 4, y: low + .5 } });
  add(.1, 'guard', map.gaps ? near(dice.pick(map.gaps), 0, -3) : { x: 6 + dice.below(18) + .5, y: 14.5 + dice.below(6) });

  groups.forEach(group => { group.isKnown = dice.roll() < scouted; });
  groups[0].isKnown = true;                                      // the guard at the main target is never a surprise
  if (groups.every(({ isKnown }) => isKnown)) groups.at(-1).isKnown = false;
  map.groups = groups;
  map.factory = { pause, machines: Array.from({ length: 5 }, () => dice.pick(NEW_MACHINES)) };
}

/* ---------- Names of places, for the report ---------- */

function placeName(map, point) {
  const target = map.targets.find(target => distance(target, point) < 3.2);
  if (target) return target.kind;
  if (map.gaps?.some(gap => distance(gap, point) < 3)) return map.barrier === 'river' ? 'bridge' : 'pass';
  if (point.y > START_ROW - 2) return 'start';
  const around = { f: 0, b: 0 };
  for (let y = Math.floor(point.y) - 1; y <= point.y + 1; y++) for (let x = Math.floor(point.x) - 1; x <= point.x + 1; x++) if (isInside(x, y)) around[groundAt(map, x, y)]++;
  return around.f >= 3 ? 'forest' : around.b >= 3 ? 'buildings' : 'field';
}
