/*
  Energy track, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the physics of work and energy, but no words and no pictures:
  those are in texts.js and scenes.js. The top of lab-game.js explains what an exercise looks like.
  Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'energytrack';      // never rename it: players would lose their saved games

const TOPICS = ['height', 'spring', 'work', 'bars'];

/* ---------- Height and speed ----------
   Without losses m × g × h becomes ½ × m × v². The mass drops out. */

function height(dice, level) {
  const kind = 'number', g = gravityOf(level), tolerance = ROUNDING;
  if (level === 0) {
    if (dice() < 0.5) {
      const v = between(dice, 3, 20);
      return { type: 'dropHeight', kind, values: { v, g }, miss: 'arrive', fields: [{ id: 'h', unit: 'm', answer: round(v * v / (2 * g), 2), tolerance }], extra: { two: 2 }, solution: ['m × g × h = ½ × m × v²', '{v}² ÷ ({two} × {g}) = {h} m'] };
    }
    const h = between(dice, 1, 20, 0.5);
    return { type: 'dropSpeed', kind, values: { h, g }, miss: 'sensor', fields: [{ id: 'v', unit: 'm/s', answer: figures(Math.sqrt(2 * g * h)), tolerance }], extra: { two: 2 }, solution: ['m × g × h = ½ × m × v²', '√({two} × {g} × {h}) = {v} m/s'] };
  }
  if (level === 1) {
    // Over a hill: only the difference in height counts
    const { a, b } = until(() => ({ a: between(dice, 4, 30), b: between(dice, 1, 25) }), ({ a, b }) => a - b >= 2 && b >= a * 0.25);
    return { type: 'hillSpeed', kind, values: { a, b, g }, miss: 'sensor', fields: [{ id: 'v', unit: 'm/s', answer: figures(Math.sqrt(2 * g * (a - b))), tolerance }], extra: { two: 2 }, solution: ['m × g × ({a} − {b}) = ½ × m × v²', '√({two} × {g} × ({a} − {b})) = {v} m/s'] };
  }
  if (level === 2) {
    const { m, v, s, f } = until(() => ({ m: between(dice, 2, 60), v: between(dice, 4, 18), s: between(dice, 10, 80, 5), f: between(dice, 1, 200) }), ({ m, v, s, f }) => { const part = f * s / (m * v * v / 2); return part > 0.1 && part < 0.8; });
    return { type: 'dropFriction', kind, values: { m, v, s, f, g }, miss: 'arrive', fields: [{ id: 'h', unit: 'm', answer: round((m * v * v / 2 + f * s) / (m * g), 2), tolerance }], extra: { two: 2 }, solution: ['m × g × h = ½ × m × v² + F_w × s', '({m} × {v}² ÷ {two} + {f} × {s}) ÷ ({m} × {g}) = {h} m'] };
  }
  // A loop: at the top v² = g × r is needed, so h = 2r + r ÷ 2
  const r = between(dice, 2, 12, 0.5), q = between(dice, 5, 30);
  return { type: 'loop', kind, values: { r, q }, miss: 'loop', fields: [{ id: 'h', unit: 'm', answer: round(2.5 * r / (1 - q / 100), 2), tolerance }], extra: { t: 2.5, one: 1, p: q / 100, two: 2 }, solution: ['v² = g × r', 'h = {two} × r + r ÷ {two} = {t} × {r}', '{t} × {r} ÷ ({one} − {p}) = {h} m'] };
}

/* ---------- Springs ----------
   F = k × Δl and E = ½ × k × Δl². Lengths in the questions are in cm. */

