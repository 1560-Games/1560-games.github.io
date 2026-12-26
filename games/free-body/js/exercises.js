/*
  Set it free, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the physics of forces, moments and equilibrium, but no words:
  those are in texts.js. The top of lab-game.js explains what an exercise looks like.
  Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'freebody';         // never rename it: players would lose their saved games

const TOPICS = ['isolate', 'supports', 'turn', 'lean', 'centre'];

/* ---------- Which forces act? ----------
   A situation has a body and a list of arrows. An arrow is { x, y, fx, fy, right }:
     x, y     where the force acts, in the picture (120 wide, 80 high, y goes down)
     fx, fy   the force itself, drawn as long as it is large
     moment   instead of fx and fy: a turning arrow. Positive turns to the right, like a clock.
     right    does this force really act on the body?
   The test uses these numbers: without the force that holds it up, a body falls.
   So the arrows that are wrong get a size as well. */

// push: the arrow ends at that place, like a floor that pushes from below. Otherwise it starts there.
const act = (x, y, fx, fy, push = false) => ({ x, y, fx, fy, push, right: true });
const fake = (x, y, fx, fy, push = false) => ({ x, y, fx, fy, push, right: false });
const twist = (x, y, moment, right) => ({ x, y, moment, right });
const PUSH = true;

const SITUATIONS = [
  // Easy: things at rest, or with a constant speed
  { level: 0, name: 'freeBox', make: ({ a }) => [act(55 + a / 2, 50, 0, 16), act(65 + a / 2, 60, 0, -16, PUSH), fake(76, 50, 14, 0), fake(44, 55, -14, 0), fake(60, 40, 0, -14)] },
  { level: 0, name: 'freeLamp', make: () => [act(60, 54, 0, 16), act(60, 40, 0, -16), fake(68, 61, 0, -14, PUSH), fake(69, 50, 13, 0), fake(51, 50, -13, 0)] },
  { level: 0, name: 'freeSled', make: ({ a }) => [act(55, 52, 0, 16), act(65, 60, 0, -16, PUSH), act(74, 50, 15 + a, 0), act(46, 58, -15 - a, 0), fake(66, 41, 14, 0), fake(54, 44, 0, -13)] },
  { level: 0, name: 'freeSlope', make: slopeForces },
  // Medium: supports
  { level: 1, name: 'freeSlope', make: slopeForces },
  { level: 1, name: 'freeBeam', make: ({ a }) => { const x = 60 + 3 * a, b = 26 * (x - 22) / 76; return [act(x, 38, 0, 24, PUSH), act(22, 43, 0, b - 26, PUSH), act(98, 43, 0, -b, PUSH), fake(22, 40.5, 14, 0, PUSH), fake(98, 40.5, -14, 0, PUSH), twist(22, 40, 300, false)]; } },
  { level: 1, name: 'freeWall', make: ({ a }) => { const x = 86 + 3 * a; return [act(x, 38, 0, 18, PUSH), act(26, 43, 0, -18, PUSH), twist(26, 40, -18 * (x - 26), true), fake(26, 40.5, 14, 0, PUSH), fake(102, 43, 0, -14, PUSH)]; } },
  { level: 1, name: 'freeLadder', make: ladderForces },
  // Hard: loads at an angle
  { level: 2, name: 'freeLadder', make: ladderForces },
  { level: 2, name: 'freeBeamAngle', make: ({ a }) => { const x = 60 + 3 * a, b = 24 * (x - 22) / 76; return [act(x, 38, -13, 22, PUSH), act(22, 40.5, 13, 0, PUSH), act(22, 43, 0, b - 24, PUSH), act(98, 43, 0, -b, PUSH), fake(98, 40.5, -14, 0, PUSH), twist(22, 40, 300, false)]; } },
  { level: 2, name: 'freeWallAngle', make: ({ a }) => { const x = 84 + 3 * a; return [act(x, 38, 13, 20, PUSH), act(26, 40.5, -13, 0), act(26, 43, 0, -20, PUSH), twist(26, 40, -20 * (x - 26), true), fake(102, 43, 0, -14, PUSH)]; } },
  { level: 2, name: 'freeBoom', make: ({ a }) => { const f = 14 + a, tx = f * 74 / 43; return [act(94, 59, 0, f), act(94, 57, -tx, -f), act(20, 57, tx, 0), fake(20, 60, 0, -14, PUSH), twist(20, 57, 300, false), fake(96, 57, 14, 0)]; } },
  // Expert: things that move
  { level: 3, name: 'freeTruck', make: ({ a }) => [act(55, 40, 0, 15), act(64, 48, 0, -15, PUSH), act(72, 46.5, 13 + a, 0), fake(48, 38, -14, 0), fake(72, 35, 14, 0)] },
  { level: 3, name: 'freeSwing', make: ({ a }) => [act(78, 56, 0, 15 + a / 2), act(78, 56, -10.7, -19), fake(78, 56, 9, 16), fake(78, 56, 14, -8), fake(78, 56, 0, -14)] },
  { level: 3, name: 'freeLadderPerson', make: ({ a }) => { const wall = 11 + a; return [act(60, 35, 0, 13), act(67, 26, 0, 12), act(40, 62, 0, -15, PUSH), act(40, 62, wall, 0, PUSH), act(76, 14, -wall, 0, PUSH), fake(40, 60, -13, 0, PUSH), fake(73, 18, 0, -13)]; } },
  { level: 3, name: 'freeLift', make: ({ a }) => [act(60, 54, 0, 13), act(60, 40, 0, -19 - a), fake(67, 61, 0, -13, PUSH), fake(69, 50, 13, 0), fake(52, 54, 0, 12)] }
];

