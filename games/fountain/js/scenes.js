/*
  The fountain, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js,
  lab-maths.js and lab-screen.js. In a test the graph is drawn from left to right, like a jet of water.
*/

const TOPIC_ICONS = {
  jet: '<path d="M3 21C5 1 15 1 18 21M2 21h20"/><circle cx="10.500" cy="6" r="2"/>',
  roots: '<path d="M2 14h20M4 5c4 18 12 18 16 0"/><circle cx="6.800" cy="14" r="1.500"/><circle cx="17.200" cy="14" r="1.500"/>',
  tops: '<path d="M4 20C7 1 17 1 20 20M12 3v18"/><circle cx="12" cy="5.700" r="1.500"/>',
  cross: '<path d="M3 4c4 20 12 20 16 0M2 16L22 6"/>'
};
const TEST_TIMES = { fence: 2600 };
const TOUCH = {};
const missOf = (exercise, setting) => (exercise.fields[0].id === 'x1' && sameButMixed(exercise, setting) ? 'mixedUp' : null);

// A drop at the front of the jet
const drop = (plane, f, p) => {
  const x = plane.fromX(plane.left + (plane.right - plane.left) * p), y = f(x);
  return p > 0 && p < 1 && Number.isFinite(y) && Math.abs(plane.Y(y)) < 200 ? circle(plane.X(x), plane.Y(y), 2, 'drop') : '';
};

/* ---------- Through the rings ---------- */

const JET_PLANE = makePlane({ xLow: -9.5, xHigh: 9.5, yLow: -8, yHigh: 8 });
const JETS = {
  jetTop: ({ extra: { a } }, { p, q }) => x => a * (x - p) ** 2 + q,
  jetShape: (exercise, { a, p, q }) => x => a * (x - p) ** 2 + q,
  jetZeros: (exercise, { a, x1, x2 }) => x => a * (x - x1) * (x - x2),
  jetThree: (exercise, { a, b, c }) => x => a * x * x + b * x + c
};
function jetScene(exercise, setting, p, { selected, tested }) {
  const { values, type } = exercise, f = JETS[type](exercise, setting), plane = JET_PLANE, { X, Y } = plane;
  const rings = [0, 1, 2].filter(i => values['u' + i] !== undefined).map(i => {
    const x = values['u' + i], y = values['v' + i], passed = p > 0 && X(x) <= plane.left + (plane.right - plane.left) * p;
    return circle(X(x), Y(y), 3, 'hoop' + (!passed ? '' : Math.abs(f(x) - y) < 1e-6 ? ' good' : ' bad'));
  }).join('');
  const hasTop = 'p' in setting, handles = hasTop ? plane.dot(setting.p, setting.q, 2.6, 'handle') : 'x1' in setting ? handlesAlongX(plane, exercise, setting, { selected, tested }) .replace(/^<circle.*?\/>/, '') : '';
  return plane.axes + plane.inside(p > 0 ? plane.curve(f, 'curve water-jet', p) + drop(plane, f, p) : '') + rings + (p > 0 && p < 1 ? '' : handles);
}
for (const type in JETS) SCENES[type] = jetScene;
for (const type of ['jetTop', 'jetShape']) TOUCH[type] = { grab: () => 'p', drag: (exercise, setting, id, x, y) => ({ q: JET_PLANE.fromY(y), p: JET_PLANE.fromX(x) }) };
TOUCH.jetZeros = {
  grab: (exercise, setting, x) => ['x1', 'x2'][closest([setting.x1, setting.x2].map(JET_PLANE.X), x)],
  drag: (exercise, setting, id, x) => JET_PLANE.fromX(x)
};

/* ---------- Zeros and crossings ----------
   Only the x axis is to scale: the height is made to fit. The graph stays hidden until the test. */

// The lowest and highest value that must be in the picture, with some air around it
function fitted(values) {
  const low = Math.min(0, ...values), high = Math.max(0, ...values), air = (high - low) * 0.25 || 2;
  return makePlane({ xLow: -9.5, xHigh: 9.5, yLow: low - air, yHigh: high + air, bare: true });
}
const quadratic = (a, b, c) => x => a * x * x + b * x + c;

