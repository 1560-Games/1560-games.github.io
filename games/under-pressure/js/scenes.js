/*
  Under pressure, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js
  and lab-screen.js. The pictures are not to scale.
*/

const TOPIC_ICONS = {
  press: '<path d="M2 8v12h20V6M8 8v8h4V6M2 12h6M12 10h10M5 2v6M3 6l2 2 2-2M17 8V2M15 4l2-2 2 2"/>',
  column: '<path d="M5 2v19h14V2M5 6h14M12 9v7M9.500 13.500L12 16l2.500-2.500"/>',
  gas: '<path d="M4 3v18h16V3M4 9h16M12 9V1"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="13" r="1"/><circle cx="12" cy="18" r="1"/>',
  cylinder: '<path d="M2 7h13v10H2zM7 7v10M7 12h15M19 9l3 3-3 3"/>',
  float: '<path d="M2 14c2 0 2 2 4 2s2-2 4-2 2 2 4 2 2-2 4-2 2 2 4 2M6 13V6h12v7M12 23v-4M10 21l2-2 2 2"/>'
};
const TEST_TIMES = {};
const TOUCH = {};
const missOf = () => null;

const LIQUIDS = { water: 'water', seaWater: 'water', oilLiquid: 'oil', petrol: 'petrol', glycerine: 'glycerine' };

// A round gauge. part: where the needle is, from 0 to 1. The line shows your answer.
function gauge(x, y, r, part, mark, words, kind = '') {
  const at = (q, far) => `${round(x + far * Math.sin((q * 270 - 135) * Math.PI / 180), 2)} ${round(y - far * Math.cos((q * 270 - 135) * Math.PI / 180), 2)}`;
  const ticks = Array.from({ length: 11 }, (_, i) => `M${at(i / 10, r - 1)}L${at(i / 10, r - 2.500)}`).join('');
  return circle(x, y, r, 'dial') + shape(ticks, 'tick') + (mark === null ? '' : shape(`M${at(mark, r + 1.500)}L${at(mark, r - 3.500)}`, 'goal')) + shape(`M${x} ${y}L${at(part, r - 2.500)}`, 'needle') + circle(x, y, 1.2, 'wheel') + (words ? text(x, y + r + 7, words, kind) : '');
}
// The gauge goes to the real value, and your answer is the green mark on the edge
const gaugeFor = (exercise, setting, p, x, y, r, unit, from = 0) => {
  const given = setting.x, off = offBy(exercise, setting, { most: 1.5, least: 0.2 });
  return gauge(x, y, r, from + (0.62 - from) * smooth(p), given === undefined ? null : 0.62 * off, asked(given, unit), 'answer large');
};

/* ---------- The press ---------- */

SCENES.pressFloor = (exercise, setting, p) => {
  const { m, A } = exercise.values, off = offBy(exercise, setting, { most: 1.5, least: 0.4 }), arrows = [0, 1, 2, 3, 4];
  return floor(52) + box(44, 52, withUnit(m, 'kg'), { wide: 36, high: 24 }) + arrows.map(i => arrow(29 + i * 7.500, 52, 29 + i * 7.500, 52 + 12 * smooth(p), 'arrow given')).join('') + text(44, 74, `A = ${withUnit(A, 'cm²')}`, 'on-floor') +
    gauge(94, 30, 15, 0.62 * smooth(p), setting.x === undefined ? null : 0.62 * off, '') + text(94, 60, asked(setting.x, 'kPa'), 'on-floor answer large');
};

// Two pistons on one liquid. up: how far the big one has risen, wide: their widths.
function pistons({ up = 0, narrow = 12, wide = 40, x1 = 26, x2 = 82, y = 46, load = '', loadKind = 'box' }) {
  const ground = 70, down = Math.min(16, up * wide / narrow), ya = y - 10 + down, yb = y - up;
  return shape(`M${x1 - narrow / 2} ${ya}V${ground}H${x2 + wide / 2}V${yb}H${x2 - wide / 2}V62H${x1 + narrow / 2}V${ya}Z`, 'oil') + shape(`M${x1 - narrow / 2} 22V${ground}H${x2 + wide / 2}V30M${x2 - wide / 2} 30V62H${x1 + narrow / 2}V22`, 'glass') +
    rect(x1 - narrow / 2 + 0.5, ya - 3, narrow - 1, 3, 'piston') + rect(x2 - wide / 2 + 0.5, yb - 4, wide - 1, 4, 'piston') + line(x1, ya - 3, x1, ya - 12, 'rod') + (load ? box(x2, yb - 4, load, { wide: Math.min(30, wide - 6), high: 13, isAsked: loadKind === 'asked' }) : '');
}

