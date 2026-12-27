/*
  The surveyor, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the maths of triangles, but no words and no pictures: those
  are in texts.js and scenes.js. The top of lab-game.js explains what an exercise looks like. All angles are in degrees.
  Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'landsurvey';        // never rename it: players would lose their saved games

const TOPICS = ['heights', 'sines', 'cosines', 'areas'];

const sine = angle => Math.sin(degrees(angle)), cosine = angle => Math.cos(degrees(angle)), tangent = angle => Math.tan(degrees(angle));
const inDegrees = angle => angle * 180 / Math.PI;
const metres = (id, name, answer) => ({ id, name, unit: 'm', answer: round(answer, answer < 100 ? 2 : 1), tolerance: ROUNDING });
const angle = (id, name, answer) => ({ id, name, unit: '°', answer: round(answer, 1), tolerance: ROUNDING });
const area = answer => ({ id: 'o', name: 'area', unit: 'm²', answer: round(answer, 0), tolerance: ROUNDING });
// The third side, and the angle opposite side c
const thirdSide = (a, b, gamma) => Math.sqrt(a * a + b * b - 2 * a * b * cosine(gamma));
const angleOpposite = (a, b, c) => inDegrees(Math.acos((a * a + b * b - c * c) / (2 * a * b)));
const heron = (a, b, c) => { const s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)); };

/* ---------- Heights: right triangles ---------- */

function heights(dice, level) {
  const kind = 'number';
  if (level === 0) {
    const a = between(dice, 15, 65), d = between(dice, 10, 90);
    if (dice() < 0.5) return { type: 'towerHeight', kind, miss: 'beam', values: { d, a }, fields: [metres('h', 'h', d * tangent(a))], solution: ['tan α = h ÷ d', 'h = {d} × tan {a}° = {h} m'] };
    const h = between(dice, 10, 80);
    return { type: 'towerFar', kind, miss: 'near', values: { h, a }, fields: [metres('d', 'd', h / tangent(a))], solution: ['tan α = h ÷ d', 'd = {h} ÷ tan {a}° = {d} m'] };
  }
  if (level === 1) {
    if (dice() < 0.5) { const e = between(dice, 1.4, 1.9, 0.05), a = between(dice, 15, 65), d = between(dice, 10, 90); return { type: 'towerEye', kind, miss: 'beam', values: { d, a, e }, fields: [metres('h', 'h', e + d * tangent(a))], solution: ['h = {e} + {d} × tan {a}°', 'h = {h} m'] }; }
    const { d, h } = until(() => ({ d: between(dice, 10, 90), h: between(dice, 10, 80) }), ({ d, h }) => h / d > 0.2 && h / d < 2.2);
    return { type: 'towerAngle', kind, miss: 'beam', values: { d, h }, fields: [angle('a', 'α', inDegrees(Math.atan(h / d)))], solution: ['tan α = {h} ÷ {d}', 'α = arctan({h} ÷ {d}) = {a}°'] };
  }
  if (level === 2) {
    // Seen from two places in line with the tower, because you cannot get to its foot
    const { a, b, d } = until(() => ({ a: between(dice, 12, 40), b: between(dice, 25, 70), d: between(dice, 10, 80) }), ({ a, b }) => b - a >= 8), h = d * tangent(a) * tangent(b) / (tangent(b) - tangent(a));
    return { type: 'towerTwice', kind, miss: 'beam', values: { a, b, d }, extra: { x: round(h / tangent(b), 2) }, fields: [metres('h', 'h', h)], solution: ['h = x × tan {b}° = (x + {d}) × tan {a}°', 'x = {d} × tan {a}° ÷ (tan {b}° − tan {a}°) = {x} m', 'h = {x} × tan {b}° = {h} m'] };
  }
  // A mast on a roof: the height of the building is known, the distance is not
  const { H, a, b } = until(() => ({ H: between(dice, 10, 60), a: between(dice, 15, 55), b: between(dice, 20, 70) }), ({ a, b }) => b - a >= 5 && b - a <= 25), d = H / tangent(a);
  return { type: 'mast', kind, miss: 'beam', values: { H, a, b }, extra: { d: round(d, 2) }, fields: [metres('h', 'h', d * tangent(b) - H)], solution: ['d = {H} ÷ tan {a}° = {d} m', 'h = {d} × tan {b}° − {H} = {h} m'] };
}

/* ---------- The law of sines ---------- */

