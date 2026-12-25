/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  example.js: designs a bridge that holds, for every place. It sets the goal, and it is what the lamp shows.
  It is a decent bridge, not the best one: players can find a cheaper one.

  makeExample() tries a number of well-known shapes at different heights. For every shape it calculates the whole ride, and gives
  every bar the cheapest material that can take its largest force. Other materials change the forces a bit, so it calculates again
  until everything holds. The cheapest shape wins.
*/

const bar = (x1, y1, x2, y2) => ({ x1, y1, x2, y2, kind: 'steel' });

/* Every shape is a function (from, to, height) => bars, for a piece of road from one support to the next.
   A height above zero is below the road, because y goes down. */
const SHAPES = {
  // Triangles: /\/\/\ with a straight bar at the other side of the road
  zigzag(from, to, height) {
    const bars = [];
    for (let x = from + 1; x < to; x += 2) {
      bars.push(bar(x - 1, 0, x, height), bar(x, height, x + 1, 0));
      if (x + 2 < to) bars.push(bar(x, height, x + 2, height));
    }
    return bars;
  },
  // Upright bars, with one slanted bar in every field
  upright(from, to, height) {
    const bars = [], middle = (from + to) / 2;
    for (let x = from + 2; x < to; x += 2) {
      bars.push(bar(x, 0, x, height));
      if (x + 2 < to) bars.push(bar(x, height, x + 2, height), x < middle ? bar(x, height, x + 2, 0) : bar(x, 0, x + 2, height));
    }
    bars.push(bar(from, 0, from + 2, height), bar(to - 2, height, to, 0));
    return bars;
  },
  // Higher in the middle than at the ends, as an arch
  arch(from, to, height) {
    const bars = [], half = (to - from) / 2, place = x => Math.sign(height) * Math.max(1, Math.round(Math.abs(height) * (1 - ((x - from - half) / half) ** 2)));
    for (let x = from + 2; x < to; x += 2) {
      bars.push(bar(x, 0, x, place(x)));
      if (x + 2 < to) bars.push(bar(x, place(x), x + 2, place(x + 2)), x < from + half ? bar(x, place(x), x + 2, 0) : bar(x, 0, x + 2, place(x + 2)));
    }
    bars.push(bar(from, 0, from + 2, place(from + 2)), bar(to - 2, place(to - 2), to, 0));
    return bars;
  }
};

// Bars from two fixed points below to every joint of the road, like two open hands
function fan({ span, rocks }) {
  const left = rocks.find(([x, y]) => x === 0 && y > 0), right = rocks.find(([x, y]) => x === span && y > 0);
  if (!left || !right) return null;
  const bars = [];
  for (let x = 2; x < span; x += 2) bars.push(bar(...left, x, 0), bar(x, 0, ...right));
  return bars;
}

function* shapesFor(site) {
  const { span, up, down, pier } = site, joined = fan(site);
  if (joined) yield joined;
  const parts = pier ? [[0, pier[0]], [pier[0], span]] : [[0, span]];
  for (const shape of Object.values(SHAPES)) for (let height = -Math.min(up, 4); height <= Math.min(down, 4); height++) {
    if (!height) continue;
    const bars = parts.flatMap(([from, to]) => shape(from, to, height));
    // On a pillar that is lower than the road stands a post
    if (pier && pier[1] > 0 && !bars.some(({ x1, x2, y1, y2 }) => x1 === pier[0] && x2 === pier[0] && Math.max(y1, y2) >= pier[1])) bars.push(bar(pier[0], 0, ...pier));
    yield bars;
  }
}

const isPossible = (site, bars) => bars.every(piece => isBuildable(site, piece.x1, piece.y1) && isBuildable(site, piece.x2, piece.y2) && isClear(site, piece));

// Joints that you pay for: all except the ones of the road and the fixed points
function paidJoints(site, bars) {
  const free = supportsOf(site), joints = new Set();
  for (const { x1, y1, x2, y2, kind } of bars) if (kind !== 'road') for (const [x, y] of [[x1, y1], [x2, y2]]) if (y !== 0 && !free[keyOf(x, y)]) joints.add(keyOf(x, y));
  return joints.size;
}
const costOf = (site, bars) => bars.reduce((sum, piece) => sum + priceOf(piece), 0) + paidJoints(site, bars) * JOINT_PRICE;

// Gives every bar the cheapest material that holds. Returns the bars, or null if even steel is too weak.
function pickMaterials(site, shape, only) {
  const road = roadOf(site), supports = supportsOf(site), vehicle = VEHICLES[site.vehicle], allowed = only ? [only] : ['timber', 'cable', 'steel'];
  let bars = shape.map(piece => ({ ...piece, kind: only ?? 'steel' }));
  const least = bars.map(() => 0);                       // a bar that was too weak never gets that material again
  for (let round = 0; round < 7; round++) {
    const result = envelope(makeStructure([...road, ...bars], supports), vehicle, site.span, { step: .8 });
    if (result.loose) return null;
    if (result.worst <= .97 && round > 0) return bars;
    if (result.most.slice(0, road.length).some(({ use }) => use > 1) && round > 2) return null;
    let failed = false;
    bars = bars.map((piece, i) => {
      const { pull, push } = result.most[i + road.length], metres = lengthOf(piece);
      const holds = kind => (kind !== 'cable' || push < .5) && Math.max(useOf(kind, metres, pull), useOf(kind, metres, -push)) <= .93;
      if (round > 0 && result.most[i + road.length].use > .97) least[i] = Math.max(least[i], allowed.indexOf(piece.kind) + 1);
      const kind = allowed.filter((name, place) => place >= least[i] && holds(name)).sort((a, b) => MATERIALS[a].price - MATERIALS[b].price)[0];
      if (!kind) failed = true;
      return { ...piece, kind: kind ?? 'steel' };
    });
    if (failed) return null;
  }
  return null;
}

// The best shape for a place: { bars, cost }, or null. `only` is the one material you may use. With `fewest` the number of bars counts.
function makeExample(site, only = null, fewest = false) {
  let best = null;
  for (const shape of shapesFor(site)) {
    if (!isPossible(site, shape)) continue;
    const bars = pickMaterials(site, shape, only);
    if (!bars) continue;
    const cost = Math.ceil(costOf(site, bars) / 100) * 100;
    const isBetter = !best || (fewest && bars.length !== best.bars.length ? bars.length < best.bars.length : cost < best.cost);
    if (isBetter) best = { bars, cost };
  }
  return best;
}
