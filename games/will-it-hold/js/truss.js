/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  truss.js: the calculation. How much force is in every bar, and is that too much? Nothing here touches the page.

  This is the "direct stiffness method" that structural engineers use too, for a flat truss:
  - Bars are joined with hinges, so a bar only feels pulling (+) or pushing (-) along its length.
  - Every joint can move right and down. A bar that gets longer pulls back, as a stiff spring: force = E A / L x stretch.
  - Together that gives one set of equations, stiffness x moves = loads. solve() finds the moves, and then every force follows.
  - A cable cannot push. If a cable would have to, we leave it out and calculate again.
  - The road lies on the bars and also bends between two joints, like a beam on two supports.
  Lengths are in metres, forces in kN, bending in kNm.

  A bridge has two of these trusses, one on each side. We calculate one, with half of the vehicle and half of the road.
*/

const CELL = 2;                    // metres between two dots
const ROAD = { stiffness: 1.64e6, pull: 1830, push: 1830, bend: 190, weight: 4, slender: 9.43, plateau: .2, curve: .34, limit: 93.9 };

/* The materials: stiffness = E A in kN, pull = the most it can take when pulled, weight in kN per metre, price in euros per metre.
   push = the most it can take when pushed, if it is so short that it cannot buckle. bucklingFactor() lowers that for longer bars:
   slender = radius of gyration in cm, limit = the slenderness where buckling and crushing are equally likely,
   curve and plateau = the imperfection of the material, from the rules for steel (EN 1993-1-1, 6.3.1.2) and timber (EN 1995-1-1, 6.3.2).
   timber: solid C24, 150 x 150 mm. steel: S235 square tube, 120 x 120 x 6 mm. cable: 3.2 cm² of steel wire. */
const MATERIALS = {
  timber: { stiffness: 2.475e5, pull: 218, push: 326, weight: .1, price: 40, slender: 4.33, plateau: .3, curve: .2, limit: 59 },
  steel:  { stiffness: 5.65e5, pull: 632, push: 632, weight: .21, price: 110, slender: 4.63, plateau: .2, curve: .21, limit: 93.9 },
  cable:  { stiffness: 5.1e4, pull: 320, push: 0, weight: .03, price: 45 },
  road:   ROAD
};
const JOINT_PRICE = 200;

const keyOf = (x, y) => `${x},${y}`;
const lengthOf = ({ x1, y1, x2, y2 }) => Math.hypot(x2 - x1, y2 - y1) * CELL;
const priceOf = bar => (bar.kind === 'road' ? 0 : lengthOf(bar) * MATERIALS[bar.kind].price);

// Which part of the strength is left when a bar this long is pushed. 1 is a short bar, .3 a long thin one.
function bucklingFactor({ slender, limit, curve, plateau }, metres) {
  const slenderness = metres * 100 / slender / limit;
  if (slenderness <= plateau) return 1;
  const half = .5 * (1 + curve * (slenderness - plateau) + slenderness ** 2);
  return Math.min(1, 1 / (half + Math.sqrt(half ** 2 - slenderness ** 2)));
}

// How much of its strength a bar uses. 1 is exactly the limit, above that it breaks.
function useOf(kind, metres, force, bend = 0) {
  const material = MATERIALS[kind];
  const along = force >= 0 ? force / material.pull : material.push ? -force / (material.push * bucklingFactor(material, metres)) : 0;
  return along + (material.bend ? bend / material.bend : 0);
}

/* ---------- The structure ---------- */

// Everything about the bars that does not change while a vehicle drives over it.
// supports: { '0,0': 'pin', '6,0': 'roller' }. A pin cannot move, a roller can only move sideways.
function makeStructure(bars, supports) {
  const joints = new Map();
  const jointAt = (x, y) => {
    const key = keyOf(x, y);
    if (!joints.has(key)) joints.set(key, { key, x, y, place: joints.size });
    return joints.get(key);
  };
  const members = bars.map(bar => {
    const one = jointAt(bar.x1, bar.y1), two = jointAt(bar.x2, bar.y2), metres = lengthOf(bar);
    return { bar, one, two, metres, right: (two.x - one.x) * CELL / metres, down: (two.y - one.y) * CELL / metres, stiffness: MATERIALS[bar.kind].stiffness / metres };
  });
  // Numbers for the unknown moves. A move that a support prevents has none.
  let size = 0;
  for (const joint of joints.values()) {
    const support = supports[joint.key];
    joint.right = support ? (support === 'roller' ? size++ : -1) : size++;
    joint.down = support ? -1 : size++;
  }
  return { joints: [...joints.values()], members, size, solvers: new Map() };
}

// Works out the equations once for a set of cables that are left out: K = L D Lt.
// `loose` is null, or the joints that can move without any bar getting longer. Then nothing holds the bridge.
function solverFor(structure, slack) {
  const key = [...slack].join();
  if (structure.solvers.has(key)) return structure.solvers.get(key);
  const { size, members, joints } = structure, matrix = Array.from({ length: size }, () => new Float64Array(size));
  members.forEach(({ one, two, right, down, stiffness }, i) => {
    if (slack.has(i)) return;
    const places = [one.right, one.down, two.right, two.down], ways = [-right, -down, right, down];
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (places[a] >= 0 && places[b] >= 0) matrix[places[a]][places[b]] += stiffness * ways[a] * ways[b];
  });
  const largest = Math.max(1, ...matrix.map((row, i) => row[i]));
  let loose = null;
  for (let i = 0; i < size && !loose; i++) {
    for (let j = 0; j < i; j++) {
      let sum = matrix[i][j];
      for (let k = 0; k < j; k++) sum -= matrix[i][k] * matrix[j][k] * matrix[k][k];
      matrix[i][j] = sum / matrix[j][j];
    }
    for (let k = 0; k < i; k++) matrix[i][i] -= matrix[i][k] ** 2 * matrix[k][k];
    if (matrix[i][i] < largest * 1e-7) loose = looseJoints(matrix, i, joints);
  }
  const solver = { matrix, loose };
  structure.solvers.set(key, solver);
  return solver;
}

