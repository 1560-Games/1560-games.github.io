/*
  Ride the graph, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js
  and lab-screen.js. The pictures of braking and throwing are not to scale; the ride and its graphs are.
*/

const TOPIC_ICONS = {
  gates: '<path d="M2 19h20M6 19V8l5 2-5 2M17 19V5l5 2-5 2"/>',
  follow: '<path d="M4 3v17h17M4 17l5-7 5 3 6-8"/>',
  brake: '<path d="M2 18h20M4 8h9l2 6H4zM20 5v13"/><circle cx="7" cy="16" r="1.500"/><circle cx="12" cy="16" r="1.500"/>',
  circle: '<circle cx="12" cy="12" r="8"/><path d="M12 12h8M20 12l-2.500-3M20 12l2-3.500"/><circle cx="12" cy="12" r="1"/>',
  up: '<path d="M5 21h14M12 17V9M9 12l3-3 3 3"/><circle cx="12" cy="4.500" r="2"/>'
};
const TEST_TIMES = { gatesRide: 5500, gatesSteady: 5500, followRide: 5500, followSteady: 5500, brakeWay: 3200, brakeReact: 3600, brakeHard: 3600, brakeSlope: 3600, circleTurn: 4000, circleOmega: 4000, circleSpeed: 4000, circleWheel: 4000, circleBend: 3400, upRoof: 3200, upLong: 3200, upLongHigh: 3200 };
const missOf = () => null;

/* ---------- A ride with a graph ---------- */

const GRAPH = { left: 13, right: 115, top: 39, bottom: 73 };

// The speeds of the player and the places that follow from them
function rideOf({ values, fields }, setting) {
  const { steady, stretches, v0 } = values, t = [], v = [v0], x = [0];
  for (let i = 0; i <= stretches; i++) t.push(values['t' + i]);
  for (let i = 1; i <= stretches; i++) {
    v.push(setting['v' + i]);
    x.push(x[i - 1] + (steady ? v[i] : (v[i - 1] + v[i]) / 2) * (t[i] - t[i - 1]));
  }
  // Where the cart is at a moment, and how fast it goes
  const at = moment => {
    const i = Math.max(1, t.findIndex((end, k) => k > 0 && moment <= end)), from = steady ? v[i] : v[i - 1], lasts = t[i] - t[i - 1], s = clamp(moment - t[i - 1], 0, lasts);
    const speed = from + (steady ? 0 : (v[i] - from) * s / lasts);
    return { place: x[i - 1] + (from + speed) / 2 * s, speed };
  };
  return { t, v, x, at, last: t.at(-1), low: fields[0].low, high: fields[0].high };
}
const graphX = (moment, last) => GRAPH.left + (GRAPH.right - GRAPH.left) * moment / last;
const graphY = (value, low, high, { top, bottom } = GRAPH) => bottom - (bottom - top) * (value - low) / (high - low);

// The axes with a line for every second and every few metres per second
function axes(area, t, low, high, step, words) {
  const { left, right, top, bottom } = area, last = t.at(-1), lines = [], names = [];
  for (let s = 0; s <= last; s++) lines.push(`M${graphX(s, last)} ${top}V${bottom}`);
  for (let value = Math.ceil(low / step) * step; value <= high; value += step) {
    lines.push(`M${left} ${graphY(value, low, high, area)}H${right}`);
    names.push(text(left - 1.5, graphY(value, low, high, area) + 1.5, showNumber(value), 'end tiny'));
  }
  return shape(lines.join(''), 'grid') + shape(`M${left} ${top - 2}V${bottom}M${left} ${graphY(0, low, high, area)}H${right + 2}`, 'axis') +
    names.join('') + text(left + 1.5, top - 0.5, words, 'start tiny');
}

