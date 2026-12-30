/*
  1560 Games Pinball, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  table.js: what a pinball table is made of.
  A table is a `plan`: { look, parts }, where parts is a list of building blocks such as { type: 'nest', side: 'left' }.
  buildTable(plan) turns that into walls to bounce off and places to roll over. It never changes during a game.

  The table is 100 wide and 180 high, and y goes down. A real table is about 51 cm wide, so 1 here is about half
  a centimetre. The bottom (flippers, slingshots, lanes) and the launch lane on the right are the same on every table.

  A wall is { x1, y1, x2, y2, half, bounce } with `half` its half thickness, and perhaps:
    part, spot    it belongs to that part, for example the second target of part 3
    kick          it hits back, with at least this speed
    isGate        only for balls that already left the launch lane
*/

const TABLE = { width: 100, height: 180 };
const BALL = 2.6;                             // radius
const MIDDLE = 46.3;                          // of the part where you play, without the launch lane
const STRIP = 6;                              // see strips in buildTable()
const EDGE = .8;                              // half the thickness of most walls
const LANE = { x: 95.3, floor: 169.4 };       // the launch lane
const CORNERS = [{ x: 32, y: 32, radius: 31, side: -1 }, { x: 68, y: 32, radius: 31, side: 1 }];     // the round top
const FLIPPER = { y: 158, out: 20.3, rest: .52, up: -.5, thick: 2, tip: 1.3 };       // angles in radians, down is more

// The other side of the table: the same place in the mirror
const across = (side, x) => (side === 'right' ? 2 * MIDDLE - x : x);

// How often a part must do its work before its light goes on. It grows with every round of lights.
const NEEDED = {
  lanes: () => 1,
  bumpers: round => 12 + 6 * round,
  orbit: round => 12 + 6 * round,
  bank: round => Math.min(3, 1 + round),
  targets: round => Math.min(3, 1 + round),
  centre: round => Math.min(3, 1 + round),
  nest: round => Math.min(4, 1 + round),
  rail: round => Math.min(4, 1 + round)
};
const hasLight = part => Object.hasOwn(NEEDED, part.type);

