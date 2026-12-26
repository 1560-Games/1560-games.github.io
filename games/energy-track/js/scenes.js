/*
  Energy track, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js
  and lab-screen.js. The pictures are not to scale.
*/

const TOPIC_ICONS = {
  height: '<path d="M2 5c6 0 6 14 12 14h8"/><circle cx="5" cy="3.500" r="2"/><path d="M18 19v-6l4 2-4 2"/>',
  spring: '<path d="M3 6v12M3 12h2l1.500-4 3 8 3-8 3 8 1.500-4h2M19 8v8h3V8z"/>',
  work: '<path d="M2 20h20M4 20v-8h9v8M13 16h8M18 13l3 3-3 3"/>',
  bars: '<path d="M3 21h18M5 21V6h3v15M11 21v-8h3v8M17 21v-5h3v5"/>'
};
const TEST_TIMES = { loop: 3600, barsPlain: 3200, barsLoss: 3200, barsSpring: 3200, barsMotor: 3200 };
const TOUCH = {};

// For the bars: did you make energy out of nothing, or lose some?
function missOf({ type, extra, fields }, setting) {
  if (!type.startsWith('bars')) return null;
  const sum = fields.reduce((all, { id }) => all + setting[id], 0);
  return sum > extra.all ? 'fromNothing' : sum < extra.all ? 'leftOver' : 'wrongPlaces';
}

/* ---------- Tracks ----------
   A track is a list of points. The cart is faster where it is lower, so the time per piece differs. */

// Where the cart is at part p of the ride. fast(x, y) gives the speed at a point, in any unit.
function ride(points, fast, p) {
  const times = [0];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1], [x2, y2] = points[i];
    times.push(times[i - 1] + Math.hypot(x2 - x1, y2 - y1) / Math.max(0.12, fast((x1 + x2) / 2, (y1 + y2) / 2)));
  }
  const now = p * times.at(-1), i = Math.max(1, times.findIndex(time => time >= now - 1e-9)), part = (now - times[i - 1]) / (times[i] - times[i - 1] || 1);
  const [x1, y1] = points[i - 1], [x2, y2] = points[i];
  return { x: x1 + (x2 - x1) * part, y: y1 + (y2 - y1) * part, angle: Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI };
}
const slide = (from, to, x1, x2, x) => from + (to - from) * smooth(clamp((x - x1) / (x2 - x1), 0, 1));
const rails = points => shape('M' + points.map(([x, y]) => `${round(x, 2)} ${round(y, 2)}`).join('L'), 'track');
const cartOn = ({ x, y, angle }) => group(`translate(${x} ${y}) rotate(${angle})`, cart(0, 0, x * 26));
// The sensor at the end of a track, with what it measures
const sensor = (x, y, words, kind = '') => shape(`M${x - 4} ${y}V${y - 15}H${x + 4}V${y}`, 'gate') + text(clamp(x, 12, 107), y - 18, words, kind + ' large');

function trackScene(exercise, setting, p) {
  const { type, values } = exercise, { g, a, b, m = 1, s = 0, f = 0 } = values, asksHeight = type === 'dropHeight' || type === 'dropFriction', hill = type === 'hillSpeed';
  const off = offBy(exercise, setting, { most: 1.4, least: 0.35 }), ground = 62, high = 40 * (asksHeight ? off : 1) * (asksHeight ? 0.85 : 1), top = ground - high, bump = hill ? high * b / a : 0;
  const points = Array.from({ length: 101 }, (_, i) => { const x = 14 + i * 0.92; return [x, x < 62 ? slide(top, ground, 18, 60, x) : slide(ground, ground - bump, 64, 92, x)]; });
  const at = ride(points, (x, y) => Math.sqrt(Math.max(0, y - top) / 40 * (f ? 1 - 0.3 * (x - 14) / 92 : 1)), Math.min(1, p));
  // What the sensor really measures with your height
  const h = asksHeight ? setting.h : hill ? a - b : values.h, real = Math.sqrt(Math.max(0, 2 * (g * (h ?? 0) - f * s / m)));
  const measured = p >= 0.97 ? withUnit(round(real), 'm/s') : asksHeight ? withUnit(values.v, 'm/s') : asked(setting.v, 'm/s');
  const good = p >= 0.97 && isRight(exercise, setting), words = asksHeight ? asked(setting.h, 'm') : withUnit(a ?? values.h, 'm');
  return floor(ground) + shape('M' + points.map(([x, y]) => `${x} ${y}`).join('L') + `V${ground}H14Z`, 'hill') + rails(points) + sizeUp(8, top, ground, '', asksHeight) +
    text(8, top - 11, words, asksHeight ? 'start answer' : 'start') + (hill ? sizeUp(112, ground - bump, ground, '') + text(114, ground + 7, withUnit(b, 'm'), 'end on-floor') : '') +
    sensor(100, points.at(-7)[1], measured, p >= 0.97 ? (good ? 'answer' : 'wrong') : asksHeight ? '' : 'answer') +
    (f ? text(60, 74, `m = ${withUnit(m, 'kg')},  Fw = ${withUnit(f, 'N')},  s = ${withUnit(s, 'm')}`, 'on-floor') : '') + cartOn(at);
}
for (const type of ['dropHeight', 'dropSpeed', 'hillSpeed', 'dropFriction']) SCENES[type] = trackScene;

