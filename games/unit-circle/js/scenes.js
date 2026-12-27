/*
  Round the circle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js,
  lab-maths.js and lab-screen.js. In a test an arm turns round the circle, and next to it its height draws a sine.
*/

const TOPIC_ICONS = {
  turn: '<circle cx="12" cy="12" r="9"/><path d="M12 12h9M12 12l5-7.500"/>',
  values: '<circle cx="12" cy="12" r="9"/><path d="M12 12l6.400-6.400V12z"/>',
  related: '<path d="M12 2v20" stroke-dasharray="2 3"/><path d="M12 18L4 6M12 18l8-12"/>',
  solve: '<circle cx="12" cy="12" r="9"/><path d="M2 8h20"/>',
  formulas: '<path d="M3 18h18M3 18L19 12M3 18L13 4"/>'
};
const TEST_TIMES = { equation: 3200, principal: 3400 };
const TOUCH = {};
const missOf = (exercise, setting) => (exercise.type === 'equation' && sameButMixed(exercise, setting) ? 'mixedUp' : null);

/* ---------- The circle, and the graph beside it ---------- */

const CIRCLE = { x: 38, y: 40, r: 28 };
// A place on the circle. Angles are in degrees here.
const onCircle = (angle, far = CIRCLE.r, { x, y } = CIRCLE) => [round(x + far * Math.cos(degrees(angle)), 3), round(y - far * Math.sin(degrees(angle)), 3)];
const arm = (angle, kind = 'arrow given', far = CIRCLE.r) => arrow(CIRCLE.x, CIRCLE.y, ...onCircle(angle, far), kind);
const spot = (angle, r = 2.4, kind = 'handle') => circle(...onCircle(angle), r, kind);

function circleWithAxes(inDegrees = false) {
  const { x, y, r } = CIRCLE, ticks = Array.from({ length: 24 }, (_, i) => { const [x1, y1] = onCircle(i * 15, r - (i % 2 && i % 3 ? 0.8 : 1.6)), [x2, y2] = onCircle(i * 15); return `M${x1} ${y1}L${x2} ${y2}`; }).join('');
  return circle(x, y, r, 'rim') + shape(ticks, 'axis') + line(x - r - 4, y, x + r + 4, y, 'axis') + line(x, y + r + 4, x, y - r - 4, 'axis') +
    [0, 6, 12, 18].map(n => { const [tx, ty] = onCircle(n * 15, r + 6); return text(n % 12 ? tx + 5 : n ? tx + 1.5 : tx, n % 12 ? ty + (n === 18 ? 1 : 3) : ty - 2, angleText(n, inDegrees), 'tiny'); }).join('');
}
// The way from 0 to an angle, as a spiral when it is more than one turn
function spiral(angle, kind = 'line') {
  const count = Math.max(2, Math.ceil(Math.abs(angle) / 8)), points = Array.from({ length: count + 1 }, (_, i) => onCircle(angle * i / count, 7 + Math.abs(angle) * i / count / 360 * 2.5));
  return shape('M' + points.map(point => point.join(' ')).join('L'), kind);
}
// The graph beside the circle, at the same height: x from 0 to a whole turn, drawn up to `until`
const WAVE = { left: 77, right: 118 };
const waveX = angle => WAVE.left + (WAVE.right - WAVE.left) * angle / 360;
function waveBeside(until, f = Math.sin, marks = '') {
  const { y, r } = CIRCLE, reach = value => clamp(y - r * value, y - r - 6, y + r + 6), path = [];
  let before = null;
  for (let angle = 0; angle <= until + 1e-6; angle += 3) {
    const value = f(degrees(angle)), here = reach(value), jumps = before !== null && Math.abs(here - before) > 30;
    path.push(`${before === null || jumps ? 'M' : 'L'}${round(waveX(angle), 2)} ${round(here, 2)}`);
    before = here;
  }
  return line(WAVE.left, y, WAVE.right, y, 'axis') + line(WAVE.left, y - r, WAVE.left, y + r, 'axis') + shape(path.join('') || 'M0 0', 'curve') + marks;
}

