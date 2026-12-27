/*
  Through the stars, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the maths of polynomial, rational, irrational and inverse
  functions, but no pictures: those are in scenes.js. The top of lab-game.js explains what an exercise looks like,
  and lab-maths.js writes the formulas. Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'starcurves';        // never rename it: players would lose their saved games

const TOPICS = ['cubic', 'hyper', 'root', 'equation', 'inverse'];

const nonZero = (dice, low, high, step = 1) => until(() => between(dice, low, high, step), number => number !== 0);
const zerosText = zeros => zeros.map((zero, i) => `x${'₁₂₃₄'[i]} = ${exactNumber(zero)}`).join(', ');
const zeroFields = (zeros, low = -9, high = 9) => zeros.map((answer, i) => ({
  id: 'x' + (i + 1), name: 'x' + '₁₂₃₄'[i], answer, low, high, step: 1, start: Math.round(low / 2 + i * (high - low) / 2 / (zeros.length - 1))
}));
const field = (id, name, answer, { step = 1, high = 9, start = 0 } = {}) => ({ id, name, answer, low: -high, high, step, start });
// Two or three different whole numbers, from low to high
const different = (dice, count, low, high) => until(() => Array.from({ length: count }, () => between(dice, low, high)).sort((a, b) => a - b), numbers => numbers.every((number, i) => number !== numbers[i - 1]));
// Stars on a graph: { u0: x, v0: y, ... }
const starsOn = (f, places) => Object.fromEntries(places.flatMap((x, i) => [['u' + i, x], ['v' + i, f(x)]]));
const inBrackets = number => (number < 0 ? `(${exactNumber(number)})` : exactNumber(number));

/* ---------- Polynomials ---------- */

function cubic(dice, level) {
  const kind = 'step';
  if (level === 1) {
    // Find the formula: the zeros are there to see, and one more star gives a
    const { a, zeros, s } = until(() => ({ a: nonZero(dice, -2, 2, 0.5), zeros: different(dice, 3, -6, 6), s: between(dice, -7, 7) }),
      ({ a, zeros, s }) => { const y = valueAt(fromZeros(a, zeros), s); return Number.isInteger(y) && y !== 0 && Math.abs(y) <= 12; });
    const y = valueAt(fromZeros(a, zeros), s), product = valueAt(fromZeros(1, zeros), s);
    return { type: 'cubicStars', kind, values: starsOn(x => valueAt(fromZeros(a, zeros), x), [...zeros, s]), fields: [field('a', 'a', a, { step: 0.5, high: 4, start: 1 }), ...zeroFields(zeros)],
      solution: [`a = ${exactNumber(y)} ÷ ${inBrackets(product)} = ${exactNumber(a)}`, `y = ${sumOfTerms([[a, zeros.map(zero => bracket(zero)).join('')]])}`] };
  }
  if (level === 3) {
    // Which k makes the remainder what it must be? Fill in x = r.
    const { numbers, r } = until(() => ({ numbers: [pick(dice, [1, 1, 2, -1]), between(dice, -6, 6), between(dice, -12, 12), between(dice, -12, 12)], r: pick(dice, [-3, -2, -1, 1, 2, 3]) }), ({ numbers, r }) => Math.abs(valueAt(numbers, r)) <= 20 && numbers[2] !== 0);
    const [a, b, k, c] = numbers, rest = valueAt(numbers, r), known = valueAt([a, b, 0, c], r);
    return { type: 'remainder', kind, values: { f: quote(sumOfTerms([[a, 'x³'], [b, 'x²'], [1, 'kx'], [c, '']])), d: quote(minusText(r)), rest }, extra: { a, b, c, r }, fields: [field('k', 'k', k, { high: 20 })],
      solution: [`f(${exactNumber(r)}) = ${sumOfTerms([[r, 'k'], [known, '']])} = ${exactNumber(rest)}`, `k = ${exactNumber(k)}`] };
  }
  const zeros = until(() => different(dice, 3, -7, 7), zeros => level === 0 || (zeros.some(zero => Math.abs(zero) <= 2 && zero !== 0) && Math.abs(zeros[0] * zeros[1] * zeros[2]) <= 90));
  const a = level === 0 ? 1 : pick(dice, [1, 1, 1, 2, -1]), numbers = fromZeros(a, zeros), extra = Object.fromEntries(numbers.map((number, i) => ['abcd'[i], number]));
  if (level === 0) {
    // Factors, and now and then a difference of two squares
    const pair = zeros.find(zero => zero > 0 && zeros.includes(-zero)), rest = zeros.find(zero => Math.abs(zero) !== pair);
    const parts = pair ? [`(x² − ${pair * pair})`, bracket(rest)] : [...zeros].sort(() => dice() - 0.5).map(zero => bracket(zero));
    return { type: 'cubicSolve', kind, hint: 'factorsHint', values: { e: quote(`${parts.sort((a, b) => a.length - b.length).join('')} = 0`) }, extra, fields: zeroFields(zeros), solution: [zerosText(zeros)], explain: 'productZero' };
  }
  const easy = zeros.filter(zero => zero !== 0).sort((a, b) => Math.abs(a) - Math.abs(b))[0], others = zeros.filter(zero => zero !== easy);
  return { type: 'cubicSolve', kind, values: { e: quote(`${polynomial(numbers)} = 0`) }, extra, fields: zeroFields(zeros),
    solution: [`f(${exactNumber(easy)}) = 0: ${bracket(easy)}(${polynomial(fromZeros(a, others))}) = 0`, zerosText(zeros)] };
}

