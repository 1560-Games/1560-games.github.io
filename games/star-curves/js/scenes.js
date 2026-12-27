/*
  Through the stars, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js,
  lab-maths.js and lab-screen.js. In a test the graph is drawn from left to right, like a comet with a tail.
*/

const TOPIC_ICONS = {
  cubic: '<path d="M2 13h20M4 21C7-4 11 2 12 13s6 14 8-10"/>',
  hyper: '<path d="M12 2v20M2 12h20" stroke-dasharray="2 3"/><path d="M14 2c0 7 2 8 8 8M10 22c0-7-2-8-8-8"/>',
  root: '<path d="M2 13l3-1 4 8 4-16h9"/>',
  equation: '<path d="M4 9h16M4 15h16"/>',
  inverse: '<path d="M4 20L20 4" stroke-dasharray="2 3"/><path d="M4 12C5 6 8 4 13 3M12 20c6-1 8-4 9-9"/>'
};
const TEST_TIMES = {};
const TOUCH = {};
const missOf = (exercise, setting) => (exercise.type === 'rootEquation' && exercise.extra.w === setting.x ? 'falseRoot'
  : exercise.fields.some(({ id }) => id === 'x2') && sameButMixed({ ...exercise, fields: exercise.fields.filter(({ id }) => id[0] === 'x') }, setting) ? 'mixedUp' : null);

// The front of the curve while it is being drawn
const comet = (plane, f, p) => {
  const x = plane.fromX(plane.left + (plane.right - plane.left) * p), y = f(x);
  return p > 0 && p < 1 && Number.isFinite(y) && plane.Y(y) > plane.top && plane.Y(y) < plane.bottom ? star(plane.X(x), plane.Y(y), '', 3) : '';
};
const reached = (plane, x, p) => p > 0 && plane.X(x) <= plane.left + (plane.right - plane.left) * p;
const upLine = (plane, x, kind = 'dashed') => line(plane.X(x), plane.top, plane.X(x), plane.bottom, kind);
const flatLine = (plane, y, kind = 'dashed') => line(plane.left, clamp(plane.Y(y), -9, 90), plane.right, clamp(plane.Y(y), -9, 90), kind);
const stateOf = (exercise, setting, id, p) => (p < 1 ? '' : isFieldRight(exercise.fields.find(field => field.id === id), setting[id]) ? ' good' : ' bad');
const handleAt = (plane, exercise, setting, id, x, y, p, look) => plane.dot(x, y, look.selected === id ? 3 : 2.4, 'handle' + (look.selected === id ? ' chosen' : '') + stateOf(exercise, setting, id, p));

/* ---------- Your own curve through the stars ---------- */

const CURVES = {
  cubicStars: (exercise, { a, x1, x2, x3 }) => x => a * (x - x1) * (x - x2) * (x - x3),
  hyperStars: ({ extra: { k } }, { p, q }) => x => k / (x - p) + q,
  rootStars: ({ extra }, { a = extra.a, p, q }) => x => a * Math.sqrt(x - p) + q
};
const starPlane = ({ type }) => (type === 'cubicStars' ? makePlane({ xLow: -9.5, xHigh: 9.5, yLow: -14, yHigh: 14 }) : makePlane({ xLow: -9.5, xHigh: 9.5, yLow: -8.5, yHigh: 8.5 }));
function starScene(exercise, setting, p, look) {
  const { type, values } = exercise, plane = starPlane(exercise), f = CURVES[type](exercise, setting);
  const stars = [0, 1, 2, 3].filter(i => values['u' + i] !== undefined).map(i => {
    const x = values['u' + i], y = values['v' + i];
    return star(plane.X(x), plane.Y(y), !reached(plane, x, p) ? '' : Math.abs(f(x) - y) < 1e-6 ? 'good' : 'bad');
  }).join('');
  const guides = type === 'hyperStars' ? upLine(plane, setting.p, 'dashed asked') + flatLine(plane, setting.q, 'dashed asked') : '';
  const handles = p > 0 && p < 1 ? '' : type === 'cubicStars' ? handlesAlongX(plane, { fields: exercise.fields.slice(1) }, setting, { ...look, tested: p === 1 }) : plane.dot(setting.p, setting.q, 2.6, 'handle');
  return plane.axes + guides + plane.inside(p > 0 ? plane.curve(f, 'curve trace', p) : '') + stars + handles + comet(plane, f, p);
}
for (const type in CURVES) SCENES[type] = starScene;
for (const type of ['hyperStars', 'rootStars']) TOUCH[type] = { grab: () => 'p', drag: (exercise, setting, id, x, y) => ({ q: starPlane(exercise).fromY(y), p: starPlane(exercise).fromX(x) }) };
TOUCH.cubicStars = {
  grab: (exercise, setting, x) => ['x1', 'x2', 'x3'][closest([setting.x1, setting.x2, setting.x3].map(starPlane(exercise).X), x)],
  drag: (exercise, setting, id, x) => starPlane(exercise).fromX(x)
};

