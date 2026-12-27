/*
  Round the circle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  exercises.js: makes the exercises, with dice. It knows the maths of angles, sines, cosines and tangents, but no
  pictures: those are in scenes.js. The top of lab-game.js explains what an exercise looks like, and lab-maths.js
  writes the formulas. Most angles are whole numbers of twelfths of π, which are steps of 15°.
  Careful: changing anything here also changes the Daily round.
*/

const STORAGE_NAME = 'unitcircle';        // never rename it: players would lose their saved games

const TOPICS = ['turn', 'values', 'related', 'solve', 'formulas'];

const FULL = 24;                                                        // a whole turn, in twelfths of π
const KNOWN = Array.from({ length: FULL }, (_, n) => n).filter(n => n % 2 === 0 || n % 3 === 0);        // multiples of 30° and 45°
const FUNCTIONS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  cot: angle => Math.cos(angle) / Math.sin(angle), sec: angle => 1 / Math.cos(angle), csc: angle => 1 / Math.sin(angle)
};
const nonZero = (dice, low, high) => until(() => between(dice, low, high), number => number !== 0);
const isDefined = value => Math.abs(value) < 1e6;
const near = (a, b) => Math.abs(a - b) < 1e-9;
const angleField = (id, name, answer, inDegrees, low = 0, high = FULL - 1, start = 0) => (inDegrees
  ? { id, name, unit: '°', answer: answer * 15, low: low * 15, high: high * 15, step: 15, start: start * 15 }
  : { id, name, unit: PI_UNIT, answer, low, high, step: 1, start });

/* ---------- Turning: degrees, radians and more than one turn ---------- */

function turn(dice, level) {
  const inDegrees = dice() < 0.5, kind = 'step';
  if (level <= 1) {
    // The question is in the one, the answer in the other
    const low = level ? -FULL : 0, n = level ? nonZero(dice, -FULL, FULL) : pick(dice, KNOWN.slice(1));
    return { type: inDegrees ? 'toDegrees' : 'toRadians', kind, values: { a: quote(angleText(n, !inDegrees)) }, fields: [angleField('arm', 'α', n, inDegrees, low, FULL)],
      solution: [inDegrees ? `π = 180°, ${frac('π', 12)} = 15°` : `180° = π, 15° = ${frac('π', 12)}`, `${angleText(n, !inDegrees)} = ${angleText(n, inDegrees)}`] };
  }
  if (level === 2) {
    const n = until(() => between(dice, -60, 100), n => (n < 0 || n > FULL) && turned(n, FULL)), answer = turned(n, FULL), times = (answer - n) / FULL;
    return { type: 'principal', kind, values: { a: quote(angleText(n, inDegrees)), full: quote(inDegrees ? '360°' : '2π') }, fields: [angleField('arm', 'α', answer, inDegrees)],
      solution: [`${angleText(n, inDegrees)} ${times < 0 ? '−' : '+'} ${Math.abs(times)} × ${inDegrees ? '360°' : '2π'} = ${angleText(answer, inDegrees)}`] };
  }
  const r = between(dice, 0.2, 5, 0.1), kindOf = pick(dice, ['arcLength', 'arcAngle', 'sectorAngle']), tolerance = ROUNDING, shared = { type: kindOf, kind: 'number' };
  if (kindOf === 'arcLength') {
    const a = between(dice, 20, 340, 5);
    return { ...shared, values: { r, a }, extra: { half: 180 }, fields: [{ id: 's', name: 's', unit: 'm', answer: figures(r * degrees(a)), tolerance }], solution: ['s = r × α = {r} × {a} × π ÷ {half} = {s} m'] };
  }
  const turns = between(dice, 0.1, 0.95, 0.01), s = kindOf === 'arcAngle' ? figures(turns * 2 * Math.PI * r) : figures(turns * Math.PI * r * r), angle = kindOf === 'arcAngle' ? s / r : 2 * s / (r * r), a = round(angle * 180 / Math.PI);
  return { ...shared, values: { r, s }, extra: { a, rad: round(angle, 3), half: 180 }, fields: [{ id: 'a', name: 'α', unit: '°', answer: a, tolerance }],
    solution: [kindOf === 'arcAngle' ? 'α = s ÷ r = {s} ÷ {r} = {rad} rad' : 'α = 2A ÷ r² = 2 × {s} ÷ {r}² = {rad} rad', '{rad} × {half} ÷ π = {a}°'] };
}