/* ---------- Rational functions and their asymptotes ---------- */

function hyper(dice, level) {
  const kind = 'step';
  if (level === 0) {
    const [k, p, q] = [pick(dice, [1, 2, 3, 4, 6, -1, -2, -3, -4, -6]), between(dice, -5, 5), between(dice, -4, 4)], steps = [1, 2, 3, 6].filter(step => k % step === 0 && Math.abs(k / step) + Math.abs(q) <= 8);
    if (steps.length < 1 || (!p && !q)) return hyper(dice, level);
    const [near, far] = [steps[0], steps.at(-1)];
    return { type: 'hyperStars', kind, values: { f: quote(`${frac(exactNumber(k), 'x − p')} + q`), ...starsOn(x => k / (x - p) + q, [p - far, p - near, p + near, p + far]) }, extra: { k }, fields: [field('p', 'p', p), field('q', 'q', q)],
      solution: [`x = ${exactNumber(p)}, y = ${exactNumber(q)}`, `y = ${frac(exactNumber(k), minusText(p))}${q ? ` ${q < 0 ? '−' : '+'} ${Math.abs(q)}` : ''}`], explain: 'asymptotesCross' };
  }
  if (level === 1) {
    const { a, b, c, d } = until(() => ({ a: nonZero(dice, -6, 6), b: nonZero(dice, -12, 12), c: pick(dice, [1, 1, 2, -1]), d: nonZero(dice, -9, 9) }),
      ({ a, b, c, d }) => [a / c, -d / c, -b / a].every(number => isMultiple(number, 0.5) && Math.abs(number) <= 7) && a * d !== b * c);
    const half = { step: 0.5 }, clean = number => number + 0;
    return { type: 'asymptotes', kind, values: { f: quote(frac(polynomial([a, b]), polynomial([c, d]))) }, extra: { a, b, c, d }, fields: [field('v', 'x =', clean(-d / c), half), field('h', 'y =', a / c, half), field('z', 'zero', -b / a, half)],
      solution: [`${polynomial([c, d])} = 0: x = ${exactNumber(-d / c)}`, `y = ${frac(exactNumber(a), exactNumber(c))} = ${exactNumber(a / c)}`, `${polynomial([a, b])} = 0: x = ${exactNumber(-b / a)}`] };
  }
  if (level === 2) {
    // One factor goes away: there the graph has a hole and no asymptote
    const [o, v, z] = until(() => [between(dice, -6, 6), between(dice, -6, 6), between(dice, -6, 6)], ([o, v, z]) => o !== v && o !== z && v !== z && o !== 0), a = pick(dice, [1, 1, 2, -1, 3]);
    const above = fromZeros(a, [o, z]), below = fromZeros(1, [o, v]);
    return { type: 'hole', kind, values: { f: quote(frac(polynomial(above), polynomial(below))) }, extra: { a: above[0], b: above[1], c: above[2], d: below[0], e: below[1], g: below[2] },
      fields: [field('o', 'holeAt', o), field('v', 'x =', v), field('h', 'y =', a)],
      solution: [`${frac(sumOfTerms([[a, bracket(o) + bracket(z)]]), bracket(o) + bracket(v))}`, `x ≠ ${exactNumber(o)}, x = ${exactNumber(v)}, y = ${exactNumber(a)}`] };
  }
  const { m, q, v, r } = until(() => ({ m: pick(dice, [1, 1, -1, 2, -2]), q: between(dice, -5, 5), v: between(dice, -5, 5), r: nonZero(dice, -8, 8) }), ({ q, v }) => q !== 0 || v !== 0);
  const above = [m, q - m * v, r - q * v];
  return { type: 'oblique', kind, values: { f: quote(frac(polynomial(above), minusText(v))) }, extra: { a: above[0], b: above[1], c: above[2] }, fields: [field('v', 'x =', v), field('m', 'm', m), field('q', 'q', q)],
    solution: [`y = ${polynomial([m, q])} ${r < 0 ? '−' : '+'} ${frac(Math.abs(r), minusText(v))}`, `x = ${exactNumber(v)}, y = ${polynomial([m, q])}`] };
}

