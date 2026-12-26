/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  sites.js: the places to build a bridge, the vehicles, and the maker of new places.

  Places are counted in dots, 2 metres apart. x goes to the right from the left bank, y goes down from the road. So
  0,2 is a place on the left bank, 4 metres below the road. A site is:
    span      how wide the gap is. Always even: a piece of road is two dots long.
    up, down  how many dots you may build above and below the road
    rocks     [[x, y]]: fixed points besides the two ends of the road. Bars can push and pull on them.
              Below zero they lie above the road, on a tower beside the gap. Inside the gap they lie on a ledge of the bank.
    piers     [[x, y]]: the tops of pillars in the water
    keep      [x1, y1, x2, y2]: a part that has to stay free, for boats
    vehicle   a name from VEHICLES
    without   a material that is not for sale here
    scene     a name from SCENES in screen.js: what the land looks like
    budget    only for Strongest bridge: how much you may spend

  Most places are new every time. makeSite() puts them together from building blocks, see BLOCKS.
*/

// axles: metres behind the front axle, and the load on the whole axle in kN (10 kN is about a tonne).
// length: with the front and back that stick out, for the drawing.
const VEHICLES = {
  van:   { tonnes: 3.5, axles: [[0, 15], [3, 20]], nose: .9, tail: .9 },
  bus:   { tonnes: 18, axles: [[0, 70], [6, 110]], nose: 2.6, tail: 3 },
  truck: { tonnes: 20, axles: [[0, 70], [4, 130]], nose: 1.2, tail: 1.6 },
  lorry: { tonnes: 44, axles: [[0, 75], [3.6, 115], [8.6, 83], [9.9, 83], [11.2, 84]], nose: 1.3, tail: 1.4 },
  crane: { tonnes: 48, axles: [[0, 120], [1.65, 120], [4, 120], [5.65, 120]], nose: 1.9, tail: 1.6 },
  train: { tonnes: 88, axles: [[0, 220], [2.6, 220], [8.6, 220], [11.2, 220]], nose: 1.8, tail: 1.8 }
};

const EASY = [
  { span: 4, up: 3, down: 3, rocks: [[0, 2], [4, 2]], vehicle: 'van' },
  { span: 4, up: 3, down: 2, rocks: [], vehicle: 'truck' },
  { span: 6, up: 3, down: 3, rocks: [[0, 2], [6, 2]], vehicle: 'truck' },
  { span: 6, up: 3, down: 2, rocks: [], keep: [1, 1, 5, 2], vehicle: 'truck' },
  { span: 8, up: 3, down: 3, rocks: [], piers: [[4, 1]], vehicle: 'truck' },
  { span: 8, up: 3, down: 3, rocks: [[0, 2], [8, 2]], vehicle: 'truck' }
];
const MEDIUM = [
  { span: 8, up: 3, down: 1, rocks: [], vehicle: 'lorry' },
  { span: 8, up: 0, down: 3, rocks: [[0, 2], [8, 2]], vehicle: 'truck' },
  { span: 8, up: 2, down: 3, rocks: [], keep: [2, 1, 6, 3], vehicle: 'lorry' },
  { span: 10, up: 2, down: 3, rocks: [], piers: [[4, 1]], vehicle: 'lorry' },
  { span: 10, up: 4, down: 2, rocks: [[-2, 0], [12, 0]], vehicle: 'truck' },
  { span: 10, up: 3, down: 3, rocks: [[0, 3]], vehicle: 'lorry' }
];
const HARD = [
  { span: 10, up: 1, down: 1, rocks: [], vehicle: 'truck' },
  { span: 10, up: 0, down: 3, rocks: [], vehicle: 'lorry' },
  { span: 12, up: 2, down: 4, rocks: [], piers: [[6, 2]], vehicle: 'lorry' },
  { span: 12, up: 4, down: 3, rocks: [], keep: [2, 1, 10, 3], vehicle: 'lorry' },
  { span: 12, up: 4, down: 2, rocks: [[-2, 0], [14, 0]], vehicle: 'train' },
  { span: 12, up: 4, down: 4, rocks: [[0, 3], [12, 3]], vehicle: 'train' }
];