function pressScene(exercise, setting, p) {
  const { type, values } = exercise, { f, a, b, d, D, m, s, y } = values, stroke = type === 'pressStroke', jack = type === 'pressJack', off = stroke ? offBy(exercise, setting, { id: 'f' }) : offBy(exercise, setting), ratio = a && !jack ? Math.sqrt(b / a) : D / d;
  const wide = 40, narrow = Math.max(7, wide / ratio), lifts = !m || off >= 1, up = (lifts ? 9 * (stroke ? 1 + missBy(exercise, setting, 'h') * 0.5 : 1) : 0) * smooth(p), ya = 36 + Math.min(16, up * wide / narrow);
  const label = 'F₂ = ' + asked(setting.x, 'N'), asks = !m;
  const parts = [pistons({ up, narrow, load: m ? withUnit(m, 'kg') : ' ', loadKind: 'box' })];
  if (asks) parts.push(arrow(82, 40 - up, 82, 40 - up - 24 * off, 'arrow asked'), text(77, 11, label, 'end answer large'));
  if (jack) parts.push(line(4, ya - 24 + 6, 44, ya - 12 - 1, 'lever'), circle(44, ya - 13, 1.5, 'wheel'), arrow(5, ya - 34, 5, ya - 20, 'arrow asked'), text(9, ya - 28, asked(setting.x, 'N'), 'start answer'), text(116, 10, `a = ${withUnit(a, 'mm')}`, 'end'), text(116, 18, `b = ${withUnit(b, 'mm')}`, 'end'), text(70, 10, `η = ${y} %`));
  else parts.push(arrow(26, ya - 27, 26, ya - 13, stroke ? 'arrow asked' : 'arrow given'), text(28 + narrow / 2, ya - 19, stroke ? asked(setting.f, 'N') : withUnit(f, 'N'), stroke ? 'start answer' : 'start'));
  if (stroke) parts.push(text(31, 10, `s = ${withUnit(s, 'cm')}`, 'start'), line(58, 46, 106, 46, 'dots'), text(116, 12, `h = ${asked(setting.h, 'mm')}`, 'end answer large'));
  parts.push(text(26, 77, a && !jack ? withUnit(a, 'cm²') : withUnit(d, 'mm')), text(82, 77, a && !jack ? withUnit(b, 'cm²') : withUnit(D, 'mm')));
  return parts.join('');
}
for (const type of ['pressForce', 'pressDiameter', 'pressStroke', 'pressJack']) SCENES[type] = pressScene;

/* ---------- Columns of liquid ---------- */

function columnScene(exercise, setting, p) {
  const { type, values } = exercise, { l, r, h, o } = values, depth = type === 'columnDepth', off = offBy(exercise, setting, { most: 1.25, least: 0.3 }), top = 16, low = 60, q = smooth(p);
  // The sensor sinks. With an asked depth it sinks as deep as you say, and the gauge shows what it feels there.
  const y = top + (low - top) * q * (depth ? off : 1) * (depth ? 0.8 : 1), line1 = depth ? top + (low - top) * 0.8 * (setting.x === undefined ? 1 : off) : low;
  return shape(`M10 ${top}V72H66V${top}Z`, LIQUIDS[l]) + shape('M10 6V72H66V6', 'glass') + text(38, 69, `${t(l)}, ${withUnit(r, 'kg/m³')}`, 'on-liquid small') + sizeUp(17, top, line1, depth ? asked(setting.x, 'm') : withUnit(h, 'm'), depth) +
    shape(`M44 ${y}V-20M44 -20H92V20`, 'wire') + rect(40, y - 2, 8, 4, 'wheel', 1.500) +
    (depth ? gauge(92, 30, 15, 0.62 * q * off, 0.62, withUnit(values.p, 'kPa'), 'large') : gaugeFor(exercise, setting, p, 92, 30, 15, 'kPa', o ? 0.18 : 0)) + (o ? text(92, 66, `p₀ = ${withUnit(o, 'hPa')}`) : '');
}
for (const type of ['columnPressure', 'columnDepth', 'columnTotal']) SCENES[type] = columnScene;