function speedGraph(exercise, setting, p, { selected }) {
  const { t, v, last, low, high, at } = rideOf(exercise, setting), { steady } = exercise.values, zero = graphY(0, low, high);
  const points = [], handles = [];
  for (let i = 1; i < t.length; i++) {
    points.push([graphX(t[i - 1], last), graphY(steady ? v[i] : v[i - 1], low, high)], [graphX(t[i], last), graphY(v[i], low, high)]);
    handles.push(circle(steady ? (graphX(t[i - 1], last) + graphX(t[i], last)) / 2 : graphX(t[i], last), graphY(v[i], low, high), selected === 'v' + i ? 3 : 2.3, selected === 'v' + i ? 'handle chosen' : 'handle'));
  }
  const path = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  const now = p > 0 ? p * last : null;
  return axes(GRAPH, t, low, high, 4, 'v (m/s)') + shape(`${path}V${zero}H${GRAPH.left}Z`, 'area') + shape(path, 'curve asked') +
    t.slice(1).map(moment => text(graphX(moment, last), GRAPH.bottom + 5, `${moment} s`, 'tiny')).join('') + (p > 0 && p < 1 ? '' : handles.join('')) +
    (now === null ? '' : line(graphX(now, last), GRAPH.top, graphX(now, last), GRAPH.bottom, 'dots') + circle(graphX(now, last), graphY(at(now).speed, low, high), 1.8, 'ball'));
}

// The track with its gates. A gate turns mint when the cart is there at the right moment, and red when it is not.
function gatesScene(exercise, setting, p, look) {
  const { values, fields } = exercise, right = rideOf(exercise, rightAnswer(exercise)), mine = rideOf(exercise, setting), { stretches } = values;
  const low = Math.min(...right.x), high = Math.max(...right.x), ground = 24, now = p * right.last;
  const across = place => 11 + 98 * (place - low) / (high - low);
  const gates = Array.from({ length: stretches + 1 }, (_, i) => {
    const x = across(right.x[i]), passed = p > 0 && now >= right.t[i] - 1e-6 && i > 0, good = Math.abs(mine.x[i] - right.x[i]) < 0.01;
    return shape(`M${x} ${ground}V8`, 'pole') + shape(`M${x} 8l7 2.500-7 2.500z`, !passed ? 'flag' : good ? 'flag good' : 'flag bad') +
      text(x, 5.500, `${right.t[i]} s`, passed ? (good ? 'answer' : 'wrong') : '') + text(x, ground + 6, withUnit(right.x[i], 'm'), 'on-floor');
  }).join('');
  const place = clamp(across(mine.at(now).place), -12, 132);
  return rect(-240, ground, 600, 8, 'floor', 0) + gates + cart(place, ground, place * 26) + speedGraph(exercise, setting, p, look);
}
SCENES.gatesRide = SCENES.gatesSteady = gatesScene;

// The graph of the place, with your own ride drawn over it during the test
const PLACES = { left: GRAPH.left, right: GRAPH.right, top: 8, bottom: 31 };
function followScene(exercise, setting, p, look) {
  const right = rideOf(exercise, rightAnswer(exercise)), mine = rideOf(exercise, setting), { last, t, x } = right;
  const low = Math.min(0, ...x), high = Math.max(...x), step = high - low > 40 ? 20 : high - low > 20 ? 10 : 5;
  const curve = (ride, until) => Array.from({ length: 61 }, (_, i) => i / 60 * last).filter(moment => moment <= until + 1e-6)
    .map((moment, i) => `${i ? 'L' : 'M'}${round(graphX(moment, last), 2)} ${round(graphY(clamp(ride.at(moment).place, low - 8, high + 8), low, high, PLACES), 2)}`).join('');
  // The words stand above a point, or under it near the top or when the point before is too close
  let before = null;
  const points = t.map((moment, i) => {
    const px = graphX(moment, last), y = graphY(x[i], low, high, PLACES), close = before && px - before.px < 15 && Math.abs(y - before.y) < 8;
    const above = close ? !before.above : y > 13, isLast = i === t.length - 1;
    before = { px, y, above };
    return circle(px, y, 1.2, 'point') + (i ? text(px - (isLast ? 1 : 0), y + (above ? -2.5 : 6), withUnit(x[i], 'm'), isLast ? 'end' : '') : '');
  }).join('');
  return axes(PLACES, t, low, high, step, 'x (m)') + shape(curve(right, last), 'curve') + (p > 0 ? shape(curve(mine, p * last), 'curve trace') : '') + points + speedGraph(exercise, setting, p, look);
}
SCENES.followRide = SCENES.followSteady = followScene;