function buildTable({ parts }) {
  const walls = [], bumpers = [], rollovers = [], nests = [], spinners = [], rails = [];
  const wall = (x1, y1, x2, y2, more = {}) => walls.push({ x1, y1, x2, y2, half: EDGE, bounce: .35, ...more });
  const line = (points, more) => points.slice(1).forEach(([x, y], i) => wall(...points[i], x, y, more));
  const onSide = (side, points) => points.map(([x, y]) => [across(side, x), y]);

  /* ---------- The same on every table ---------- */
  wall(1, 32, 1, 180);
  wall(32, 1, 68, 1);
  wall(99, 32, 99, 180);
  wall(91.6, 42, 91.6, 180);
  wall(91.6, 42, 91.6, 9, { isGate: true });
  wall(91.6, LANE.floor + EDGE, 99, LANE.floor + EDGE, { bounce: .1 });
  for (const side of ['left', 'right']) {
    line(onSide(side, [[1, 111], [7, 117.5], [1, 123]]));                                  // keeps many balls out of the outer lane
    line(onSide(side, [[8.6, 128.5], [8.6, 145], [24.6, 155.7]]));                           // between the two lanes
    line(onSide(side, [[17.5, 127], [17.5, 141.5], [27.5, 148.2]]));                     // the slingshot
    const [[x1, y1], [x2, y2]] = onSide(side, [[17.5, 127], [27.5, 148.2]]);
    wall(x1, y1, x2, y2, { bounce: .4, kick: 135, sling: side });
  }

  /* ---------- The building blocks ---------- */
  parts.forEach((part, i) => {
    const { type, side } = part;
    if (type === 'lanes') {
      const wide = 9.2, left = MIDDLE - part.count * wide / 2;
      for (let n = 0; n <= part.count; n++) wall(left + n * wide, 20.5, left + n * wide, 28.5, { half: 1.1 });
      for (let n = 0; n < part.count; n++) rollovers.push({ part: i, spot: n, x: left + (n + .5) * wide, y: 25 });
    }
    if (type === 'bumpers') part.spots.forEach(([x, y], spot) => bumpers.push({ part: i, spot, x, y, radius: part.radius }));
    if (type === 'posts') part.spots.forEach(([x, y]) => wall(x, y, x, y, { half: 1.6, bounce: .7, isPost: true }));
    if (type === 'orbit') {
      line(onSide(side, [[10, 44], [10, 80], [12, 88]]));
      spinners.push({ part: i, x: across(side, 5.4), y: 64, half: 3.4 });
    }
    // A block against the side with three targets on it, that look down at the flipper on the other side
    if (type === 'bank' || type === 'targets') {
      line(onSide(side, [[1, 60], [13.5, 73], [5, 104], [1, 108]]));
      const [from, to] = onSide(side, [[14.9, 74.4], [7, 103.2]]);
      addTargets(i, from, to);
    }
    if (type === 'nest') {
      line(onSide(side, [[1, 62], [14, 75], [14, 79]]));
      line(onSide(side, [[1, 94], [12, 97], [1, 110]]));
      nests.push({ part: i, x: across(side, 6.4), y: 89, reach: 3.6, right: side === 'right' ? -80 : 80, down: 6 });
    }
    // A little roof in the middle, with targets under it
    if (type === 'centre') {
      const { y } = part;
      line([[MIDDLE - 6.2, y + 8], [MIDDLE + .8, y], [MIDDLE + 6.2, y + 8], [MIDDLE - 6.2, y + 8]]);
      addTargets(i, [MIDDLE - 6.2, y + 9.6], [MIDDLE + 6.2, y + 9.6]);
    }
    // A mouth that only opens at the bottom. The ball then goes up on a rail over the table, and down to the flippers.
    if (type === 'rail') {
      const x = across(side, 28), way = side === 'right' ? -1 : 1, out = across(part.crosses ? (side === 'left' ? 'right' : 'left') : side, 13.7);
      line([[x - 4.6, 97], [x - 4.6, 88], [x, 81.5], [x + 4.6, 88], [x + 4.6, 97]]);
      rails.push(makeRail(i, x, out, part.crosses ? 52 : 66, way));
    }
  });

  function addTargets(part, [x1, y1], [x2, y2]) {
    for (let spot = 0; spot < 3; spot++) {
      const at = share => [x1 + (x2 - x1) * share, y1 + (y2 - y1) * share];
      wall(...at((spot + .14) / 3), ...at((spot + .86) / 3), { half: .7, bounce: .45, part, spot });
    }
  }

  // The walls per strip of the table, so that a ball only has to look at those near its own height
  const strips = Array.from({ length: Math.ceil(TABLE.height / STRIP) + 2 }, (_, i) => walls.filter(({ y1, y2, half }) =>
    Math.min(y1, y2) - half - BALL <= (i + 1) * STRIP && Math.max(y1, y2) + half + BALL >= i * STRIP));
  return { walls, strips, bumpers, rollovers, nests, spinners, rails };
}

// The points of a rail, each with how far it is from the beginning: straight up, half a circle to `out`, and down
function makeRail(part, x, out, turn, way) {
  const points = [[x, 91]], radius = Math.abs(out - x) / 2, high = Math.min(radius, 22), middle = (x + out) / 2;
  for (let i = 0; i <= 24; i++) {
    const angle = Math.PI * i / 24;
    points.push([middle + (x - middle) * exact.cos(angle), turn - high * exact.sin(angle)]);
  }
  points.push([out, 126]);
  let far = 0;
  const path = points.map(([px, py], i) => {
    if (i) far += exact.hypot(px - points[i - 1][0], py - points[i - 1][1]);
    return { x: px, y: py, far };
  });
  return { part, x, way, path, length: far };
}

// Where are you on a rail after `far`, and how steeply does it go down there?
function onRail({ path, length: all }, far) {
  const i = Math.max(1, path.findIndex(point => point.far >= Math.min(far, all))), from = path[i - 1], to = path[i], length = to.far - from.far;
  const part = Math.max(0, Math.min(1, (far - from.far) / length));
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part, slope: (to.y - from.y) / length };
}

// Building takes a moment, so we remember the last tables. A plan is plain data, so its text is its name.
const built = new Map(), plans = new WeakMap();
function tableOf(world) {
  let table = plans.get(world.plan);
  if (table) return table;
  const name = JSON.stringify(world.plan);
  table = built.get(name) ?? buildTable(world.plan);
  built.set(name, table);
  plans.set(world.plan, table);
  return table;
}
