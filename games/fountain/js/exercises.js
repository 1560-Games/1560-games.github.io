/*
  The fountain, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the maths of quadratic functions and equations, but no
  pictures: those are in scenes.js. The top of lab-game.js explains what an exercise looks like, and lab-maths.js
  writes the formulas. Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'fountain';        // never rename it: players would lose their saved games

const TOPICS = ['jet', 'roots', 'tops', 'cross'];

const zeroFields = (zeros, step = 1, low = -9, high = 9) => zeros.map((answer, i) => ({
  id: 'x' + (i + 1), name: 'x' + '₁₂₃₄'[i], answer, low, high, step, start: Math.round(low / 2 + i * (high - low) / 2 / (zeros.length - 1))
}));
const zerosText = zeros => zeros.map((zero, i) => `x${'₁₂₃₄'[i]} = ${exactNumber(zero)}`).join(', ');
const nonZero = (dice, low, high, step = 1) => until(() => between(dice, low, high, step), number => number !== 0);

/* ---------- The jet: find the formula of a parabola ---------- */

// y = a(x − p)² + q
const topForm = (a, p, q) => sumOfTerms([[a, `${p ? bracket(p) : 'x'}²`], [q, '']]);

function jet(dice, level) {
  const inPicture = (numbers, places) => places.every(x => Math.abs(x) <= 8 && Math.abs(valueAt(numbers, x)) <= 7);
  const rings = (numbers, places) => Object.fromEntries(places.flatMap((x, i) => [['u' + i, x], ['v' + i, valueAt(numbers, x)]]));
  const field = (id, answer, step = 1, high = 9, start = 0) => ({ id, name: id, answer, low: -high, high, step, start });

  if (level <= 1) {
    const { a, p, q, d } = until(() => ({ a: nonZero(dice, -3, 3, 0.5), p: between(dice, -6, 6), q: between(dice, -6, 6), d: between(dice, 1, 4) }),
      ({ a, p, q, d }) => (p !== 0 || q !== 0) && Number.isInteger(a * d * d) && Math.abs(a * d * d) >= 2 && inPicture([a, -2 * a * p, a * p * p + q], [p - d, p, p + d]));
    const top = [field('p', p), field('q', q)], numbers = [a, -2 * a * p, a * p * p + q];
    if (level === 0) {
      return { type: 'jetTop', kind: 'step', values: { f: quote(sumOfTerms([[a, '(x − p)²'], [1, 'q']])), ...rings(numbers, [p - d, p, p + d]) }, extra: { a }, fields: top,
        solution: [`${p} = p, ${q} = q`.replace(/-/g, '−'), `y = ${topForm(a, p, q)}`], explain: 'explainTop' };
    }
    return { type: 'jetShape', kind: 'step', values: { p0: p, ...rings(numbers, [p, p + d * (dice() < 0.5 ? 1 : -1)]) }, fields: [field('a', a, 0.5, 4, 1), ...top],
      solution: [`a = Δy ÷ (Δx)² = ${sumOfTerms([[a * d * d, '']])} ÷ ${d}² = ${exactNumber(a)}`, `y = ${topForm(a, p, q)}`] };
  }
  if (level === 2) {
    const { a, zeros, s } = until(() => ({ a: nonZero(dice, -3, 3, 0.5), zeros: [between(dice, -7, 6), between(dice, -6, 7)], s: between(dice, -8, 8) }),
      ({ a, zeros, s }) => zeros[0] < zeros[1] && !zeros.includes(s) && s !== (zeros[0] + zeros[1]) / 2 && Number.isInteger(valueAt(fromZeros(a, zeros), s)) && inPicture(fromZeros(a, zeros), [...zeros, s, (zeros[0] + zeros[1]) / 2]));
    const height = valueAt(fromZeros(a, zeros), s), product = (s - zeros[0]) * (s - zeros[1]);
    return { type: 'jetZeros', kind: 'step', values: rings(fromZeros(a, zeros), [...zeros, s]), fields: [field('a', a, 0.5, 4, 1), ...zeroFields(zeros)],
      solution: [`a = ${exactNumber(height)} ÷ ${product < 0 ? `(${exactNumber(product)})` : product} = ${exactNumber(a)}`, `y = ${sumOfTerms([[a, zeros.map(zero => bracket(zero)).join('')]])}`] };
  }
  // Three points, whole numbers
  const { numbers, places } = until(() => ({ numbers: [nonZero(dice, -3, 3), between(dice, -8, 8), between(dice, -7, 7)], places: [between(dice, -5, -1), 0, between(dice, 1, 5)] }),
    ({ numbers, places }) => numbers[1] !== 0 && inPicture(numbers, [...places, -numbers[1] / (2 * numbers[0])]));
  const [a, b, c] = numbers, [r, , s] = places, heights = places.map(x => valueAt(numbers, x));
  return { type: 'jetThree', kind: 'step', values: rings(numbers, places), fields: [field('a', a, 1, 9, 1), field('b', b), field('c', c)],
    solution: [`c = ${exactNumber(c)}`, `${sumOfTerms([[r * r, 'a'], [r, 'b']])} = ${exactNumber(heights[0] - c)}, ${sumOfTerms([[s * s, 'a'], [s, 'b']])} = ${exactNumber(heights[2] - c)}`, `y = ${polynomial(numbers)}`] };
}

