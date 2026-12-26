/*
  Under pressure, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the physics of liquids and gases, but no words and no pictures:
  those are in texts.js and scenes.js. The top of lab-game.js explains what an exercise looks like.
  Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'underpressure';    // never rename it: players would lose their saved games

const TOPICS = ['press', 'column', 'gas', 'cylinder', 'float'];

// The pressure of the air around us, in kPa
const AIR = 101.3;

// A maker for the usual exercise: one number to find
const single = (type, values, unit, answer, solution, { miss, extra = {}, id = 'x', tolerance = ROUNDING } = {}) =>
  ({ type, kind: 'number', values, miss, fields: [{ id, unit, answer, tolerance }], extra, solution });

/* ---------- The hydraulic press ----------
   The pressure is the same everywhere: F₁ ÷ A₁ = F₂ ÷ A₂ */

function pressing(dice, level) {
  const g = gravityOf(level);
  if (level === 0) {
    if (dice() < 0.4) {
      const { m, A } = until(() => ({ m: between(dice, 10, 800, 10), A: between(dice, 50, 2000, 50) }), ({ m, A }) => isMultiple(m * g / A * 10, 0.5) && m * g / A * 10 <= 400);
      return single('pressFloor', { m, A, g }, 'kPa', round(m * g / (A / 1e4) / 1000, 2), ['p = F ÷ A', '{m} × {g} ÷ {a} = {q} Pa = {x} kPa'], { miss: 'press', extra: { a: A / 1e4, q: round(m * g / (A / 1e4)) } });
    }
    const f = between(dice, 20, 400, 10), a = between(dice, 2, 20), n = between(dice, 3, 40);
    return single('pressForce', { f, a, b: a * n }, 'N', f * n, ['F₁ ÷ A₁ = F₂ ÷ A₂', '{f} × {b} ÷ {a} = {x} N'], { miss: 'pressForce', tolerance: 0 });
  }
  if (level === 1) {
    const d = between(dice, 10, 50, 2), D = until(() => between(dice, 50, 300, 10), size => size / d >= 2 && size / d <= 12), f = between(dice, 50, 600, 10);
    return single('pressDiameter', { f, d, D }, 'N', figures(f * (D / d) ** 2, 4), ['F₂ = F₁ × (D ÷ d)²', '{f} × ({D} ÷ {d})² = {x} N'], { miss: 'pressForce' });
  }
  const { d, D, m, s } = until(() => ({ d: between(dice, 10, 40, 2), D: between(dice, 60, 200, 10), m: between(dice, 200, 5000, 100), s: between(dice, 5, 30) }), ({ d, D, m }) => { const f = m * g * (d / D) ** 2; return f >= 50 && f <= 900 && D / d <= 8; });
  if (level === 2) return {
    type: 'pressStroke', kind: 'number', values: { m, d, D, s, g }, extra: {},
    fields: [{ id: 'f', name: 'F_1', unit: 'N', answer: figures(m * g * (d / D) ** 2), tolerance: ROUNDING }, { id: 'h', name: 'h', unit: 'mm', answer: figures(s * 10 * (d / D) ** 2), tolerance: ROUNDING }],
    solution: ['F_1 = {m} × {g} × ({d} ÷ {D})² = {f} N', 'h = {s} cm × ({d} ÷ {D})² = {h} mm']
  };
  // A car jack: a lever pushes on the small piston
  const { a, b, y } = until(() => ({ a: between(dice, 20, 60, 5), b: between(dice, 200, 700, 50), y: between(dice, 60, 95, 5) }), ({ a, b, y }) => { const f = m * g * (d / D) ** 2 * a / b / (y / 100); return f >= 5 && f <= 300; });
  return single('pressJack', { m, d, D, a, b, y, g }, 'N', figures(m * g * (d / D) ** 2 * a / b / (y / 100)), ['F_1 = {m} × {g} × ({d} ÷ {D})² = {i} N', 'F = {i} × {a} ÷ {b} ÷ {e} = {x} N'], { miss: 'pressForce', extra: { i: round(m * g * (d / D) ** 2, 1), e: y / 100 } });
}

