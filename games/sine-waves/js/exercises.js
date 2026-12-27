/*
  Catch the wave, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the maths of sine waves and the other trigonometric
  functions, but no pictures: those are in scenes.js. The top of lab-game.js explains what an exercise looks like,
  and lab-maths.js writes the formulas. Along the x axis everything is a whole number of twelfths of π.
  Where the question is only a graph, values.graph holds its numbers, so that no exercise comes back too soon.
  Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'sinewaves';        // never rename it: players would lose their saved games

const TOPICS = ['shape', 'read', 'others', 'tide'];

const FULL = 24;                         // a whole turn, 2π, in twelfths of π
const nonZero = (dice, low, high, step = 1) => until(() => between(dice, low, high, step), number => number !== 0);
const field = (id, name, answer, { step = 1, low = -6, high = 6, start = 0, unit } = {}) => ({ id, name, ...(unit && { unit }), answer, low, high, step, start });
const alongX = (id, name, answer, high = FULL * 2, low = 0) => field(id, name, answer, { unit: PI_UNIT, low, high });
// b(x − c), without brackets when they are not needed
const insideOf = (b, c = 0) => {
  const front = b === 1 ? '' : b === 0.5 ? frac(1, 2) : exactNumber(b), moved = c ? `x ${c < 0 ? '+' : '−'} ${piText(Math.abs(c))}` : 'x';
  return c ? (front ? `(${front}(${moved}))` : `(${moved})`) : front ? `(${front}x)` : ' x';
};
const waveText = (a, b, c, d, f = 'sin') => sumOfTerms([[a, `${Math.abs(a) === 1 ? '' : ' '}${f}${insideOf(b, c)}`], [d, '']]);

/* ---------- Make the wave ---------- */

function build(dice, level) {
  const kind = 'step', heights = { step: 0.5 }, speed = { step: 0.5, low: 0.5, high: 4, start: 1 };
  if (level === 3) {
    // Beyond school: one wave out of three (Fourier)
    const [a, b, c] = until(() => [between(dice, -3, 3), between(dice, -3, 3), between(dice, -3, 3)], numbers => numbers.filter(Boolean).length >= 2 && numbers.reduce((sum, number) => sum + Math.abs(number), 0) <= 6);
    const small = { low: -3, high: 3 };
    return { type: 'harmony', kind, values: { graph: quote([a, b, c].join()) }, fields: [field('a', 'a', a, small), field('b', 'b', b, small), field('c', 'c', c, small)], solution: [`y = ${sumOfTerms([[a, `${Math.abs(a) === 1 ? '' : ' '}sin x`], [b, `${Math.abs(b) === 1 ? '' : ' '}sin 2x`], [c, `${Math.abs(c) === 1 ? '' : ' '}sin 3x`]])}`], explain: 'fourier' };
  }
  const b = level ? pick(dice, [0.5, 1, 1.5, 2, 3]) : 1, wide = FULL / b;
  const { a, c, d } = until(() => ({ a: level === 0 ? nonZero(dice, -4, 4, 0.5) : between(dice, 1, 4, 0.5), c: level < 2 ? 0 : pick(dice, [2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16]), d: between(dice, -3, 3) }), ({ a, c, d }) => Math.abs(a) + Math.abs(d) <= 5.5 && c < wide && (level || d !== 0));
  const highest = d + Math.abs(a), lowest = d - Math.abs(a), sums = [`a = (${exactNumber(highest)} − ${lowest < 0 ? `(${exactNumber(lowest)})` : exactNumber(lowest)}) ÷ 2${a < 0 ? ', a &lt; 0' : ''}, d = ${exactNumber(d)}`];
  if (level) sums.push(`T = ${piText(wide)}, b = 2π ÷ T = ${exactNumber(b)}`);
  return { type: level === 0 ? 'waveHeight' : level === 1 ? 'waveSpeed' : 'waveShift', kind, values: { graph: quote([a, b, c, d].join()) }, extra: { wide },
    fields: [field('a', 'a', a, level ? { step: 0.5, low: 0.5, high: 5, start: 1 } : heights), ...(level ? [field('b', 'b', b, speed)] : []), ...(level === 2 ? [alongX('c', 'c', c, FULL)] : []), field('d', 'd', d)],
    solution: [...sums, `y = ${waveText(a, b, c, d)}`] };
}

/* ---------- Read the formula ---------- */