SCENES.columnTube = (exercise, setting, p) => {
  const { k, h, n } = exercise.values, off = offBy(exercise, setting, { most: 1.4, least: 0.3 }), join = 56, high = 34, water = high * n / 1000, left = join - high, right = join - water * smooth(during(p, 0, 1)), guess = join - water * (setting.x === undefined ? 1 : off);
  return shape(`M36 ${join}V70H84V${right}H70V58H50V${join}Z`, 'water') + rect(36, left, 14, high, LIQUIDS[k], 0) + shape('M36 8V70H84V8M50 8V58H70V8', 'glass') + line(30, join, 90, join, 'dots') + sizeUp(28, left, join, withUnit(h, 'cm'), false, -1) +
    (setting.x === undefined ? '' : line(66, guess, 88, guess, 'goal')) + sizeUp(91, guess, join, asked(setting.x, 'cm'), true) + text(33, 14, t(k), 'end') + text(88, 68, t('water'), 'start');
};

SCENES.columnGate = (exercise, setting, p) => {
  const { h, b } = exercise.values, off = offBy(exercise, setting, { most: 1.4, least: 0.4 }), top = 18, low = 66, q = smooth(p), rows = [1, 2, 3, 4, 5, 6];
  return floor(low) + rect(-200, top, 268, low - top, 'water', 0) + rect(68, 10, 4, low - 10, 'gate', 0) + rows.map(i => { const y = top + (low - top) * i / 6.500; return arrow(68 - 6 * i * q, y, 68, y, 'arrow given', 2.400); }).join('') +
    arrow(72 + 26 * off, low - (low - top) / 3, 73, low - (low - top) / 3, 'arrow asked') + text(116, low - (low - top) / 3 - 6, asked(setting.x, 'kN'), 'end answer large') + sizeUp(12, top, low, withUnit(h, 'm')) + text(114, 16, `b = ${withUnit(b, 'm')}`, 'end');
};

/* ---------- Gases ---------- */

// A cylinder with a piston and a gas in it. part: how much of it is filled. The dots are always the same number.
function gasTank(x, part, { wide = 34, top = 12, low = 68, hot = false } = {}) {
  const high = (low - top - 4) * part, y = low - high, dots = Array.from({ length: 16 }, (_, i) => circle(x + 3 + (i * 0.618 + 0.3) % 1 * (wide - 6), y + 1 + (i + 0.5) / 16 * (high - 2), 0.9, 'dot')).join('');
  return rect(x, y, wide, high, hot ? 'gas hot' : 'gas', 0) + dots + shape(`M${x} ${top - 4}V${low}H${x + wide}V${top - 4}`, 'glass') + rect(x + 0.6, y - 4, wide - 1.2, 4, 'piston') + line(x + wide / 2, y - 4, x + wide / 2, y - 16, 'rod');
}

function gasScene(exercise, setting, p) {
  const { type, values } = exercise, { p: p1, V, W, q, s, t: heat } = values, volume = type === 'gasVolume', last = volume ? exercise.fields[0].answer : W, most = Math.max(V, last), offV = volume ? offBy(exercise, setting, { most: 1.4, least: 0.4 }) : 1;
  const go = smooth(p), now = (V + (last - V) * go) / most * 0.86, over = type === 'gasGauge' ? 1 : 0, end = over ? exercise.fields[0].answer : volume ? q : exercise.fields[0].answer, top = Math.max(p1, end) / 0.72, gaugeNow = heat === undefined ? ((p1 + over) * V / (V + (last - V) * go) - over) : p1 + (end - p1) * go;
  const mark = volume ? q / top : setting.x === undefined ? null : clamp(isRight(exercise, setting) ? end / top : end / top * offBy(exercise, setting, { most: 1.5, least: 0.2 }), 0, 1);
  const guess = 68 - 52 * 0.86 * last / most * offV;
  return gasTank(14, now, { hot: heat !== undefined && p > 0.5 }) + (volume && setting.x !== undefined ? line(10, guess, 52, guess, 'goal') : '') + text(31, 76, volume ? `${withUnit(V, 'l')} → ${asked(setting.x, 'l')}` : `${withUnit(V, 'l')} → ${withUnit(W, 'l')}`, volume ? 'answer' : '') + shape('M48 64H60V30H69', 'wire') +
    gauge(86, 30, 17, clamp(gaugeNow / top, 0, 1), mark, `${withUnit(p1, 'bar')} → ${volume ? withUnit(q, 'bar') : asked(setting.x, 'bar')}`, volume ? '' : 'answer') + (heat === undefined ? '' : text(86, 66, `${withUnit(s, '°C')} → ${withUnit(heat, '°C')}`));
}
for (const type of ['gasPressure', 'gasVolume', 'gasGauge', 'gasHeat']) SCENES[type] = gasScene;