/* ---------- Under a column of liquid ----------
   p = ρ × g × h */

const DENSITY = { water: 1000, seaWater: 1025, oilLiquid: 850, petrol: 750, glycerine: 1260 };

function column(dice, level) {
  const g = gravityOf(level), l = pick(dice, Object.keys(DENSITY)), r = DENSITY[l];
  if (level === 0) {
    const h = between(dice, 0.5, 20, 0.5), p = r * g * h / 1000;
    if (dice() < 0.5) return single('columnPressure', { l, r, h, g }, 'kPa', round(p, 2), ['p = ρ × g × h', '{r} × {g} × {h} = {q} Pa = {x} kPa'], { miss: 'gauge', extra: { q: round(p * 1000) } });
    return single('columnDepth', { l, r, p: round(p, 2), g }, 'm', h, ['h = p ÷ (ρ × g)', '{q} ÷ ({r} × {g}) = {x} m'], { miss: 'depth', extra: { q: round(p * 1000) } });
  }
  if (level === 1) {
    const h = between(dice, 1, 40, 0.5), o = between(dice, 980, 1035);
    return single('columnTotal', { l, r, h, o, g }, 'kPa', round(o / 10 + r * g * h / 1000, 1), ['p = p_0 + ρ × g × h', '{i} + {r} × {g} × {h} ÷ {c} = {x} kPa'], { miss: 'gauge', extra: { i: o / 10, c: 1000 } });
  }
  if (level === 2) {
    // Two liquids that do not mix in a bent tube
    const k = pick(dice, ['oilLiquid', 'petrol', 'glycerine']), n = DENSITY[k], h = between(dice, 5, 40);
    return single('columnTube', { k, n, h, r: 1000 }, 'cm', round(n * h / 1000, 2), ['ρ₁ × g × h₁ = ρ₂ × g × h₂', '{n} × {h} ÷ {r} = {x} cm'], { miss: 'tube' });
  }
  // The push on a whole wall: the average pressure is half of the one at the bottom
  const h = between(dice, 1, 12, 0.5), b = between(dice, 2, 40);
  return single('columnGate', { h, b, r: 1000, g }, 'kN', figures(DENSITY.water * g * h * h / 2 * b / 1000, 4), ['F = ρ × g × h ÷ 2 × (b × h)', '{r} × {g} × {h} ÷ {two} × {b} × {h} ÷ {r} = {x} kN'], { miss: 'gate', extra: { two: 2 } });
}

/* ---------- Gases ----------
   p₁ × V₁ = p₂ × V₂, with the real pressure, so not what a gauge shows. */

