/*
  Ride the graph, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the physics of motion along a straight line, but no words
  and no pictures: those are in texts.js and scenes.js. The top of lab-game.js explains what an exercise looks like.
  Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'graphride';        // never rename it: players would lose their saved games

const TOPICS = ['gates', 'follow', 'brake', 'up', 'circle'];

/* ---------- Gates, and following a graph ----------
   A ride has a few stretches. t0, t1 ... are the moments between them and x0, x1 ... the places at those moments.
   Easy: the speed is constant on every stretch, so v = Δx ÷ Δt.
   Other levels: the speed changes evenly from one moment to the next, so Δx = (v at the start + v at the end) ÷ 2 × Δt. */

const LOWEST = [0, 0, -8, -10], HIGHEST = [10, 12, 12, 12];      // the speeds you can choose, for every level
const SMALL = ['₀', '₁', '₂', '₃', '₄', '₅'];

function ride(type, dice, level) {
  const steady = level === 0, stretches = [3, 3, 4, 5][level], both = level >= 2;     // both: also backwards
  const made = until(() => {
    const t = [0], x = [0], v = [both ? between(dice, level === 3 ? -5 : 1, 6) : 0];
    for (let i = 1; i <= stretches; i++) {
      const lasts = steady ? between(dice, 2, 5) : pick(dice, level === 1 ? [2, 4] : [1, 2, 3, 4]);
      v.push(between(dice, both ? -7 : 0, both ? 9 : 8));
      t.push(t[i - 1] + lasts);
      x.push(x[i - 1] + (steady ? v[i] : (v[i - 1] + v[i]) / 2) * lasts);
    }
    return { t, x, v };
  }, ({ t, x, v }) => {
    const reach = Math.max(...x) - Math.min(...x), speeds = v.slice(1);
    // No two gates on nearly the same place, whole metres, no speed twice in a row, and not everything standing still
    return t.at(-1) <= 15 && reach >= 15 && reach <= 60 && x.every(Number.isInteger) && speeds.every((speed, i) => speed !== v[i] || steady && i === 0) &&
      speeds.filter(speed => speed === 0).length <= 1 && (!both || Math.min(...speeds) < 0) && v[0] !== 0 === both &&
      x.every((place, i) => x.every((other, j) => i >= j || Math.abs(place - other) >= reach * (type === 'gates' ? [0.17, 0.17, 0.17, 0.13][level] : 0.04)));
  });
  const values = { v0: made.v[0], steady, stretches };
  made.t.forEach((moment, i) => { values['t' + i] = moment; });
  made.x.forEach((place, i) => { values['x' + i] = place; });
  const numbers = Array.from({ length: stretches }, (_, i) => i + 1);
  return {
    type: type + (steady ? 'Steady' : 'Ride'), kind: 'step', values,
    fields: numbers.map(i => ({
      id: 'v' + i, name: steady ? 'v' + SMALL[i] : `${made.t[i]} s`, unit: 'm/s', answer: made.v[i], start: 0, low: LOWEST[level], high: HIGHEST[level], step: 1
    })),
    solution: numbers.map(i => (steady ? `v${SMALL[i]} = ({x${i}} − {x${i - 1}}) ÷ ({t${i}} − {t${i - 1}}) = {v${i}} m/s`
      : `{t${i}} s: 2 × ({x${i}} − {x${i - 1}}) ÷ ({t${i}} − {t${i - 1}}) − {v${i - 1}} = {v${i}} m/s`))
  };
}

/* ---------- Braking ----------
   With a constant deceleration a, the braking distance is v² ÷ (2a). While you react you drive on: v × t. */