/* ---------- Exact values ---------- */

function values(dice, level) {
  const inDegrees = level < 2 && dice() < 0.5, names = level === 3 ? pick(dice, [['sec', 'cot'], ['csc', 'cot'], ['sec', 'csc'], ['tan', 'csc'], ['tan', 'sec']]) : level === 2 ? ['sin', 'cos', 'tan'] : pick(dice, [['sin', 'cos'], ['sin', 'tan'], ['cos', 'tan']]);
  const n = until(() => (level === 0 ? pick(dice, KNOWN.slice(0, 5)) : level === 1 ? pick(dice, KNOWN.slice(5)) : pick(dice, KNOWN) + pick(dice, [-FULL, 0, FULL])), n => names.every(name => isDefined(FUNCTIONS[name](radians(n)))) && (level < 2 || (n < 0 || n > 6)));
  const fields = names.map((name, i) => {
    const answer = FUNCTIONS[name](radians(n)), sizes = { sin: [0, 1 / 2, Math.SQRT2 / 2, Math.sqrt(3) / 2, 1], tan: [0, Math.sqrt(3) / 3, 1, Math.sqrt(3)], sec: [1, 2 * Math.sqrt(3) / 3, Math.SQRT2, 2] };
    const pool = sizes[{ cos: 'sin', cot: 'tan', csc: 'sec' }[name] ?? name].flatMap(size => (level && size ? [-size, size] : [size]));
    // The right value, its opposite, and a few others
    const chosen = level === 0 ? pool : [answer, ...(near(answer, 0) ? [] : [-answer]), ...pool.filter(value => !near(value, answer) && !near(value, -answer)).map(value => [dice(), value]).sort((a, b) => a[0] - b[0]).map(([, value]) => value)].slice(0, 4);
    return { id: 'v' + (i + 1), name: `${name} α`, answer: quote(exactText(answer)), options: [...new Set(chosen.sort((a, b) => a - b).map(value => quote(exactText(value))))] };
  });
  const base = turned(n, FULL), sharp = [base, 12 - base, base - 12, 24 - base][Math.floor(base / 6)], first = turned(sharp, FULL);
  return { type: level === 3 ? 'exactMore' : 'exact', kind: 'choice', values: { a: quote(angleText(n, inDegrees)), names: quote(names.join()) }, extra: { n }, fields,
    solution: [...(n === first ? [] : [`${angleText(n, inDegrees)} → ${angleText(first, inDegrees)}`]), names.map((name, i) => `${name} α = ${fields[i].answer.slice(1)}`).join(', ')], explain: 'cosineAcross' };
}

/* ---------- Related angles ---------- */

const QUADRANTS = ['first', 'second', 'third', 'fourth'];