SCENES.gasDiver = (exercise, setting, p) => {
  const { h, V } = exercise.values, off = offBy(exercise, setting, { most: 1.4, least: 0.5 }), top = 20, low = 68, y = low - 8 - (low - 8 - top - 4) * smooth(p), real = exercise.fields[0].answer / V, scale = 13 / Math.cbrt(real), pressure = 1 + (real - 1) * (y - top) / (low - top), r = scale * Math.cbrt(real / Math.max(1, pressure));
  return rect(-200, top, 520, 400, 'water', 0) + line(-200, top, 320, top, 'dots') + sizeUp(12, top, low - 8, withUnit(h, 'm')) + circle(62, y, r, 'balloon') + line(62, y + r, 62, y + r + 6, 'rope') + text(100, low - 6, withUnit(V, 'l'), 'on-liquid') + (setting.x === undefined ? '' : circle(62, top + 4, 13 * Math.cbrt(off), 'ghost')) + text(100, top - 6, asked(setting.x, 'l'), 'answer large');
};

SCENES.gasPump = (exercise, setting, p) => {
  const { T, p: from, q, v } = exercise.values, off = offBy(exercise, setting, { most: 1.4, least: 0.3 }), end = 0.62 * (from + (q - from) * off) / q, stroke = p === 0 || p === 1 ? 0 : Math.abs(Math.sin(p * 24));
  return floor(66) + rect(20, 30, 9, 34, 'gas', 0) + shape('M20 30V64H29V30', 'glass') + line(24.500, 30 + stroke * 16, 24.500, 12 + stroke * 16, 'rod') + line(17, 12 + stroke * 16, 32, 12 + stroke * 16, 'pole') + rect(20.500, 30 + stroke * 16, 8, 3, 'piston') + shape('M29 62C40 62 40 58 47 58', 'wire') +
    circle(62, 49, 16.500, 'tyre') + circle(62, 49, 9, 'rim') + text(62, 77, withUnit(T, 'l'), 'on-floor') + text(24.500, 77, withUnit(v, 'l'), 'on-floor') + gauge(98, 30, 14, 0.62 * from / q + (end - 0.62 * from / q) * p, 0.62, `${showNumber(from)} → ${withUnit(q, 'bar')}`) + text(24.500, 8, `${asked(setting.x)} ×`, 'answer large');
};

/* ---------- Air cylinders ---------- */

function cylinderScene(exercise, setting, p) {
  const { type, values } = exercise, { p: bar, A, d, D, y: percent, f } = values, both = type === 'cylinderBoth', choose = type === 'cylinderChoose', bore = choose ? setting.x ?? 40 : D ?? d ?? Math.sqrt(A) * 11, high = clamp(bore * 0.28, 10, 34), y = 34;
  const strong = choose ? !(setting.x < exercise.fields[0].answer) : true, go = strong ? smooth(both ? 1 - Math.abs(2 * p - 1) : p) : Math.min(0.04, p), at = 20 + go * 32, off = both || choose ? 1 : offBy(exercise, setting, { most: 1.5, least: 0.4 });
  const parts = [rect(14, y - high / 2, at - 14, high, both && p > 0.5 ? 'gas low' : 'gas', 0), rect(at + 4, y - high / 2, 64 - at - 4, high, both && p > 0.5 ? 'gas' : 'gas low', 0), rect(14, y - high / 2, 50, high, 'glass', 1), rect(at, y - high / 2 + 0.6, 4, high - 1.2, 'piston'), rect(at + 4, y - (both ? high * d / D / 2 : 1.6), 34, both ? high * d / D : 3.2, 'metal', 0.5)];
  if (choose) parts.push(box(at + 46, y + 7, withUnit(f, 'N'), { wide: 18, high: 14 }));
  else if (!both) parts.push(arrow(at + 40, y, at + 40 + 20 * off, y, 'arrow asked'), text(114, 14, asked(setting.x, 'N'), 'end answer large'));
  else parts.push(text(114, 12, `F₁ = ${asked(setting.o, 'N')} →`, 'end answer'), text(114, 21, `F₂ = ${asked(setting.i, 'N')} ←`, 'end answer'), text(100, 52, `D = ${withUnit(D, 'mm')}`), text(100, 60, `d = ${withUnit(d, 'mm')}`));
  parts.push(shape(`M20 ${y + high / 2}V62`, 'wire'), gauge(20, 66, 8, 0.6, null, ''), text(31, 65, withUnit(bar, 'bar'), 'start'), text(40, 74, percent ? `η = ${percent} %` : '', ''));
  if (!both) parts.push(text(58, 65, choose ? `d = ${asked(setting.x, 'mm')}` : A ? `A = ${withUnit(A, 'cm²')}` : `d = ${withUnit(d, 'mm')}`, choose ? 'start answer large' : 'start'));
  return parts.join('');
}
for (const type of ['cylinderArea', 'cylinderBore', 'cylinderChoose', 'cylinderBoth']) SCENES[type] = cylinderScene;