/* ---------- Quadratic equations ---------- */

// The way to the zeros with the discriminant
function withDiscriminant([a, b, c], zeros) {
  const D = b * b - 4 * a * c;
  return [`D = b² − 4ac = ${exactNumber(D)}, √D = ${exactNumber(Math.sqrt(D))}`, `x = ${frac('−b ± √D', '2a')}: ${zerosText(zeros)}`];
}

function roots(dice, level) {
  const kind = 'step', two = (low, high, step = 1) => until(() => [between(dice, low, high, step), between(dice, low, high, step)], ([r, s]) => r < s);
  const solve = (left, right, numbers, zeros, more = {}, step = 1) => ({ type: 'solve', kind, values: { e: quote(`${left} = ${right}`) }, extra: { a: numbers[0], b: numbers[1], c: numbers[2] }, fields: zeroFields(zeros, step), solution: withDiscriminant(numbers, zeros), ...more });
  if (level === 0) {
    const zeros = two(-8, 8), numbers = fromZeros(1, zeros);
    return solve(polynomial(numbers), 0, numbers, zeros, { hint: 'sumProductHint', solution: [`${zeros.map(zero => bracket(zero)).join('')} = 0`, zerosText(zeros)] });
  }
  if (level === 1) {
    const { zeros, a } = until(() => ({ zeros: two(-6, 6, 0.5), a: nonZero(dice, -3, 4) }), ({ zeros, a }) => fromZeros(a, zeros).every(Number.isInteger) && (a !== 1 || zeros[0] * zeros[1] * (zeros[0] + zeros[1]) === 0));
    return solve(polynomial(fromZeros(a, zeros)), 0, fromZeros(a, zeros), zeros, {}, 0.5);
  }
  if (level === 2) {
    // First bring everything to one side
    const zeros = two(-8, 8), sum = -zeros[0] - zeros[1], product = zeros[0] * zeros[1];
    if (dice() < 0.5) {
      const m = until(() => between(dice, -12, 12), m => m * (sum - m) !== product && m !== 0 && m !== sum && m <= sum - m), n = sum - m;
      return solve(bracket(-m) + (m === n ? '²' : bracket(-n)), exactNumber(m * n - product), [1, sum, product], zeros);
    }
    const a = pick(dice, [2, 3, -1, -2, 4]), d = nonZero(dice, -6, 6), e = nonZero(dice, -9, 9), numbers = fromZeros(a, zeros);
    return solve(polynomial([a, numbers[1] + d, numbers[2] + e]), polynomial([d, e]), numbers, zeros);
  }
  // Fourth degree, with t = x²
  const [m, n] = two(1, 8), zeros = [-n, -m, m, n], a = pick(dice, [1, 1, 2, -1]), numbers = [a, 0, -a * (m * m + n * n), 0, a * m * m * n * n];
  return { type: 'solveFour', kind, values: { e: quote(`${polynomial(numbers)} = 0`) }, extra: { a, b: numbers[2], c: numbers[4] }, fields: zeroFields(zeros),
    solution: [`t = x²: ${polynomial([a, numbers[2], numbers[4]], ['', 't', 't²'])} = 0`, `t = ${m * m} ∨ t = ${n * n}`, zerosText(zeros)] };
}

/* ---------- Top, sign and discriminant ---------- */