/* ---------- Irrational functions ---------- */

const rootWords = (a, inside, q) => `${a === 1 ? '' : a === -1 ? '−' : exactNumber(a)}${rootOf(inside)}${q === '' || q === 0 ? '' : typeof q === 'string' ? ` + ${q}` : ` ${q < 0 ? '−' : '+'} ${Math.abs(q)}`}`;

function root(dice, level) {
  if (level <= 1) {
    const a = level === 0 ? pick(dice, [1, 2, -1, -2]) : pick(dice, [1, 1.5, 2, 3, -1, -1.5, -2, -3, 0.5, -0.5]);
    const [p, q] = until(() => [between(dice, -7, 3), between(dice, -5, 5)], ([p, q]) => Math.abs(q + 2 * a) <= 6 && (p !== 0 || q !== 0));
    return { type: 'rootStars', kind: 'step', values: { f: quote(level === 0 ? rootWords(a, 'x − p', 'q') : `a${rootOf('x − p')} + q`), ...starsOn(x => a * Math.sqrt(x - p) + q, [p, p + 1, p + 4]) }, extra: level === 0 ? { a } : {},
      fields: [...(level ? [field('a', 'a', a, { step: 0.5, high: 5, start: 1 })] : []), field('p', 'p', p), field('q', 'q', q)],
      solution: [...(level ? [`a = Δy ÷ √Δx = ${exactNumber(2 * a)} ÷ √4 = ${exactNumber(a)}`] : []), `y = ${rootWords(a, minusText(p), q)}`], explain: 'rootStart' };
  }
  if (level === 2) {
    // Domain and range of a√(bx + c) + q
    const { a, b, p, q } = until(() => ({ a: pick(dice, [1, 2, -1, -2, 3]), b: pick(dice, [1, 2, -1, -2, 3, -3]), p: nonZero(dice, -6, 6), q: nonZero(dice, -6, 6) }), ({ b, p }) => Math.abs(b * p) <= 12);
    const up = low => interval(low, null, true, false), down = high => interval(null, high, false, true);
    return { type: 'domainRange', kind: 'choice', values: { f: quote(rootWords(a, polynomial([b, -b * p]), q)) }, extra: { a, b, c: -b * p, q },
      fields: [{ id: 'd', name: 'domain', answer: quote(b > 0 ? up(p) : down(p)), options: [up(p), down(p), up(-p), down(-p)].map(quote) }, { id: 'r', name: 'range', answer: quote(a > 0 ? up(q) : down(q)), options: [up(q), down(q), up(-q), down(-q)].map(quote) }],
      solution: [`${polynomial([b, -b * p])} ≥ 0: x ${b > 0 ? '≥' : '≤'} ${exactNumber(p)}`, `√ ≥ 0: y ${a > 0 ? '≥' : '≤'} ${exactNumber(q)}`] };
  }
  const [r, s] = different(dice, 2, -6, 6), a = pick(dice, [1, -1, 1, -1, 2, -2]), inside = polynomial(fromZeros(a, [r, s])), below = dice() < 0.5;
  const sets = [interval(r, s, true, true), interval(r, s, false, false), `ℝ \\ ${interval(r, s, false, false)}`, `ℝ \\ ${interval(r, s, true, true)}`], right = sets[(a > 0 ? 2 : 0) + (below ? 1 : 0)];
  return { type: 'domainHard', kind: 'choice', values: { f: quote(below ? frac(1, rootOf(inside)) : rootOf(inside)) }, extra: { a, r, s, below: Number(below) }, fields: [{ id: 'd', answer: quote(right), options: sets.map(quote) }],
    solution: [`${inside} ${below ? '&gt;' : '≥'} 0`, `${zerosText([r, s])}: ${right}`], explain: below ? 'notUnder' : 'zeroIsFine' };
}