function solvePlane({ type, extra: { a, b, c }, fields }) {
  const f = x => quadratic(a, b, c)(type === 'solveFour' ? x * x : x), middle = type === 'solveFour' ? Math.sqrt(-b / (2 * a)) : -b / (2 * a);
  const plane = fitted([f(middle), type === 'solveFour' ? f(0) : -f(middle) / 2]);
  return { ...plane, f };
}
function solveScene(exercise, setting, p, look) {
  const plane = solvePlane(exercise);
  const names = p === 1 ? exercise.fields.map(({ answer }) => plane.dot(answer, 0, 1.2)).join('') : '';
  return plane.axes + plane.inside(p > 0 ? plane.curve(plane.f, 'curve', p) + drop(plane, plane.f, p) : '') + handlesAlongX(plane, exercise, setting, { ...look, tested: p === 1 }) + names;
}
SCENES.solve = SCENES.solveFour = solveScene;
TOUCH.solve = TOUCH.solveFour = touchAlongX(solvePlane);

function cutPlane({ extra: { a, b, c, d, e, h }, fields }) {
  const f = quadratic(a, b, c), g = quadratic(d, e, h), places = fields.map(({ answer }) => answer);
  const tops = [[a, b, f], [d, e, g]].filter(([a, b]) => a && Math.abs(b / (2 * a)) <= 9).map(([a, b, f]) => f(-b / (2 * a)));
  return { ...fitted([...places.map(f), ...tops]), f, g };
}
SCENES.cut = (exercise, setting, p, look) => {
  const plane = cutPlane(exercise), { f, g, X, Y } = plane;
  return plane.axes + plane.inside(p > 0 ? plane.curve(f, 'curve', p) + plane.curve(g, 'curve other', p) : '') +
    exercise.fields.map(({ id }) => line(X(setting[id]), plane.top, X(setting[id]), plane.bottom, 'dashed asked')).join('') + handlesAlongX(plane, exercise, setting, { ...look, tested: p === 1 }) +
    (p === 1 ? exercise.fields.map(({ answer }) => plane.dot(answer, f(answer), 1.8)).join('') : '');
};
TOUCH.cut = touchAlongX(cutPlane);

function touchPlane({ extra: { a, b, c, m }, fields: [{ answer }] }) {
  const f = quadratic(a, b, c), at = (m - b) / (2 * a);
  return { ...makePlane({ xLow: -9.5, xHigh: 9.5, yLow: Math.min(answer, f(at), f(-b / (2 * a)), 0) - 6, yHigh: Math.max(answer, f(at), f(-b / (2 * a)), 0) + 6 }), f, at };
}
SCENES.touch = (exercise, setting, p) => {
  const plane = touchPlane(exercise), { m } = exercise.extra, g = x => m * x + setting.t;
  return plane.axes + plane.inside((p > 0 ? plane.curve(plane.f, 'curve', p) : '') + plane.curve(g, 'curve asked')) + plane.dot(0, setting.t, 2.6, 'handle') +
    (p === 1 && isRight(exercise, setting) ? plane.dot(plane.at, plane.f(plane.at), 1.8) : '');
};
TOUCH.touch = { grab: () => 't', drag: (exercise, setting, id, x, y) => touchPlane(exercise).fromY(y) };

/* ---------- Top, sign and discriminant ---------- */

SCENES.howMany = (exercise, setting, p) => {
  const { a, b, c } = exercise.extra, f = quadratic(a, b, c), middle = -b / (2 * a), top = f(middle), count = exercise.fields[0].answer;
  const reach = Math.max(Math.abs(top), 2), plane = makePlane({ xLow: middle - 5, xHigh: middle + 5, yLow: Math.min(0, top, -reach * 0.6) - reach * 0.4, yHigh: Math.max(0, top, reach * 0.6) + reach * 0.4, bare: true, every: 100 });
  const far = Math.sqrt(Math.max(0, b * b - 4 * a * c)) / (2 * Math.abs(a)), zeros = [[], [middle], [middle - far, middle + far]][count];
  const state = p < 1 ? '' : setting.n === count ? ' good' : ' bad';
  return line(3, plane.Y(0), 117, plane.Y(0), 'axis') + text(112, plane.Y(0) - 2, 'x', 'tiny') + plane.inside(p > 0 ? plane.curve(f, 'curve', p) + drop(plane, f, p) : '') +
    (p === 1 ? zeros.map(x => plane.dot(x, 0, 2.6, 'handle' + state)).join('') : p === 0 ? text(60, 25, setting.n === undefined ? '?' : setting.n, 'answer large') : '');
};