function related(dice, level) {
  if (level === 0) {
    const { name, a } = until(() => ({ name: pick(dice, ['sin', 'cos', 'tan']), a: between(dice, 5, 355, 5) }), ({ a }) => a % 90 !== 0);
    const b = { sin: turned(180 - a, 360), cos: 360 - a, tan: turned(180 + a, 360) }[name];
    return { type: 'sameValue', kind: 'step', values: { fn: quote(name), a }, extra: { which: ['sin', 'cos', 'tan'].indexOf(name) }, fields: [{ id: 'b', name: 'β', unit: '°', answer: b, low: 0, high: 355, step: 5, start: 0 }],
      solution: [{ sin: `β = 180° − ${a}°${a > 180 ? ' + 360°' : ''} = ${b}°`, cos: `β = 360° − ${a}° = ${b}°`, tan: `β = 180° + ${a}°${a >= 180 ? ' − 360°' : ''} = ${b}°` }[name]], explain: { sin: 'mirrorSine', cos: 'mirrorCosine', tan: 'mirrorTangent' }[name] };
  }
  if (level === 1 || (level === 2 && dice() < 0.5)) {
    // The other angle has the same or the opposite value, or in level 2 the cosine instead of the sine
    const made = until(() => {
      const f = pick(dice, level === 1 ? ['sin', 'cos', 'tan'] : ['sin', 'cos']), g = level === 1 ? f : f === 'sin' ? 'cos' : 'sin', sign = pick(dice, [1, -1]), a = between(dice, 5, 175, 5), quadrant = Math.floor(dice() * 4);
      const b = Array.from({ length: 17 }, (_, i) => quadrant * 90 + 5 * (i + 1)).find(b => near(FUNCTIONS[f](degrees(b)), sign * FUNCTIONS[g](degrees(a))));
      return { f, g, sign, a, b, quadrant };
    }, ({ a, b }) => a % 90 !== 0 && b !== undefined && b !== a);
    const { f, g, sign, a, b, quadrant } = made;
    return { type: 'inQuadrant', kind: 'step', values: { e: quote(`${f} β = ${sign < 0 ? '−' : ''}${g} ${a}°`), quadrant: QUADRANTS[quadrant] }, extra: { a, size: round(FUNCTIONS[f](degrees(b)), 3) }, fields: [{ id: 'b', name: 'β', unit: '°', answer: b, low: 0, high: 355, step: 5, start: 0 }],
      ...(level === 2 && { hint: 'cofunctionHint' }), solution: [`${f} β = ${sign < 0 ? '−' : ''}${g} ${a}° = {size}`, `β = ${b}°`] };
  }
  // Write sin(3π/2 − α) as one function of α
  const f = pick(dice, level === 2 ? ['sin', 'cos'] : ['sin', 'cos', 'tan', 'cot']), other = { sin: 'cos', cos: 'sin', tan: 'cot', cot: 'tan' }[f];
  const k = level === 2 ? pick(dice, [-2, -1, 1, 2, 3, 4]) : until(() => between(dice, -9, 9), k => Math.abs(k) > 1), s = pick(dice, [1, -1]), at = 0.4, value = FUNCTIONS[f](k * Math.PI / 2 + s * at);
  const options = [[f, 1], [f, -1], [other, 1], [other, -1]], right = options.find(([name, sign]) => near(sign * FUNCTIONS[name](at), value));
  const words = ([name, sign]) => quote(`${sign < 0 ? '−' : ''}${name} α`);
  return { type: 'simplify', kind: 'choice', values: { e: quote(`${f}(${piText(k * 6)} ${s < 0 ? '−' : '+'} α)`) }, extra: { k, s, cosine: Number(f === 'cos') }, fields: [{ id: 'short', answer: words(right), options: options.map(words) }],
    solution: [...(k < 0 || k > 3 ? [`${piText(k * 6)} → ${piText(turned(k, 4) * 6)}`] : []), `${f}(${piText(turned(k, 4) * 6)} ${s < 0 ? '−' : '+'} α) = ${words(right).slice(1)}`], explain: k % 2 ? 'halfTurnChanges' : 'fullTurnKeeps' };
}

/* ---------- Equations ---------- */

const solutionsOf = (f, high = FULL - 1) => Array.from({ length: high + 1 }, (_, n) => n).filter(n => near(f(radians(n)), 0));