function tops(dice, level) {
  if (level === 0) {
    const count = Math.floor(dice() * 3);
    const [a, b, c] = until(() => [nonZero(dice, -4, 4), between(dice, -8, 8), between(dice, -9, 9)], ([a, b, c]) => {
      const D = b * b - 4 * a * c;
      return b !== 0 && c !== 0 && (count === 0 ? D < 0 : count === 1 ? D === 0 : D > 0);
    });
    const D = b * b - 4 * a * c;
    return { type: 'howMany', kind: 'choice', values: { f: quote(polynomial([a, b, c])) }, extra: { a, b, c }, fields: [{ id: 'n', answer: count, options: [0, 1, 2] }],
      solution: [`D = b² − 4ac = ${b * b} ${a * c > 0 ? '−' : '+'} ${4 * Math.abs(a * c)} = ${exactNumber(D)}`, `D ${D < 0 ? '&lt;' : D > 0 ? '&gt;' : '='} 0`] };
  }
  if (level === 1) {
    const [a, p, q] = until(() => [nonZero(dice, -3, 4), nonZero(dice, -6, 6), between(dice, -8, 8)], ([a, p, q]) => Math.abs(a * p * p + q) <= 40);
    const numbers = [a, -2 * a * p, a * p * p + q];
    return { type: 'topOf', kind: 'step', values: { f: quote(polynomial(numbers)) }, extra: { a }, fields: [{ id: 'p', name: 'x', answer: p, low: -9, high: 9, step: 1, start: 0 }, { id: 'q', name: 'y', answer: q, low: -9, high: 9, step: 1, start: 0 }],
      solution: [`x = −b ÷ (2a) = ${exactNumber(-numbers[1])} ÷ ${a < 0 ? `(${exactNumber(2 * a)})` : 2 * a} = ${exactNumber(p)}`, `y = f(${exactNumber(p)}) = ${exactNumber(q)}`] };
  }
  if (level === 2) {
    const [r, s] = until(() => [between(dice, -7, 7), between(dice, -7, 7)], ([r, s]) => r < s), a = pick(dice, [1, 1, 2, -1, -2]), numbers = fromZeros(a, [r, s]);
    const above = dice() < 0.5, withZero = dice() < 0.5, between_ = (a > 0) !== above;      // is the solution between the zeros?
    const inner = interval(r, s, withZero, withZero), outer = `ℝ \\ ${interval(r, s, !withZero, !withZero)}`;
    return { type: 'where', kind: 'choice', values: { e: quote(`${polynomial(numbers)} ${above ? (withZero ? '≥' : '&gt;') : withZero ? '≤' : '&lt;'} 0`) }, extra: { a, r, s, above: Number(above) },
      fields: [{ id: 'i', answer: quote(between_ ? inner : outer), options: [inner, interval(r, s, !withZero, !withZero), outer, `ℝ \\ ${interval(r, s, withZero, withZero)}`].map(quote) }],
      solution: [zerosText([r, s]), between_ ? inner : outer], explain: a > 0 ? 'opensUp' : 'opensDown' };
  }
  // The largest pen along a wall, with a few fences across: area = x × (l − k × x)
  const { l, k } = until(() => ({ l: between(dice, 24, 240, 4), k: between(dice, 2, 5) }), ({ l, k }) => isMultiple(l / (2 * k), 0.5));
  return { type: 'fence', kind: 'number', values: { l, pens: k - 1, k }, fields: [{ id: 'x', name: 'x', unit: 'm', answer: l / (2 * k) }, { id: 'o', name: 'area', unit: 'm²', answer: round(l * l / (4 * k), 2), tolerance: ROUNDING }],
    solution: ['A = x × ({l} − {k}x) = {l}x − {k}x²', 'x = −b ÷ (2a) = {l} ÷ (2 × {k}) = {x} m', 'A = {x} × ({l} − {k} × {x}) = {o} m²'] };
}

/* ---------- Where two graphs meet ---------- */

function cross(dice, level) {
  if (level === 3) {
    // A line that only just touches the parabola: the discriminant is 0
    const { a, b, c, m, t } = until(() => {
      const a = pick(dice, [1, -1, 2, -2]), b = between(dice, -6, 6), c = between(dice, -6, 6), m = nonZero(dice, -5, 5);
      return { a, b, c, m, t: c - (b - m) ** 2 / (4 * a) };
    }, ({ a, b, m, t }) => Number.isInteger(t) && Math.abs(t) <= 15 && t !== 0 && b !== m && Math.abs((m - b) / (2 * a)) <= 5);
    return { type: 'touch', kind: 'step', values: { f: quote(polynomial([a, b, c])), g: quote(sumOfTerms([[m, 'x'], [1, 'q']])) }, extra: { a, b, c, m }, fields: [{ id: 't', name: 'q', answer: t, low: -20, high: 20, step: 1, start: 0 }],
      solution: [`${polynomial([a, b - m, 0])} + (${sumOfTerms([[c, '']])} − q) = 0`, `D = ${exactNumber((b - m) ** 2)} − 4 × ${a < 0 ? `(${exactNumber(a)})` : a} × (${exactNumber(c)} − q) = 0`, `q = ${exactNumber(t)}`] };
  }
  const zeros = until(() => [between(dice, -7, 7), between(dice, -7, 7)], ([r, s]) => r < s && (level > 0 || isMultiple(s - r, 2)));
  // The first graph minus the second one has these zeros
  const a = pick(dice, [1, -1, 2, -2]), difference = fromZeros(a, zeros);
  let first, second, words;
  if (level === 0) {
    const p = (zeros[0] + zeros[1]) / 2, d = zeros[1] - p, q = between(dice, -6, 6), k = q + a * d * d;
    first = [a, -2 * a * p, a * p * p + q];
    second = [0, 0, k];
    words = [topForm(a, p, q), exactNumber(k)];
  } else {
    const other = level === 2 ? until(() => between(dice, -3, 3), number => number !== 0 && number + a !== 0) : 0;
    second = [other, nonZero(dice, -5, 5), between(dice, -8, 8)];
    first = difference.map((number, i) => number + second[i]);
    words = [polynomial(first), polynomial(second)];
  }
  return { type: 'cut', kind: 'step', values: { f: quote(words[0]), g: quote(words[1]) }, extra: { a: first[0], b: first[1], c: first[2], d: second[0], e: second[1], h: second[2] }, fields: zeroFields(zeros),
    solution: [`${polynomial(difference)} = 0`, zerosText(zeros)] };
}

const MAKERS = { jet, roots, tops, cross };