/* ---------- Zeros, asymptotes and equations: the curve stays hidden until the test ---------- */

// Only the x axis is to scale. The height is made to fit the highest and lowest of these values.
function fitted(values) {
  const low = Math.min(0, ...values), high = Math.max(0, ...values), air = (high - low) * 0.25 || 2;
  return makePlane({ xLow: -9.5, xHigh: 9.5, yLow: low - air, yHigh: high + air, bare: true });
}
function solvePlane({ type, extra, fields }) {
  if (type === 'cubicSolve') {
    const f = x => valueAt([extra.a, extra.b, extra.c, extra.d], x), zeros = fields.map(({ answer }) => answer);
    // The tops between the zeros decide how high the picture is
    const tops = zeros.slice(1).flatMap((zero, i) => [0.3, 0.5, 0.7].map(part => f(zeros[i] + (zero - zeros[i]) * part)));
    return { ...fitted(tops), curves: [f], crossAt: () => 0 };
  }
  const { a, b, c, m, k, p, n, s } = extra;
  if (type === 'fractionEquation') { const g = x => x + n; return { ...makePlane({ xLow: -9.5, xHigh: 9.5, yLow: Math.min(-6, ...fields.map(({ answer }) => g(answer))) - 2, yHigh: Math.max(6, ...fields.map(({ answer }) => g(answer))) + 2 }), curves: [x => k / (x - p), g], crossAt: g }; }
  const [f, g] = type === 'twoRoots' ? [x => Math.sqrt(x + a) + s * Math.sqrt(x + b), () => c] : [x => Math.sqrt(a * x + b), x => m * x + c];
  return { ...makePlane({ xLow: -9.5, xHigh: 9.5, yLow: -5, yHigh: Math.max(5, g(fields[0].answer)) + 3 }), curves: [f, g], crossAt: g };
}
function solveScene(exercise, setting, p, look) {
  const plane = solvePlane(exercise), { curves, crossAt } = plane;
  return plane.axes + plane.inside(p > 0 ? curves.map((f, i) => plane.curve(f, i ? 'curve other' : 'curve', p)).join('') : '') + (p < 1 ? comet(plane, curves[0], p) : '') +
    (curves[1] ? exercise.fields.map(({ id }) => upLine(plane, setting[id], 'dashed asked')).join('') : '') + handlesAlongX(plane, exercise, setting, { ...look, tested: p === 1 }) +
    (p === 1 ? exercise.fields.map(({ answer }) => star(plane.X(answer), plane.Y(crossAt(answer)), isRight(exercise, setting) ? 'good' : '', 2.8)).join('') : '');
}
for (const type of ['cubicSolve', 'rootEquation', 'fractionEquation', 'twoRoots']) { SCENES[type] = solveScene; TOUCH[type] = touchAlongX(solvePlane); }

// The remainder is the height of the graph at x = r
function remainderPlane({ extra: { r }, values: { rest } }) {
  const reach = Math.max(8, Math.abs(rest) * 1.5);
  return makePlane({ xLow: -5.5, xHigh: 5.5, yLow: -reach, yHigh: reach, every: 1 });
}
SCENES.remainder = (exercise, setting, p) => {
  const { extra: { a, b, c, r }, values: { rest } } = exercise, plane = remainderPlane(exercise), f = x => a * x ** 3 + b * x * x + setting.k * x + c;
  return plane.axes + upLine(plane, r) + plane.inside(p > 0 ? plane.curve(f, 'curve trace', p) : '') + star(plane.X(r), plane.Y(rest), !reached(plane, r, p) ? '' : isRight(exercise, setting) ? 'good' : 'bad') + comet(plane, f, p);
};