SCENES.loop = (exercise, setting, p) => {
  const { r, q } = exercise.values, off = offBy(exercise, setting, { most: 1.3, least: 0.6 }), ground = 66, round_ = 13, x0 = 76, top = ground - 41 * off * 0.95;
  const down = Array.from({ length: 41 }, (_, i) => { const x = 12 + i * (x0 - 12) / 40; return [x, slide(top, ground, 16, 62, x)]; });
  const loop = Array.from({ length: 49 }, (_, i) => { const turn = i / 48 * 2 * Math.PI; return [x0 + round_ * Math.sin(turn), ground - round_ + round_ * Math.cos(turn)]; }), out = [[x0, ground], [110, ground]];
  // Too slow: the cart lets go before the top and falls
  const lets = Math.round(48 * clamp(0.25 + off * 0.24, 0.3, 0.46)), [lx, ly] = loop[lets];
  const fall = Array.from({ length: 16 }, (_, i) => [lx - i * 0.9, Math.min(ground, ly - i * 0.8 + i * i * 0.2)]);
  const points = off < 1 ? [...down, ...loop.slice(1, lets + 1), ...fall.slice(1)] : [...down, ...loop.slice(1), ...out.slice(1)];
  const at = ride(points, (x, y) => Math.sqrt(Math.max(0, y - top) / 40), p), inFall = off < 1 && p > 0.8;
  return floor(ground) + shape('M' + down.map(([x, y]) => `${x} ${y}`).join('L') + `V${ground}H12Z`, 'hill') + rails(down) + rails(loop) + rails(out) + sizeUp(7, top, ground, '', true) + text(6, top - 12, asked(setting.h, 'm'), 'start answer large') +
    line(x0, ground - round_, x0 + round_, ground - round_, 'line') + text(x0, ground - round_ - 2, withUnit(r, 'm'), 'small') + text(60, 77, `− ${q} %`, 'on-floor') +
    (inFall ? circle(at.x, at.y - 3, 3, 'ball') : group(`translate(${at.x} ${at.y}) rotate(${at.angle}) scale(.6)`, cart(0, 0, at.x * 40)));
};

/* ---------- Springs ---------- */

// One spring on a wall. The mint line is where it should end.
function pullScene(exercise, setting, p) {
  const { type, values } = exercise, { k, x } = values, off = offBy(exercise, setting, { most: 1.5 }), y = 38, rest = 58, goal = 88, energy = type === 'springEnergy';
  const reach = energy ? Math.sqrt(off) : off, end = rest + (goal - rest) * reach * smooth(during(p, 0, 0.7)), field = exercise.fields[0], words = asked(setting[field.id], field.unit);
  return hatch(12, 24, 12, 52, -3, 3) + spring(12, end, y) + rect(end, y - 7, 5, 14, 'box') + line(rest, 24, rest, 56, 'dots') + line(goal, 20, goal, 56, 'goal') + size(rest, goal, 63, withUnit(x, 'cm')) +
    text(34, 27, `k = ${withUnit(k, 'N/m')}`) + (energy ? text(end + 8, y + 2, words, 'start answer') : arrow(end + 5, y, end + 17, y, 'arrow asked') + text(clamp(end + 14, goal + 13, 108), y - 5, words, 'answer'));
}
SCENES.springPull = SCENES.springEnergy = pullScene;

