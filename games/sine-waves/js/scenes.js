/*
  Catch the wave, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js,
  lab-maths.js and lab-screen.js. In a test a boat sails along your wave.
*/

const TOPIC_ICONS = {
  shape: '<path d="M2 12c3-12 7-12 10 0s7 12 10 0"/>',
  read: '<path d="M2 14c3-10 6-10 9 0s6 10 9 0M4 4h7M4 2.500v3M11 2.500v3"/>',
  others: '<path d="M4 21C9 14 10 10 11 2M13 22c1-8 2-12 8-19"/>',
  tide: '<path d="M2 16c2-3 4-3 6 0s4 3 6 0 4-3 6 0M6 11h11l-2 3H8zM11 11V3l5 5"/>'
};
const TEST_TIMES = { waveHeight: 3400, waveSpeed: 3400, waveShift: 3400, harmony: 3400 };
const TOUCH = {};
// The same wave, but moved a whole period
const missOf = (exercise, setting) => (exercise.type === 'waveShift' && setting.b === exercise.fields[1].answer && exercise.fields.every(({ id, answer }) => id === 'c' || setting[id] === answer) && setting.c !== exercise.fields[2].answer &&
  isMultiple((setting.c - exercise.fields[2].answer) / exercise.extra.wide, 1) ? 'smallerShift' : null);

const WAVE_PLANE = makePlane({ xLow: 0, xHigh: 36, yLow: -6.5, yHigh: 6.5, pi: true, left: 7 });
const LONG_PLANE = makePlane({ xLow: 0, xHigh: 48, yLow: -9.5, yHigh: 9.5, pi: true, left: 7 });

// A small boat on the wave, leaning with the slope
function boat(plane, f, p) {
  const at = plane.left + (plane.right - plane.left) * p, x = plane.fromX(at), y = plane.Y(f(x)), slope = (plane.Y(f(x + 0.1)) - plane.Y(f(x - 0.1))) / (plane.X(x + 0.1) - plane.X(x - 0.1));
  return Number.isFinite(y) && Math.abs(y) < 200 ? group(`translate(${at} ${y}) rotate(${clamp(Math.atan(slope) * 180 / Math.PI, -50, 50)})`, shape('M-5 -2.500H5L3 0.800H-3Z', 'boat') + shape('M0 -3V-10L5 -4Z', 'sail')) : '';
}

/* ---------- Make the wave ---------- */

const WAVES = {
  waveHeight: ({ a, d }) => x => a * Math.sin(radians(x)) + d,
  waveSpeed: ({ a, b, d }) => x => a * Math.sin(b * radians(x)) + d,
  waveShift: ({ a, b, c, d }) => x => a * Math.sin(b * radians(x - c)) + d,
  harmony: ({ a, b, c }) => x => a * Math.sin(radians(x)) + b * Math.sin(2 * radians(x)) + c * Math.sin(3 * radians(x))
};
for (const type in WAVES) {
  SCENES[type] = (exercise, setting, p) => {
    const plane = WAVE_PLANE, right = WAVES[type](rightAnswer(exercise)), mine = WAVES[type](setting);
    return plane.axes + plane.inside(plane.curve(right, 'curve') + plane.curve(mine, `curve asked${p > 0 ? '' : ' faint'}`)) + (p > 0 ? boat(plane, mine, p) : '');
  };
}

/* ---------- Read the formula ---------- */

const readWave = ({ extra: { a, b, c, d } }) => x => a * Math.sin(b * radians(x - c)) + d;
const levelLine = (plane, y, kind = 'dashed asked') => line(plane.left, plane.Y(y), plane.right, plane.Y(y), kind);
const wallLine = (plane, x, kind = 'dashed asked') => line(plane.X(x), plane.top, plane.X(x), plane.bottom, kind);