function solve(dice, level) {
  const kind = 'step', exact = { sin: [0, 1 / 2, Math.SQRT2 / 2, Math.sqrt(3) / 2], tan: [0, Math.sqrt(3) / 3, 1, Math.sqrt(3)] };
  const make = (words, found, inDegrees, more, high = FULL) => ({ type: 'equation', kind, values: { e: quote(words), range: quote(inDegrees ? '[0°, 360°[' : `[0, ${piText(high)}[`) },
    fields: found.map((n, i) => angleField('x' + (i + 1), 'x' + '₁₂₃₄'[i], n, inDegrees, 0, high - 1, Math.floor((i + 0.5) * high / found.length))), ...more });
  const named = (found, inDegrees) => found.map((n, i) => `x${'₁₂₃₄'[i]} = ${angleText(n, inDegrees)}`).join(', ');

  const f = pick(dice, ['sin', 'cos', 'tan']), size = pick(dice, exact[f === 'tan' ? 'tan' : 'sin']), value = size * pick(dice, [1, -1]) + 0, across = ['sin', 'cos', 'tan'].indexOf(f);
  const extra = { line: value, across }, hint = f + 'Hint';
  if (level === 0) {
    const found = solutionsOf(x => FUNCTIONS[f](x) - value);
    return make(`${f} x = ${exactText(value)}`, found, true, { extra, hint, solution: [named(found, true)] });
  }
  if (level === 1) {
    // First bring the sine on its own
    const found = solutionsOf(x => FUNCTIONS[f](x) - value), times = pick(dice, [1, 2, 3]), root = near(size, Math.SQRT2 / 2) ? '√2' : near(size, Math.sqrt(3) / 2) || near(size, Math.sqrt(3)) || near(size, Math.sqrt(3) / 3) ? '√3' : '';
    const front = times * (f === 'tan' ? (near(size, Math.sqrt(3) / 3) ? 3 : 1) : 2), back = size === 0 ? 0 : times * Math.sign(value), side = back === 0 ? '0' : (back < 0 ? '−' : '') + (Math.abs(back) === 1 && root ? '' : Math.abs(back)) + root;
    const left = `${front === 1 ? '' : front} ${f} x`.trim(), form = back === 0 ? 0 : Math.floor(dice() * 3), d = between(dice, 1, 9);
    const words = form === 0 ? `${left} = ${side}` : form === 1 ? `${left} ${back < 0 ? '+' : '−'} ${side.replace('−', '')} = 0` : root ? `${left} ${back < 0 ? '+' : '−'} ${side.replace('−', '')} = 0` : `${left} + ${d} = ${exactNumber(d + back)}`;
    return make(words, found, false, { extra, hint, solution: [`${f} x = ${exactText(value)}`, named(found, false)] });
  }
  if (level === 2) {
    if (dice() < 0.5) {
      // sin 2x: twice as fast, so look for 2x in a whole turn
      const found = solutionsOf(x => FUNCTIONS[f](2 * x) - value, 11);
      if (found.length !== 2 || near(size, Math.SQRT2 / 2)) return solve(dice, level);
      return make(`${f} 2x = ${exactText(value)}`, found, false, { hint: 'doubleHint', solution: [found.map(n => `2x = ${angleText(2 * n)}`).join(' ∨ '), named(found, false)] }, 12);
    }
    const c = pick(dice, [2, 3, 4, 6, 8, -2, -3, -4, -6, -8]), found = solutionsOf(x => FUNCTIONS[f](x - radians(c)) - value);
    if (found.length !== 2) return solve(dice, level);
    return make(`${f}(x ${c < 0 ? '+' : '−'} ${piText(Math.abs(c))}) = ${exactText(value)}`, found, false, { hint: 'shiftHint', solution: [`x ${c < 0 ? '+' : '−'} ${piText(Math.abs(c))} = ${angleText(turned(found[0] - c, FULL))} ∨ ${angleText(turned(found[1] - c, FULL))}`, named(found, false)] });
  }
  // A quadratic equation in sin, cos or tan, or a double angle
  const s = between(dice, 0, 1);
  if (s === 0) {
    const g = pick(dice, ['sin', 'cos']), [r, t] = until(() => [pick(dice, [-1, -0.5, 0, 0.5, 1]), pick(dice, [-1, -0.5, 0, 0.5, 1])], ([r, t]) => r < t), a = 2 * (r % 1 && t % 1 ? 2 : r % 1 || t % 1 ? 1 : 0.5), numbers = fromZeros(a, [r, t]);
    const found = solutionsOf(x => (FUNCTIONS[g](x) - r) * (FUNCTIONS[g](x) - t));
    if (found.length > 4) return solve(dice, level);
    return make(`${polynomial(numbers, ['', ` ${g} x`, ` ${g}² x`]).replace(/^(−?) /, '$1')} = 0`, found, false, { hint: 'quadraticHint', solution: [`${g} x = ${exactNumber(r)} ∨ ${g} x = ${exactNumber(t)}`, named(found, false)] });
  }
  const [words, test, step] = pick(dice, [
    ['sin 2x = sin x', x => Math.sin(2 * x) - Math.sin(x), 'sin x · (2 cos x − 1) = 0'],
    ['sin 2x = cos x', x => Math.sin(2 * x) - Math.cos(x), 'cos x · (2 sin x − 1) = 0'],
    ['sin 2x + sin x = 0', x => Math.sin(2 * x) + Math.sin(x), 'sin x · (2 cos x + 1) = 0'],
    ['sin 2x + cos x = 0', x => Math.sin(2 * x) + Math.cos(x), 'cos x · (2 sin x + 1) = 0'],
    ['cos 2x = cos x', x => Math.cos(2 * x) - Math.cos(x), '2 cos² x − cos x − 1 = 0'],
    ['cos 2x = sin x', x => Math.cos(2 * x) - Math.sin(x), '2 sin² x + sin x − 1 = 0'],
    ['cos 2x + cos x = 0', x => Math.cos(2 * x) + Math.cos(x), '2 cos² x + cos x − 1 = 0'],
    ['cos 2x + sin x = 0', x => Math.cos(2 * x) + Math.sin(x), '2 sin² x − sin x − 1 = 0'],
    ['tan² x = 3', x => Math.tan(x) ** 2 - 3, 'tan x = √3 ∨ tan x = −√3'],
    ['tan² x = 1', x => Math.tan(x) ** 2 - 1, 'tan x = 1 ∨ tan x = −1'],
    ['3 tan² x = 1', x => 3 * Math.tan(x) ** 2 - 1, `tan² x = ${frac(1, 3)}`],
    ['4 sin² x = 3', x => 4 * Math.sin(x) ** 2 - 3, `sin² x = ${frac(3, 4)}`],
    ['4 cos² x = 1', x => 4 * Math.cos(x) ** 2 - 1, `cos² x = ${frac(1, 4)}`],
    ['2 sin² x = 1', x => 2 * Math.sin(x) ** 2 - 1, `sin² x = ${frac(1, 2)}`]
  ]), found = solutionsOf(test);
  return make(words, found, false, { hint: /2x/.test(words) ? 'doubleFormulaHint' : 'quadraticHint', solution: [step, named(found, false)] });
}