SCENES.springLaunch = (exercise, setting, p) => {
  const { k, m, v } = exercise.values, off = offBy(exercise, setting, { most: 1.5, least: 0.3 }), ground = 58, rest = 46, squeeze = (setting.x === undefined ? 1 : off) * 17;
  const shoots = during(p, 0.15, 0.3), end = rest - squeeze * (1 - shoots), x = end + 8 + during(p, 0.3, 1) * 46 * Math.min(1, 0.6 + off * 0.4), real = setting.x === undefined ? 0 : setting.x / 100 * Math.sqrt(k / m), there = p >= 0.9;
  return floor(ground) + hatch(12, ground - 18, 12, ground, -3, 3) + spring(12, end, ground - 7) + cart(x, ground, x * 26) + line(rest, ground - 20, rest, ground + 2, 'dots') + size(rest - squeeze, rest, 66, asked(setting.x, 'cm'), true) +
    text(8, 14, `k = ${withUnit(k, 'N/m')}`, 'start') + text(8, 23, `m = ${withUnit(m, 'kg')}`, 'start') + sensor(92, ground, withUnit(there ? round(real) : v, 'm/s'), there ? (off === 1 ? 'answer' : 'wrong') : '');
};

SCENES.springCatch = (exercise, setting, p) => {
  const { k, m, h } = exercise.values, off = offBy(exercise, setting, { most: 1.6, least: 0.3 }), ground = 60, top = 24, rest = 84, x1 = rest - 8;
  const points = Array.from({ length: 61 }, (_, i) => { const x = 14 + i * (x1 - 14) / 60; return [x, slide(top, ground, 18, 56, x)]; }), rolls = during(p, 0, 0.7), into = 13 * smooth(during(p, 0.7, 1));
  const at = ride(points, (x, y) => Math.sqrt(Math.max(0, y - top) / 40), rolls);
  return floor(ground) + shape('M' + points.map(([x, y]) => `${x} ${y}`).join('L') + `V${ground}H14Z`, 'hill') + rails([...points, [112, ground]]) + hatch(112, ground - 18, 112, ground, 3, 3) + spring(rest + into, 112, ground - 7) +
    sizeUp(8, top, ground, '') + text(8, top - 12, withUnit(h, 'm'), 'start') + text(112, 14, `k = ${withUnit(k, 'N/m')}`, 'end') + text(112, 23, `m = ${withUnit(m, 'kg')}`, 'end') +
    cartOn({ ...at, x: at.x + into }) + line(rest + 13 * off, ground - 20, rest + 13 * off, ground + 2, 'goal') + size(rest, rest + 13 * off, 69, asked(setting.x, 'cm'), true);
};

SCENES.springFall = (exercise, setting, p) => {
  const { k, m, h } = exercise.values, off = offBy(exercise, setting, { most: 1.5, least: 0.3 }), ground = 74, rest = 46, start = 22, x = 60, q = during(p, 0, 0.55), falls = start + (rest - start) * q * q, into = 15 * Math.sin(during(p, 0.55, 1) * Math.PI / 2);
  const y = q < 1 ? falls : rest + into;
  return floor(ground) + spring(q < 1 ? rest : rest + into, ground, x, true) + rect(x - 9, (q < 1 ? rest : rest + into) - 1.2, 18, 2, 'wheel', 0.6) + box(x, y - 1.2, withUnit(m, 'kg'), { wide: 18, high: 11 }) +
    sizeUp(x - 18, start, rest, withUnit(h, 'm'), false, -1) + line(x - 13, rest + 15 * off, x + 13, rest + 15 * off, 'goal') + sizeUp(x + 18, rest, rest + 15 * off, asked(setting.x, 'cm'), true) + text(114, 14, `k = ${withUnit(k, 'N/m')}`, 'end');
};

/* ---------- Work ---------- */

// A meter that fills with the work that is really done. The mint line is your answer.
function meter(x, y1, y2, part, given) {
  const high = y2 - y1, mark = y2 - high * 0.62 * given;
  return rect(x, y1, 9, high, 'meter', 2) + rect(x + 1, y2 - high * 0.62 * part + 0.5, 7, Math.max(0, high * 0.62 * part - 1.5), 'fill', 1) + line(x - 2, mark, x + 11, mark, 'goal');
}