// From a finger to an angle, in steps of the field. Takes the turn that is closest to where the arm was.
function dragAngle(exercise, setting, id, x, y) {
  const { low, high, unit } = exercise.fields.find(field => field.id === id), full = unit === PI_UNIT ? FULL : 360;
  const angle = Math.atan2(CIRCLE.y - y, x - CIRCLE.x) / (2 * Math.PI) * full, step = unit === PI_UNIT ? 1 : exercise.fields[0].step, whole = Math.round(angle / step) * step;
  const possible = [-2, -1, 0, 1, 2].map(turns => whole + turns * full).filter(value => value >= low && value <= high);
  return possible.length ? possible[closest(possible, setting[id])] : setting[id];
}
const inDegreesOf = (field, value) => (field.unit === PI_UNIT ? value * 15 : value);
const armTouch = {
  grab({ fields }, setting, x, y) {
    const angle = Math.atan2(CIRCLE.y - y, x - CIRCLE.x) * 180 / Math.PI, away = field => { const off = turned(inDegreesOf(field, setting[field.id]) - angle, 360); return Math.min(off, 360 - off); };
    return x > CIRCLE.x + CIRCLE.r + 8 ? null : fields.reduce((best, field) => (away(field) < away(best) ? field : best)).id;
  },
  drag: dragAngle
};

/* ---------- Turning ---------- */

for (const type of ['toDegrees', 'toRadians', 'principal']) {
  SCENES[type] = (exercise, setting, p) => {
    const [field] = exercise.fields, right = isRight(exercise, setting), given = inDegreesOf(field, setting.arm), answer = inDegreesOf(field, field.answer);
    // In the test the arm goes to where the angle of the question really is
    const now = p > 0 ? answer * smooth(during(p, 0, 0.85)) : 0, flat = turned(now, 360), height = Math.sin(degrees(now)), [x, y] = onCircle(now);
    return circleWithAxes(field.unit === '°') + spiral(given, 'arrow asked') + arm(given, 'arrow asked') + spot(given, 2.6, 'handle' + (p < 1 ? '' : right ? ' good' : ' bad')) +
      waveBeside(p > 0 ? flat : 0) + (p > 0 ? arm(now) + line(x, y, waveX(flat), CIRCLE.y - CIRCLE.r * height, 'dashed') + circle(waveX(flat), CIRCLE.y - CIRCLE.r * height, 1.8, 'ball') + spot(now, 1.8, 'ball') : '');
  };
  TOUCH[type] = armTouch;
}

// A wheel that rolls, or a slice of a circle
SCENES.arcLength = SCENES.arcAngle = SCENES.sectorAngle = (exercise, setting, p) => {
  const { type, values, extra } = exercise, a = values.a ?? extra.a, off = offBy(exercise, setting, { most: 1.4, least: 0.3 }), asksLength = type === 'arcLength', now = p > 0 ? a * Math.min(1, p * 1.1) : a;
  const mine = Math.min(359.9, asksLength ? a : a * off), pie = (angle, kind) => { const [x, y] = onCircle(angle); return shape(`M${CIRCLE.x} ${CIRCLE.y}H${CIRCLE.x + CIRCLE.r}A${CIRCLE.r} ${CIRCLE.r} 0 ${angle > 180 ? 1 : 0} 0 ${x} ${y}Z`, kind); };
  const far = 34, short = far * (asksLength ? off : 1);
  return circle(CIRCLE.x, CIRCLE.y, CIRCLE.r, 'rim') + pie(Math.min(359.9, now), 'area') + shape(pie(1, '').match(/d="(.*?)"/)[1].split('A')[0], 'line') + (p > 0 && !asksLength ? arm(mine, 'arrow asked') : '') + arm(now, 'line') +
    text(CIRCLE.x + 14, CIRCLE.y + 6, `r = ${withUnit(values.r, 'm')}`) + (type === 'sectorAngle' ? text(98, 30, `A = ${withUnit(values.s, 'm²')}`) : rect(80, 46, far * Math.min(1, p > 0 ? p * 1.1 : 0), 4, 'box', 0.5) + line(80 + short, 40, 80 + short, 56, 'dashed asked') + (asksLength ? '' : text(98, 62, withUnit(values.s, 'm')))) +
    text(98, 14, asksLength ? `α = ${values.a}°` : `α = ${asked(setting.a, '°')}`, asksLength ? 'large' : 'answer large') + (asksLength ? text(98, 66, asked(setting.s, 'm'), 'answer large') : '');
};