const HYPER_PLANE = makePlane({ xLow: -9.5, xHigh: 9.5, yLow: -9.5, yHigh: 9.5 });
function asymptoteScene(exercise, setting, p, look) {
  const { type, extra: { a, b, c, d, e, g } } = exercise, plane = HYPER_PLANE, { v, h, z, o, m, q } = setting;
  const f = { asymptotes: x => (a * x + b) / (c * x + d), hole: x => (a * x * x + b * x + c) / (d * x * x + e * x + g), oblique: x => (a * x * x + b * x + c) / (x - exercise.fields[0].answer) }[type];
  const extraDots = type === 'asymptotes' ? handleAt(plane, exercise, setting, 'z', z, 0, p, look)
    : type === 'hole' ? handleAt(plane, exercise, setting, 'o', o, 0, p, look) : '';
  // The hole itself, where the factor went away
  const right = rightAnswer(exercise), hole = type === 'hole' && p === 1 ? circle(plane.X(right.o), clamp(plane.Y(a * (right.o + b / a + right.o) / (right.o - right.v)), -9, 90), 2, 'open-dot') : '';
  return plane.axes + plane.inside((p > 0 ? plane.curve(f, 'curve', p) : '') + upLine(plane, v, 'dashed asked') + (type === 'oblique' ? plane.curve(x => m * x + q, 'dashed asked') : flatLine(plane, h, 'dashed asked'))) +
    (type === 'oblique' ? '' : handleAt(plane, exercise, setting, 'h', 0, h, p, look)) + handleAt(plane, exercise, setting, 'v', v, type === 'oblique' ? 0 : -7.5, p, look) + extraDots + hole + comet(plane, f, p);
}
for (const type of ['asymptotes', 'hole', 'oblique']) SCENES[type] = asymptoteScene;
for (const [type, other] of [['asymptotes', 'z'], ['hole', 'o']]) {
  TOUCH[type] = {
    // The handle that is closest: x = at the bottom, y = on the y axis, and the other one on the x axis
    grab(exercise, setting, x, y) {
      const { X, Y } = HYPER_PLANE, places = { v: [X(setting.v), Y(-7.5)], h: [X(0), Y(setting.h)], [other]: [X(setting[other]), Y(0)] };
      return Object.keys(places).reduce((best, id) => (Math.hypot(places[id][0] - x, places[id][1] - y) < Math.hypot(places[best][0] - x, places[best][1] - y) ? id : best));
    },
    drag: (exercise, setting, id, x, y) => (id === 'h' ? HYPER_PLANE.fromY(y) : HYPER_PLANE.fromX(x))
  };
}

/* ---------- Domain and range ----------
   In the test the domain lights up on the x axis, under the graph, and the range on the y axis. */

SCENES.domainRange = (exercise, setting, p) => {
  const { a, b, c, q } = exercise.extra, plane = makePlane({ xLow: -10, xHigh: 10, yLow: -10, yHigh: 10 }), f = x => a * Math.sqrt(b * x + c) + q, start = -c / b, now = p * (b > 0 ? 10 - start : start + 10);
  const from = b > 0 ? start : start - now, to = b > 0 ? start + now : start, end = clamp(f(b > 0 ? to : from), -10, 10), good = id => (isFieldRight(exercise.fields.find(field => field.id === id), setting[id]) ? 'good' : 'bad');
  const shown = id => (setting[id] ? plain(setting[id].slice(1)) : '?');
  return plane.axes + plane.inside(p > 0 ? plane.curve(f, 'curve', 1, from, to) : '') + (p > 0 ? line(plane.X(from), plane.Y(0), plane.X(to), plane.Y(0), 'solution-line ' + good('d')) + line(plane.X(0), plane.Y(q), plane.X(0), plane.Y(end), 'solution-line ' + good('r')) + plane.dot(start, q, 2, 'handle') : '') +
    text(4, 10, `${t('domain')}: ${shown('d')}`, 'start answer') + text(4, 17, `${t('range')}: ${shown('r')}`, 'start answer');
};
SCENES.domainHard = (exercise, setting, p) => {
  const { a, r, s, below } = exercise.extra, inside = x => a * (x - r) * (x - s), f = x => (below ? 4 / Math.sqrt(inside(x)) : Math.sqrt(inside(x))), plane = makePlane({ xLow: -9.5, xHigh: 9.5, yLow: -3, yHigh: 10 });
  const y = plane.Y(0), now = plane.left + 114 * p, part = (from, to) => (now > from ? line(from, y, Math.min(now, to), y, 'solution-line good') : '');
  return plane.axes + plane.inside(p > 0 ? plane.curve(f, 'curve', p) : '') + (p === 0 ? '' : a < 0 ? part(plane.X(r), plane.X(s)) : part(plane.left, plane.X(r)) + part(plane.X(s), plane.right)) +
    (p === 1 ? [r, s].map(x => circle(plane.X(x), y, 2, below ? 'open-dot' : 'handle good')).join('') : '') + text(60, 12, setting.d ? plain(setting.d.slice(1)) : '?', p === 1 && !isRight(exercise, setting) ? 'wrong large' : 'answer large');
};

