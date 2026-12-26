/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  example.js: designs a bridge that holds, for every place. It sets the goal, and it is what the lamp shows.
  It is a decent bridge, not the best one: players can find a cheaper one.

  makeExample() tries a number of well-known shapes at different heights. For every shape it calculates the whole ride, and gives
  every bar the cheapest material that can take its largest force. That gives a first price. Other materials change the forces a
  bit, so the cheapest shapes are calculated again until everything holds. The first one that does wins.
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

// Bars from the fixed points beside or below the road to its joints, like open hands. Every joint gets a bar from both sides,
// or with isSplit only from the closest one.
function fan({ span, rocks }, isSplit) {
  const lefts = rocks.filter(([x, y]) => y && x < span / 2), rights = rocks.filter(([x, y]) => y && x > span / 2);
  if (!lefts.length || !rights.length) return null;
  const bars = [];
  for (let x = 2; x < span; x += 2) for (const left of lefts.slice(0, 1)) {
    if (!isSplit || x <= span / 2) bars.push(bar(...left, x, 0));
    if (!isSplit || x >= span / 2) bars.push(bar(x, 0, ...rights[0]));
  }
  return bars;
}

/* All bridges to try for a place. The road is cut in parts at the pillars, and every part gets the same shape. A pillar holds the
   road with one post, or with three bars that spread out. Then the parts in between are shorter. Slanted bars from fixed points
   in the banks can do the same at the ends. */
function* shapesFor(site) {
  const { span, up, down, rocks, piers = [] } = site;
  for (const isSplit of [true, false]) { const joined = fan(site, isSplit); if (joined) yield joined; }
  const left = rocks.find(([x, y]) => y > 0 && x < span / 2), right = rocks.find(([x, y]) => y > 0 && x > span / 2);
  for (const spreads of piers.length ? [false, true] : [false]) for (const leans of left || right ? [false, true] : [false]) {
    const held = [], joints = new Set([0, span]);
    for (const [x, y] of piers) for (const aside of spreads ? [-2, 0, 2] : [0]) if (x + aside > 0 && x + aside < span) { held.push(bar(x + aside, 0, x, y)); joints.add(x + aside); }
    if (leans) for (const [rock, x] of [[left, 2 * Math.ceil((left?.[0] ?? 0) / 2 + .5)], [right, 2 * Math.floor((right?.[0] ?? 0) / 2 - .5)]]) if (rock && x > 0 && x < span) { held.push(bar(...rock, x, 0)); joints.add(x); }
    const places = [...joints].sort((a, b) => a - b), parts = places.slice(1).map((to, i) => [places[i], to]).filter(([from, to]) => to - from > 2);
    if (!parts.length) { yield held; continue; }
    for (const shape of Object.values(SHAPES)) for (let height = -Math.min(up, 5); height <= Math.min(down, 5); height++) {
      if (!height) continue;
      const bars = [...held];
      // A truss below the road can have the post of a pillar in it already
      for (const [from, to] of parts) for (const piece of shape(from, to, height)) if (!bars.some(other => isSameBar(other, piece))) bars.push(piece);
      yield bars;
    }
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

const allowedAt = (site, only) => (only ? [only] : ['timber', 'cable', 'steel'].filter(kind => kind !== site.without));

/* Gives every bar the cheapest material that holds, in a number of rounds. Returns { bars, cost, isReady }, or null if nothing is
   strong enough. isReady: the last calculation, with just these materials, held. `factor` makes the vehicle heavier. */
function pickMaterials(site, shape, allowed, { rounds = 7, factor = 1 } = {}) {
  const road = roadOf(site), supports = supportsOf(site), vehicle = VEHICLES[site.vehicle], strongest = allowed.at(-1);
  let bars = shape.map(piece => ({ ...piece, kind: strongest }));
  const least = bars.map(() => 0);                       // a bar that was too weak never gets that material again
  for (let round = 0; round < rounds; round++) {
    // The first look is with bigger steps. After that they have to be small, or an axle could stand just between two of them.
    const result = envelope(makeStructure([...road, ...bars], supports), vehicle, site.span, { step: round ? .4 : 1.3, factor });
    if (result.loose) return null;
    if (result.worst <= .97 && round > 0) return { bars, cost: costOf(site, bars), isReady: true };
    if (result.most.slice(0, road.length).some(({ use }) => use > 1) && round > 2) return null;
    let failed = false;
    bars = bars.map((piece, i) => {
      const { pull, push } = result.most[i + road.length], metres = lengthOf(piece);
      const holds = kind => (kind !== 'cable' || push < .5) && Math.max(useOf(kind, metres, pull), useOf(kind, metres, -push)) <= .93;
      if (round > 0 && result.most[i + road.length].use > .97) least[i] = Math.max(least[i], allowed.indexOf(piece.kind) + 1);
      const kind = allowed.filter((name, place) => place >= least[i] && holds(name)).sort((a, b) => MATERIALS[a].price - MATERIALS[b].price)[0];
      if (!kind) failed = true;
      return { ...piece, kind: kind ?? strongest };
    });
    if (failed) return null;
  }
  return { bars, cost: costOf(site, bars), isReady: false };
}

/* A good shape for a place: { bars, cost }, or null. `only` is the one material you may use. With `fewest` the number of bars counts.
   With a budget: the bridge that carries the most for that money, with tonnes. */
let lastExample = { key: null };           // makeSite() and siteOf() ask for the same one
function makeExample(site, only = null, fewest = false) {
  const key = JSON.stringify([site, only, fewest]);
  if (lastExample.key !== key) lastExample = { key, example: site.budget ? strongestExample(site) : cheapestExample(site, only, fewest) };
  return lastExample.example;
}

// The shapes that may hold, with the first price, cheapest first
function firstLook(site, allowed, factor = 1) {
  return [...shapesFor(site)].filter(shape => isPossible(site, shape)).map(shape => ({ shape, look: pickMaterials(site, shape, allowed, { rounds: 1, factor }) }))
    .filter(({ look }) => look).sort((a, b) => a.look.cost - b.look.cost);
}

function cheapestExample(site, only, fewest) {
  const allowed = allowedAt(site, only), shapes = firstLook(site, allowed), good = [];
  if (fewest) shapes.sort((a, b) => a.shape.length - b.shape.length || a.look.cost - b.look.cost);
  for (const { shape } of shapes) {
    const found = pickMaterials(site, shape, allowed);
    if (found?.isReady) good.push(found);
    if (good.length === (fewest ? 1 : 3)) break;
  }
  if (!good.length) return null;
  const { bars, cost } = good.sort((a, b) => (fewest ? 0 : a.cost - b.cost))[0];
  return { bars, cost: Math.ceil(cost / 10) * 10 };
}

function strongestExample(site) {
  const allowed = allowedAt(site), { tonnes } = VEHICLES[site.vehicle];
  let best = null;
  for (const { shape } of firstLook(site, allowed).slice(0, 8)) {
    let low = 0, high = 200;
    while (high - low > 1) {
      const load = Math.floor((low + high) / 2), found = pickMaterials(site, shape, allowed, { factor: load / tonnes });
      if (found?.isReady && found.cost <= site.budget) { low = load; if (!best || load > best.tonnes) best = { bars: found.bars, cost: Math.ceil(found.cost / 10) * 10, tonnes: load }; }
      else high = load;
    }
  }
  return best;
}