const TOUCH = {};
for (const type of ['gatesRide', 'gatesSteady', 'followRide', 'followSteady']) {
  TOUCH[type] = {
    // The whole column around a point works, so nobody has to aim
    grab({ values, fields }, setting, x, y) {
      if (y < GRAPH.top - 6) return null;
      const last = values['t' + values.stretches], from = i => graphX(values['t' + i], last);
      const places = fields.map((_, i) => (values.steady ? (from(i) + from(i + 1)) / 2 : from(i + 1)));
      return fields[places.reduce((best, place, i) => (Math.abs(place - x) < Math.abs(places[best] - x) ? i : best), 0)].id;
    },
    drag: ({ fields }, setting, id, x, y) => {
      const { low, high } = fields[0];
      return low + (high - low) * (GRAPH.bottom - y) / (GRAPH.bottom - GRAPH.top);
    }
  };
}

/* ---------- Braking ---------- */

function brakeScene(exercise, setting, p) {
  const { type, values } = exercise, ground = 58, wall = 108, front = 8, asksWay = type !== 'brakeHard', off = offBy(exercise, setting, { most: 1.5, least: 0.35 });
  const { v, km, r = 0, angle = 0 } = values, a = values.a ?? exercise.extra?.a, speed = km ? km / 3.6 : v, answer = exercise.fields[0].answer, strong = asksWay ? a : answer;
  const reacts = speed * r, brakes = speed * speed / (2 * strong), all = reacts + brakes, scale = 56 / all;    // the right distance is 56 wide
  const markAt = wall - 56 * (asksWay ? off : 1);                          // where the driver sees it
  const reactWay = reacts * scale, brakeWay = brakes * scale / (asksWay ? 1 : off), run = markAt - front - 8;
  // Three parts, each with the time it really takes: driving, reacting, braking
  const pace = speed * scale, times = [Math.max(0, run) / pace, reactWay / pace, 2 * brakeWay / pace], whole = times[0] + times[1] + times[2], now = p * whole * 1.08;
  let way = Math.min(now, times[0] + times[1]) * pace;
  const slow = clamp(now - times[0] - times[1], 0, times[2]);
  if (slow > 0) way += pace * slow - pace * slow * slow / (2 * times[2]);
  const nose = Math.min(front + 8 + way, wall), hits = off < 1 && front + 8 + way >= wall - 0.1, x = nose - 8;
  const words = asksWay ? asked(setting.s, 'm') : `${values.s} m`;
  const tilt = inside => (angle ? group(`rotate(${angle} 60 ${ground - 6})`, inside) : inside);
  return tilt(floor(ground) + rect(wall, ground - 26, 7, 26, 'pillar') + cart(x, ground, way * 26) +
    (hits ? shape(`M${wall - 3} ${ground - 20}l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z`, 'bump') : '') +
    shape(`M${markAt} ${ground}V${ground - 24}`, 'dots') + size(markAt, wall, 68, words, asksWay) +
    arrow(x + 8, ground - 7, x + 8 + 10 * (1 - slow / (times[2] || 1)), ground - 7, 'arrow given')) +
    text(20, 14, km ? `${km} km/h` : `v = ${v} m/s`, 'large') + (r ? text(20, 23, `t = ${withUnit(r, 's')}`) : '') +
    (angle ? text(60, 14, `${angle}°, μ = ${showNumber(values.mu)}`, 'start') : asksWay ? text(60, 14, `a = ${withUnit(a, 'm/s²')}`, 'start') : text(60, 14, `a = ${asked(setting.a, 'm/s²')}`, 'start answer large'));
}
SCENES.brakeWay = SCENES.brakeReact = SCENES.brakeHard = SCENES.brakeSlope = brakeScene;

/* ---------- Up from a roof, and down to the ground ---------- */