function gas(dice, level) {
  if (level === 0) {
    const { p, V, W } = until(() => ({ p: between(dice, 1, 10, 0.5), V: between(dice, 2, 40), W: between(dice, 1, 40) }), ({ p, V, W }) => V !== W && isMultiple(p * V / W, 0.1) && p * V / W <= 20 && p * V / W >= 0.5 && Math.max(V / W, W / V) <= 6);
    return dice() < 0.5
      ? single('gasPressure', { p, V, W }, 'bar', round(p * V / W, 2), ['p₁ × V₁ = p₂ × V₂', '{p} × {V} ÷ {W} = {x} bar'], { miss: 'gasPressure' })
      : single('gasVolume', { p, V, q: round(p * V / W, 2) }, 'l', W, ['p₁ × V₁ = p₂ × V₂', '{p} × {V} ÷ {q} = {x} l'], { miss: 'gasVolume' });
  }
  if (level === 1) {
    // The gauge shows how much more than the air outside
    const { p, V, W } = until(() => ({ p: between(dice, 0.2, 4, 0.2), V: between(dice, 4, 40), W: between(dice, 1, 30) }), ({ p, V, W }) => V / W >= 1.2 && V / W <= 6 && (p + 1) * V / W <= 16);
    return single('gasGauge', { p, V, W }, 'bar', round((p + 1) * V / W - 1, 2), ['({p} + {one}) × {V} ÷ {W} = {q} bar', '{q} − {one} = {x} bar'], { miss: 'gasPressure', extra: { one: 1, q: round((p + 1) * V / W, 2) } });
  }
  if (level === 2) {
    if (dice() < 0.5) {
      const h = between(dice, 5, 45), V = between(dice, 1, 30), g = 9.81;
      return single('gasDiver', { h, V, g }, 'l', figures(V * (AIR + g * h) / AIR), ['p₁ = {o} + {g} × {h} = {q} kPa', '{q} × {V} ÷ {o} = {x} l'], { miss: 'gasVolume', extra: { o: AIR, q: round(AIR + g * h, 1) } });
    }
    // Every stroke of the pump brings v litres of outside air
    const { T, p, q, v } = until(() => ({ T: between(dice, 2, 40), p: between(dice, 0, 1.5, 0.5), q: between(dice, 1, 6, 0.5), v: between(dice, 0.2, 1, 0.1) }), ({ T, p, q, v }) => q > p && isMultiple((q - p) * T / v, 1) && (q - p) * T / v >= 10 && (q - p) * T / v <= 200);
    return single('gasPump', { T, p, q, v }, '', Math.round((q - p) * T / v), ['V = ({q} − {p}) × {T} ÷ {one} = {w} l', '{w} ÷ {v} = {x}'], { miss: 'strokes', extra: { one: 1, w: round((q - p) * T, 2) } });
  }
  // With the temperature: p × V ÷ T stays the same, with T in kelvin
  const { p, V, W, s, t } = until(() => ({ p: between(dice, 1, 8, 0.5), V: between(dice, 4, 40), W: between(dice, 2, 40), s: between(dice, -10, 30, 5), t: between(dice, 20, 250, 5) }), ({ p, V, W, s, t }) => t - s >= 20 && V !== W && V / W <= 5 && W / V <= 2 && p * V / W * (t + 273) / (s + 273) <= 20);
  return single('gasHeat', { p, V, W, s, t }, 'bar', figures(p * V / W * (t + 273) / (s + 273)), ['p₁ × V₁ ÷ T₁ = p₂ × V₂ ÷ T₂', '{p} × {V} × {i} ÷ ({W} × {j}) = {x} bar'], { miss: 'gasPressure', extra: { i: t + 273, j: s + 273 } });
}

/* ---------- Air cylinders ----------
   F = p × A */

const BORES = [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160];      // mm, sizes that are really for sale

const areaOf = d => Math.PI * d * d / 4;        // in mm². 1 bar = 0.1 N/mm²

