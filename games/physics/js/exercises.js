/*
  Physics lab, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises. There is no list of questions: every exercise is made with dice.
  This file knows the physics, but no words and no pictures. Those are in texts.js and scenes.js.

  An exercise is an object such as
    { topic: 'seesaw', type: 'seesawDistance', values: { m1: 30, d1: 2, m2: 40 }, answer: 1.5, unit: 'm',
      miss: 'tip', solution: '{m1} × {d1} ÷ {m2} = {answer}', tolerance: 0 }
  type       the key of the question in texts.js, and which picture scenes.js draws
  values     the numbers in the question
  miss       which text tells what goes wrong with a wrong answer: 'tip' uses tipHigh and tipLow
  solution   the sum, with the values filled in later. Only numbers and signs, so it needs no translation.
  tolerance  0: the answer must be exact. 0.02: up to 2% off is right, because of rounding.

  Careful: changing anything here also changes the Daily round.
*/

const TOPICS = ['seesaw', 'motion', 'slope', 'beam'];

// A level of our own next to the ages of ages.js: mechanics as in the Flemish curriculum for 14 to 16 years. So: starting
// up and pulling, but no thrown balls. It is empty here because its name depends on the language, see texts.js.
AGES.grade2 = '';

const GRAVITY = 10;               // m/s², for 14 and 15 years: easy to calculate with
const EXACT_GRAVITY = 9.81;       // from 16 years
const ROUNDING = 0.02;            // how far off an answer may be from 16 years

/* ---------- The dice ---------- */

// Gives a function that throws numbers from 0 up to 1. The same seed always gives the same row of numbers.
// (This is the known "mulberry32" formula.)
function makeDice(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let n = Math.imul(state ^ (state >>> 15), state | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 2 ** 32;
  };
}

// One seed out of several numbers
const mixSeed = (...numbers) => numbers.reduce((seed, number) => Math.imul(seed ^ number, 0x01000193) ^ (seed >>> 13), 0x811C9DC5);

const pick = (dice, list) => list[Math.floor(dice() * list.length)];

// A number from low to high, in steps: between(dice, 10, 50, 5) gives 10, 15, 20 ... 50
const between = (dice, low, high, step = 1) => low + step * Math.floor(dice() * (Math.floor((high - low) / step + 1e-9) + 1));

// Throws until the numbers come out nicely
function until(make, isGood) {
  for (let tries = 0; tries < 5000; tries++) {
    const made = make();
    if (isGood(made)) return made;
  }
  throw Error('No exercise found');
}

const round = (number, decimals = 1) => Math.round(number * 10 ** decimals) / 10 ** decimals;
const isMultiple = (number, step) => Math.abs(number / step - Math.round(number / step)) < 1e-9;
const degrees = angle => angle * Math.PI / 180;

// One of two ages: the school level uses their exercises too
const oneOf = (...makers) => dice => pick(dice, makers)(dice);

/* ---------- Seesaw ----------
   Balance: mass × distance is the same on both sides. */

const PLANK = 5;                  // metres from the middle to the end

// One box on each side. Asks for the distance or the mass of the right one.
function twoBoxes(dice, { masses, distances, isNice }) {
  const values = until(() => {
    const m1 = masses(), d1 = distances(), m2 = masses();
    return { m1, d1, m2, d2: m1 * d1 / m2 };
  }, ({ m1, m2, d2 }) => m1 !== m2 && d2 >= 1 && d2 <= PLANK && isNice(d2));
  const { m1, d1, m2, d2 } = values;
  return dice() < 0.5
    ? { type: 'seesawDistance', values: { m1, d1, m2 }, answer: d2, unit: 'm', miss: 'tip', solution: '{m1} × {d1} ÷ {m2} = {answer}' }
    : { type: 'seesawMass', values: { m1, d1, d2 }, answer: m2, unit: 'kg', miss: 'tip', solution: '{m1} × {d1} ÷ {d2} = {answer}' };
}

