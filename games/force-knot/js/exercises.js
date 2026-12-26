/*
  Knot of forces, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the physics of forces in a plane, but no words and no pictures:
  those are in texts.js and scenes.js. The top of lab-game.js explains what an exercise looks like.
  Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'forceknot';        // never rename it: players would lose their saved games

const TOPICS = ['sum', 'balance', 'split', 'cables', 'grip'];

const STEP = 10;                         // one square of the grid is 10 N
const FAR = { x: 80, y: 50 };            // the largest force that fits on the grid

const sine = angle => Math.sin(degrees(angle)), cosine = angle => Math.cos(degrees(angle));
const angleOf = (x, y) => Math.atan2(y, x) * 180 / Math.PI;

const number = (id, name, unit, answer) => ({ id, name, unit, answer, tolerance: ROUNDING });
const single = (type, values, unit, answer, solution, miss, extra = {}) => ({ type, kind: 'number', values, miss, fields: [{ id: 'x', unit, answer, tolerance: ROUNDING }], extra, solution });

/* ---------- Forces on a grid ----------
   Every force is { x, y } in newton, to the right and up. You drag the resultant, or the force that keeps the ring still. */

function onGrid(dice, level, type, sign) {
  const force = () => ({ x: between(dice, -FAR.x, FAR.x, STEP), y: between(dice, -FAR.y, FAR.y, STEP) }), far = ({ x, y }) => Math.hypot(x, y) >= 20;
  const forces = until(() => {
    // Easy: one lies flat and one stands up. Medium: two slanted ones. Hard: three.
    if (level === 0) return [{ x: force().x, y: 0 }, { x: 0, y: force().y }];
    return Array.from({ length: level + 1 }, force);
  }, list => {
    const x = list.reduce((sum, force) => sum + force.x, 0), y = list.reduce((sum, force) => sum + force.y, 0);
    const clear = list.every((one, i) => list.every((other, j) => j <= i || Math.abs(Math.sin(degrees(angleOf(one.x, one.y) - angleOf(other.x, other.y)))) > 0.25));      // never on top of each other
    return clear && list.every(far) && far({ x, y }) && Math.abs(x) <= FAR.x && Math.abs(y) <= FAR.y && (level === 0 || list.every(force => force.x && force.y)) && (!level || (x && y));
  });
  const values = {}, total = axis => forces.reduce((sum, force) => sum + force[axis], 0);
  forces.forEach(({ x, y }, i) => { values['x' + (i + 1)] = x; values['y' + (i + 1)] = y; });
  const row = axis => (sign < 0 ? '−(' : '') + forces.map((_, i) => `{${axis}${i + 1}}`).join(' + ') + (sign < 0 ? ')' : '');
  const field = (id, name) => ({ id, name, unit: 'N', answer: sign * total(id) || 0, start: 0, low: -FAR[id], high: FAR[id], step: STEP });
  return { type, kind: 'step', values, forces, fields: [field('x', 'F_x'), field('y', 'F_y')], solution: [`F_x = ${row('x')} = {x} N`, `F_y = ${row('y')} = {y} N`] };
}

const alike = (f, k) => f / k > 0.5 && f / k < 2;      // so that both arrows are easy to see

// Expert: no grid, but sizes and angles. The angles are measured from the horizontal line.
function sum(dice, level) {
  if (level < 3) return onGrid(dice, level, ['sumTwo', 'sumTwo', 'sumThree'][level], 1);
  const made = until(() => {
    const f = between(dice, 100, 900, 10), k = between(dice, 100, 900, 10), a = between(dice, 0, 60, 5), b = between(dice, 40, 140, 5), x = f * cosine(a) + k * cosine(b), y = f * sine(a) + k * sine(b);
    return { f, k, a, b, x, y };
  }, ({ f, k, a, b, x, y }) => alike(f, k) && b - a >= 25 && angleOf(x, y) >= 10 && angleOf(x, y) <= 80);
  const { f, k, a, b, x, y } = made;
  return {
    type: 'sumAngles', kind: 'number', values: { f, k, a, b }, extra: { X: round(x, 1), Y: round(y, 1) }, fields: [number('r', 'F_R', 'N', figures(Math.hypot(x, y))), number('t', 'α', '°', round(angleOf(x, y), 1))],
    solution: ['F_x = {f} × cos {a}° + {k} × cos {b}° = {X} N', 'F_y = {f} × sin {a}° + {k} × sin {b}° = {Y} N', 'F_R = √({X}² + {Y}²) = {r} N', 'α = tan⁻¹({Y} ÷ {X}) = {t}°']
  };
}