function sines(dice, level) {
  const kind = 'number';
  if (level === 0 || level === 3) {
    const { a, b, c } = until(() => ({ a: between(dice, 30, 110), b: between(dice, 30, 110), c: between(dice, 20, 150, 5) }), ({ a, b }) => a + b >= 80 && a + b <= 150), g = 180 - a - b, far = c * sine(b) / sine(g);
    if (level === 0) return { type: 'acrossRiver', kind, miss: 'near', values: { c, a, b }, extra: { g, half: 180 }, fields: [metres('d', '|AC|', far)], solution: ['γ = {half}° − {a}° − {b}° = {g}°', '|AC| = {c} × sin {b}° ÷ sin {g}° = {d} m'] };
    // The same triangle lies flat on the ground, and the tower stands in C
    const e = between(dice, 10, 45);
    return { type: 'towerAcross', kind, miss: 'beam', values: { c, a, b, e }, extra: { g, d: round(far, 2) }, fields: [metres('h', 'h', far * tangent(e))], solution: ['γ = {g}°, |AC| = {c} × sin {b}° ÷ sin {g}° = {d} m', 'h = {d} × tan {e}° = {h} m'] };
  }
  if (level === 1) {
    // Two sides and the angle opposite the longest: only one triangle fits
    const { a, b, A } = until(() => ({ a: between(dice, 30, 120), b: between(dice, 20, 100), A: between(dice, 35, 120) }), ({ a, b, A }) => a > b + 5 && b * sine(A) / a > 0.25);
    return { type: 'findAngle', kind, miss: 'corner', values: { a, b, A }, extra: { q: round(b * sine(A) / a, 3) }, fields: [angle('B', 'β', inDegrees(Math.asin(b * sine(A) / a)))], solution: ['sin β = {b} × sin {A}° ÷ {a} = {q}', 'β = arcsin({q}) = {B}°'] };
  }
  // Opposite the shortest side: two triangles fit, and we want both third sides
  const { a, b, A } = until(() => ({ a: between(dice, 20, 100), b: between(dice, 30, 120), A: between(dice, 25, 60) }), ({ a, b, A }) => a < b * 0.93 && a > b * sine(A) * 1.08);
  const middle = b * cosine(A), half = Math.sqrt(a * a - (b * sine(A)) ** 2), sharp = inDegrees(Math.asin(b * sine(A) / a));
  if (half < 5 || middle - half < 5) return sines(dice, level);
  return { type: 'twoTriangles', kind, values: { a, b, A }, extra: { B: round(sharp, 1), C: round(180 - sharp, 1) }, fields: [metres('s', 'shortest', middle - half), metres('l', 'longest', middle + half)],
    solution: ['sin β = {b} × sin {A}° ÷ {a}: β = {C}° ∨ β = {B}°', 'c = {a} × sin γ ÷ sin {A}°: {s} m, {l} m'] };
}

/* ---------- The law of cosines ---------- */

function cosines(dice, level) {
  const kind = 'number';
  if (level === 0) {
    const { a, b, C } = until(() => ({ a: between(dice, 20, 120), b: between(dice, 20, 120), C: between(dice, 35, 140) }), ({ a, b, C }) => C !== 90 && Math.max(a / b, b / a) < 2.5);
    return { type: 'throughHill', kind, miss: 'near', values: { a, b, C }, fields: [metres('c', 'c', thirdSide(a, b, C))], solution: ['c² = {a}² + {b}² − 2 × {a} × {b} × cos {C}°', 'c = {c} m'] };
  }
  if (level === 1) {
    const { a, b, c } = until(() => ({ a: between(dice, 20, 120), b: between(dice, 20, 120), c: between(dice, 20, 150) }), ({ a, b, c }) => a + b > c * 1.1 && Math.abs(a - b) < c * 0.8 && Math.max(a / b, b / a) < 2.5);
    return { type: 'threeSides', kind, miss: 'corner', values: { a, b, c }, extra: { q: round((a * a + b * b - c * c) / (2 * a * b), 3) }, fields: [angle('C', 'γ', angleOpposite(a, b, c))], solution: ['cos γ = ({a}² + {b}² − {c}²) ÷ (2 × {a} × {b}) = {q}', 'γ = arccos({q}) = {C}°'] };
  }
  if (level === 2) {
    // Two boats leave together, each with its own course from the north
    const { u, v, a, b, t } = until(() => ({ u: between(dice, 8, 40), v: between(dice, 8, 40), a: between(dice, 0, 355, 5), b: between(dice, 0, 355, 5), t: between(dice, 0.5, 3, 0.5) }), ({ u, v, a, b }) => b - a >= 35 && b - a <= 145 && b - a !== 90 && Math.max(u / v, v / u) < 2.5);
    return { type: 'twoBoats', kind, miss: 'near', values: { u, v, a, b, t }, extra: { x: u * t, y: v * t, C: b - a }, fields: [{ id: 'c', name: 'd', unit: 'km', answer: round(thirdSide(u * t, v * t, b - a), 1), tolerance: ROUNDING }], solution: ['γ = {b}° − {a}° = {C}°', 'd² = {x}² + {y}² − 2 × {x} × {y} × cos {C}°', 'd = {c} km'] };
  }
  // Four corners: first the diagonal AC, then the last side
  const made = until(() => ({ a: between(dice, 20, 90), b: between(dice, 20, 90), B: between(dice, 60, 130), d: between(dice, 20, 90), C: between(dice, 60, 140) }), ({ a, b, B, d, C }) => {
    const e = thirdSide(a, b, B), rest = C - angleOpposite(e, b, a), last = thirdSide(e, d, rest);
    return rest > 25 && rest < 110 && last > 20 && angleOpposite(e, a, b) + angleOpposite(e, last, d) < 160 && Math.max(a, b, d) / Math.min(a, b, d) < 2.5;
  }), { a, b, B, d, C } = made, e = thirdSide(a, b, B), part = angleOpposite(e, b, a);
  return { type: 'fourCorners', kind, miss: 'near', values: { a, b, B, d, C }, extra: { e: round(e, 2), p: round(part, 1), r: round(C - part, 1) }, fields: [metres('x', '|AD|', thirdSide(e, d, C - part))],
    solution: ['|AC| = {e} m, ∠ACB = {p}°, ∠ACD = {C}° − {p}° = {r}°', '|AD|² = {e}² + {d}² − 2 × {e} × {d} × cos {r}°', '|AD| = {x} m'] };
}