function brake(dice, level) {
  if (level === 3) {
    // Down a slope: friction brakes, but the weight pushes on
    const { km, angle, mu } = until(() => ({ km: pick(dice, [30, 36, 50, 54, 70, 72]), angle: between(dice, 4, 15), mu: between(dice, 0.4, 0.9, 0.05) }),
      ({ km, angle, mu }) => mu > Math.tan(degrees(angle)) + 0.15);
    const g = 9.81, v = km / 3.6, a = g * (mu * Math.cos(degrees(angle)) - Math.sin(degrees(angle)));
    return {
      type: 'brakeSlope', kind: 'number', values: { km, angle, mu, g }, miss: 'stop', fields: [{ id: 's', unit: 'm', answer: round(v * v / (2 * a)), tolerance: ROUNDING }], extra: { v: round(v, 2), a: round(a, 2), r: 0 },
      solution: ['a = {g} × ({mu} × cos {angle}° − sin {angle}°) = {a} m/s²', '{v}² ÷ (2 × {a}) = {s} m']
    };
  }
  if (level === 0) {
    const { v, a } = until(() => ({ v: between(dice, 4, 20), a: between(dice, 1, 8) }), ({ v, a }) => isMultiple(v * v / (2 * a), 0.5) && v * v / (2 * a) >= 4);
    return { type: 'brakeWay', kind: 'number', values: { v, a }, miss: 'stop', fields: [{ id: 's', unit: 'm', answer: v * v / (2 * a) }], solution: ['s = v² ÷ (2 × a)', '{v}² ÷ (2 × {a}) = {s} m'] };
  }
  const km = pick(dice, [30, 36, 50, 54, 70, 72, 90]), v = km / 3.6, r = between(dice, 0.5, 1.2, 0.1), a = between(dice, 3, 8, 0.5);
  const way = v * r + v * v / (2 * a), shared = { kind: 'number', miss: 'stop' };
  if (level === 1) {
    return {
      ...shared, type: 'brakeReact', values: { km, r, a }, fields: [{ id: 's', unit: 'm', answer: round(way), tolerance: ROUNDING }],
      solution: ['v = {km} ÷ {k} = {v} m/s', '{v} × {r} + {v}² ÷ (2 × {a}) = {s} m'], extra: { v: round(v, 2), k: 3.6 }
    };
  }
  const s = Math.round(way);
  return {
    ...shared, type: 'brakeHard', values: { km, r, s }, fields: [{ id: 'a', unit: 'm/s²', answer: round(v * v / (2 * (s - v * r)), 2), tolerance: ROUNDING }],
    solution: ['v = {km} ÷ {k} = {v} m/s', '{v}² ÷ (2 × ({s} − {v} × {r})) = {a} m/s²'], extra: { v: round(v, 2), k: 3.6 }
  };
}

/* ---------- Straight up ----------
   v² = 2 × g × h, and the way up takes v ÷ g. Coming down takes just as long. */

function up(dice, level) {
  const g = gravityOf(level), tolerance = level ? ROUNDING : 0, kind = 'number', type = pick(dice, [['upHigh', 'upLong'], ['upHigh', 'upSpeed', 'upLong'], ['upSpeed', 'upAt', 'upLongHigh'], ['upRoof']][level]);
  const v = level ? between(dice, 5, 25, 0.5) : between(dice, 4, 30), h = between(dice, 2, 30, 0.5);
  if (type === 'upHigh') return { type, kind, values: { v, g }, miss: 'bellHigh', fields: [{ id: 'h', unit: 'm', answer: round(v * v / (2 * g), 2), tolerance }], solution: ['h = v² ÷ (2 × g)', '{v}² ÷ (2 × {g}) = {h} m'] };
  if (type === 'upSpeed') return { type, kind, values: { h, g }, miss: 'bellSpeed', fields: [{ id: 'v', unit: 'm/s', answer: round(Math.sqrt(2 * g * h), 2), tolerance }], solution: ['v = √(2 × g × h)', '√(2 × {g} × {h}) = {v} m/s'] };
  if (type === 'upLong') return { type, kind, values: { v, g }, miss: 'glove', fields: [{ id: 't', unit: 's', answer: round(2 * v / g, 2), tolerance }], solution: ['t = 2 × v ÷ g', '2 × {v} ÷ {g} = {t} s'] };
  if (type === 'upLongHigh') return { type, kind, values: { h, g }, miss: 'glove', fields: [{ id: 't', unit: 's', answer: round(2 * Math.sqrt(2 * h / g), 2), tolerance }], solution: ['t = 2 × √(2 × h ÷ g)', '2 × √(2 × {h} ÷ {g}) = {t} s'] };
  // Up from the edge of a roof, and down past it to the ground: a quadratic equation
  if (type === 'upRoof') {
    const v = between(dice, 4, 18, 0.5), h = between(dice, 3, 25);
    return { type, kind, values: { v, h, g }, miss: 'glove', fields: [{ id: 't', unit: 's', answer: round((v + Math.sqrt(v * v + 2 * g * h)) / g, 2), tolerance }], solution: ['0 = h + v × t − ½ × g × t²', '({v} + √({v}² + 2 × {g} × {h})) ÷ {g} = {t} s'] };
  }
  // The speed at a certain height on the way up
  const made = until(() => ({ v: between(dice, 8, 25), h: between(dice, 1, 25) }), ({ v, h }) => v * v - 2 * g * h >= 9 && h >= v * v / (2 * g) * 0.3);
  return { type, kind, values: { ...made, g }, miss: 'sensor', fields: [{ id: 'w', unit: 'm/s', answer: round(Math.sqrt(made.v ** 2 - 2 * g * made.h), 2), tolerance }], solution: ['√(v² − 2 × g × h)', '√({v}² − 2 × {g} × {h}) = {w} m/s'] };
}