function springs(dice, level) {
  const kind = 'number', g = gravityOf(level), tolerance = ROUNDING;
  if (level === 0) {
    const k = between(dice, 100, 2000, 100), x = between(dice, 5, 40, 5);
    return dice() < 0.5
      ? { type: 'springPull', kind, values: { k, x }, miss: 'springForce', fields: [{ id: 'f', unit: 'N', answer: round(k * x / 100, 2), tolerance }], extra: { e: x / 100 }, solution: ['F = k × Δl', '{k} × {e} = {f} N'] }
      : { type: 'springEnergy', kind, values: { k, x }, miss: 'springForce', fields: [{ id: 'E', unit: 'J', answer: round(k * x * x / 20000, 3), tolerance }], extra: { e: x / 100 }, solution: ['E = ½ × k × Δl²', '½ × {k} × {e}² = {E} J'] };
  }
  if (level === 1) {
    const { k, m, v } = until(() => ({ k: between(dice, 200, 4000, 100), m: between(dice, 0.5, 10, 0.5), v: between(dice, 1, 12, 0.5) }), ({ k, m, v }) => { const x = v * Math.sqrt(m / k); return x >= 0.05 && x <= 0.5; });
    return { type: 'springLaunch', kind, values: { k, m, v }, miss: 'arrive', fields: [{ id: 'x', unit: 'cm', answer: round(100 * v * Math.sqrt(m / k), 1), tolerance }], extra: { c: 100 }, solution: ['½ × k × Δl² = ½ × m × v²', '{v} × √({m} ÷ {k}) × {c} = {x} cm'] };
  }
  if (level === 2) {
    const { k, m, h } = until(() => ({ k: between(dice, 500, 20000, 100), m: between(dice, 1, 60), h: between(dice, 0.5, 12, 0.5) }), ({ k, m, h }) => { const x = Math.sqrt(2 * m * g * h / k); return x >= 0.1 && x <= 0.9; });
    return { type: 'springCatch', kind, values: { k, m, h, g }, miss: 'buffer', fields: [{ id: 'x', unit: 'cm', answer: round(100 * Math.sqrt(2 * m * g * h / k), 1), tolerance }], extra: { two: 2, c: 100 }, solution: ['m × g × h = ½ × k × Δl²', '√({two} × {m} × {g} × {h} ÷ {k}) × {c} = {x} cm'] };
  }
  // Something falls on a standing spring. It goes on falling while the spring gets shorter: a quadratic equation.
  const { k, m, h } = until(() => ({ k: between(dice, 500, 9000, 100), m: between(dice, 1, 40), h: between(dice, 0.2, 3, 0.1) }), ({ k, m, h }) => { const w = m * g, x = (w + Math.sqrt(w * w + 2 * k * w * h)) / k; return x >= 0.1 && x <= 0.8 && w / k > 0.03; });
  const w = m * g;
  return { type: 'springFall', kind, values: { k, m, h, g }, miss: 'buffer', fields: [{ id: 'x', unit: 'cm', answer: round(100 * (w + Math.sqrt(w * w + 2 * k * w * h)) / k, 1), tolerance }], extra: { w: round(w, 1), two: 2, c: 100 }, solution: ['m × g × (h + x) = ½ × k × x²', 'G = {m} × {g} = {w} N', '({w} + √({w}² + {two} × {k} × {w} × {h})) ÷ {k} × {c} = {x} cm'] };
}

/* ---------- Work ----------
   W = F × Δx × cos α, or the area under the F(x) graph. */

function work(dice, level) {
  const kind = 'number', tolerance = level ? ROUNDING : 0, miss = 'work';
  if (level === 0) {
    const f = between(dice, 20, 400, 10), x = between(dice, 2, 25), W = f * x;
    if (dice() < 0.5) return { type: 'workPush', kind, values: { f, x }, miss, fields: [{ id: 'W', unit: 'J', answer: W }], solution: ['W = F × Δx', '{f} × {x} = {W} J'] };
    return { type: 'workForce', kind, values: { W, x }, miss, fields: [{ id: 'f', unit: 'N', answer: f }], solution: ['F = W ÷ Δx', '{W} ÷ {x} = {f} N'] };
  }
  if (level === 1) {
    const f = between(dice, 40, 400, 10), x = between(dice, 5, 40), angle = between(dice, 15, 60, 5);
    return { type: 'workAngle', kind, values: { f, x, angle }, miss, fields: [{ id: 'W', unit: 'J', answer: round(f * x * Math.cos(degrees(angle))), tolerance }], solution: ['W = F × Δx × cos α', '{f} × {x} × cos {angle}° = {W} J'] };
  }
  if (level === 2) {
    // The force changes along the way: straight lines between points
    const xs = [0], fs = [between(dice, 0, 100, 20)];
    for (let i = 0; i < 3; i++) { xs.push(xs[i] + between(dice, 2, 6)); fs.push(until(() => between(dice, 0, 100, 20), f => f !== fs[i] || i === 1)); }
    const W = xs.slice(1).reduce((sum, x, i) => sum + (fs[i] + fs[i + 1]) / 2 * (x - xs[i]), 0), values = {};
    xs.forEach((x, i) => { values['x' + i] = x; values['f' + i] = fs[i]; });
    return { type: 'workGraph', kind, values, miss, fields: [{ id: 'W', unit: 'J', answer: W }], extra: { two: 2 }, solution: [...[1, 2, 3].map(i => `${i > 1 ? '+ ' : ''}({f${i - 1}} + {f${i}}) ÷ {two} × ({x${i}} − {x${i - 1}})`), '= {W} J'] };
  }
  // The rope lifts the sled a little, so it rubs less
  const g = 9.81, made = until(() => ({ m: between(dice, 10, 80, 5), f: between(dice, 50, 500, 10), angle: between(dice, 15, 45, 5), mu: between(dice, 0.1, 0.5, 0.05), x: between(dice, 3, 20) }), ({ m, f, angle, mu }) => {
    const normal = m * g - f * Math.sin(degrees(angle)), net = f * Math.cos(degrees(angle)) - mu * normal; return normal > m * g * 0.3 && net > f * 0.15 && net / m < 5;
  });
  const { m, f, angle, mu, x } = made, normal = m * g - f * Math.sin(degrees(angle)), net = f * Math.cos(degrees(angle)) - mu * normal;
  return {
    type: 'workSled', kind, values: { ...made, g }, miss: 'sensor', fields: [{ id: 'v', unit: 'm/s', answer: figures(Math.sqrt(2 * net * x / m)), tolerance }], extra: { n: round(normal, 1), r: round(net, 1), two: 2 },
    solution: ['F_n = {m} × {g} − {f} × sin {angle}° = {n} N', 'F = {f} × cos {angle}° − {mu} × {n} = {r} N', 'v = √({two} × {r} × {x} ÷ {m}) = {v} m/s']
  };
}

