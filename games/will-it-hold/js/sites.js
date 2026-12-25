/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  sites.js: the places to build a bridge, the vehicles, and the maker of new places.

  Places are counted in dots, 2 metres apart. x goes to the right from the left bank, y goes down from the road. So
  0,2 is a place on the left bank, 4 metres below the road. A site is:
    span      how wide the gap is. Always even: a piece of road is two dots long.
    up, down  how many dots you may build above and below the road
    rocks     [[x, y]]: fixed points besides the two ends of the road. Bars can push and pull on them.
    pier      [x, y]: the top of a pillar in the water, or nothing
    keep      [x1, y1, x2, y2]: a part that has to stay free, for boats
    vehicle   a name from VEHICLES
    budget    only for Strongest bridge: how much you may spend
*/

// axles: metres behind the front axle, and the load on the whole axle in kN (10 kN is about a tonne).
// length: with the front and back that stick out, for the drawing.
const VEHICLES = {
  van:   { tonnes: 3.5, axles: [[0, 15], [3, 20]], nose: .9, tail: .9 },
  truck: { tonnes: 20, axles: [[0, 70], [4, 130]], nose: 1.2, tail: 1.6 },
  lorry: { tonnes: 44, axles: [[0, 75], [3.6, 115], [8.6, 83], [9.9, 83], [11.2, 84]], nose: 1.3, tail: 1.4 },
  train: { tonnes: 88, axles: [[0, 220], [2.6, 220], [8.6, 220], [11.2, 220]], nose: 1.8, tail: 1.8 }
};

const EASY = [
  { span: 4, up: 3, down: 3, rocks: [[0, 2], [4, 2]], vehicle: 'van' },
  { span: 4, up: 3, down: 2, rocks: [], vehicle: 'truck' },
  { span: 6, up: 3, down: 3, rocks: [[0, 2], [6, 2]], vehicle: 'truck' },
  { span: 6, up: 3, down: 2, rocks: [], keep: [1, 1, 5, 2], vehicle: 'truck' },
  { span: 8, up: 3, down: 3, rocks: [], pier: [4, 1], vehicle: 'truck' },
  { span: 8, up: 3, down: 3, rocks: [[0, 2], [8, 2]], vehicle: 'truck' }
];
const MEDIUM = [
  { span: 8, up: 3, down: 1, rocks: [], vehicle: 'lorry' },
  { span: 8, up: 0, down: 3, rocks: [[0, 2], [8, 2]], vehicle: 'truck' },
  { span: 8, up: 2, down: 3, rocks: [], keep: [2, 1, 6, 3], vehicle: 'lorry' },
  { span: 10, up: 2, down: 3, rocks: [], pier: [4, 1], vehicle: 'lorry' },
  { span: 10, up: 4, down: 2, rocks: [[-2, 0], [12, 0]], vehicle: 'truck' },
  { span: 10, up: 3, down: 3, rocks: [[0, 3]], vehicle: 'lorry' }
];
const HARD = [
  { span: 10, up: 1, down: 1, rocks: [], vehicle: 'truck' },
  { span: 10, up: 0, down: 3, rocks: [], vehicle: 'lorry' },
  { span: 12, up: 2, down: 4, rocks: [], pier: [6, 2], vehicle: 'lorry' },
  { span: 12, up: 4, down: 3, rocks: [], keep: [2, 1, 10, 3], vehicle: 'lorry' },
  { span: 12, up: 4, down: 2, rocks: [[-2, 0], [14, 0]], vehicle: 'train' },
  { span: 12, up: 4, down: 4, rocks: [[0, 3], [12, 3]], vehicle: 'train' }
];

// For Strongest bridge: the same three places every time, so you can beat your own best
const STRONG = {
  short: { budget: 2000, span: 6, up: 3, down: 2, rocks: [], vehicle: 'truck' },
  middle: { budget: 3500, span: 8, up: 3, down: 3, rocks: [[0, 2], [8, 2]], vehicle: 'truck' },
  long: { budget: 6000, span: 12, up: 4, down: 2, rocks: [], vehicle: 'truck' }
};
const FREE = {
  short: { span: 6, up: 4, down: 4, rocks: [[0, 2], [6, 2]], vehicle: 'truck' },
  middle: { span: 8, up: 4, down: 4, rocks: [[0, 2], [8, 2], [-2, 0], [10, 0]], vehicle: 'lorry' },
  long: { span: 12, up: 5, down: 4, rocks: [[0, 3], [12, 3], [-2, 0], [14, 0]], vehicle: 'lorry' }
};