/* ---------- Irrational and rational equations ---------- */

function equation(dice, level) {
  const kind = 'step';
  if (level === 0) {
    const { a, c, x } = until(() => ({ a: pick(dice, [1, 2, 3, 4, 5, -1, -2, -3]), c: between(dice, 1, 6), x: between(dice, -8, 8) }), ({ a, c, x }) => Math.abs(c * c - a * x) <= 25 && c * c !== a * x && x !== 0);
    const b = c * c - a * x;
    return { type: 'rootEquation', kind, values: { e: quote(`${rootOf(polynomial([a, b]))} = ${c}`) }, extra: { a, b, m: 0, c }, fields: [field('x', 'x', x)],
      solution: [`${polynomial([a, b])} = ${c}² = ${c * c}`, `x = ${exactNumber(x)}`] };
  }
  if (level === 1) {
    // Squaring gives two numbers, but one of them is wrong: there the right side is negative
    const { x, w, c, a, b } = until(() => {
      const [x, w, c] = [between(dice, -8, 8), between(dice, -8, 8), nonZero(dice, -6, 6)];
      return { x, w, c, a: 2 * c + x + w, b: c * c - x * w };
    }, ({ x, w, c, a, b }) => x !== 0 && x + c >= 0 && w + c < 0 && a !== 0 && Math.abs(a) <= 9 && Math.abs(b) <= 40);
    return { type: 'rootEquation', kind, hint: 'squareHint', values: { e: quote(`${rootOf(polynomial([a, b]))} = ${polynomial([1, c])}`) }, extra: { a, b, m: 1, c, w }, fields: [field('x', 'x', x)],
      solution: [`${polynomial([a, b])} = ${bracket(-c)}²: x = ${exactNumber(x)} ∨ x = ${exactNumber(w)}`, `x = ${exactNumber(w)}: √${Math.abs(w + c) ** 2} ≠ ${exactNumber(w + c)}`], explain: 'checkRoot' };
  }
  if (level === 2) {
    // k ÷ (x − p) = x + n
    const { zeros, p, n, k } = until(() => {
      const zeros = different(dice, 2, -8, 8), p = between(dice, -6, 6), n = p - zeros[0] - zeros[1];
      return { zeros, p, n, k: -n * p - zeros[0] * zeros[1] };
    }, ({ k, n }) => k !== 0 && Math.abs(k) <= 24 && Math.abs(n) <= 9);
    return { type: 'fractionEquation', kind, values: { e: quote(`${frac(exactNumber(k), minusText(p))} = ${polynomial([1, n])}`) }, extra: { k, p, n }, fields: zeroFields(zeros),
      solution: [`${bracket(-n)}${bracket(p)} = ${exactNumber(k)}: ${polynomial(fromZeros(1, zeros))} = 0`, zerosText(zeros)] };
  }
  // Two roots: √(x + a) + √(x + b) = c, or their difference
  const { u, v, x } = until(() => ({ u: between(dice, 1, 6), v: between(dice, 0, 5), x: between(dice, -9, 9) }), ({ u, v, x }) => x !== 0 && u > v && u * u !== x && v * v !== x);
  const [a, b] = [u * u - x, v * v - x], minus = v > 0 && dice() < 0.4, c = minus ? u - v : u + v;
  return { type: 'twoRoots', kind, values: { e: quote(`${rootOf(polynomial([1, a]))} ${minus ? '−' : '+'} ${rootOf(polynomial([1, b]))} = ${c}`) }, extra: { a, b, s: minus ? -1 : 1, c }, fields: [field('x', 'x', x)],
    solution: [`${rootOf(polynomial([1, a]))} = ${c} ${minus ? '+' : '−'} ${rootOf(polynomial([1, b]))}`, `${rootOf(polynomial([1, b]))} = ${v}`, `x = ${exactNumber(x)}`] };
}