function balance(dice, level) {
  if (level < 3) return onGrid(dice, level, ['balanceTwo', 'balanceTwo', 'balanceThree'][level], -1);
  // Two ropes pull to the right, one up and one down. The third one pulls to the left.
  const { f, k, a, b, x, y } = until(() => {
    const f = between(dice, 100, 900, 10), k = between(dice, 100, 900, 10), a = between(dice, 15, 75, 5), b = between(dice, 5, 70, 5);
    return { f, k, a, b, x: f * cosine(a) + k * cosine(b), y: f * sine(a) - k * sine(b) };
  }, ({ f, k, x, y }) => alike(f, k) && angleOf(x, y) >= 10 && angleOf(x, y) <= 70);
  return {
    type: 'balanceAngles', kind: 'number', values: { f, k, a, b }, extra: { X: round(x, 1), Y: round(y, 1) }, fields: [number('r', 'F_3', 'N', figures(Math.hypot(x, y))), number('t', 'α', '°', round(angleOf(x, y), 1))],
    solution: ['F_x = {f} × cos {a}° + {k} × cos {b}° = {X} N', 'F_y = {f} × sin {a}° − {k} × sin {b}° = {Y} N', 'F_3 = √({X}² + {Y}²) = {r} N', 'α = tan⁻¹({Y} ÷ {X}) = {t}°']
  };
}

/* ---------- One force becomes two ---------- */

function split(dice, level) {
  const g = gravityOf(level);
  if (level === 0) {
    const f = between(dice, 50, 900, 10), a = between(dice, 15, 75, 5);
    return { type: 'splitFlat', kind: 'number', values: { f, a }, fields: [number('x', 'F_x', 'N', figures(f * cosine(a))), number('y', 'F_y', 'N', figures(f * sine(a)))], solution: ['F_x = {f} × cos {a}° = {x} N', 'F_y = {f} × sin {a}° = {y} N'] };
  }
  if (level === 1) {
    const m = between(dice, 5, 400, 5), a = between(dice, 5, 45);
    return { type: 'splitSlope', kind: 'number', values: { m, a, g }, fields: [number('x', 'F_1', 'N', figures(m * g * sine(a))), number('y', 'F_2', 'N', figures(m * g * cosine(a)))], solution: ['F_1 = {m} × {g} × sin {a}° = {x} N', 'F_2 = {m} × {g} × cos {a}° = {y} N'] };
  }
  if (level === 2) {
    const { x, y } = until(() => ({ x: between(dice, 50, 900, 10), y: between(dice, 50, 900, 10) }), ({ x, y }) => angleOf(x, y) >= 12 && angleOf(x, y) <= 78);
    return { type: 'splitBack', kind: 'number', values: { x, y }, fields: [number('f', 'F', 'N', figures(Math.hypot(x, y))), number('t', 'α', '°', round(angleOf(x, y), 1))], solution: ['F = √({x}² + {y}²) = {f} N', 'α = tan⁻¹({y} ÷ {x}) = {t}°'] };
  }
  // In space: a cable from the top of a mast to the ground. The parts of the force go like the parts of the length.
  const { a, b, h } = until(() => ({ a: between(dice, 2, 15), b: between(dice, 2, 15), h: between(dice, 5, 30) }), ({ a, b, h }) => h > Math.max(a, b)), f = between(dice, 500, 9000, 100), l = Math.hypot(a, b, h);
  return {
    type: 'splitSpace', kind: 'number', values: { f, a, b, h }, extra: { l: round(l, 2) }, fields: [number('x', 'F_x', 'N', figures(f * a / l)), number('y', 'F_y', 'N', figures(f * b / l)), number('z', 'F_z', 'N', figures(f * h / l))],
    solution: ['L = √({a}² + {b}² + {h}²) = {l} m', 'F_x = {f} × {a} ÷ {l} = {x} N', 'F_y = {f} × {b} ÷ {l} = {y} N', 'F_z = {f} × {h} ÷ {l} = {z} N']
  };
}