// A crate at rest on a slope of 24 degrees. The normal force and the friction carry the weight together.
function slopeForces({ a }) {
  const angle = degrees(24), sin = Math.sin(angle), cos = Math.cos(angle), weight = 20 + a / 2;
  return [act(57.6, 50.5, 0, weight), act(60, 56, -weight * cos * sin, -weight * cos * cos, PUSH), act(69.1, 51.9, weight * sin * cos, -weight * sin * sin),
    fake(55.1, 45, 0, -14), fake(50.9, 60, -12 * cos, 12 * sin), fake(64.5, 40, 13, 0)];
}
// A ladder against a smooth wall. The floor holds it up and keeps the foot from sliding away.
function ladderForces({ a }) {
  return [act(60, 35, 0, 15), act(40, 62, 0, -15, PUSH), act(40, 62, 10 + a, 0, PUSH), act(76, 14, -10 - a, 0, PUSH), fake(40, 60, -13, 0, PUSH), fake(73, 18, 0, -13), fake(65, 28, 9, 0)];
}

function isolate(dice, level) {
  const situation = pick(dice, SITUATIONS.filter(({ level: wanted }) => wanted === level)), values = { a: between(dice, -3, 3), mirror: dice() < 0.5 };
  // The arrows get their numbers in an order of their own
  const arrows = situation.make(values).map(arrow => [dice(), arrow]).sort(([one], [other]) => one - other).map(([, arrow]) => arrow);
  const fields = arrows.map((arrow, i) => ({ id: 'f' + (i + 1), name: String(i + 1), answer: arrow.right }));
  return {
    type: situation.name, kind: 'toggle', hint: 'isolateHint', values, arrows, fields,
    solution: [fields.filter(({ answer }) => answer).map(({ name }) => name).join(' + ')], explain: situation.name + 'Why'
  };
}

/* ---------- The forces of the supports ----------
   The moments around one support must cancel out, and so must the forces. Loads are in kN, distances in m. */