function read(dice, level) {
  const kind = 'step', b = level ? pick(dice, level === 1 ? [0.5, 1, 1.5, 2, 3, 4] : [0.5, 1, 2, 3]) : 1, wide = FULL / b, high = { low: -9, high: 9 };
  const { a, c, d } = until(() => ({ a: level === 3 ? between(dice, 1, 5) : nonZero(dice, -5, 5), c: level < 2 ? 0 : pick(dice, [2, 3, 4, 6, 8, 9, 10, 12]), d: nonZero(dice, -4, 4) }), ({ c }) => c < wide);
  const top = d + Math.abs(a), low = d - Math.abs(a), values = { f: quote(waveText(a, b, c, d)) }, extra = { a, b, c, d };
  if (level === 0) return { type: 'readHeights', kind, values, extra, fields: [field('m', 'highest', top, high), field('n', 'lowest', low, high)], solution: [`${exactNumber(d)} + ${Math.abs(a)} = ${exactNumber(top)}`, `${exactNumber(d)} − ${Math.abs(a)} = ${exactNumber(low)}`] };
  const period = `T = 2π ÷ ${exactNumber(b)} = ${piText(wide)}`;
  if (level === 1) return { type: 'readPeriod', kind, values, extra, fields: [alongX('t', 'period', wide), field('m', 'highest', top, high), field('n', 'lowest', low, high)], solution: [period, `${exactNumber(d)} ± ${Math.abs(a)}: ${exactNumber(top)}, ${exactNumber(low)}`] };
  const firstTop = turned(c + wide * (a > 0 ? 1 : 3) / 4, wide);
  if (level === 2) return { type: 'readTop', kind, values, extra, fields: [alongX('t', 'period', wide), alongX('x', 'topAt', firstTop), field('m', 'highest', top, high)],
    solution: [period, `x = ${piText(c)} + ${a > 0 ? '' : '3 × '}T ÷ 4${c + wide * (a > 0 ? 1 : 3) / 4 >= wide ? ' − T' : ''} = ${piText(firstTop)}`, `${exactNumber(d)} + ${Math.abs(a)} = ${exactNumber(top)}`] };
  // The other way round: from a top and the next trough to the formula
  const next = firstTop + wide / 2;
  return { type: 'readBack', kind, values: { x: quote(piText(firstTop)), y: top, u: quote(piText(next)), v: low }, extra, fields: [field('a', 'a', a, { low: 1, high: 9, start: 1 }), field('b', 'b', b, { step: 0.5, low: 0.5, high: 4, start: 1 }), alongX('c', 'c', c, FULL), field('d', 'd', d)],
    solution: [`a = (${exactNumber(top)} − ${low < 0 ? `(${exactNumber(low)})` : low}) ÷ 2 = ${a}, d = ${exactNumber(d)}`, `T = 2 × (${piText(next)} − ${piText(firstTop)}) = ${piText(wide)}, b = ${exactNumber(b)}`, `c = ${piText(firstTop)} − T ÷ 4${firstTop < wide / 4 ? ' + T' : ''} = ${piText(c)}`] };
}

/* ---------- Cosine, tangent and the inverse functions ---------- */

