/*
  Hoisting works, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the physics of power, efficiency and machines, but no words and
  no pictures: those are in texts.js and scenes.js. The top of lab-game.js explains what an exercise looks like.
  Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'hoist';            // never rename it: players would lose their saved games

const TOPICS = ['power', 'yield', 'gears', 'pulleys', 'build'];

/* ---------- Power ----------
   P = W ÷ t = F × v */

function power(dice, level) {
  const kind = 'number', g = gravityOf(level), tolerance = ROUNDING, miss = 'motor';
  if (level === 0) {
    const m = between(dice, 20, 400, 10), h = between(dice, 3, 20), t = between(dice, 5, 40);
    return dice() < 0.6
      ? { type: 'powerLift', kind, values: { m, h, t, g }, miss, fields: [{ id: 'P', unit: 'W', answer: round(m * g * h / t), tolerance }], solution: ['P = m × g × h ÷ t', '{m} × {g} × {h} ÷ {t} = {P} W'] }
      : { type: 'powerTime', kind, values: { m, h, P: Math.ceil(m * g * h / t / 50) * 50, g }, miss: 'clockTime', fields: [{ id: 't', unit: 's', answer: figures(m * g * h / (Math.ceil(m * g * h / t / 50) * 50)), tolerance }], solution: ['t = m × g × h ÷ P', '{m} × {g} × {h} ÷ {P} = {t} s'] };
  }
  if (level === 1) {
    const m = between(dice, 100, 2000, 50), v = between(dice, 0.2, 2, 0.1);
    if (dice() < 0.5) return { type: 'powerSpeed', kind, values: { m, v, g }, miss, fields: [{ id: 'P', unit: 'kW', answer: figures(m * g * v / 1000), tolerance }], extra: { c: 1000 }, solution: ['P = F × v', '{m} × {g} × {v} ÷ {c} = {P} kW'] };
    const P = until(() => pick(dice, [1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15]), kw => kw * 1000 / (m * g) >= 0.1 && kw * 1000 / (m * g) <= 4);
    return { type: 'powerFast', kind, values: { m, P, g }, miss: 'hookSpeed', fields: [{ id: 'v', unit: 'm/s', answer: figures(P * 1000 / (m * g)), tolerance }], extra: { c: 1000 }, solution: ['v = P ÷ F', '{P} × {c} ÷ ({m} × {g}) = {v} m/s'] };
  }
  if (level === 2) {
    const m = between(dice, 800, 2500, 50), angle = between(dice, 3, 12), km = between(dice, 20, 90, 5), f = between(dice, 100, 600, 20), v = km / 3.6;
    const force = m * g * Math.sin(degrees(angle)) + f;
    return { type: 'powerSlope', kind, values: { m, angle, km, f, g }, miss, fields: [{ id: 'P', unit: 'kW', answer: figures(force * v / 1000), tolerance }], extra: { v: round(v, 2), F: round(force), k: 3.6, c: 1000 }, solution: ['v = {km} ÷ {k} = {v} m/s', 'F = {m} × {g} × sin {angle}° + {f} = {F} N', 'P = {F} × {v} ÷ {c} = {P} kW'] };
  }
  // A pump: litres per second lifted to a height, with losses
  const l = between(dice, 2, 60), h = between(dice, 5, 60), y = between(dice, 50, 85, 5);
  return { type: 'powerPump', kind, values: { l, h, y, g }, miss, fields: [{ id: 'P', unit: 'kW', answer: figures(l * g * h / (y / 100) / 1000), tolerance }], extra: { e: y / 100, c: 1000 }, solution: ['P = m × g × h ÷ t ÷ η', '{l} × {g} × {h} ÷ {e} ÷ {c} = {P} kW'] };
}

/* ---------- Efficiency ----------
   η = useful ÷ put in. Behind each other, efficiencies are multiplied. */