const seesaw = {
  age8(dice) {
    const a = between(dice, 12, 60), b = between(dice, 4, a - 4);
    return { type: 'seesawAdd', values: { a, b }, answer: a - b, unit: 'kg', miss: 'tip', solution: '{a} − {b} = {answer}' };
  },
  age10: dice => twoBoxes(dice, {
    masses: () => between(dice, 2, 15), distances: () => between(dice, 1, 5), isNice: d => isMultiple(d, 1)
  }),
  age12: dice => twoBoxes(dice, {
    masses: () => between(dice, 20, 90, 5), distances: () => between(dice, 1, 4.5, 0.5), isNice: d => isMultiple(d, 0.5)
  }),
  age14(dice) {
    const values = until(() => {
      const [m1, m2, m3] = [1, 2, 3].map(() => between(dice, 20, 90, 5));
      const d1 = between(dice, 3, 5, 0.5), d2 = between(dice, 0.5, 2, 0.5);
      return { m1, d1, m2, d2, m3, d3: (m1 * d1 + m2 * d2) / m3 };
    }, ({ d1, d2, d3 }) => d1 - d2 >= 2 && d3 >= 1 && d3 <= PLANK && isMultiple(d3, 0.5));
    const { d3, ...given } = values;
    return { type: 'seesawThree', values: given, answer: d3, unit: 'm', miss: 'tip', solution: '({m1} × {d1} + {m2} × {d2}) ÷ {m3} = {answer}' };
  },
  // The support is not under the middle of the plank, so the plank itself helps on the left
  age16(dice) {
    const p = between(dice, 10, 40, 2), a = pick(dice, [0.5, 1]), m1 = between(dice, 15, 60);
    const d1 = between(dice, 2.4, 4.4, 0.2), d2 = between(dice, 1.4, PLANK - 2 * a, 0.2);
    return {
      type: 'seesawPlank', values: { p, a, m1, d1: round(d1), d2: round(d2) }, answer: round((p * a + m1 * d1) / d2), unit: 'kg', miss: 'tip',
      solution: '({p} × {a} + {m1} × {d1}) ÷ {d2} = {answer}', tolerance: ROUNDING
    };
  }
};

/* ---------- Motion ---------- */

const motion = {
  age8(dice) {
    const v = between(dice, 2, 9), s = between(dice, 2, 9);
    return { type: 'motionFar', values: { v, s }, answer: v * s, unit: 'm', miss: 'flag', solution: '{v} × {s} = {answer}' };
  },
  age10(dice) {
    const v = between(dice, 3, 12), s = between(dice, 3, 12), x = v * s;
    return dice() < 0.5
      ? { type: 'motionTime', values: { v, x }, answer: s, unit: 's', miss: 'drive', solution: '{x} ÷ {v} = {answer}' }
      : { type: 'motionSpeed', values: { s, x }, answer: v, unit: 'm/s', miss: 'drive', solution: '{x} ÷ {s} = {answer}' };
  },
  // Two robots drive towards each other
  age12(dice) {
    const { v1, v2 } = until(() => ({ v1: between(dice, 2, 9), v2: between(dice, 2, 9) }), ({ v1, v2 }) => v1 !== v2);
    const s = between(dice, 3, 12);
    return { type: 'motionMeet', values: { v1, v2, x: (v1 + v2) * s }, answer: s, unit: 's', miss: 'meet', solution: '{x} ÷ ({v1} + {v2}) = {answer}' };
  },
  // Thrown straight forward from a tower. The fall takes s seconds: h = ½ × g × s²
  age14(dice) {
    const s = between(dice, 1, 4), h = GRAVITY * s * s / 2;
    const v = until(() => between(dice, 3, 24), speed => speed * s >= h / 2 && speed * s <= 3 * h);
    const values = { h, g: GRAVITY }, x = v * s;
    return dice() < 0.5
      ? { type: 'motionTower', values: { ...values, v }, answer: x, unit: 'm', miss: 'net', solution: '{v} × √(2 × {h} ÷ {g}) = {answer}' }
      : { type: 'motionTowerSpeed', values: { ...values, x }, answer: v, unit: 'm/s', miss: 'throw', solution: '{x} ÷ √(2 × {h} ÷ {g}) = {answer}' };
  },
  // Thrown from the ground at an angle. The distance is v² × sin(2 × angle) ÷ g
  age16(dice) {
    const angle = pick(dice, [30, 40, 45, 50, 60]), v = between(dice, 8, 30), values = { angle, g: EXACT_GRAVITY };
    const x = round(v * v * Math.sin(degrees(2 * angle)) / EXACT_GRAVITY);
    return dice() < 0.5
      ? { type: 'motionAngle', values: { ...values, v }, answer: x, unit: 'm', miss: 'net', solution: '{v}² × sin(2 × {angle}°) ÷ {g} = {answer}', tolerance: ROUNDING }
      : { type: 'motionAngleSpeed', values: { ...values, x }, answer: v, unit: 'm/s', miss: 'throw', solution: '√({x} × {g} ÷ sin(2 × {angle}°)) = {answer}', tolerance: ROUNDING };
  }
};