function others(dice, level) {
  if (level === 0) {
    const f = pick(dice, ['sin', 'cos', 'tan']), k = pick(dice, [-2, -1, 1, 2]), d = pick(dice, [-1, 0, 1]);
    return { type: 'whichGraph', kind: 'choice', values: { graph: quote([f, k, d].join()) }, extra: { f: ['sin', 'cos', 'tan'].indexOf(f), k, d },
      fields: [{ id: 'f', name: 'f(x)', answer: quote(f + ' x'), options: ['=sin x', '=cos x', '=tan x'] }, { id: 'k', name: 'a', answer: k, options: [-2, -1, 1, 2] }, { id: 'd', name: 'd', answer: d, options: [-1, 0, 1] }],
      solution: [`y = ${sumOfTerms([[k, `${Math.abs(k) === 1 ? '' : ' '}${f} x`], [d, '']])}`], explain: 'atZero' };
  }
  if (level <= 2) {
    // The tangent has period π ÷ b, and an asymptote halfway between two zeros
    const b = pick(dice, [0.5, 1, 2, 3]), wide = 12 / b, a = pick(dice, [1, 2, 3, -1, -2]), c = level === 1 ? 0 : until(() => pick(dice, [1, 2, 3, 4, 5, 6, 8, 9, 10]), c => c < wide && c !== wide / 2), d = level === 1 ? between(dice, -3, 3) : 0;
    const wall = turned(c + wide / 2, wide);
    return { type: level === 1 ? 'tangent' : 'tangentShift', kind: 'step', values: { f: quote(waveText(a, b, c, d, 'tan')) }, extra: { a, b, c, d },
      fields: level === 1 ? [alongX('t', 'period', wide), alongX('v', 'wall', wall)] : [alongX('z', 'zeroAt', c), alongX('v', 'wall', wall), alongX('t', 'period', wide)],
      solution: [`T = π ÷ ${exactNumber(b)} = ${piText(wide)}`, ...(level === 1 ? [] : [`x − ${piText(c)} = 0: x = ${piText(c)}`]), `x = ${c ? piText(c) + ' + ' : ''}T ÷ 2${c + wide / 2 >= wide ? ' − T' : ''} = ${piText(wall)}`] };
  }
  // arcsin, arccos and arctan, also of an angle that lies outside their range
  const f = pick(dice, ['sin', 'cos', 'tan']), n = until(() => between(dice, -24, 40), n => (n % 2 === 0 || n % 3 === 0) && (f !== 'tan' || turned(n, 12) !== 6) && Math.abs(Math['a' + f](Math[f](radians(n)))) > 1e-6), value = Math[f](radians(n)), answer = Math.round(Math['a' + f](value) * 12 / Math.PI) + 0;
  const direct = dice() < 0.5;
  return { type: 'arc', kind: 'step', values: { e: quote(direct ? `arc${f}(${exactText(value)})` : `arc${f}(${f}${n < 0 ? `(${piText(n)})` : ` ${piText(n)}`})`), g: quote({ sin: `[−${piText(6)}, ${piText(6)}]`, cos: '[0, π]', tan: `]−${piText(6)}, ${piText(6)}[` }[f]) }, extra: { f: ['sin', 'cos', 'tan'].indexOf(f), value },
    fields: [alongX('y', 'y', answer, 12, -12)], solution: [`${f} ${answer < 0 ? `(${piText(answer)})` : piText(answer)} = ${exactText(value)}`, `y = ${piText(answer)}`] };
}

/* ---------- The tide: a sine in hours and metres ---------- */

function tide(dice, level) {
  const kind = 'number', tolerance = ROUNDING, hours = level === 3 ? pick(dice, [12, 12.4, 12.5]) : 12;
  const { a, d } = until(() => ({ a: between(dice, 1, 5, 0.5), d: between(dice, 3, 9, 0.5) }), ({ a, d }) => d - a >= 0.5);
  const height = t => d + a * Math.sin(2 * Math.PI * t / hours);
  if (level === 0) {
    const t = between(dice, 1, 23, 0.5);
    return { type: 'tideHeight', kind, values: { a, d, T: hours, t }, fields: [{ id: 'h', name: 'h', unit: 'm', answer: round(height(t), 2), tolerance }], solution: ['h({t}) = {d} + {a} × sin(2π × {t} ÷ {T}) = {h} m'], explain: 'useRadians' };
  }
  if (level === 1) {
    const from = between(dice, 0.5, 8, 0.5), half = pick(dice, [6, 6.2, 6.25, 5.5, 6.5]);
    return { type: 'tideModel', kind, values: { p: from, H: d + a, q: round(from + half, 2), L: d - a }, extra: { half }, fields: [{ id: 'a', name: 'a', unit: 'm', answer: a }, { id: 'd', name: 'd', unit: 'm', answer: d }, { id: 'T', name: 'T', unit: 'h', answer: round(2 * half, 2) }],
      solution: ['a = ({H} − {L}) ÷ 2 = {a}, d = ({H} + {L}) ÷ 2 = {d}', 'T = 2 × ({q} − {p}) = {T} h'] };
  }
  // The water passes this height
  const H = until(() => between(dice, d - a, d + a, 0.1), H => H - d >= a * 0.15 && H - d <= a * 0.92), first = Math.asin((H - d) / a) * hours / (2 * Math.PI), part = round((H - d) / a, 3);
  if (level === 2) return { type: 'tideWhen', kind, values: { a, d, T: hours, H }, extra: { part }, fields: [{ id: 't', name: 't', unit: 'h', answer: round(first, 2), tolerance }], solution: ['sin(2π × t ÷ {T}) = ({H} − {d}) ÷ {a} = {part}', 't = arcsin({part}) × {T} ÷ (2π) = {t} h'], explain: 'useRadians' };
  return { type: 'tideLong', kind, values: { a, d, T: hours, H }, extra: { part, first: round(first, 2), half: hours / 2 }, fields: [{ id: 't', name: 't', unit: 'h', answer: round(hours / 2 - 2 * first, 2), tolerance }], solution: ['t₁ = arcsin({part}) × {T} ÷ (2π) = {first} h', 't₂ = {half} − {first}, t₂ − t₁ = {t} h'], explain: 'useRadians' };
}

const MAKERS = { shape: build, read, others, tide };