// For Strongest bridge: the same three places every time, so you can beat your own best
const STRONG = {
  short: { budget: 2000, span: 6, up: 5, down: 5, rocks: [], vehicle: 'truck' },
  middle: { budget: 3500, span: 8, up: 6, down: 6, rocks: [[0, 2], [8, 2]], vehicle: 'truck' },
  long: { budget: 6000, span: 12, up: 7, down: 7, rocks: [], vehicle: 'truck' },
  giant: { budget: 13000, span: 16, up: 7, down: 7, rocks: [], vehicle: 'truck' }
};

const COURSES = { easy: EASY, medium: MEDIUM, hard: HARD, ...Object.fromEntries(Object.entries(STRONG).map(([name, site]) => ['strong-' + name, [site]])) };

const isSamePlace = ([x1, y1], x2, y2) => x1 === x2 && y1 === y2;

// How far you may build beside the gap: as far as the rocks on the bank go, and at least one dot
const besideOf = ({ rocks }) => Math.max(1, ...rocks.map(([x]) => -x));

// The fixed points, for truss.js. On the right the road can slide a little, as on most real bridges: steel gets longer when it is hot.
function supportsOf({ span, rocks, piers = [] }) {
  const supports = { '0,0': 'pin', [`${span},0`]: 'roller' };
  for (const [x, y] of [...rocks, ...piers]) supports[`${x},${y}`] = 'pin';
  return supports;
}

function roadOf({ span }) {
  return Array.from({ length: span / 2 }, (_, i) => ({ x1: i * 2, y1: 0, x2: i * 2 + 2, y2: 0, kind: 'road' }));
}

const isInside = ([x1, y1, x2, y2], x, y) => x > x1 - .01 && x < x2 + .01 && y > y1 - .01 && y < y2 + .01;

// The ledges: rock that sticks out of a bank, below a fixed point inside the gap. [x1, y1, x2, y2]
const ledgesOf = ({ span, rocks }) => rocks.filter(([x, y]) => y > 0 && x > 0 && x < span).map(([x, y]) => (x < span / 2 ? [-1, y, x, 99] : [x, y, span + 1, 99]));

// May there be a joint here?
function isBuildable(site, x, y) {
  const { span, up, down, rocks, piers = [], keep } = site, beside = besideOf(site);
  if ([...rocks, ...piers].some(rock => isSamePlace(rock, x, y)) || (y === 0 && x >= 0 && x <= span && x % 2 === 0)) return true;
  if (y < -up || y > down || x < -beside || x > span + beside || y === 0) return false;
  if (y > 0 && (x <= 0 || x >= span)) return false;                              // in the rock of the bank
  if (piers.some(pier => x === pier[0] && y > pier[1]) || ledgesOf(site).some(ledge => isInside(ledge, x, y))) return false;
  return !keep || !isInside(keep, x, y);
}

// Does a bar between two good joints stay out of the rock, the pillar and the free part?
function isClear(site, { x1, y1, x2, y2 }) {
  const { span, piers = [], keep } = site, ledges = ledgesOf(site), steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 12);
  for (let i = 1; i < steps; i++) {
    const x = x1 + (x2 - x1) * i / steps, y = y1 + (y2 - y1) * i / steps;
    if (y > .02 && (x < -.02 || x > span + .02)) return false;
    if (piers.some(pier => Math.abs(x - pier[0]) < .3 && y > pier[1] + .4)) return false;
    if (ledges.some(([left, top, right, bottom]) => isInside([left - .1, top + .05, right - .02, bottom], x, y))) return false;
    if (keep && isInside([keep[0] + .05, keep[1] + .05, keep[2] - .05, keep[3] - .05], x, y)) return false;
  }
  return true;
}

/* ---------- New places ----------
   A place is put together from building blocks. A block changes a plain gap: it adds something to build on, or takes
   room away. `with` names the blocks that can come on top of it. The same seed always gives the same place. The Daily
   game counts on that: changing anything here changes it. (A game that was started keeps its place, see siteOf().)

   roll() gives the next number from 0 to 1, whole(low, high) a whole number, both ends included. */