function pushScene(exercise, setting, p) {
  const { type, values } = exercise, { f, x, angle = 0, W } = values, off = offBy(exercise, setting, { most: 1.45, least: 0.2 }), ground = 58, moves = smooth(p), at = 20 + 50 * moves;
  const asksForce = type === 'workForce', real = asksForce ? off : 1, given = asksForce ? 1 : setting.W === undefined ? 0 : off, dx = 17 * Math.cos(degrees(angle)), dy = 17 * Math.sin(degrees(angle));
  return floor(ground) + rect(at - 9, ground - 14, 18, 14, 'box', 1.5) + arrow(at + 9, ground - 7, at + 9 + dx, ground - 7 - dy, asksForce ? 'arrow asked' : 'arrow given') +
    text(at + 10 + dx * 0.5, ground - 12 - dy, asksForce ? asked(setting.f, 'N') : withUnit(f, 'N'), asksForce ? 'answer' : '') + (angle ? line(at + 9, ground - 7, at + 26, ground - 7, 'dots') + text(at + 31, ground - 5, `${angle}°`, 'small') : '') +
    size(20, 70, 69, withUnit(x, 'm')) + meter(106, 16, ground, moves * real, given) + text(116, 11, asksForce ? withUnit(W, 'J') : asked(setting.W, 'J'), asksForce ? 'end' : 'end answer');
}
SCENES.workPush = SCENES.workForce = SCENES.workAngle = pushScene;