SCENES.readHeights = SCENES.readPeriod = SCENES.readTop = (exercise, setting, p) => {
  const plane = LONG_PLANE, f = readWave(exercise), { m, n, t, x = 0 } = setting;
  return plane.axes + plane.inside(p > 0 ? plane.curve(f, 'curve', p) : '') + levelLine(plane, m) + (n === undefined ? '' : levelLine(plane, n)) +
    (t === undefined ? '' : size(plane.X(x), plane.X(Math.min(48, x + t)), plane.Y(-8.4), `T = ${piText(t)}`, true)) + (exercise.type === 'readTop' ? plane.dot(x, m, 2.4, 'handle' + (p < 1 ? '' : isFieldRight(exercise.fields[1], x) && isFieldRight(exercise.fields[2], m) ? ' good' : ' bad')) : '') + (p > 0 && p < 1 ? boat(plane, f, p) : '');
};
SCENES.readBack = (exercise, setting, p) => {
  const plane = LONG_PLANE, { a, b, c, d } = setting, right = readWave(exercise), mine = readWave({ extra: { a, b, c, d } }), wide = FULL / exercise.extra.b, top = turned(exercise.extra.c + wide / 4, wide), next = top + wide / 2;
  const mark = x => star(plane.X(x), plane.Y(right(x)), p > 0 && plane.X(x) <= plane.left + 110 * p ? (Math.abs(mine(x) - right(x)) < 1e-6 ? 'good' : 'bad') : '');
  return plane.axes + plane.inside(p > 0 ? plane.curve(mine, 'curve asked', p) : '') + mark(top) + mark(next) + (p > 0 && p < 1 ? boat(plane, mine, p) : '');
};

/* ---------- Cosine, tangent and the inverse functions ---------- */

const THREE = [Math.sin, Math.cos, Math.tan];
SCENES.whichGraph = (exercise, setting, p) => {
  const plane = makePlane({ xLow: -12, xHigh: 24, yLow: -4.5, yHigh: 4.5, pi: true }), { f, k, d } = exercise.extra, mine = ['=sin x', '=cos x', '=tan x'].indexOf(setting.f);
  return plane.axes + plane.inside(plane.curve(x => k * THREE[f](radians(x)) + d, 'curve') + (p > 0 && mine >= 0 ? plane.curve(x => (setting.k ?? 1) * THREE[mine](radians(x)) + (setting.d ?? 0), 'curve asked', p) : ''));
};
SCENES.tangent = SCENES.tangentShift = (exercise, setting, p) => {
  const plane = makePlane({ xLow: 0, xHigh: 36, yLow: -6.5, yHigh: 6.5, pi: true, left: 7 }), { a, b, c, d } = exercise.extra, { v, t, z } = setting, state = id => (p < 1 ? '' : isFieldRight(exercise.fields.find(field => field.id === id), setting[id]) ? ' good' : ' bad');
  // From the first asymptote to the next ones, as far as the period goes
  const walls = t > 0 ? Array.from({ length: 24 }, (_, i) => v + i * t).filter(x => x <= 36) : [v];
  return plane.axes + plane.inside((p > 0 ? plane.curve(x => a * Math.tan(b * radians(x - c)) + d, 'curve', p) : '') + walls.map(x => wallLine(plane, x)).join('')) + plane.dot(v, -5.5, 2.4, 'handle' + state('v')) + (z === undefined ? '' : plane.dot(z, 0, 2.4, 'handle' + state('z')));
};
// The curve of arcsin, arccos or arctan: the answer is the height above the given number
SCENES.arc = (exercise, setting, p) => {
  const { f, value } = exercise.extra, wide = f === 2 ? 3 : 1.6, plane = makePlane({ xLow: -wide, xHigh: wide, yLow: -13.5, yHigh: 13.5, bare: true, every: 1, left: 3 }), inverse = [Math.asin, Math.acos, Math.atan][f];
  return plane.axes + [-12, -6, 6, 12].map(n => text(plane.X(0) - 1.5, plane.Y(n) + 1.5, piText(n), 'end tiny') + line(plane.left, plane.Y(n), plane.right, plane.Y(n), 'grid')).join('') + plane.inside(p > 0 ? plane.curve(x => inverse(x) * 12 / Math.PI, 'curve', p) : '') +
    line(plane.X(value), plane.top, plane.X(value), plane.bottom, 'dashed') + plane.dot(value, setting.y, 2.6, 'handle' + (p < 1 ? '' : isRight(exercise, setting) ? ' good' : ' bad'));
};