// Move number `place` meets no resistance. Which joints go along?
function looseJoints(matrix, place, joints) {
  const moves = new Float64Array(matrix.length);
  moves[place] = 1;
  for (let i = place - 1; i >= 0; i--) for (let k = i + 1; k <= place; k++) moves[i] -= matrix[k][i] * moves[k];
  const size = ({ right, down }) => Math.hypot(right >= 0 ? moves[right] : 0, down >= 0 ? moves[down] : 0);
  const most = Math.max(...joints.map(size));
  return joints.filter(joint => size(joint) > most * .3).map(({ key }) => key);
}

function solve(matrix, loads) {
  const moves = Float64Array.from(loads), size = moves.length;
  for (let i = 0; i < size; i++) for (let k = 0; k < i; k++) moves[i] -= matrix[i][k] * moves[k];
  for (let i = 0; i < size; i++) moves[i] /= matrix[i][i];
  for (let i = size - 1; i >= 0; i--) for (let k = i + 1; k < size; k++) moves[i] -= matrix[k][i] * moves[k];
  return moves;
}

/* ---------- One calculation ----------
   axles: [{ x, load }]: where each axle is, in metres from the left bank, and its load on this truss in kN.
   Gives { loose } or { forces, bends, uses, moves }: a number for every bar, and { right, down } in metres for every joint. */
function calculate(structure, axles) {
  const { members, joints, size } = structure, loads = new Float64Array(size), bends = members.map(() => 0);
  const push = (joint, load) => { if (joint.down >= 0) loads[joint.down] += load; };
  members.forEach(({ bar, one, two, metres }, i) => {
    const weight = MATERIALS[bar.kind].weight * metres;
    push(one, weight / 2); push(two, weight / 2);
    if (bar.kind !== 'road') return;
    // The axles on this piece of road: which part goes to which end, and how much does the road bend?
    const start = one.x * CELL, own = axles.filter(({ x }) => x >= start && x < start + metres);
    for (const { x, load } of own) { const part = (x - start) / metres; push(one, load * (1 - part)); push(two, load * part); }
    // The largest bending is always under one of the axles
    for (const { x } of own) {
      const at = x - start;
      let bend = MATERIALS.road.weight * at * (metres - at) / 2;
      for (const other of own) { const from = other.x - start; bend += other.load * (at < from ? at * (metres - from) : from * (metres - at)) / metres; }
      bends[i] = Math.max(bends[i], bend);
    }
    if (!own.length) bends[i] = MATERIALS.road.weight * metres ** 2 / 8;
  });

  const slack = new Set();
  let forces, moves;
  for (let round = 0; round < 12; round++) {
    const { matrix, loose } = solverFor(structure, slack);
    if (loose) return { loose };
    moves = solve(matrix, loads);
    const at = place => (place >= 0 ? moves[place] : 0);
    forces = members.map(({ one, two, right, down, stiffness }) => stiffness * ((at(two.right) - at(one.right)) * right + (at(two.down) - at(one.down)) * down));
    let changed = false;
    members.forEach(({ bar }, i) => {
      if (bar.kind !== 'cable') return;
      if (!slack.has(i) && forces[i] < -1e-6) { slack.add(i); changed = true; }
      else if (slack.has(i) && forces[i] > 1e-6) { slack.delete(i); changed = true; }
    });
    if (!changed) break;
  }
  for (const i of slack) forces[i] = 0;
  return {
    forces, bends, uses: members.map(({ bar, metres }, i) => useOf(bar.kind, metres, forces[i], bends[i])),
    moves: joints.map(({ right, down }) => ({ right: right >= 0 ? moves[right] : 0, down: down >= 0 ? moves[down] : 0 }))
  };
}

/* ---------- A whole ride ---------- */

// vehicle: { axles: [[metres behind the front axle, load in kN of the whole axle]] }
const axlesAt = (vehicle, front, factor = 1) => vehicle.axles.map(([behind, load]) => ({ x: front - behind, load: load / 2 * factor }));
const tailOf = ({ axles }) => axles.at(-1)[0];

// The largest pull, push and use of every bar while the vehicle drives over the bridge, and how far the road goes down
function envelope(structure, vehicle, span, { step = .4, factor = 1 } = {}) {
  const { members } = structure, most = members.map(() => ({ pull: 0, push: 0, use: 0 }));
  let sag = 0;
  for (let front = 0; front <= span * CELL + tailOf(vehicle) + step; front += step) {
    const result = calculate(structure, axlesAt(vehicle, front, factor));
    if (result.loose) return { loose: result.loose };
    result.forces.forEach((force, i) => {
      most[i].pull = Math.max(most[i].pull, force);
      most[i].push = Math.max(most[i].push, -force);
      most[i].use = Math.max(most[i].use, result.uses[i]);
    });
    structure.joints.forEach(({ y }, i) => { if (y === 0) sag = Math.max(sag, result.moves[i].down); });
  }
  return { most, sag, worst: Math.max(...most.map(({ use }) => use)) };
}