function supports(dice, level) {
  const kind = 'number', force = (id, name, answer, unit = 'kN') => ({ id, name, unit, answer: round(answer, 2), tolerance: level > 1 ? ROUNDING : 0 });
  if (level === 0) {
    const { f, a, l } = until(() => ({ f: between(dice, 4, 60), a: between(dice, 1, 9), l: between(dice, 3, 10) }), ({ f, a, l }) => a < l && isMultiple(f * a / l, 0.5));
    return { type: 'beamOne', kind, values: { f, a, l }, fields: [force('A', 'F_A', f - f * a / l), force('B', 'F_B', f * a / l)], solution: ['F_B = {f} × {a} ÷ {l} = {B} kN', 'F_A = {f} − {B} = {A} kN'] };
  }
  if (level === 1 && dice() < 0.5) {
    const v = until(() => ({ f: between(dice, 4, 40), a: between(dice, 1, 5), h: between(dice, 4, 40), b: between(dice, 3, 11), l: between(dice, 5, 10) }),
      ({ f, a, h, b, l }) => b - a >= 2 && Math.abs(b - l) >= 1 && b <= l + 3 && a < l && isMultiple((f * a + h * b) / l, 0.5) && f + h - (f * a + h * b) / l >= 1);
    const B = (v.f * v.a + v.h * v.b) / v.l;
    return { type: 'beamTwo', kind, values: v, fields: [force('A', 'F_A', v.f + v.h - B), force('B', 'F_B', B)], solution: ['F_B = ({f} × {a} + {h} × {b}) ÷ {l} = {B} kN', 'F_A = {f} + {h} − {B} = {A} kN'] };
  }
  if (level === 1) {
    const v = until(() => ({ q: between(dice, 1, 9), f: between(dice, 4, 40), a: between(dice, 1, 9), l: between(dice, 4, 10) }), ({ q, f, a, l }) => a < l && isMultiple(f * a / l, 0.5));
    const B = v.q * v.l / 2 + v.f * v.a / v.l;
    return { type: 'beamSpread', kind, values: v, fields: [force('A', 'F_A', v.q * v.l + v.f - B), force('B', 'F_B', B)], extra: { two: 2 }, solution: ['F_B = {q} × {l} ÷ {two} + {f} × {a} ÷ {l} = {B} kN', 'F_A = {q} × {l} + {f} − {B} = {A} kN'] };
  }
  if (level === 2) {
    const v = { f: between(dice, 8, 60), angle: pick(dice, [30, 40, 45, 50, 60]), l: between(dice, 4, 10) }, a = between(dice, 1, v.l - 1);
    const y = v.f * Math.sin(degrees(v.angle)), x = v.f * Math.cos(degrees(v.angle)), B = y * a / v.l;
    return {
      type: 'beamAngle', kind, values: { ...v, a }, fields: [force('H', 'A →', x), force('A', 'A ↑', y - B), force('B', 'B ↑', B)], extra: { y: round(y, 2) },
      solution: ['A→ = {f} × cos {angle}° = {H} kN', 'F↓ = {f} × sin {angle}° = {y} kN', 'B↑ = {y} × {a} ÷ {l} = {B} kN', 'A↑ = {y} − {B} = {A} kN']
    };
  }
  // Fixed in a wall on one side
  const v = { q: between(dice, 1, 8), f: between(dice, 2, 30), l: between(dice, 2, 6, 0.5) }, a = between(dice, 1, v.l, 0.5);
  return {
    type: 'beamWall', kind, values: { ...v, a }, extra: { two: 2 }, fields: [force('A', 'A ↑', v.q * v.l + v.f), force('M', 'M', v.q * v.l * v.l / 2 + v.f * a, 'kNm')],
    solution: ['A↑ = {q} × {l} + {f} = {A} kN', 'M = {q} × {l}² ÷ {two} + {f} × {a} = {M} kNm']
  };
}

/* ---------- Moment ----------
   M = r × F × sin α */