function efficiency(dice, level) {
  const kind = 'number', g = gravityOf(level), tolerance = ROUNDING;
  if (level === 0) {
    const P = between(dice, 200, 4000, 100), y = between(dice, 50, 95, 5);
    if (dice() < 0.5) return { type: 'yieldUseful', kind, values: { P, y }, miss: 'share', fields: [{ id: 'U', unit: 'W', answer: round(P * y / 100, 1), tolerance }], extra: { e: y / 100 }, solution: ['P_n = η × P_t', '{e} × {P} = {U} W'] };
    const U = Math.round(P * y / 100);
    return { type: 'yieldPercent', kind, values: { P, U }, miss: 'share', fields: [{ id: 'y', unit: '%', answer: round(U / P * 100, 1), tolerance }], extra: { c: 100 }, solution: ['η = P_n ÷ P_t', '{U} ÷ {P} × {c} = {y} %'] };
  }
  if (level === 1) {
    const m = between(dice, 100, 1500, 50), v = between(dice, 0.2, 1.5, 0.1), y = between(dice, 60, 95, 5), z = between(dice, 60, 95, 5);
    return { type: 'yieldChain', kind, values: { m, v, y, z, g }, miss: 'motor', fields: [{ id: 'P', unit: 'kW', answer: figures(m * g * v / (y * z / 1e4) / 1000), tolerance }], extra: { e: y / 100, d: z / 100, c: 1000 }, solution: ['P_n = m × g × v', '{m} × {g} × {v} ÷ ({e} × {d}) ÷ {c} = {P} kW'] };
  }
  if (level === 2) {
    const m = between(dice, 200, 1500, 50), h = between(dice, 6, 60, 2), n = between(dice, 50, 500, 25), y = between(dice, 50, 90, 5);
    return { type: 'yieldDay', kind, values: { m, h, n, y, g }, miss: 'meter', fields: [{ id: 'E', unit: 'kWh', answer: figures(m * g * h * n / (y / 100) / 3.6e6), tolerance }], extra: { e: y / 100, c: 3600000 }, solution: ['E = n × m × g × h ÷ η', '{n} × {m} × {g} × {h} ÷ {e} ÷ {c} = {E} kWh'] };
  }
  // Storing energy in a lake: a pump up and a turbine down
  const E = between(dice, 100, 900, 10), h = between(dice, 40, 300, 10), y = between(dice, 75, 92), z = between(dice, 75, 92);
  return {
    type: 'yieldLake', kind, values: { E, h, y, z, g }, fields: [{ id: 'V', name: 'V', unit: 'm³', answer: round(E * 3.6e6 * y / 100 / (1000 * g * h)), tolerance }, { id: 'B', name: 'E', unit: 'kWh', answer: round(E * y * z / 1e4), tolerance }],
    extra: { e: y / 100, d: z / 100, c: 3600, r: 1000, k: 1000 }, solution: ['V = {e} × {E} × {k} × {c} ÷ ({r} × {g} × {h}) = {V} m³', 'E = {E} × {e} × {d} = {B} kWh']
  };
}

/* ---------- Gears and belts ----------
   The teeth, or the edges of the pulleys, go equally fast: n₁ × z₁ = n₂ × z₂ */

const TEETH = [12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 45, 48, 50, 60, 72, 75, 80, 90, 100, 120];
const DISCS = [50, 63, 71, 80, 90, 100, 112, 125, 140, 160, 180, 200, 224, 250, 280, 315, 355, 400];

// The right one and neighbours from the list, from small to large
function around(dice, list, right, count = 5) {
  const place = list.indexOf(right), first = clampTo(place - Math.floor(dice() * count), 0, list.length - count);
  return list.slice(first, first + count);
}
const clampTo = (number, low, high) => Math.min(high, Math.max(low, number));