SCENES.upRoof = (exercise, setting, p) => {
  const { v, h, g } = exercise.values, ground = 72, off = offBy(exercise, setting, { most: 1.45, least: 0.5 }), airtime = exercise.fields[0].answer;
  const highest = h + v * v / (2 * g), scale = 50 / highest, y = metres => ground - metres * scale, now = p * airtime * Math.max(1, Math.min(off, 1.3));
  const height = Math.max(0, h + v * now - g * now * now / 2), stop = airtime * off, isThere = p > 0 && now >= stop - 1e-6, x = 66;
  return floor(ground) + rect(30, y(h), 29, ground - y(h), 'tower') + sizeUp(24, y(h), ground, withUnit(h, 'm'), false, -1) +
    arrow(x + 8, y(h) - 2, x + 8, y(h) - 15, 'arrow given') + text(x + 11, y(h) - 7, withUnit(v, 'm/s'), 'start') +
    text(24, 12, p > 0 ? withUnit(round(Math.min(now, stop) / stop * setting.t), 's') : asked(setting.t, 's'), 'answer large') +
    shape(`M${x - 10 + (isThere ? 6 : 0)} ${ground - 6}h-6v5h6M${x + 10 - (isThere ? 6 : 0)} ${ground - 6}h6v5h-6`, isThere && off === 1 ? 'glove caught' : 'glove') +
    circle(x, y(height) - 2.4, 2.4, 'ball');
};

/* ---------- Round and round ----------
   Two dots go round: the grey one as it really goes, and the mint one with your number. They only stay together when you are right. */

function circleScene(exercise, setting, p) {
  const { type, values, extra } = exercise, { r, n, s, d, km } = values, field = exercise.fields[0], off = offBy(exercise, setting, { most: 1.4, least: 0.3 });
  const x = 60, y = 40, far = 27, turns = 1.5, angle = p * turns * 360, at = (turned, way = far) => [x + way * Math.sin(degrees(turned)), y - way * Math.cos(degrees(turned))];
  const [x1, y1] = at(angle), [x2, y2] = at(angle * off), asksOmega = type === 'circleOmega', asksTurns = type === 'circleWheel';
  const words = asked(setting[field.id], field.unit);
  return circle(x, y, far, 'rim') + circle(x, y, 1.5, 'point') + line(x, y, x1, y1, 'line') + circle(x1, y1, 3, 'wheel') +
    (p > 0 ? circle(x2, y2, 3, 'handle') : '') +
    group(`rotate(${angle * off} ${x} ${y})`, asksOmega || asksTurns ? '' : arrow(x + 2, y - far, x + 17, y - far, 'arrow asked')) +
    (asksOmega || asksTurns ? turnArrow(x, y, 11, 160, 20, 'arrow asked') : '') + text(asksOmega || asksTurns ? x : 98, asksOmega || asksTurns ? y + 10 : 12, words, 'answer large') +
    text(6, 14, d ? `d = ${withUnit(d, 'cm')}` : `r = ${withUnit(r, 'm')}`, 'start') + text(6, 72, n ? withUnit(n, 'min⁻¹') : km ? withUnit(km, 'km/h') : `T = ${withUnit(s, 's')}`, 'start');
}
SCENES.circleTurn = SCENES.circleOmega = SCENES.circleSpeed = SCENES.circleWheel = circleScene;

// A car in a bend, from above. Too fast and it slides out.
SCENES.circleBend = (exercise, setting, p) => {
  const { r, mu } = exercise.values, off = offBy(exercise, setting, { most: 1.6 }), x = 14, y = 76, far = 52, angle = 90 * Math.min(1, p * 1.05 * Math.min(1, off));
  const slides = off > 1 ? 34 * during(p, 0.35, 1) ** 2 * (off - 0.6) : 0, way = far + slides, cx = x + way * Math.sin(degrees(angle)), cy = y - way * Math.cos(degrees(angle));
  return shape(`M${x} ${y - far - 9}A${far + 9} ${far + 9} 0 0 1 ${x + far + 9} ${y}H${x + far - 9}A${far - 9} ${far - 9} 0 0 0 ${x} ${y - far + 9}Z`, 'floor') +
    shape(`M${x} ${y - far}A${far} ${far} 0 0 1 ${x + far} ${y}`, 'dots') + line(x, y, x + far * 0.7, y - far * 0.7, 'line') + text(x + 14, y - 23, `r = ${withUnit(r, 'm')}`, 'start') +
    group(`translate(${cx} ${cy}) rotate(${angle + (slides ? slides * 1.2 : 0)})`, rect(-6, -3.5, 12, 7, 'box', 2) + rect(0, -2.6, 3, 5.2, 'wheel', 0.6)) +
    text(114, 14, asked(setting.km, 'km/h'), 'answer large end') + text(114, 23, `μ = ${showNumber(mu)}`, 'end');
};