SCENES.workGraph = (exercise, setting, p) => {
  const { values } = exercise, xs = [0, 1, 2, 3].map(i => values['x' + i]), fs = [0, 1, 2, 3].map(i => values['f' + i]), last = xs[3], off = offBy(exercise, setting, { most: 1.45, least: 0.2 });
  const left = 16, right = 96, top = 12, bottom = 66, px = x => left + (right - left) * x / last, py = f => bottom - (bottom - top) * f / 100, now = p * last;
  const force = x => { const i = clamp(xs.findIndex(end => x <= end), 1, 3); return fs[i - 1] + (fs[i] - fs[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); };
  const grid = [0, 20, 40, 60, 80, 100].map(f => `M${left} ${py(f)}H${right}`).join('') + Array.from({ length: last + 1 }, (_, x) => `M${px(x)} ${top}V${bottom}`).join('');
  const inside = Array.from({ length: 61 }, (_, i) => i / 60 * now);
  let done = 0; for (let i = 1; i < 61; i++) done += (force(inside[i]) + force(inside[i - 1])) / 2 * now / 60;
  return shape(grid, 'grid') + (p ? shape(`M${left} ${bottom}` + inside.map(x => `L${px(x)} ${py(force(x))}`).join('') + `V${bottom}Z`, 'area') : '') + shape('M' + xs.map((x, i) => `${px(x)} ${py(fs[i])}`).join('L'), 'curve') + shape(`M${left} ${top - 4}V${bottom}H${right + 3}`, 'axis') +
    [0, 20, 40, 60, 80, 100].map(f => text(left - 1.500, py(f) + 1.500, f, 'end tiny')).join('') + xs.map(x => text(px(x), bottom + 6, x, 'tiny')).join('') + text(left + 2, top - 3, 'F (N)', 'start tiny') + text(right, bottom + 11, 'x (m)', 'end tiny') +
    meter(106, 16, bottom, done / exercise.fields[0].answer, setting.W === undefined ? 0 : off) + text(117, 11, asked(setting.W, 'J'), 'end answer');
};

SCENES.workSled = (exercise, setting, p) => {
  const { m, f, angle, mu, x } = exercise.values, ground = 58, at = 16 + 58 * p * p, dx = 18 * Math.cos(degrees(angle)), dy = 18 * Math.sin(degrees(angle)), right = isRight(exercise, setting), there = p >= 0.97;
  return floor(ground) + box(at, ground, withUnit(m, 'kg'), { high: 12 }) + arrow(at + 9.500, ground - 8, at + 9.500 + dx, ground - 8 - dy, 'arrow given') + text(at + 12 + dx, ground - 8 - dy, withUnit(f, 'N'), 'start') + line(at + 9.500, ground - 8, at + 22, ground - 8, 'dots') + text(at + 25, ground - 2.500, `${angle}°`, 'small') +
    text(6, 14, `μ = ${showNumber(mu)}`, 'start') + size(16, 74, 69, withUnit(x, 'm')) + text(114, 14, there ? withUnit(exercise.fields[0].answer, 'm/s') : asked(setting.v, 'm/s'), (there && !right ? 'wrong' : 'answer') + ' end large');
};

/* ---------- Energy bars ---------- */

const CHART = { top: 42, bottom: 71, left: 34, right: 116 };

function barsScene(exercise, setting, p, { selected }) {
  const { type, values, extra, fields } = exercise, { a, b, u = 0, W = 0, k } = values, { all } = extra, high = fields[0].high, { top, bottom, left, right } = CHART, tall = energy => (bottom - top) * energy / high;
  // The track: A on the left, B on the right
  const ground = 34, scale = 20 / Math.max(a, b), ya = ground - a * scale, yb = ground - b * scale, points = Array.from({ length: 61 }, (_, i) => { const x = 14 + i * 1.5; return [x, x < 52 ? slide(ya, ground, 18, 50, x) : slide(ground, yb, 54, 90, x)]; });
  const at = ride(k ? points.slice(0, 50) : points, (x, y) => 0.35 + Math.sqrt(Math.max(0, y - Math.min(ya, yb)) / 20), p), wide = (right - left) / fields.length;
  const parts = [shape('M' + points.map(([x, y]) => `${x} ${y}`).join('L') + `V${ground}H14Z`, 'hill'), rails(points), text(6, ya + 1, 'A', 'large'), text(114, yb + 1, 'B', 'large'),
    text(20, ya - 10, u ? `${a} m, ${withUnit(u, 'm/s')}` : `${a} m`, 'start small'), text(104, yb - (k ? 3 : 11), `${b} m`, 'end small')];
  if (k) parts.push(spring(93, 106, yb - 4), hatch(106, yb - 9, 106, yb, 3, 3), line(100, yb, 107, yb, 'line'));
  parts.push(group(`translate(${at.x} ${at.y}) rotate(${at.angle}) scale(.7)`, cart(0, 0, at.x * 40)));
  // Left: all the energy at A. It runs out of that bar while yours are checked.
  const rest = 1 - smooth(p), sum = fields.reduce((total, { id }) => total + setting[id], 0);
  parts.push(rect(10, bottom - tall(all), 14, tall(all), 'meter', 1), rect(10, bottom - tall(all) * rest, 14, tall(all) * rest, 'fill', 1), text(17, bottom + 6, W ? 'A + W' : 'A', 'tiny'), text(17, bottom - tall(all) - 1.5, p > 0 ? withUnit(all, 'J') : '', 'small'));
  fields.forEach((field, i) => {
    const x = left + wide * i + wide * 0.18, value = setting[field.id], good = isFieldRight(field, value), wideBar = wide * 0.64;
    parts.push(rect(x, bottom - tall(value), wideBar, tall(value), p === 1 ? (good ? 'bar good' : 'bar bad') : field.id === selected ? 'bar chosen' : 'bar', 1), text(x + wideBar / 2, bottom + 6, field.name.replace('_', ''), 'tiny'), text(x + wideBar / 2, bottom - tall(value) - 1.5, showNumber(value), 'small'));
  });
  parts.push(line(8, bottom, 118, bottom, 'axis'));
  if (p > 0) parts.push(line(8, bottom - tall(all), 118, bottom - tall(all), 'dots'), text(118, bottom - tall(all) - 1.5, `Σ = ${withUnit(sum, 'J')}`, `end small ${sum === all ? 'answer' : 'wrong'}`));
  return parts.join('');
}
for (const type of ['barsPlain', 'barsLoss', 'barsSpring', 'barsMotor']) {
  SCENES[type] = barsScene;
  TOUCH[type] = {
    grab: ({ fields }, setting, x, y) => (y < CHART.top - 6 || x < CHART.left - 4 ? null : fields[clamp(Math.floor((x - CHART.left) / (CHART.right - CHART.left) * fields.length), 0, fields.length - 1)].id),
    drag: ({ fields }, setting, id, x, y) => fields[0].high * (CHART.bottom - y) / (CHART.bottom - CHART.top)
  };
}