function turn(dice, level) {
  const kind = 'number', miss = 'bolt', tolerance = ROUNDING;
  if (level === 0) {
    const cm = between(dice, 15, 50, 5), f = between(dice, 40, 400, 20), M = f * cm / 100;
    return dice() < 0.5
      ? { type: 'turnMoment', kind, values: { cm, f }, miss, fields: [{ id: 'M', unit: 'Nm', answer: round(M, 2) }], extra: { r: cm / 100 }, solution: ['M = F × r', '{f} × {r} = {M} Nm'] }
      : { type: 'turnForce', kind, values: { cm, M: round(M, 2) }, miss, fields: [{ id: 'f', unit: 'N', answer: f, tolerance }], extra: { r: cm / 100 }, solution: ['F = M ÷ r', '{M} ÷ {r} = {f} N'] };
  }
  if (level === 1) {
    if (dice() < 0.35) {
      // A torsion spring: M = C × φ
      const C = between(dice, 2, 30), angle = between(dice, 20, 180, 5), phi = degrees(angle);
      return { type: 'turnSpring', kind, values: { C, angle }, miss: 'twist', fields: [{ id: 'M', unit: 'Nm', answer: figures(C * phi), tolerance }], extra: { phi: round(phi, 3), half: 180 }, solution: ['φ = {angle} × π ÷ {half} = {phi} rad', 'M = {C} × {phi} = {M} Nm'] };
    }
    const cm = between(dice, 20, 60, 5), angle = pick(dice, [30, 40, 50, 60, 70, 80]), M = between(dice, 20, 200, 5);
    return { type: 'turnAngle', kind, values: { cm, angle, M }, miss, fields: [{ id: 'f', unit: 'N', answer: round(M / (cm / 100 * Math.sin(degrees(angle)))), tolerance }], extra: { r: cm / 100 }, solution: ['F = M ÷ (r × sin α)', '{M} ÷ ({r} × sin {angle}°) = {f} N'] };
  }
  if (level === 2) {
    // An angled bracket: split the force, and add the moments of both parts (the rule of Varignon)
    const b = between(dice, 20, 80, 5), h = between(dice, 10, 60, 5), angle = pick(dice, [30, 45, 60]), f = between(dice, 100, 900, 50);
    const M = f * (Math.sin(degrees(angle)) * b + Math.cos(degrees(angle)) * h) / 100;
    return { type: 'turnBracket', kind, values: { b, h, angle, f }, miss: 'hold', fields: [{ id: 'M', unit: 'Nm', answer: round(M), tolerance }], extra: { B: b / 100, H: h / 100 }, solution: ['M = F_y × b + F_x × h', '{f} × (sin {angle}° × {B} + cos {angle}° × {H}) = {M} Nm'] };
  }
  // A disc clutch or brake: friction on both sides
  const mu = between(dice, 0.2, 0.5, 0.05), mm = between(dice, 60, 180, 5), M = between(dice, 40, 400, 10), r = mm / 1000;
  return { type: 'turnDisc', kind, values: { mu, mm, M }, miss: 'disc', fields: [{ id: 'f', unit: 'N', answer: round(M / (2 * mu * r)), tolerance }], extra: { r, two: 2 }, solution: ['F = M ÷ (2 × μ × r)', '{M} ÷ ({two} × {mu} × {r}) = {f} N'] };
}

/* ---------- Cranes and ladders ---------- */

function lean(dice, level) {
  const kind = 'number', tolerance = ROUNDING;
  if (level === 0) {
    const { m, a, c, b } = until(() => ({ m: between(dice, 1, 12), a: between(dice, 10, 40, 5), c: between(dice, 5, 40), b: between(dice, 4, 15) }), ({ m, a, c, b }) => m * a === c * b && b < a);
    return dice() < 0.5
      ? { type: 'craneFar', kind, values: { m, a, c }, miss: 'tip', fields: [{ id: 'b', unit: 'm', answer: b }], solution: ['{m} × {a} ÷ {c} = {b} m'] }
      : { type: 'craneMass', kind, values: { m, a, b }, miss: 'tip', fields: [{ id: 'c', unit: 't', answer: c }], solution: ['{m} × {a} ÷ {b} = {c} t'] };
  }
  if (level === 1) {
    const g = between(dice, 80, 300, 10), h = between(dice, 3, 8, 0.5), b = until(() => between(dice, 1, 3, 0.25), far => far <= h / 2);
    return { type: 'ladder', kind, values: { g, h, b }, miss: 'slip', fields: [{ id: 'H', unit: 'N', answer: round(g * b / 2 / h), tolerance }], extra: { two: 2 }, solution: ['H × h = G × b ÷ {two}', '{g} × {b} ÷ {two} ÷ {h} = {H} N'] };
  }
  if (level === 2) {
    const g = between(dice, 80, 250, 10), p = between(dice, 500, 900, 20), h = between(dice, 3, 8, 0.5), b = until(() => between(dice, 1, 3, 0.25), far => far <= h / 2), x = until(() => between(dice, 0.5, 2.75, 0.25), far => far < b);
    const H = (g * b / 2 + p * x) / h;
    return {
      type: 'ladderPerson', kind, values: { g, p, h, b, x }, fields: [{ id: 'H', name: 'F_w', unit: 'N', answer: round(H), tolerance }, { id: 'mu', name: 'μ', unit: '', answer: round(H / (g + p), 3), tolerance: 0.03 }], extra: { two: 2 },
      solution: ['F_w = ({g} × {b} ÷ {two} + {p} × {x}) ÷ {h} = {H} N', 'μ = {H} ÷ ({g} + {p}) = {mu}']
    };
  }
  const f = between(dice, 2, 20), g = between(dice, 0.5, 4, 0.5), angle = pick(dice, [25, 30, 35, 40, 45, 50]), T = (f + g / 2) / Math.sin(degrees(angle));
  return {
    type: 'boom', kind, values: { f, g, angle }, fields: [{ id: 'T', name: 'T', unit: 'kN', answer: round(T, 2), tolerance }, { id: 'H', name: 'A →', unit: 'kN', answer: round(T * Math.cos(degrees(angle)), 2), tolerance }], extra: { two: 2 },
    solution: ['T = ({f} + {g} ÷ {two}) ÷ sin {angle}° = {T} kN', 'A→ = {T} × cos {angle}° = {H} kN']
  };
}