const COURSES = { easy: EASY, medium: MEDIUM, hard: HARD, ...Object.fromEntries(['short', 'middle', 'long'].flatMap(name => [['strong-' + name, [STRONG[name]]], ['free-' + name, [FREE[name]]]])) };

const isSamePlace = ([x1, y1], x2, y2) => x1 === x2 && y1 === y2;

// How far you may build beside the gap: as far as the rocks on the bank go, and at least one dot
const besideOf = ({ rocks }) => Math.max(1, ...rocks.map(([x]) => -x));

// The fixed points, for truss.js. On the right the road can slide a little, as on most real bridges: steel gets longer when it is hot.
function supportsOf({ span, rocks, pier }) {
  const supports = { '0,0': 'pin', [`${span},0`]: 'roller' };
  for (const [x, y] of [...rocks, ...(pier ? [pier] : [])]) supports[`${x},${y}`] = 'pin';
  return supports;
}

function roadOf({ span }) {
  return Array.from({ length: span / 2 }, (_, i) => ({ x1: i * 2, y1: 0, x2: i * 2 + 2, y2: 0, kind: 'road' }));
}

const isInside = ([x1, y1, x2, y2], x, y) => x > x1 - .01 && x < x2 + .01 && y > y1 - .01 && y < y2 + .01;

// May there be a joint here?
function isBuildable(site, x, y) {
  const { span, up, down, rocks, pier, keep } = site, beside = besideOf(site);
  if (rocks.some(rock => isSamePlace(rock, x, y)) || (pier && isSamePlace(pier, x, y)) || (y === 0 && x >= 0 && x <= span && x % 2 === 0)) return true;
  if (y < -up || y > down || x < -beside || x > span + beside || y === 0) return false;
  if (y > 0 && (x <= 0 || x >= span)) return false;                              // in the rock of the bank
  if (pier && x === pier[0] && y > pier[1]) return false;
  return !keep || !isInside(keep, x, y);
}

// Does a bar between two good joints stay out of the rock, the pillar and the free part?
function isClear(site, { x1, y1, x2, y2 }) {
  const { span, pier, keep } = site, steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 12);
  for (let i = 1; i < steps; i++) {
    const x = x1 + (x2 - x1) * i / steps, y = y1 + (y2 - y1) * i / steps;
    if (y > .02 && (x < -.02 || x > span + .02)) return false;
    if (pier && Math.abs(x - pier[0]) < .3 && y > pier[1] + .4) return false;
    if (keep && isInside([keep[0] + .05, keep[1] + .05, keep[2] - .05, keep[3] - .05], x, y)) return false;
  }
  return true;
}

/* ---------- New places ----------
   The same seed always gives the same place. The Daily game counts on that: changing anything here changes it. */
function makeSite(seed, { spans = [6, 8, 10], vehicles = ['truck', 'truck', 'lorry'], only = null } = {}) {
  for (let turn = 0; ; turn++) {
    let step = turn * 20;
    const roll = () => seededRandom(seed, ++step), pick = list => list[Math.floor(roll() * list.length)];
    const span = pick(spans), kind = roll(), low = 1 + Math.floor(roll() * 2), height = roll(), depth = roll(), side = roll();
    const site = { span, up: 1 + Math.floor(height * 4), down: 1 + Math.floor(depth * 4), rocks: [], vehicle: pick(vehicles) };
    if (kind < .3) { site.down = Math.max(site.down, low + 1); site.rocks = side < .6 ? [[0, low], [span, low]] : side < .8 ? [[0, low]] : [[span, low]]; }
    else if (kind < .5) { site.pier = [side < .5 ? 2 * Math.floor(span / 4) : 2 * Math.ceil(span / 4), Math.min(low, site.down)]; site.down = Math.max(site.down, 2); }
    else if (kind < .7) { site.keep = [1, 1, span - 1, site.down]; site.up = Math.max(2, site.up); }
    else if (kind < .8) site.rocks = [[-2, 0], [span + 2, 0]];
    else if (kind < .9) { site.up = 0; site.down = Math.max(2, site.down); }
    // Only a place where we know a bridge that holds
    if (turn > 400 || makeExample(site, only)) return site;
  }
}