function topPlane({ extra: { a }, fields }) {
  const [p, q] = fields.map(({ answer }) => answer);
  return { ...makePlane({ xLow: -9.5, xHigh: 9.5, yLow: -9.5, yHigh: 9.5 }), f: x => a * (x - p) ** 2 + q };
}
SCENES.topOf = (exercise, setting, p) => {
  const plane = topPlane(exercise), [x, y] = [plane.X(setting.p), plane.Y(setting.q)];
  return plane.axes + plane.inside(p > 0 ? plane.curve(plane.f, 'curve', p) + drop(plane, plane.f, p) : '') + line(x, plane.top, x, plane.bottom, 'dashed asked') + circle(x, y, 2.6, 'handle' + (p < 1 ? '' : isRight(exercise, setting) ? ' good' : ' bad'));
};
TOUCH.topOf = { grab: () => 'p', drag: (exercise, setting, id, x, y) => ({ q: topPlane(exercise).fromY(y), p: topPlane(exercise).fromX(x) }) };

SCENES.where = (exercise, setting, p) => {
  const { a, r, s, above } = exercise.extra, f = x => a * (x - r) * (x - s), top = f((r + s) / 2), plane = fitted([top, -top * 0.7]), closed = exercise.fields[0].answer.includes('ℝ') === exercise.fields[0].answer.includes(']' + exactNumber(r));
  // The part of the x axis where it is true, on which the graph has the right sign
  const inner = (a > 0) !== Boolean(above), y = plane.Y(0), now = plane.left + 114 * p, part = (from, to) => (now > from ? line(from, y, Math.min(now, to), y, 'solution-line') : '');
  const right = inner ? part(plane.X(r), plane.X(s)) : part(plane.left, plane.X(r)) + part(plane.X(s), plane.right);
  return plane.axes + plane.inside(p > 0 ? plane.curve(f, 'curve', p) : '') + (p > 0 ? right : '') + (p === 1 ? [r, s].map(x => circle(plane.X(x), y, 2, closed ? 'handle good' : 'open-dot')).join('') : '') +
    (setting.i ? text(60, 11, plain(setting.i.slice(1)), p < 1 ? 'answer large' : isRight(exercise, setting) ? 'answer large' : 'wrong large') : '');
};

/* ---------- The largest pen ---------- */

SCENES.fence = (exercise, setting, p) => {
  const { l, k } = exercise.values, given = setting.x, best = l / (2 * k), x = given === undefined ? best : clamp(given, l / k * 0.06, l / k * 0.96), wide = l - k * x;
  // On the left the pen, on the right the area for every x
  const scale = Math.min(52 / Math.max(wide, l / 2), 44 / Math.max(x, best)), w = wide * scale, h = x * scale, left = 32 - w / 2, plane = makePlane({ xLow: 0, xHigh: l / k, yLow: 0, yHigh: best * l / 2 * 1.2, left: 74, right: 115, top: 14, bottom: 66, bare: true, every: 1e6 });
  const area = x => x * (l - k * x), shown = p * l / k;
  return rect(2, 8, 60, 5, 'pillar') + rect(left, 13, w, h, 'grass', 0) + Array.from({ length: k }, (_, i) => line(left + w * i / (k - 1), 13, left + w * i / (k - 1), 13 + h, 'fence')).join('') + line(left, 13 + h, left + w, 13 + h, 'fence') +
    text(left - 2, 13 + h / 2 + 2, 'x', 'end answer') + text(32, 74, `${l} m`) +
    shape('M74 66H117M74 66V11', 'axis') + text(117, 72, 'x', 'tiny') + text(72, 12, 'A', 'tiny') + plane.inside(p > 0 ? plane.curve(area, 'curve', p) : '') + text(95, 74, asked(given, 'm'), 'answer') +
    (p > 0 && given !== undefined && plane.X(x) <= plane.X(shown) ? line(plane.X(x), 66, plane.X(x), plane.Y(area(x)), 'dashed asked') + plane.dot(x, area(x), 2.4, 'handle' + (isFieldRight(exercise.fields[0], given) ? ' good' : ' bad')) : '');
};