/* ---------- Areas, and the circle through three points ---------- */

function areas(dice, level) {
  const kind = 'number', miss = 'field';
  if (level === 0) {
    const { a, b, C } = until(() => ({ a: between(dice, 20, 120), b: between(dice, 20, 120), C: between(dice, 30, 140) }), ({ a, b, C }) => C !== 90 && Math.max(a / b, b / a) < 2.5);
    return { type: 'plotAngle', kind, miss, values: { a, b, C }, fields: [area(a * b * sine(C) / 2)], solution: ['A = ½ × a × b × sin γ', '½ × {a} × {b} × sin {C}° = {o} m²'] };
  }
  if (level === 2) {
    const { a, b, c, d, B, D } = until(() => {
      const [a, b, c, d, B] = [between(dice, 20, 90), between(dice, 20, 90), between(dice, 20, 90), between(dice, 20, 90), between(dice, 50, 130)], e = thirdSide(a, b, B);
      return { a, b, c, d, B, D: Math.abs((c * c + d * d - e * e) / (2 * c * d)) < 0.95 ? angleOpposite(c, d, e) : 0 };
    }, ({ a, b, c, d, B, D }) => { const e = thirdSide(a, b, B); return D > 40 && D < 140 && angleOpposite(e, b, a) + angleOpposite(e, c, d) < 165 && angleOpposite(e, a, b) + angleOpposite(e, d, c) < 165 && Math.max(a, b, c, d) / Math.min(a, b, c, d) < 2.5; });
    const e = thirdSide(a, b, B), one = a * b * sine(B) / 2, two = heron(c, d, e);
    return { type: 'plotFour', kind, miss, values: { a, b, c, d, B }, extra: { e: round(e, 2), D: round(D, 1), one: round(one, 0), two: round(two, 0) }, fields: [area(one + two)],
      solution: ['½ × {a} × {b} × sin {B}° = {one} m², |AC| = {e} m', 'cos δ = ({c}² + {d}² − {e}²) ÷ (2 × {c} × {d}): δ = {D}°', '{one} + ½ × {c} × {d} × sin {D}° = {o} m²'] };
  }
  const { a, b, c } = until(() => ({ a: between(dice, 20, 120), b: between(dice, 20, 120), c: between(dice, 20, 150) }), ({ a, b, c }) => [angleOpposite(a, b, c), angleOpposite(b, c, a), angleOpposite(a, c, b)].every(corner => corner > 25 && corner < 125));
  const C = angleOpposite(a, b, c), extra = { C: round(C, 2) };
  if (level === 1) return { type: 'plotSides', kind, miss, values: { a, b, c }, extra, fields: [area(heron(a, b, c))], solution: ['cos γ = ({a}² + {b}² − {c}²) ÷ (2 × {a} × {b}): γ = {C}°', '½ × {a} × {b} × sin {C}° = {o} m²'] };
  return { type: 'roundabout', kind, miss: 'ring', values: { a, b, c }, extra, fields: [metres('r', 'R', c / (2 * sine(C)))], solution: ['cos γ = ({a}² + {b}² − {c}²) ÷ (2 × {a} × {b}): γ = {C}°', '2R = c ÷ sin γ', 'R = {c} ÷ (2 × sin {C}°) = {r} m'] };
}

const MAKERS = { heights, sines, cosines, areas };