/* ---------- The centre of gravity ---------- */

function centre(dice, level) {
  const kind = 'number', tolerance = level ? ROUNDING : 0;
  if (level === 0) {
    const v = until(() => ({ m: between(dice, 1, 20), k: between(dice, 1, 20), l: between(dice, 2, 12) }), ({ m, k, l }) => m !== k && isMultiple(k * l / (m + k), 0.5) && k * l / (m + k) >= 0.5 && k * l / (m + k) <= l - 0.5);
    return { type: 'centreTwo', kind, values: v, miss: 'finger', fields: [{ id: 'x', unit: 'm', answer: v.k * v.l / (v.m + v.k) }], solution: ['{k} × {l} ÷ ({m} + {k}) = {x} m'] };
  }
  if (level === 1) {
    const v = until(() => ({ m: between(dice, 2, 20), a: between(dice, 1, 4), k: between(dice, 2, 20), b: between(dice, 3, 8), n: between(dice, 2, 20), c: between(dice, 5, 12) }), ({ a, b, c }) => b - a >= 2 && c - b >= 2);
    const x = (v.m * v.a + v.k * v.b + v.n * v.c) / (v.m + v.k + v.n);
    return { type: 'centreTruck', kind, values: v, miss: 'finger', fields: [{ id: 'x', unit: 'm', answer: round(x, 2), tolerance }], solution: ['({m} × {a} + {k} × {b} + {n} × {c}) ÷ ({m} + {k} + {n}) = {x} m'] };
  }
  if (level === 2) {
    // An L-shaped plate: a wide piece at the bottom, a high piece on its left end
    const v = until(() => ({ b: between(dice, 40, 120, 10), d: between(dice, 10, 40, 10), h: between(dice, 20, 100, 10), e: between(dice, 10, 40, 10) }), ({ b, e }) => b >= 2 * e);
    const A = v.b * v.d, B = v.e * v.h, x = (A * v.b / 2 + B * v.e / 2) / (A + B), y = (A * v.d / 2 + B * (v.d + v.h / 2)) / (A + B);
    return {
      type: 'centrePlate', kind, values: v, fields: [{ id: 'x', name: 'x', unit: 'mm', answer: round(x), tolerance }, { id: 'y', name: 'y', unit: 'mm', answer: round(y), tolerance }],
      extra: { A, C: B, p: v.b / 2, q: v.e / 2, r: v.d / 2, s: v.d + v.h / 2 }, solution: ['A₁ = {A} mm², A₂ = {C} mm²', 'x = ({A} × {p} + {C} × {q}) ÷ ({A} + {C}) = {x} mm', 'y = ({A} × {r} + {C} × {s}) ÷ ({A} + {C}) = {y} mm']
    };
  }
  // A plate with a round hole: the hole counts as a negative area
  const v = until(() => ({ b: between(dice, 80, 200, 10), h: between(dice, 50, 120, 10), d: between(dice, 20, 90, 5), a: between(dice, 40, 170, 5) }), ({ b, h, d, a }) => d <= h - 20 && a + d / 2 <= b - 8 && a > b / 2 + 5);
  const A = v.b * v.h, C = Math.PI * v.d * v.d / 4, x = (A * v.b / 2 - C * v.a) / (A - C);
  return { type: 'centreHole', kind, values: v, miss: 'finger', fields: [{ id: 'x', unit: 'mm', answer: round(x), tolerance }], extra: { A, C: round(C), p: v.b / 2 }, solution: ['A₁ = {A} mm², A₂ = {C} mm²', '({A} × {p} − {C} × {a}) ÷ ({A} − {C}) = {x} mm'] };
}

const MAKERS = { isolate, supports, turn, lean, centre };