/* ---------- Exact values ---------- */

const NUMBER = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
function exactScene(exercise, setting, p) {
  const angle = exercise.extra.n * 15, now = p > 0 ? angle * smooth(during(p, 0, 0.7)) : 0, [x, y] = onCircle(now), names = exercise.fields.map(({ name }) => name), over = p >= 0.7, { x: cx, y: cy, r } = CIRCLE;
  const tangent = names.some(name => /tan|sec/.test(name)) && Math.abs(Math.tan(degrees(angle))) < 1.4, tall = cy - r * Math.tan(degrees(angle));
  return circleWithAxes() + (p > 0 ? spiral(now) + arm(now) : '') + (over ? shape(`M${x} ${y}V${cy}`, 'curve asked') + shape(`M${cx} ${cy}H${x}`, 'curve trace') + (tangent ? line(cx + r, cy, cx + r, tall, 'curve') + line(cx, cy, cx + r, tall, 'dashed') : '') + spot(angle, 1.8, 'ball') : '') +
    exercise.fields.map((field, i) => text(80, 24 + i * 12, `${field.name} = ${setting[field.id] ? plain(setting[field.id].slice(1)) : '?'}`, `start ${p < 1 ? 'answer' : isFieldRight(field, setting[field.id]) ? 'answer' : 'wrong'}`)).join('');
}
SCENES.exact = SCENES.exactMore = exactScene;

/* ---------- Related angles ----------
   In the test the owl's mirror shows where the other angle is. */

function relatedScene(exercise, setting, p) {
  const { a, which } = { ...exercise.extra, ...exercise.values }, [field] = exercise.fields, right = isRight(exercise, setting), q = smooth(during(p, 0.2, 0.8)), { x, y, r } = CIRCLE, mirror = exercise.type === 'sameValue' && p > 0;
  const mine = setting.b, answer = field.answer, [x1, y1] = onCircle(a), [x2, y2] = onCircle(answer), walk = [x1 + (x2 - x1) * q, y1 + (y2 - y1) * q];
  return circleWithAxes(true) + (mirror ? (which === 0 ? line(x, y - r - 4, x, y + r + 4, 'mirror-line') : which === 1 ? line(x - r - 4, y, x + r + 4, y, 'mirror-line') : circle(x, y, 2, 'mirror-line')) : '') +
    arm(a) + spiral(a) + text(...onCircle(a / 2 % 360, 15), `${a}°`, 'small') + arm(mine, 'arrow asked') + spot(mine, 2.6, 'handle' + (p < 1 ? '' : right ? ' good' : ' bad')) + (p > 0 ? line(x1, y1, ...walk, 'dashed') + circle(...walk, 2, 'ball') : spot(a, 2, 'ball')) +
    text(80, 24, `α = ${a}°`, 'start') + text(80, 34, `β = ${withUnit(mine, '°')}`, 'start answer') + group('translate(86 46) scale(.11)', owl(), 'owl');
}
for (const type of ['sameValue', 'inQuadrant']) { SCENES[type] = relatedScene; TOUCH[type] = armTouch; }

SCENES.simplify = (exercise, setting, p) => {
  // With a sharp angle as an example
  const { k, s, cosine } = exercise.extra, a = 25, start = k * 90, all = start + s * a, now = all * smooth(during(p, 0, 0.75)), [x, y] = onCircle(all), { x: cx, y: cy } = CIRCLE, [ax, ay] = onCircle(a);
  return circleWithAxes() + arm(a) + text(...onCircle(a / 2, 18), 'α', 'small') + (p > 0 ? spiral(now, 'arrow asked') + arm(now, 'arrow asked') : '') +
    (p >= 0.75 ? shape(cosine ? `M${cx} ${cy}H${x}` : `M${x} ${y}V${cy}`, 'curve trace') + shape(`M${ax} ${ay}V${cy}`, 'curve') + shape(`M${cx} ${cy}H${ax}`, 'curve') + spot(all, 1.8, 'ball') : '') +
    text(98, 30, setting.short ? setting.short.slice(1) : '?', p < 1 || isRight(exercise, setting) ? 'answer large' : 'wrong large') + group('translate(84 42) scale(.12)', owl(), 'owl');
};