/* ---------- The mirror ----------
   One unit is as long along both axes, so that the mirror y = x is a real mirror. The owl holds it. */

const MIRROR_PLANE = makePlane({ xLow: -9.5, xHigh: 9.5, yLow: -19 * 74 / 114 / 2, yHigh: 19 * 74 / 114 / 2 });
const HALVES = {
  inversePoint: ({ a, p, q }) => [x => (x < p ? NaN : a * (x - p) ** 2 + q), () => null],
  inverseLine: ({ a, b }, { m, q }) => [x => a * x + b, x => m * x + q],
  inverseRoot: ({ a, p, q }, { a: u, b, c }) => [x => a * Math.sqrt(x - p) + q, x => ((x - c) * a < 0 ? NaN : (x - u) ** 2 + b)],
  inverseHyper: ({ a, b, d }, mine) => [x => (a * x + b) / (x + d), x => (mine.a * x + mine.b) / (x + mine.c)]
};
function mirrorScene(exercise, setting, p) {
  const { type, extra, values } = exercise, plane = MIRROR_PLANE, { X, Y } = plane, [f, g] = HALVES[type](extra, setting), isPoint = type === 'inversePoint';
  // The graph turns over the mirror: every point (x, y) walks to (y, x)
  const q = smooth(during(p, 0.25, 0.9)), parts = [];
  let before = null;
  for (let i = 0; i <= 400 && p > 0; i++) {
    const x = -16 + 32 * i / 400, y = f(x);
    if (!Number.isFinite(y) || Math.abs(y) > 16 || (before !== null && Math.abs(y - before) > 9)) { before = Number.isFinite(y) && Math.abs(y) <= 16 ? y : null; if (before !== null) parts.push(`M${X(x + (y - x) * q)} ${Y(y + (x - y) * q)}`); continue; }
    parts.push(`${before === null ? 'M' : 'L'}${X(x + (y - x) * q)} ${Y(y + (x - y) * q)}`);
    before = y;
  }
  const right = isRight(exercise, setting);
  return plane.axes + plane.inside(line(X(-9), Y(-9), X(9), Y(9), 'mirror-line') + plane.curve(f, 'curve') + (p > 0 ? shape(parts.join('') || 'M0 0', 'curve trace') : '') + (isPoint ? '' : plane.curve(g, 'curve asked'))) +
    (isPoint ? plane.dot(values.x, values.y, 2) + (p > 0 ? plane.dot(values.x + (values.y - values.x) * q, values.y + (values.x - values.y) * q, 2, 'ball') : '') + star(X(setting.u), Y(setting.w), p < 1 ? '' : right ? 'good' : 'bad') : '') +
    group(`translate(${p === 1 && right ? 97 : 99} ${p === 1 && right ? 55 : 57}) scale(.085)`, owl(), 'owl');
}
for (const type in HALVES) SCENES[type] = mirrorScene;
TOUCH.inversePoint = { grab: () => 'u', drag: (exercise, setting, id, x, y) => ({ w: MIRROR_PLANE.fromY(y), u: MIRROR_PLANE.fromX(x) }) };