/* ---------- The inverse: mirrored in y = x ---------- */

function inverse(dice, level) {
  const kind = 'step';
  if (level === 0) {
    const { a, p, q, x } = until(() => ({ a: pick(dice, [1, 1, -1, 0.25, -0.25]), p: between(dice, -4, 4), q: between(dice, -4, 4), x: between(dice, 1, 4) }), ({ a, p, q, x }) => { const y = a * x * x + q; return Number.isInteger(y) && Math.abs(y) <= 5 && Math.abs(p + x) <= 5 && y !== p + x; });
    // Half a parabola, from its top to the right
    const at = [p + x, a * x * x + q];
    return { type: 'inversePoint', kind, values: { x: at[0], y: at[1] }, extra: { a, p, q }, fields: [field('u', 'x', at[1]), field('w', 'y', at[0])], solution: [`f(${exactNumber(at[0])}) = ${exactNumber(at[1])}`, `f⁻¹(${exactNumber(at[1])}) = ${exactNumber(at[0])}`] };
  }
  if (level === 1) {
    const a = pick(dice, [2, -2, 0.5, -0.5, 1, -1, 4, -4]), b = until(() => nonZero(dice, -8, 8), b => isMultiple(b / a, 0.5) && Math.abs(b / a) <= 9);
    if (a === -1) return inverse(dice, level);                                            // that one is its own inverse
    const m = 1 / a;
    if (!isMultiple(m, 0.25)) return inverse(dice, level);
    return { type: 'inverseLine', kind, values: { f: quote(polynomial([a, b])) }, extra: { a, b }, fields: [field('m', 'm', m, { step: 0.25, high: 5 }), field('q', 'q', -b / a, { step: 0.5 })],
      solution: [`x = ${sumOfTerms([[a, 'y'], [b, '']])}`, `y = ${sumOfTerms([[m, 'x'], [-b / a, '']])}`] };
  }
  if (level === 2) {
    const [p, q] = until(() => [between(dice, -6, 6), between(dice, -6, 6)], ([p, q]) => p !== q && p !== 0), a = pick(dice, [1, -1]);
    return { type: 'inverseRoot', kind, values: { f: quote(rootWords(a, minusText(p), q)), s: quote(a > 0 ? '≥' : '≤') }, extra: { a, p, q }, fields: [field('a', 'a', q), field('b', 'b', p), field('c', 'c', q)],
      solution: [`x = ${rootWords(a, minusText(p, 'y'), q)}`, `${q ? `(${minusText(q)})` : 'x'}² = ${minusText(p, 'y')}`, `y = ${sumOfTerms([[1, `${bracket(q)}²`], [p, '']])}, x ${a > 0 ? '≥' : '≤'} ${exactNumber(q)}`] };
  }
  const { a, b, d } = until(() => ({ a: nonZero(dice, -5, 5), b: nonZero(dice, -9, 9), d: nonZero(dice, -5, 5) }), ({ a, b, d }) => a !== -d && b !== a * d);
  // y = (ax + b) ÷ (x + d), so x = (−dy + b) ÷ (y − a)
  return { type: 'inverseHyper', kind, values: { f: quote(frac(polynomial([a, b]), polynomial([1, d]))) }, extra: { a, b, d }, fields: [field('a', 'a', -d), field('b', 'b', b), field('c', 'c', -a)],
    solution: [`x(y ${d < 0 ? '−' : '+'} ${Math.abs(d)}) = ${sumOfTerms([[a, 'y'], [b, '']])}`, `y(${minusText(a)}) = ${polynomial([-d, b])}`, `y = ${frac(polynomial([-d, b]), minusText(a))}`] };
}

const MAKERS = { cubic, hyper, root, equation, inverse };