/* ---------- Equations ---------- */

SCENES.equation = (exercise, setting, p, look) => {
  const { fields, extra = {} } = exercise, { x, y, r } = CIRCLE, now = 360 * p, [ax] = onCircle(now), whole = fields.map(field => inDegreesOf(field, field.answer)), f = [Math.sin, Math.cos, Math.tan][extra.across];
  // The line with all points of that height, that width or that slope
  const value = extra.line, slope = Math.atan(value) * 180 / Math.PI, guide = p === 0 || value === undefined ? '' : extra.across === 0 ? line(x - r - 4, y - r * value, x + r + 4, y - r * value, 'dashed') : extra.across === 1 ? line(x + r * value, y - r - 4, x + r * value, y + r + 4, 'dashed') : line(...onCircle(slope, r + 4), ...onCircle(slope + 180, r + 4), 'dashed');
  const beside = value === undefined ? waveBeside(p > 0 ? now : 0) : waveBeside(p > 0 ? now : 0, f, p > 0 ? line(WAVE.left, clamp(y - r * value, 4, 76), WAVE.right, clamp(y - r * value, 4, 76), 'dashed') : '');
  return circleWithAxes(fields[0].unit === '°') + guide + beside + fields.map(field => {
    const angle = inDegreesOf(field, setting[field.id]), chosen = look.selected === field.id, passed = p > 0 && now >= angle;
    return arm(angle, 'dashed asked') + spot(angle, chosen ? 3.2 : 2.6, `handle${chosen ? ' chosen' : ''}${!passed ? '' : isFieldRight(field, setting[field.id]) || whole.includes(angle) ? ' good' : ' bad'}`);
  }).join('') + (p > 0 ? arm(now, 'line') + whole.filter(angle => now >= angle).map(angle => star(...onCircle(angle, r + 0.01), 'good', 2.2)).join('') : '');
};
TOUCH.equation = armTouch;

/* ---------- Formulas ---------- */

function formulaScene(exercise, setting, p) {
  const { a, b } = exercise.extra, { x: cx, y: cy } = CIRCLE, q = smooth(during(p, 0, 0.8)), now = p > 0 ? a + b * q : a, [ax, ay] = onCircle(a), [x, y] = onCircle(now), start = p > 0 && !b ? a * q : a, moves = p > 0 && Math.abs(b) > 0;
  const [sx, sy] = onCircle(start);
  return circleWithAxes() + (moves ? arm(a, 'dashed') + arm(now, 'arrow asked') + shape(`M${x} ${y}V${cy}H${cx}`, 'curve trace') : arm(start) + shape(`M${sx} ${sy}V${cy}H${cx}`, 'curve') + spiral(start)) + (moves ? spiral(now, 'arrow asked') : '') + circle(ax, ay, moves ? 1.4 : 0, 'point') +
    text(98, 40, setting.result ? plain(setting.result.slice(1)) : '?', p < 1 || isRight(exercise, setting) ? 'answer large' : 'wrong large');
}
for (const type of ['pythagoras', 'exactSum', 'doubleAngle', 'sumFormula']) SCENES[type] = formulaScene;

// Both sides as a graph: they only cover each other when the formula is right
SCENES.simpson = (exercise, setting, p) => {
  const { p: fast, q: slow, form } = exercise.extra, plane = makePlane({ xLow: 0, xHigh: 24, yLow: -2.6, yHigh: 2.6, left: 8, pi: true }), f = form < 2 ? Math.sin : Math.cos, sign = form % 2 ? -1 : 1, { a, b } = setting;
  const sum = x => f(fast * radians(x)) + sign * f(slow * radians(x)), product = x => { const [u, v] = [a * radians(x), b * radians(x)]; return [2 * Math.sin(u) * Math.cos(v), 2 * Math.cos(u) * Math.sin(v), 2 * Math.cos(u) * Math.cos(v), -2 * Math.sin(u) * Math.sin(v)][form]; };
  return plane.axes + plane.inside(plane.curve(sum, 'curve') + (p > 0 ? plane.curve(product, 'curve trace', p) : ''));
};