/* ---------- Hanging from cables ---------- */

function cables(dice, level) {
  const g = gravityOf(level), m = between(dice, 2, 200, 2);
  if (level === 0) {
    const a = between(dice, 10, 75, 5);
    return single('cableSame', { m, a, g }, 'N', figures(m * g / 2 / sine(a)), ['{two} × F × sin {a}° = {m} × {g}', '{m} × {g} ÷ ({two} × sin {a}°) = {x} N'], 'cable', { two: 2 });
  }
  if (level === 1) {
    const a = between(dice, 15, 75, 5);
    return { type: 'cableWall', kind: 'number', values: { m, a, g }, fields: [number('p', 'F_1', 'N', figures(m * g / sine(a))), number('q', 'F_2', 'N', figures(m * g / Math.tan(degrees(a))))], solution: ['F_1 = {m} × {g} ÷ sin {a}° = {p} N', 'F_2 = {p} × cos {a}° = {q} N'] };
  }
  if (level === 2) {
    const a = between(dice, 15, 75, 5), b = until(() => between(dice, 15, 75, 5), angle => angle !== a);
    return {
      type: 'cableAngles', kind: 'number', values: { m, a, b, g }, fields: [number('p', 'F_1', 'N', figures(m * g * cosine(b) / sine(a + b))), number('q', 'F_2', 'N', figures(m * g * cosine(a) / sine(a + b)))],
      solution: ['F_1 × cos {a}° = F_2 × cos {b}°', 'F_1 = {m} × {g} × cos {b}° ÷ sin({a}° + {b}°) = {p} N', 'F_2 = {m} × {g} × cos {a}° ÷ sin({a}° + {b}°) = {q} N']
    };
  }
  // Two weights over pulleys hold a third one between them. At which angles does everything hang still?
  const { p, q, w, s, t } = until(() => {
    const p = between(dice, 2, 40), q = between(dice, 2, 40), w = between(dice, 2, 60), s = Math.asin((w * w + p * p - q * q) / (2 * w * p)) * 180 / Math.PI, t = Math.asin((w * w + q * q - p * p) / (2 * w * q)) * 180 / Math.PI;
    return { p, q, w, s, t };
  }, ({ s, t }) => s >= 12 && s <= 75 && t >= 12 && t <= 75);
  return {
    type: 'cableWeights', kind: 'number', values: { p, q, w }, extra: { two: 2 }, fields: [number('s', 'α_1', '°', round(s, 1)), number('t', 'α_2', '°', round(t, 1))],
    solution: ['sin α_1 = ({w}² + {p}² − {q}²) ÷ ({two} × {w} × {p})', 'α_1 = {s}°', 'sin α_2 = ({w}² + {q}² − {p}²) ÷ ({two} × {w} × {q})', 'α_2 = {t}°']
  };
}

/* ---------- Friction ----------
   At most F = μ × F_n */

function grip(dice, level) {
  const g = gravityOf(level), u = between(dice, 0.1, 0.8, 0.05), m = between(dice, 5, 300, 5);
  if (level === 0) return single('gripFlat', { m, u, g }, 'N', round(u * m * g, 1), ['F = μ × m × g', '{u} × {m} × {g} = {x} N'], 'grip');
  if (level === 1) return gripAngle(between(dice, 0.1, 0.8, 0.01));
  if (level === 2) {
    const a = between(dice, 5, 35);
    return single('gripUp', { m, a, u, g }, 'N', figures(m * g * (sine(a) + u * cosine(a))), ['F = m × g × (sin α + μ × cos α)', '{m} × {g} × (sin {a}° + {u} × cos {a}°) = {x} N'], 'grip');
  }
  const a = between(dice, 15, 50, 5);
  return single('gripRope', { m, a, u, g }, 'N', figures(u * m * g / (cosine(a) + u * sine(a))), ['F × cos α = μ × (m × g − F × sin α)', '{u} × {m} × {g} ÷ (cos {a}° + {u} × sin {a}°) = {x} N'], 'grip');
}

const gripAngle = u => single('gripAngle', { u }, '°', round(angleOf(1, u), 1), ['sin α = μ × cos α', 'tan α = {u}', 'α = tan⁻¹({u}) = {x}°'], 'gripAngle');

const MAKERS = { sum, balance, split, cables, grip };