function cylinder(dice, level) {
  if (level === 0) {
    const p = between(dice, 2, 10), A = between(dice, 2, 80);
    return single('cylinderArea', { p, A }, 'N', p * A * 10, ['F = p × A', '{q} × {a} = {x} N'], { miss: 'pressForce', extra: { q: p * 1e5, a: A / 1e4 } });
  }
  if (level === 1) {
    const p = between(dice, 2, 10, 0.5), d = pick(dice, BORES);
    return single('cylinderBore', { p, d }, 'N', figures(p / 10 * areaOf(d)), ['A = π × {d}² ÷ {four} = {a} mm²', 'F = {q} × {a} = {x} N'], { miss: 'pressForce', extra: { four: 4, a: round(areaOf(d), 1), q: p / 10 } });
  }
  if (level === 2) {
    // The smallest cylinder that is strong enough. Part of the force is lost by friction.
    const { p, y, f, d } = until(() => {
      const p = between(dice, 4, 10, 0.5), y = between(dice, 70, 95, 5), f = between(dice, 50, 8000, 10), force = size => p / 10 * areaOf(size) * y / 100;
      return { p, y, f, d: BORES.find(size => force(size) >= f), clear: BORES.every(size => Math.abs(force(size) / f - 1) > 0.05) };
    }, ({ d, clear }) => d >= 20 && clear);
    const need = Math.sqrt(4 * f / (y / 100) / (p / 10) / Math.PI), place = BORES.indexOf(d), first = Math.min(BORES.length - 5, Math.max(0, place - Math.floor(dice() * 5)));
    return {
      type: 'cylinderChoose', kind: 'choice', values: { p, y, f }, miss: 'bore', fields: [{ id: 'x', name: 'd', unit: 'mm', answer: d, options: BORES.slice(first, first + 5) }],
      extra: { e: y / 100, q: p / 10, four: 4, a: round(f / (y / 100) / (p / 10)), n: round(need, 1) }, solution: ['A = {f} ÷ ({e} × {q}) = {a} mm²', 'd = √({four} × {a} ÷ π) = {n} mm → {x} mm']
    };
  }
  // On the way back the rod takes away a part of the area
  const p = between(dice, 3, 10, 0.5), D = pick(dice, BORES.slice(3)), d = until(() => between(dice, 10, 80, 2), rod => rod / D > 0.25 && rod / D < 0.6), y = between(dice, 80, 95, 5);
  const force = area => figures(p / 10 * area * y / 100);
  return {
    type: 'cylinderBoth', kind: 'number', values: { p, D, d, y }, extra: { q: p / 10, e: y / 100, four: 4 },
    fields: [{ id: 'o', name: 'F_1', unit: 'N', answer: force(areaOf(D)), tolerance: ROUNDING }, { id: 'i', name: 'F_2', unit: 'N', answer: force(areaOf(D) - areaOf(d)), tolerance: ROUNDING }],
    solution: ['F_1 = {q} × π × {D}² ÷ {four} × {e} = {o} N', 'F_2 = {q} × π × ({D}² − {d}²) ÷ {four} × {e} = {i} N']
  };
}

/* ---------- Floating ----------
   The push upwards is the weight of the liquid that has to make room: ρ × g × V */

const WOOD = { spruce: 450, pine: 520, oak: 720, ice: 917 };

function float(dice, level) {
  const g = gravityOf(level);
  if (level === 0) {
    const V = between(dice, 0.5, 60, 0.5), l = pick(dice, ['water', 'oilLiquid', 'glycerine']), r = DENSITY[l];
    return single('floatPush', { V, l, r, g }, 'N', round(r * g * V / 1000, 1), ['F_A = ρ × g × V', '{r} × {g} × {v} = {x} N'], { miss: 'push', extra: { v: V / 1000 } });
  }
  if (level === 1) {
    const { m, V } = until(() => ({ m: between(dice, 5, 300, 5), V: between(dice, 2, 200) }), ({ m, V }) => m / V >= 1.3 && m / V <= 8);
    return single('floatCrane', { m, V, r: 1000, g }, 'N', round((m - V) * g, 1), ['F = G − F_A', '{m} × {g} − {r} × {g} × {v} = {x} N'], { miss: 'pull', extra: { v: V / 1000 } });
  }
  if (level === 2) {
    const w = pick(dice, Object.keys(WOOD)), l = pick(dice, ['water', 'seaWater']), h = between(dice, 10, 80);
    return single('floatDepth', { w, s: WOOD[w], l, r: DENSITY[l], h }, 'cm', round(h * WOOD[w] / DENSITY[l], 1), ['G = F_A', '{s} × {h} ÷ {r} = {x} cm'], { miss: 'sink' });
  }
  // How much can a pontoon carry before it lies deeper than allowed?
  const { L, b, m, t } = until(() => ({ L: between(dice, 4, 40), b: between(dice, 2, 10), m: between(dice, 1, 120), t: between(dice, 0.3, 2.5, 0.1) }), ({ L, b, m, t }) => { const all = L * b * t; return m / all > 0.15 && m / all < 0.7; });
  return single('floatLoad', { L, b, m, t, r: 1025 }, 't', figures(1.025 * L * b * t - m), ['V = {L} × {b} × {t} = {v} m³', '{r} × {v} ÷ {c} − {m} = {x} t'], { miss: 'load', extra: { v: round(L * b * t, 2), c: 1000 } });
}

const MAKERS = { press: pressing, column, gas, cylinder, float };