/* ---------- Straight up ---------- */

function upScene(exercise, setting, p) {
  const { type, values } = exercise, { g } = values, ground = 72, top = 14, x = 60, off = offBy(exercise, setting, { most: 1.45, least: 0.5 });
  const right = rightAnswer(exercise), v = values.v ?? right.v ?? Math.sqrt(2 * g * values.h);
  const highest = v * v / (2 * g), scale = 46 / highest;                   // the ball gets 46 high when all is right
  const asksHeight = type === 'upHigh', asksSpeed = type === 'upSpeed', asksTime = type.startsWith('upLong'), y = metres => ground - 5 - metres * scale;
  // Too much speed goes higher: with the square of the speed
  const start = asksSpeed ? v * Math.min(off, 1.15) : v, airtime = 2 * start / g, now = p * airtime * (asksTime ? Math.max(1, Math.min(off, 1.3)) : 1);
  const height = Math.max(0, start * now - g * now * now / 2);
  const parts = [floor(ground), rect(x - 5, ground - 5, 10, 5, 'metal')];
  if (asksHeight || asksSpeed) {
    const bell = asksHeight ? highest * Math.min(off, 1.2) : highest, reached = p > 0 && start * start / (2 * g) >= bell - 1e-6 && now >= start / g - Math.sqrt(Math.max(0, start * start - 2 * g * bell)) / g;
    const known = !asksHeight || setting.h !== undefined;
    parts.push(shape(`M${x - 6} ${y(bell) - 2.500}a6 6 0 0 1 12 0z`, reached ? 'bell rings' : 'bell'), sizeUp(x + 20, y(0), y(bell), asksHeight ? asked(setting.h, 'm') : withUnit(values.h, 'm'), asksHeight));
    if (!known) parts.push(text(x + 9, y(bell) - 3, '?', 'answer start'));
  }
  if (type === 'upAt') {
    parts.push(line(x - 12, y(values.h), x + 12, y(values.h), 'dots'), sizeUp(x + 20, y(0), y(values.h), withUnit(values.h, 'm')));
    parts.push(text(x - 15, y(values.h) + 1.800, asked(setting.w, 'm/s'), 'end answer large'));
    if (p > 0) {
      const speed = Math.abs(start - g * now), passed = height >= values.h || now > start / g;
      parts.push(text(24, 14, withUnit(round(passed && p === 1 ? right.w : speed), 'm/s'), 'large'));
    }
  }
  if (asksTime) {
    if (values.h) parts.push(sizeUp(x + 20, y(0), y(values.h), withUnit(values.h, 'm')));
    const given = setting.t, stop = airtime * off, isThere = p > 0 && now >= stop - 1e-6;
    parts.push(text(24, 14, p > 0 ? withUnit(round(Math.min(now, stop) / (airtime * off) * (given ?? 0)), 's') : asked(given, 's'), 'answer large'));
    // The glove closes at the time you typed
    parts.push(shape(`M${x - 10 + (isThere ? 6 : 0)} ${ground - 9}h-7v5h7M${x + 10 - (isThere ? 6 : 0)} ${ground - 9}h7v5h-7`, isThere && off === 1 ? 'glove caught' : 'glove'));
  }
  const known = values.v !== undefined;
  if (known || asksSpeed) parts.push(arrow(x - 14, ground - 5, x - 14, ground - 19, asksSpeed ? 'arrow asked' : 'arrow given'), text(x - 17, ground - 10, asksSpeed ? asked(setting.v, 'm/s') : withUnit(values.v, 'm/s'), asksSpeed ? 'end answer' : 'end'));
  // The ball: gone past the glove when that closed too late, still in the air when it closed too early
  parts.push(circle(x, clamp(y(height) - 2.200, -20, ground), 2.4, 'ball'));
  return parts.join('');
}
SCENES.upHigh = SCENES.upSpeed = SCENES.upLong = SCENES.upLongHigh = SCENES.upAt = upScene;