const BLOCKS = {
  // Fixed points low in the banks, on both sides or on one
  rocks(site, { roll, whole }) {
    const low = whole(1, 4), side = roll();
    if (side < .8) site.rocks.push([0, low]);
    if (side < .6 || side >= .8) site.rocks.push([site.span, side < .3 ? whole(1, 4) : low]);
  },
  // A bank with a step in it
  ledges(site, { roll, whole }) {
    const wide = () => (site.span > 8 ? whole(1, 3) : 1), side = roll();
    if (side < .7) site.rocks.push([wide(), whole(2, 4)]);
    if (side < .4 || side >= .7) site.rocks.push([site.span - wide(), whole(2, 4)]);
  },
  // One pillar somewhere, or two in a long gap
  piers(site, { roll, whole }) {
    const { span } = site, two = span >= 10 && roll() < .5, inside = span / 2;
    if (two) { const from = whole(1, Math.floor(inside / 2) - 1) * 2, high = whole(1, 3); site.piers = [[from + 2, high], [span - from, roll() < .5 ? high : whole(1, 3)]].filter(([x], i, all) => !i || x !== all[0][0]); }
    else site.piers = [[2 * whole(Math.max(1, Math.floor(inside / 3)), Math.ceil(inside / 3 * 2)), whole(1, 3)]];
  },
  // High points beside the road, to hang cables on
  towers(site, { roll, whole }) {
    const high = whole(3, 5), side = roll();
    if (side < .85) site.rocks.push([-1, -high]);
    if (side < .7 || side >= .85) site.rocks.push([site.span + 1, -high]);
    site.up = Math.max(site.up, high);
  },
  // Points on the ground behind the banks, to pull on
  anchors(site) { site.rocks.push([-2, 0], [site.span + 2, 0]); },
  // Boats need a free way: over the whole width, or a part of it
  boats(site, { roll, whole }) {
    const { span } = site, isWide = span < 6 || roll() < .4, wide = isWide ? span - 2 : whole(2, Math.ceil(span / 2)), from = isWide ? 1 : whole(1, span - 1 - wide);
    site.keep = [from, whole(1, 2), from + wide, site.down];
  },
  // Power lines above the road: no room there
  wires(site) { site.up = 0; site.down = Math.max(4, site.down); },
  // High water: hardly any room below the road
  flood(site, { whole }) { site.down = whole(0, 1); site.up = Math.max(4, site.up); }
};
const FITS_WITH = { rocks: ['boats', 'anchors', 'wires'], ledges: ['wires', 'towers', 'anchors'], piers: ['rocks', 'wires', 'anchors'], towers: ['boats', 'flood'], anchors: ['boats', 'flood'], boats: ['anchors'], wires: ['rocks'], flood: ['towers', 'anchors'] };
const SCENE_NAMES = ['meadow', 'canyon', 'winter', 'city', 'evening'];

function makeSite(seed, { spans = [8, 10, 12], vehicles = ['truck', 'bus', 'lorry', 'crane'], blocks = Object.keys(BLOCKS), isRoomy = false, scarce = .25 } = {}, only = null) {
  for (let turn = 0; ; turn++) {
    let step = turn * 40;
    const roll = () => seededRandom(seed, ++step), whole = (low, high) => low + Math.floor(roll() * (high - low + 1)), pick = list => list[Math.floor(roll() * list.length)];
    const scene = SCENE_NAMES[Math.floor(seededRandom(seed, 999) * SCENE_NAMES.length)];
    // A phone is tall, so a wide place can also be high without making the dots smaller
    const span = pick(spans), [least, most] = span <= 6 ? [3, 5] : [5, 7];
    const site = { span, up: whole(least, most), down: whole(least, most), rocks: [], vehicle: pick(vehicles), scene };
    if (isRoomy) site.up = site.down = most;
    const first = pick(turn < 20 ? blocks : Object.keys(BLOCKS)), more = roll(), second = pick(FITS_WITH[first]), missing = roll(), kind = pick(['steel', 'cable', 'timber']);
    BLOCKS[first](site, { roll, whole });
    if (more < .45 && !isRoomy) BLOCKS[second](site, { roll, whole });
    if (missing < scarce && !only && turn < 12) site.without = kind;
    // Nothing deeper than the place itself, and only a place where we know a bridge that holds
    site.down = Math.max(site.down, ...[...site.rocks, ...(site.piers ?? [])].map(([, y]) => y));
    if (site.keep) site.keep[3] = site.down;
    if (turn > 200 || makeExample(site, only)) return site;
  }
}
