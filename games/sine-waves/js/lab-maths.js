/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  lab-maths.js: what the maths games for school add to lab-drawing.js: writing formulas, and drawing graphs.
  This file is the same in every such game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". The looks of formulas are in lab-maths.css.

  Formulas are pieces of HTML. Everything between the tags is also right when the tags are taken out:
  a fraction then reads as 3/4. That is how formulas get into the pictures, see plain().
  Angles in radians are whole numbers of twelfths of π, so 10 is 5π/6. See piText() in lab-drawing.js.
*/

/* ---------- Writing formulas ---------- */

// The tags have no quotes, because lab-screen.js puts choices in an attribute
const frac = (above, below) => `<span class=frac><span>${above}</span><i>/</i><span>${below}</span></span>`;
const rootOf = inside => `<span class=root>√<span>${inside}</span></span>`;
// A formula as plain words. A sum above or below the line of a fraction gets brackets: (√6 − √2)/4.
const plain = formula => formula.replace(/<span>([^<>]* [−+] [^<>]*)<\/span>/g, '($1)').replace(/<.*?>/g, '');

const divisor = (a, b) => (b ? divisor(b, a % b) : Math.abs(a));

// A number as an exact fraction: −1.5 becomes −3/2. Works for halves, thirds and quarters.
function exactNumber(number) {
  const below = [1, 2, 3, 4].find(below => isMultiple(number * below, 1)), above = Math.round(Math.abs(number * below));
  return (number < 0 ? '−' : '') + (below === 1 ? above : frac(above, below));
}

// Adds up terms: sumOfTerms([[2, 'x²'], [-1, 'x'], [3, '']]) gives 2x² − x + 3
function sumOfTerms(terms) {
  const parts = terms.filter(([times]) => times !== 0).map(([times, letters], i) => {
    const size = Math.abs(times), sign = times < 0 ? '−' : '+';
    return (i ? ` ${sign} ` : times < 0 ? '−' : '') + (size === 1 && letters ? '' : exactNumber(size)) + letters;
  });
  return parts.join('') || '0';
}
const POWERS = ['', 'x', 'x²', 'x³', 'x⁴'];
// polynomial([1, 0, -4]) gives x² − 4. The highest power comes first.
const polynomial = (numbers, powers = POWERS) => sumOfTerms(numbers.map((times, i) => [times, powers[numbers.length - 1 - i]]));
// x − 3, and with brackets when that is needed
const minusText = (number, letter = 'x') => sumOfTerms([[1, letter], [-number, '']]);
const bracket = (number, letter = 'x') => (number === 0 ? letter : `(${minusText(number, letter)})`);

// The product of two rows of numbers, as in (x − 2)(x + 3): multiply([1, -2], [1, 3]) gives [1, 1, -6]
function multiply(first, second) {
  const product = Array(first.length + second.length - 1).fill(0);
  first.forEach((a, i) => second.forEach((b, j) => { product[i + j] += a * b; }));
  return product;
}
const fromZeros = (times, zeros) => zeros.reduce((made, zero) => multiply(made, [1, -zero]), [times]);
const valueAt = (numbers, x) => numbers.reduce((sum, number) => sum * x + number, 0);

/* ---------- Exact sines, cosines and tangents ---------- */

const EXACT = [
  [0, '0'], [1 / 2, frac(1, 2)], [Math.SQRT2 / 2, frac('√2', 2)], [Math.sqrt(3) / 2, frac('√3', 2)], [1, '1'],
  [Math.sqrt(3) / 3, frac('√3', 3)], [Math.sqrt(3), '√3'], [2, '2'], [Math.SQRT2, '√2'], [2 * Math.sqrt(3) / 3, frac('2√3', 3)]
];
function exactText(value) {
  const found = EXACT.find(([size]) => Math.abs(size - Math.abs(value)) < 1e-9);
  return (value < -1e-9 ? '−' : '') + found[1];
}
const radians = twelfths => twelfths * Math.PI / 12;
// An angle in twelfths of π, written in degrees or in radians
const angleText = (twelfths, inDegrees) => (inDegrees ? `${twelfths < 0 ? '−' : ''}${Math.abs(twelfths * 15)}°` : piText(twelfths));
const turned = (angle, full) => ((angle % full) + full) % full;            // back to the first turn

/* ---------- Choices ---------- */

const quote = formula => '=' + formula;                                    // see lab-game.js
// Puts the right answer between wrong ones, in an order of its own. Leaves out what is there already.
function mixChoices(dice, answer, wrong, count = 4) {
  const choices = [...new Set([answer, ...wrong])].slice(0, count), mixed = [];
  while (choices.length) mixed.push(...choices.splice(Math.floor(dice() * choices.length), 1));
  return mixed.map(quote);
}
// ]−2, 3[ as it is written at school here
const interval = (low, high, closedLow, closedHigh) => `${closedLow ? '[' : ']'}${low === null ? '−∞' : exactNumber(low)}, ${high === null ? '+∞' : exactNumber(high)}${closedHigh ? ']' : '['}`;

/* ---------- Right, but in another order ---------- */