function gears(dice, level) {
  const kind = 'choice';
  if (level === 0) {
    const { a, n, b } = until(() => ({ a: pick(dice, TEETH.slice(0, 12)), n: between(dice, 60, 1500, 30), b: pick(dice, TEETH) }), ({ a, n, b }) => a !== b && isMultiple(n * a / b, 5) && b / a <= 6);
    return { type: 'gearOne', kind, values: { a, n, m: n * a / b }, miss: 'gear', fields: [{ id: 'b', name: 'z₂', unit: '', answer: b, options: around(dice, TEETH, b) }], solution: ['z₂ = z₁ × n₁ ÷ n₂', '{a} × {n} ÷ {m} = {b}'] };
  }
  if (level === 1) {
    const n = pick(dice, [720, 960, 1440, 2880]), { a, b } = until(() => ({ a: pick(dice, DISCS.slice(0, 12)), b: pick(dice, DISCS) }), ({ a, b }) => a !== b && b / a <= 5);
    return { type: 'beltOne', kind, values: { a, n, m: round(n * a / b) }, miss: 'gear', fields: [{ id: 'b', name: 'd₂', unit: 'mm', answer: b, options: around(dice, DISCS, b) }], solution: ['d₂ = d₁ × n₁ ÷ n₂', '{a} × {n} ÷ {m} = {b} mm'] };
  }
  if (level === 2) {
    // Two steps behind each other. The first wheel of the second step sits on the same shaft as the second wheel of the first.
    const { a, b, c, d, n } = until(() => ({ a: pick(dice, TEETH.slice(0, 7)), b: pick(dice, TEETH.slice(8, 19)), c: pick(dice, TEETH.slice(0, 7)), d: pick(dice, TEETH.slice(8, 19)), n: pick(dice, [720, 900, 960, 1440, 1500, 2880, 3000]) }), ({ a, b, c, d, n }) => isMultiple(n * a / b * c / d, 1) && n * a / b * c / d >= 20);
    const options = around(dice, TEETH, d);
    return { type: 'gearTwo', kind, values: { a, b, c, n, m: n * a / b * c / d }, miss: 'gear', fields: [{ id: 'd', name: 'z₄', unit: '', answer: d, options }], extra: { p: round(n * a / b, 2) }, solution: ['n₂ = {n} × {a} ÷ {b} = {p} min⁻¹', 'z₄ = {c} × {p} ÷ {m} = {d}'] };
  }
  // From motor to hook: which ratio gives the speed that is asked?
  const ratios = [5, 7.5, 10, 12.5, 15, 20, 25, 30, 40, 50, 60, 80, 100];
  const { n, d, i } = until(() => ({ n: pick(dice, [720, 960, 1440, 2880]), d: between(dice, 100, 500, 25), i: pick(dice, ratios) }), ({ n, d, i }) => { const v = Math.PI * d / 1000 * n / 60 / i; return v >= 0.1 && v <= 2.5; });
  const v = figures(Math.PI * d / 1000 * n / 60 / i);
  return { type: 'gearDrum', kind, values: { n, d, v }, miss: 'gear', fields: [{ id: 'i', name: 'i', unit: '', answer: i, options: around(dice, ratios, i) }], extra: { s: 60, e: d / 1000, w: round(v / (Math.PI * d / 1000) * 60, 1) }, solution: ['n₂ = {v} ÷ (π × {e}) × {s} = {w} min⁻¹', 'i = {n} ÷ {w} = {i}'] };
}

/* ---------- Pulley blocks ----------
   With n pieces of rope that carry the load, you pull n times less hard and n times as far. */

function pulleys(dice, level) {
  const kind = 'number', g = gravityOf(level), tolerance = level ? ROUNDING : 0;
  if (level === 0) {
    const n = between(dice, 2, 4), m = between(dice, 12, 240, 12), h = between(dice, 1, 6, 0.5);
    return dice() < 0.55
      ? { type: 'blockForce', kind, values: { m, n, g }, miss: 'pull', fields: [{ id: 'f', unit: 'N', answer: m * g / n }], solution: ['F = m × g ÷ n', '{m} × {g} ÷ {n} = {f} N'] }
      : { type: 'blockRope', kind, values: { n, h }, miss: 'rope', fields: [{ id: 's', unit: 'm', answer: h * n }], solution: ['s = n × h', '{n} × {h} = {s} m'] };
  }
  const n = between(dice, 2, 6), m = between(dice, 30, 800, 10);
  if (level === 1) {
    const h = between(dice, 1, 8, 0.5);
    return { type: 'blockBoth', kind, values: { m, n, h, g }, fields: [{ id: 'f', name: 'F', unit: 'N', answer: round(m * g / n), tolerance }, { id: 's', name: 's', unit: 'm', answer: n * h, tolerance }], solution: ['F = {m} × {g} ÷ {n} = {f} N', 's = {n} × {h} = {s} m'] };
  }
  if (level === 2) {
    const y = between(dice, 60, 95, 5);
    return { type: 'blockYield', kind, values: { m, n, y, g }, miss: 'pull', fields: [{ id: 'f', unit: 'N', answer: round(m * g / n / (y / 100)), tolerance }], extra: { e: y / 100 }, solution: ['F = m × g ÷ (n × η)', '{m} × {g} ÷ ({n} × {e}) = {f} N'] };
  }
  // A chain hoist with two wheels on one shaft that are almost equally large
  const R = between(dice, 80, 200, 5), r = until(() => between(dice, 60, 195, 5), small => R - small >= 5 && R - small <= 40), y = between(dice, 40, 80, 5);
  return { type: 'blockChain', kind, values: { m, R, r, y, g }, miss: 'pull', fields: [{ id: 'f', unit: 'N', answer: figures(m * g * (R - r) / (2 * R) / (y / 100)), tolerance }], extra: { e: y / 100, two: 2 }, solution: ['F = m × g × (R − r) ÷ (2 × R × η)', '{m} × {g} × ({R} − {r}) ÷ ({two} × {R} × {e}) = {f} N'] };
}