// From standing still, faster and faster: x = a × s² ÷ 2
motion.grade2 = dice => {
  const { a, s, x } = until(() => { const a = between(dice, 0.5, 6, 0.5), s = between(dice, 2, 12); return { a, s, x: a * s * s / 2 }; }, ({ x }) => x >= 4 && x <= 200 && isMultiple(x, 0.5));
  return dice() < 0.5
    ? { type: 'motionStart', values: { a, s }, answer: x, unit: 'm', miss: 'flag', solution: '{a} × {s}² ÷ 2 = {answer}' }
    : { type: 'motionPull', values: { s, x }, answer: a, unit: 'm/s²', miss: 'drive', solution: '2 × {x} ÷ {s}² = {answer}' };
};

/* ---------- Slope ---------- */

const slope = {
  // How far a marble rolls on a flat floor goes up evenly with the height it starts from,
  // as long as the floor slows it down with the same force all the time
  age8(dice) {
    const k = between(dice, 2, 9), n = between(dice, 3, 10);
    return { type: 'slopeFar', values: { k, n }, answer: k * n, unit: 'cm', miss: 'flag', solution: '{n} × {k} = {answer}' };
  },
  age10(dice) {
    const { h1, h2, times } = until(() => ({ h1: between(dice, 10, 40, 10), h2: between(dice, 10, 80, 5), times: pick(dice, [2, 3, 4, 5]) }),
      ({ h1, h2 }) => h1 !== h2);
    return { type: 'slopeHeight', values: { h1, x1: h1 * times, x2: h2 * times }, answer: h2, unit: 'cm', miss: 'drive', solution: '{x2} ÷ ({x1} ÷ {h1}) = {answer}' };
  },
  // Without friction: force × length = weight × height
  age12(dice) {
    const { w, l, h } = until(() => ({ w: between(dice, 100, 900, 50), l: between(dice, 3, 10), h: between(dice, 1, 4) }),
      ({ w, l, h }) => l >= 2 * h && isMultiple(w * h / l, 5));
    return { type: 'slopePull', values: { w, l, h }, answer: w * h / l, unit: 'N', miss: 'pull', solution: '{w} × {h} ÷ {l} = {answer}' };
  },
  age14(dice) {
    const { m, l, h } = until(() => ({ m: between(dice, 10, 80, 5), l: between(dice, 3, 10), h: between(dice, 1, 4) }),
      ({ m, l, h }) => l >= 2 * h && isMultiple(m * GRAVITY * h / l, 5));
    const f = between(dice, 10, 60, 5);
    return { type: 'slopeFriction', values: { m, l, h, f, g: GRAVITY }, answer: m * GRAVITY * h / l + f, unit: 'N', miss: 'pull', solution: '{m} × {g} × {h} ÷ {l} + {f} = {answer}' };
  },
  age16(dice) {
    const m = between(dice, 5, 80), angle = between(dice, 10, 30), mu = round(between(dice, 0.1, 0.4, 0.05), 2);
    const pull = m * EXACT_GRAVITY * (Math.sin(degrees(angle)) + mu * Math.cos(degrees(angle)));
    return {
      type: 'slopeAngle', values: { m, angle, mu, g: EXACT_GRAVITY }, answer: round(pull), unit: 'N', miss: 'pull',
      solution: '{m} × {g} × (sin {angle}° + {mu} × cos {angle}°) = {answer}', tolerance: ROUNDING
    };
  }
};

/* ---------- Beam ----------
   A beam on two supports. The further a load is from one support, the more the other one carries. */