// Heights and places along x can be set with a finger too
TOUCH.arc = { grab: () => 'y', drag: (exercise, setting, id, x, y) => makePlane({ yLow: -13.5, yHigh: 13.5 }).fromY(y) };
TOUCH.readHeights = { grab: (exercise, setting, x, y) => ['m', 'n'][closest([setting.m, setting.n].map(LONG_PLANE.Y), y)], drag: (exercise, setting, id, x, y) => LONG_PLANE.fromY(y) };
TOUCH.readTop = { grab: () => 'x', drag: (exercise, setting, id, x, y) => ({ m: LONG_PLANE.fromY(y), x: LONG_PLANE.fromX(x) }) };
TOUCH.tangent = { grab: () => 'v', drag: (exercise, setting, id, x) => WAVE_PLANE.fromX(x) };
TOUCH.tangentShift = { grab: (exercise, setting, x, y) => (y > 55 ? 'v' : 'z'), drag: (exercise, setting, id, x) => WAVE_PLANE.fromX(x) };

/* ---------- The tide ---------- */

function tideScene(exercise, setting, p) {
  const { type, values } = exercise, right = rightAnswer(exercise), a = values.a ?? right.a, d = values.d ?? right.d, T = values.T ?? right.T, model = type === 'tideModel', start = model ? values.p - T / 4 : 0, last = type === 'tideHeight' ? 24 : model ? 2 * T : T * 1.1;
  const h = t => d + a * Math.sin(2 * Math.PI * (t - start) / T), plane = makePlane({ xLow: 0, xHigh: last, yLow: 0, yHigh: d + a + 1.5, left: 48, right: 117, top: 6, bottom: 70, every: type === 'tideHeight' || model ? 6 : 3 }), now = p * last, { X, Y } = plane;
  const level = Y(h(now)), parts = [];
  if (type === 'tideHeight') { const off = setting.h === undefined ? null : clamp(setting.h, 0, d + a + 1); parts.push(wallLine(plane, values.t, 'dashed')); if (off !== null) parts.push(plane.dot(values.t, off, 2.4, 'handle' + (p < 1 ? '' : isRight(exercise, setting) ? ' good' : ' bad'))); }
  if (model) {
    parts.push(plane.dot(values.p, values.H, 2), plane.dot(values.q, values.L, 2));
    if (p > 0) { const [ma, md, mT] = ['a', 'd', 'T'].map(id => setting[id]); if (mT > 0.5) parts.push(plane.inside(plane.curve(t => md + ma * Math.cos(2 * Math.PI * (t - values.p) / mT), 'curve asked', p))); }
  }
  if (values.H && !model) {
    parts.push(line(plane.left, Y(values.H), plane.right, Y(values.H), 'dashed'));
    const from = type === 'tideWhen' ? setting.t : exercise.extra.first, mark = t => line(X(Math.min(t, last)), plane.top, X(Math.min(t, last)), plane.bottom, 'dashed asked');
    if (setting.t !== undefined) parts.push(mark(from), type === 'tideLong' ? mark(from + setting.t) : '');
  }
  // On the left the quay, where the boat goes up and down
  return rect(3, level, 40, 80 - level, 'water', 0) + rect(36, Y(d + a + 0.8), 7, 80 - Y(d + a + 0.8), 'pillar') + shape(`M9 ${level - 4}H29L25 ${level + 2}H13Z`, 'boat') + shape(`M18 ${level - 5}V${level - 17}L27 ${level - 7}Z`, 'sail') +
    plane.axes + text(plane.left - 1, 5, 'm', 'tiny') + text(117, 78, 'h', 'tiny') + plane.inside(p > 0 ? plane.curve(h, 'curve', p) : '') + parts.join('') + (p > 0 ? plane.dot(now, h(now), 1.8, 'ball') : '');
}
for (const type of ['tideHeight', 'tideModel', 'tideWhen', 'tideLong']) SCENES[type] = tideScene;