/* ---------- Energy bars ----------
   Everything the cart has at A must still be somewhere at B. g = 10 here at every level, so the bars come out on whole steps. */

const BAR_STEP = 10;

function bars(dice, level) {
  const g = 10, made = until(() => {
    const m = between(dice, 1, 8), a = between(dice, 3, 12), b = between(dice, 1, 9), u = level ? between(dice, 0, 8, 2) : 0;       // u: speed at A
    const Pa = m * g * a, Ka = m * u * u / 2, W = level === 3 ? between(dice, 40, 200, 20) : 0, all = Pa + Ka + W;
    const q = level === 1 ? pick(dice, [10, 20, 25, 50]) : 0, f = level >= 2 ? between(dice, 2, 20) : 0, s = level >= 2 ? between(dice, 5, 20, 5) : 0;
    const Q = level === 1 ? all * q / 100 : f * s, k = level >= 2 ? between(dice, 400, 4000, 400) : 0, x = level >= 2 ? pick(dice, [10, 20, 30, 50]) : 0, S = k * x * x / 20000;
    return { m, a, b, u, Pa, Ka, W, all, q, f, s, Q, k, x, P: m * g * b, S, K: all - m * g * b - Q - S };
  }, ({ a, b, all, P, K, Q, S, u, W }) => a !== b && all <= 600 && K >= 20 && [all, P, K, Q, S].every(energy => isMultiple(energy, BAR_STEP)) && (!level || Q > 0) && (level < 2 || S > 0) && (level !== 1 || u > 0) && (level !== 3 || W > 0));
  const { m, a, b, u, q, f, s, k, x, W, all, P, K, Q, S } = made, high = Math.ceil(all / 100 + 0.5) * 100;
  const bar = (id, name, answer) => ({ id, name, unit: 'J', answer, start: 0, low: 0, high, step: BAR_STEP });
  const type = ['barsPlain', 'barsLoss', 'barsSpring', 'barsMotor'][level];
  const values = { m, a, b, g, ...(level && { u }), ...(level === 1 && { q }), ...(level >= 2 && { f, s, k, x }), ...(level === 3 && { W }) };
  return {
    type, kind: 'step', values, extra: { all, c: 100, e: x / 100 },
    fields: [bar('P', 'E_p', P), bar('K', 'E_k', K), ...(level >= 2 ? [bar('S', 'E_v', S)] : []), ...(level ? [bar('Q', 'Q', Q)] : [])],
    solution: [`A: {m} × {g} × {a}${level ? ' + ½ × {m} × {u}²' : ''}${level === 3 ? ' + {W}' : ''} = {all} J`, 'E_p = {m} × {g} × {b} = {P} J',
      ...(level === 1 ? ['Q = {q} ÷ {c} × {all} = {Q} J'] : []), ...(level >= 2 ? ['E_v = ½ × {k} × {e}² = {S} J', 'Q = {f} × {s} = {Q} J'] : []),
      `E_k = {all} − {P}${level >= 2 ? ' − {S}' : ''}${level ? ' − {Q}' : ''} = {K} J`]
  };
}

const MAKERS = { height, spring: springs, work, bars };