/* ---------- Choosing a machine ----------
   Of everything the smallest that is enough. */

const MOTORS = [0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22];      // kW, sizes that are really for sale
const ROPES = [1, 2, 3, 4, 6];

function build(dice, level) {
  const g = gravityOf(level), y = level ? between(dice, 60, 90, 5) : 100, safe = level >= 2 ? 5 : 1;
  const made = until(() => {
    const m = between(dice, 100, 2000, 50), h = between(dice, 4, 30), t = between(dice, 10, 60, 5), f = safe > 1 ? between(dice, 5, 60) : between(dice, 1, 12);
    const kw = m * g * h / t / (y / 100) / 1000, pull = m * g * safe / 1000;       // kN that all ropes together must hold
    const d = between(dice, 150, 400, 50), n = pick(dice, [720, 960, 1440]);
    // How far the gearbox may slow down, so that the hook is still in time
    const slow = strands => Math.PI * d / 1000 * n / 60 / strands / (h / t);
    return { m, h, t, f, kw, pull, d, n, P: MOTORS.find(size => size >= kw), s: ROPES.find(strands => strands * f >= pull), slow };
  }, ({ kw, pull, f, P, s, slow }) => {
    const clear = (needed, size) => Math.abs(size / needed - 1) > 0.05;            // never a doubtful case
    return P && s && MOTORS.indexOf(P) >= 1 && MOTORS.every(size => clear(kw, size)) && ROPES.every(strands => clear(pull, strands * f)) &&
      (level < 3 || [5, 10, 15, 20, 30, 40, 50, 60].some(i => i <= slow(s)) && slow(s) < 57 && [5, 10, 15, 20, 30, 40, 50].every(i => clear(slow(s), i)));
  });
  const { m, h, t, f, kw, d, n, P, s, slow } = made;
  const fields = [{ id: 'P', name: 'motorName', unit: 'kW', answer: P, options: around(dice, MOTORS, P, 4) }, { id: 's', name: 'ropesName', unit: '', answer: s, options: ROPES }], values = { m, h, t, f, g }, extra = { c: 1000, w: figures(kw), k: figures(m * g / 1000) };
  const solution = [`P = {m} × {g} × {h} ÷ {t}${level ? ' ÷ {e}' : ''} ÷ {c} = {w} kW → {P} kW`, safe > 1 ? 'n = {v} × {k} ÷ {f} → {s}' : 'n = {k} ÷ {f} → {s}'];
  if (level) { values.y = y; extra.e = y / 100; }
  if (safe > 1) values.v = safe;
  if (level === 3) {
    const ratios = [5, 10, 15, 20, 30, 40, 50], i = ratios.filter(ratio => ratio <= slow(s)).at(-1);
    Object.assign(values, { d, n });
    Object.assign(extra, { q: round(slow(s), 1), o: 60, D: d / 1000 });
    fields.push({ id: 'i', name: 'ratioName', unit: '', answer: i, options: around(dice, ratios, i) });
    solution.push('i = π × {D} × {n} ÷ {o} ÷ {s} ÷ ({h} ÷ {t}) = {q} → {i}');
  }
  return { type: ['buildEasy', 'buildYield', 'buildSafe', 'buildAll'][level], kind: 'choice', values, extra, fields, solution };
}

const MAKERS = { power, yield: efficiency, gears, pulleys, build };