const beam = {
  age8(dice) {
    if (dice() < 0.5) {
      const m = between(dice, 10, 98, 2);
      return { type: 'beamMiddle', values: { m }, answer: m / 2, unit: 'kg', miss: 'pillar', solution: '{m} ÷ 2 = {answer}' };
    }
    const { m1, m2 } = until(() => ({ m1: between(dice, 5, 40), m2: between(dice, 5, 40) }), ({ m1, m2 }) => (m1 + m2) % 2 === 0 && m1 !== m2);
    return { type: 'beamStack', values: { m1, m2 }, answer: (m1 + m2) / 2, unit: 'kg', miss: 'pillar', solution: '({m1} + {m2}) ÷ 2 = {answer}' };
  },
  age10(dice) {
    const { m, l, a } = until(() => ({ m: between(dice, 12, 120, 2), l: between(dice, 3, 8), a: between(dice, 1, 7) }),
      ({ m, l, a }) => a < l && 2 * a !== l && isMultiple(m * a / l, 1));
    return { type: 'beamRight', values: { m, l, a }, answer: m * a / l, unit: 'kg', miss: 'pillar', solution: '{m} × {a} ÷ {l} = {answer}' };
  },
  // The same, but now the distance to the other support is what you need
  age12(dice) {
    const { w, l, a } = until(() => ({ w: between(dice, 100, 900, 20), l: between(dice, 3, 10), a: between(dice, 1, 9, 0.5) }),
      ({ w, l, a }) => l - a >= 1 && 2 * a !== l && isMultiple(w * (l - a) / l, 5));
    return { type: 'beamLeft', values: { w, l, a }, answer: w * (l - a) / l, unit: 'N', miss: 'pillar', solution: '{w} × ({l} − {a}) ÷ {l} = {answer}' };
  },
  age14(dice) {
    const { f1, f2, a1, a2, l } = until(() => ({
      f1: between(dice, 2, 30), f2: between(dice, 2, 30), a1: between(dice, 1, 8), a2: between(dice, 2, 11), l: between(dice, 5, 12)
    }), ({ f1, f2, a1, a2, l }) => f1 !== f2 && l - a2 >= l / 6 && a1 >= l / 6 && a2 - a1 >= l / 4 && isMultiple((f1 * a1 + f2 * a2) / l, 0.5));
    return { type: 'beamTwo', values: { f1, a1, f2, a2, l }, answer: (f1 * a1 + f2 * a2) / l, unit: 'kN', miss: 'pillar', solution: '({f1} × {a1} + {f2} × {a2}) ÷ {l} = {answer}' };
  },
  // The largest bending moment
  age16(dice) {
    const l = between(dice, 4, 10), f = between(dice, 5, 40), q = between(dice, 2, 15);
    const kind = pick(dice, ['beamPoint', 'beamSpread', 'beamBoth']), shared = { type: kind, unit: 'kNm', miss: 'beam', tolerance: ROUNDING };
    if (kind === 'beamSpread') return { ...shared, values: { q, l }, answer: round(q * l * l / 8), solution: '{q} × {l}² ÷ 8 = {answer}' };
    if (kind === 'beamBoth') return { ...shared, values: { q, f, l }, answer: round(q * l * l / 8 + f * l / 4), solution: '{q} × {l}² ÷ 8 + {f} × {l} ÷ 4 = {answer}' };
    const a = between(dice, 1, l - 1);
    return { ...shared, values: { f, a, l }, answer: round(f * a * (l - a) / l), solution: '{f} × {a} × ({l} − {a}) ÷ {l} = {answer}' };
  }
};

seesaw.grade2 = oneOf(seesaw.age14, seesaw.age16);
slope.grade2 = oneOf(slope.age14, slope.age16);
beam.grade2 = oneOf(beam.age12, beam.age14);

const MAKERS = { seesaw, motion, slope, beam };

function makeExercise(topic, age, seed) {
  const dice = makeDice(seed);
  return { topic, tolerance: 0, ...MAKERS[topic][age](dice) };
}

// Is this answer right? The tiny margin is for the way computers store numbers such as 0.1.
const isRight = ({ answer, tolerance }, given) => Math.abs(given - answer) <= answer * tolerance + 1e-6;