const sameButMixed = (exercise, setting) => {
  const sorted = numbers => [...numbers].sort((a, b) => a - b).join();
  return !isRight(exercise, setting) && sorted(exercise.fields.map(({ answer }) => answer)) === sorted(exercise.fields.map(({ id }) => setting[id]));
};

/* ---------- Graphs ----------
   makePlane() gives a piece of the plane with its axes. X and Y go from numbers to places in the picture, and
   fromX and fromY go back. `pi` says that x counts in twelfths of π. `bare` leaves out the numbers along the y axis. */

function makePlane({ xLow = -9, xHigh = 9, yLow = -6, yHigh = 6, left = 3, right = 117, top = 3, bottom = 77, pi = false, bare = false, every = 2 } = {}) {
  const X = x => round(left + (right - left) * (x - xLow) / (xHigh - xLow), 3), Y = y => round(bottom - (bottom - top) * (y - yLow) / (yHigh - yLow), 3);
  const axisX = clamp(X(0), left, right), axisY = clamp(Y(0), top, bottom), lines = [], words = [];
  const upStep = [1, 2, 5, 10, 20, 50, 100].find(step => (yHigh - yLow) / step <= 16) ?? 200, step = pi ? 6 : every;
  for (let x = Math.ceil(xLow / (pi ? 6 : 1)) * (pi ? 6 : 1); x <= xHigh; x += pi ? 6 : 1) {
    lines.push(`M${X(x)} ${top}V${bottom}`);
    if (x !== 0 && x % step === 0 && X(x) > left + 3 && X(x) < right - 3) words.push(text(X(x), Math.min(axisY + 5, bottom + 4), pi ? piText(x) : showNumber(x), 'tiny'));
  }
  for (let y = Math.ceil(yLow / upStep) * upStep; !bare && y <= yHigh; y += upStep) {
    lines.push(`M${left} ${Y(y)}H${right}`);
    if (y !== 0 && (y / upStep) % 2 === 0 && Y(y) > top + 2 && Y(y) < bottom - 2) words.push(text(axisX - 1.5, Y(y) + 1.5, showNumber(y), 'end tiny'));
  }
  const inside = drawing => `<clipPath id="inside"><rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}"/></clipPath><g clip-path="url(#inside)">${drawing}</g>`;
  // The graph of f, up to a part of the width. It is cut where f does not exist or jumps.
  function curve(f, kind = 'curve', until = 1, from = xLow, to = xHigh) {
    const count = 240, low = top - 60, high = bottom + 60, path = [];
    let before = null;
    for (let i = 0; i <= count * until + 1e-9; i++) {
      const x = from + (to - from) * i / count, value = f(x);
      if (!Number.isFinite(value)) { before = null; continue; }
      const y = clamp(Y(value), low, high), jumps = before !== null && Math.abs(y - before) > (high - low) * 0.6;
      path.push(`${before === null || jumps ? 'M' : 'L'}${X(x)} ${y}`);
      before = y;
    }
    return shape(path.join('') || 'M0 0', kind);
  }
  return {
    X, Y, inside, curve, left, right, top, bottom,
    fromX: place => xLow + (xHigh - xLow) * (place - left) / (right - left),
    fromY: place => yLow + (yHigh - yLow) * (bottom - place) / (bottom - top),
    axes: shape(lines.join(''), 'grid') + shape(`M${left} ${axisY}H${right}M${right - 2} ${axisY - 1.5}l2 1.500l-2 1.500M${axisX} ${bottom}V${top}M${axisX - 1.5} ${top + 2}l1.500 -2l1.500 2`, 'axis') + words.join(''),
    dot: (x, y, r = 1.6, kind = 'point') => circle(X(x), clamp(Y(y), top - 9, bottom + 9), r, kind)
  };
}

// A star in the picture. `state` is '', 'good' or 'bad'.
function star(x, y, state = '', size = 3.4) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const far = i % 2 ? size * 0.45 : size, angle = degrees(i * 36 - 90);
    return `${round(x + far * Math.cos(angle), 2)} ${round(y + far * Math.sin(angle), 2)}`;
  });
  return shape(`M${points.join('L')}Z`, 'star ' + state);
}

// The number of the handle that is closest to a finger
const closest = (places, wanted) => places.reduce((best, place, i) => (Math.abs(place - wanted) < Math.abs(places[best] - wanted) ? i : best), 0);
// Answers with a finger on the x axis: every field is a place on it
const touchAlongX = planeOf => ({
  grab: (exercise, setting, x) => exercise.fields[closest(exercise.fields.map(({ id }) => planeOf(exercise).X(setting[id])), x)].id,
  drag: (exercise, setting, id, x) => planeOf(exercise).fromX(x)
});
// The handles of those fields. After a test they show whether each one is right.
const handlesAlongX = (plane, { fields }, setting, { selected, tested }, y = 0) => fields.map(field => {
  const state = !tested ? '' : isFieldRight(field, setting[field.id]) ? ' good' : ' bad';
  return plane.dot(setting[field.id], y, selected === field.id ? 3 : 2.4, `handle${selected === field.id ? ' chosen' : ''}${state}`);
}).join('');