/* ---------- Round and round ----------
   One turn is 2 × π × r. With n turns per second, v = 2 × π × r × n and ω = 2 × π × n, so v = ω × r. */

function turning(dice, level) {
  const kind = 'number', tolerance = ROUNDING, r = between(dice, 0.2, 4, 0.1), turn = 2 * Math.PI, miss = 'spin';
  if (level === 0) {
    const s = between(dice, 2, 12, 0.5);
    return { type: 'circleTurn', kind, values: { r, s }, miss, fields: [{ id: 'v', unit: 'm/s', answer: figures(turn * r / s), tolerance }], extra: { w: turn / s }, solution: ['v = 2 × π × r ÷ T', '2 × π × {r} ÷ {s} = {v} m/s'] };
  }
  if (level === 1) {
    const n = between(dice, 10, 120, 5), w = turn * n / 60;
    return dice() < 0.5
      ? { type: 'circleOmega', kind, values: { r, n }, miss, fields: [{ id: 'w', unit: 'rad/s', answer: figures(w), tolerance }], extra: { m: 60 }, solution: ['ω = 2 × π × n', '2 × π × {n} ÷ {m} = {w} rad/s'] }
      : { type: 'circleSpeed', kind, values: { r, n }, miss, fields: [{ id: 'v', unit: 'm/s', answer: figures(w * r), tolerance }], extra: { w: round(w, 2), m: 60 }, solution: ['ω = 2 × π × {n} ÷ {m} = {w} rad/s', 'v = ω × r = {w} × {r} = {v} m/s'] };
  }
  if (level === 2) {
    // A bicycle wheel: from km/h to turns per minute
    const km = between(dice, 10, 45), d = pick(dice, [40, 50, 55, 60, 66, 70]), v = km / 3.6, n = v / (Math.PI * d / 100) * 60;
    return { type: 'circleWheel', kind, values: { km, d }, miss, fields: [{ id: 'n', unit: 'min⁻¹', answer: round(n), tolerance }], extra: { v: round(v, 2), k: 3.6, m: 60, e: d / 100, r: d / 200, w: v / (d / 200) }, solution: ['v = {km} ÷ {k} = {v} m/s', '{v} ÷ (π × {e}) × {m} = {n} min⁻¹'] };
  }
  // The speed at which the friction can just keep a car in the bend: m × v² ÷ r = μ × m × g
  const bend = between(dice, 12, 120, 2), mu = between(dice, 0.3, 0.9, 0.05), g = 9.81, v = Math.sqrt(mu * g * bend);
  return { type: 'circleBend', kind, values: { r: bend, mu, g }, miss: 'bend', fields: [{ id: 'km', unit: 'km/h', answer: round(v * 3.6), tolerance }], extra: { k: 3.6, v: round(v, 2), w: v / bend }, solution: ['v = √(μ × g × r) = √({mu} × {g} × {r}) = {v} m/s', '{v} × {k} = {km} km/h'] };
}

const MAKERS = {
  gates: (dice, level) => ride('gates', dice, level),
  follow: (dice, level) => ride('follow', dice, level),
  brake,
  up,
  circle: turning
};