/* ---------- Formulas: from one value to another ---------- */

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
const reduced = (above, below) => { const by = divisor(above, below); return (above < 0 ? '−' : '') + (below / by === 1 ? Math.abs(above / by) : frac(Math.abs(above / by), below / by)); };

function formulas(dice, level) {
  const kind = 'choice';
  if (level === 3) {
    // Sums become products (Simpson)
    const [p, q] = until(() => [between(dice, 2, 9), between(dice, 1, 8)], ([p, q]) => p > q && (p - q) % 2 === 0), form = Math.floor(dice() * 4), a = (p + q) / 2, b = (p - q) / 2, x = n => (n === 1 ? 'x' : `${n}x`);
    const [f, sign, front, left, right] = [['sin', '+', '2', 'sin', 'cos'], ['sin', '−', '2', 'cos', 'sin'], ['cos', '+', '2', 'cos', 'cos'], ['cos', '−', '−2', 'sin', 'sin']][form];
    return { type: 'simpson', kind: 'step', values: { l: quote(`${f} ${x(p)} ${sign} ${f} ${x(q)}`), r: quote(`${front} ${left} ax · ${right} bx`) }, extra: { p, q, form }, fields: [{ id: 'a', name: 'a', answer: a, low: 0, high: 12, step: 1, start: 0 }, { id: 'b', name: 'b', answer: b, low: 0, high: 12, step: 1, start: 0 }],
      solution: [`a = ${frac(`${p} + ${q}`, 2)} = ${a}, b = ${frac(`${p} − ${q}`, 2)} = ${b}`, `${front} ${left} ${x(a)} · ${right} ${x(b)}`] };
  }
  if (level === 1 && dice() < 0.5) {
    // 75° = 45° + 30°
    const f = pick(dice, ['sin', 'cos']), n = until(() => 2 * between(dice, 0, 11) + 1, n => n % 3 !== 0), inDegrees = dice() < 0.5, value = FUNCTIONS[f](radians(n));
    const options = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [(a * Math.sqrt(6) + b * Math.SQRT2) / 4, quote(frac(`${a < 0 ? '−' : ''}√6 ${b < 0 ? '−' : '+'} √2`, 4))]), [u, v] = KNOWN.flatMap(u => KNOWN.map(v => [u, v])).find(([u, v]) => u + v === n && u % 3 === 0 && v % 2 === 0 && v % 6) ?? [n + 2, -2];
    return { type: 'exactSum', kind, values: { e: quote(`${f} ${angleText(n, inDegrees)}`) }, extra: { a: n * 15, b: 0 }, fields: [{ id: 'result', answer: options.find(([size]) => near(size, value))[1], options: options.map(([, words]) => words) }],
      solution: [`${angleText(n, inDegrees)} = ${angleText(u, inDegrees)} ${v < 0 ? '−' : '+'} ${angleText(Math.abs(v), inDegrees)}`, f === 'sin' ? 'sin(α + β) = sin α cos β + cos α sin β' : 'cos(α + β) = cos α cos β − sin α sin β', `${f} ${angleText(n, inDegrees)} = ${options.find(([size]) => near(size, value))[1].slice(1)}`] };
  }
  // An angle with whole numbers: sin α = 3/5 and cos α = ±4/5
  const angle = quadrant => { const [a, b, h] = pick(dice, TRIPLES), swap = dice() < 0.5; return { s: (swap ? b : a) * (quadrant > 1 ? -1 : 1), c: (swap ? a : b) * (quadrant === 1 || quadrant === 2 ? -1 : 1), h }; };
  const quadrant = level === 1 ? 0 : Math.floor(dice() * 4), { s, c, h } = angle(quadrant), gives = pick(dice, ['sin', 'cos']), given = gives === 'sin' ? s : c, unknown = gives === 'sin' ? c : s;
  const degreesOf = (s, c) => round(turned(Math.atan2(s, c) * 180 / Math.PI, 360), 3), other = gives === 'sin' ? 'cos' : 'sin';
  if (level === 0) {
    const wrong = h - Math.abs(given), right = reduced(unknown, h);
    return { type: 'pythagoras', kind, values: { v: quote(`${gives} α = ${reduced(given, h)}`), quadrant: QUADRANTS[quadrant], fn: quote(`${other} α`) }, extra: { a: degreesOf(s, c), b: 0 }, fields: [{ id: 'result', answer: quote(right), options: mixChoices(dice, right, [reduced(-unknown, h), reduced(wrong, h), reduced(-wrong, h)]) }],
      solution: ['sin² α + cos² α = 1', `${other}² α = 1 − ${frac(given * given, h * h)} = ${frac(unknown * unknown, h * h)}`, `${other} α = ${right}`], explain: 'signOfQuadrant' };
  }
  if (level === 1 || dice() < 0.5) {
    const f = pick(dice, level === 1 ? ['sin', 'cos'] : ['sin', 'cos', 'tan']), [above, below] = f === 'sin' ? [2 * s * c, h * h] : f === 'cos' ? [c * c - s * s, h * h] : [2 * s * c * Math.sign(c * c - s * s), Math.abs(c * c - s * s)];
    const right = reduced(above, below), twice = f === 'tan' ? reduced(2 * s * Math.sign(c), Math.abs(c)) : reduced(2 * (f === 'sin' ? s : c), h), wrong = [reduced(-above, below), twice, f === 'sin' ? reduced(s * c, h * h) : f === 'cos' ? reduced(2 * s * c, h * h) : reduced(s * Math.sign(c), Math.abs(c)), reduced(1, h)];
    return { type: 'doubleAngle', kind, values: { v: quote(`${gives} α = ${reduced(given, h)}`), quadrant: QUADRANTS[quadrant], fn: quote(`${f} 2α`) }, extra: { a: degreesOf(s, c), b: degreesOf(s, c) }, fields: [{ id: 'result', answer: quote(right), options: mixChoices(dice, right, wrong) }],
      solution: [`${other} α = ${reduced(unknown, h)}`, { sin: 'sin 2α = 2 sin α cos α', cos: 'cos 2α = cos² α − sin² α', tan: `tan 2α = ${frac('sin 2α', 'cos 2α')}` }[f] + ` = ${right}`] };
  }
  // The sine or cosine of a sum, both angles sharp
  const one = angle(0), two = until(() => angle(0), two => two.h !== one.h), f = pick(dice, ['sin', 'cos']), sign = pick(dice, [1, -1]), below = one.h * two.h;
  const sum = (f, sign) => (f === 'sin' ? one.s * two.c + sign * one.c * two.s : one.c * two.c - sign * one.s * two.s), right = reduced(sum(f, sign), below);
  if (sum(f, sign) === 0) return formulas(dice, level);
  return { type: 'sumFormula', kind, values: { v: quote(`sin α = ${reduced(one.s, one.h)}`), w: quote(`cos β = ${reduced(two.c, two.h)}`), fn: quote(`${f}(α ${sign < 0 ? '−' : '+'} β)`) }, extra: { a: degreesOf(one.s, one.c), b: sign * degreesOf(two.s, two.c) },
    fields: [{ id: 'result', answer: quote(right), options: mixChoices(dice, right, [reduced(sum(f, -sign), below), reduced(-sum(f, sign), below), reduced(sum(f === 'sin' ? 'cos' : 'sin', sign), below), reduced(1, below)]) }],
    solution: [`cos α = ${reduced(one.c, one.h)}, sin β = ${reduced(two.s, two.h)}`, `${f === 'sin' ? `sin α cos β ${sign < 0 ? '−' : '+'} cos α sin β` : `cos α cos β ${sign < 0 ? '+' : '−'} sin α sin β`} = ${right}`] };
}

const MAKERS = { turn, values, related, solve, formulas };