/* ---------- Floating ---------- */

const pool = (kind, top = 26) => rect(-200, top, 520, 400, kind, 0) + line(-200, top, 320, top, 'surface');

SCENES.floatPush = (exercise, setting, p) => {
  const { V, l } = exercise.values, y = 10 + smooth(p) * 38;
  return pool(LIQUIDS[l]) + line(44, -20, 44, y - 7, 'rope') + circle(44, y, 9, 'ball') + (p > 0.4 ? arrow(44, y + 24, 44, y + 11, 'arrow given') : '') + gaugeFor(exercise, setting, p, 94, 44, 14, 'N') + text(59, y + 2, withUnit(V, 'l'), 'start on-liquid') + text(8, 74, t(l), 'start on-liquid');
};

SCENES.floatCrane = (exercise, setting, p) => {
  const { m, V } = exercise.values, off = offBy(exercise, setting, { most: 1.5, least: 0.4 }), y = 66 - 14 * smooth(p) * (off < 1 ? 0 : 1);
  return pool('water', 24) + rect(-200, 68, 520, 100, 'floor', 0) + line(48, -20, 48, y - 15, 'rope') + box(48, y, withUnit(m, 'kg'), { wide: 26, high: 15 }) + arrow(48, y - 17, 48, y - 17 - 16 * off, 'arrow asked') + text(53, y - 22, asked(setting.x, 'N'), 'start answer large') + text(65, y - 5, withUnit(V, 'l'), 'start on-liquid') + arrow(34, y + 1, 34, y - 8, 'arrow given') + text(31, y - 3, 'F<tspan class="small" dy="1">A</tspan>', 'end');
};

SCENES.floatDepth = (exercise, setting, p) => {
  const { w, s, l, r, h } = exercise.values, off = offBy(exercise, setting, { most: 1.5, least: 0.3 }), top = 34, high = 34, right = high * s / r, real = right + Math.sin(p * 14) * 5 * (1 - p), start = 4, deep = start + (real - start) * during(p, 0, 0.35), mark = setting.x === undefined ? 0 : clamp(right * off, 2, 42);
  return pool(LIQUIDS[l], top) + rect(36, top + deep - high, 40, high, w === 'ice' ? 'ice' : 'wood', 1) + text(56, top + deep - high / 2 + 2, t(w), 'plain') + sizeUp(28, top + deep - high, top + deep, withUnit(h, 'cm'), false, -1) + (mark ? line(32, top + mark, 82, top + mark, 'goal') : '') + sizeUp(86, top, top + (mark || deep), asked(setting.x, 'cm'), true) + text(114, 12, withUnit(s, 'kg/m³'), 'end') + text(114, 76, withUnit(r, 'kg/m³'), 'end on-liquid');
};

SCENES.floatLoad = (exercise, setting, p) => {
  const { L, b, m, t: draft } = exercise.values, off = offBy(exercise, setting, { most: 1.6, least: 0.3 }), top = 44, part = m / (1.025 * L * b * draft), mark = 16, deep = mark * (part + (1 - part) * off * smooth(p)), y = top + deep, drop = (1 - during(p, 0, 0.4)) * -12;
  return pool('water', top) + shape(`M22 ${y - 24}H98L92 ${y}H28Z`, 'hull') + line(23.500, y - mark, 96.500, y - mark, 'goal') + box(60, y - 24 + drop, asked(setting.x, 't'), { wide: 34, high: 12, isAsked: true }) + text(60, y - 9, withUnit(m, 't'), 'on-box') + sizeUp(108, y - mark, y, '') + text(116, 74, `t = ${withUnit(draft, 'm')}`, 'end on-liquid') + text(6, 74, `${withUnit(L, 'm')} × ${withUnit(b, 'm')}`, 'start on-liquid');
};
