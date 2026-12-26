/*
  Knot of forces, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js
  and lab-screen.js. The pictures are not to scale, except the ones on a grid.
*/

const TOPIC_ICONS = {
  sum: '<path d="M3 21l7-13M8 8.500L10 8l.5 2M3 21l15-5M16 14.800l2 1.200-1.200 2M3 21L21 5M18 5h3v3"/>',
  balance: '<circle cx="12" cy="13" r="2.500"/><path d="M10 11L4 4M4 7V4h3M14 11l6-7M17 4h3v3M12 15.500V22M10 20l2 2 2-2"/>',
  split: '<path d="M4 20L18 6M14 6h4v4M4 20h14M4 20V6M18 10v10M8 6H4" /><path d="M16 18l2 2-2 2M2 8l2-2 2 2"/>',
  cables: '<path d="M2 3h20M4 3l8 9 8-9M12 12v3M8 15h8v6H8z"/>',
  grip: '<path d="M2 20h20M5 9h10v8H5zM15 13h6M19 11l2 2-2 2M4 23l2-3M9 23l2-3M14 23l2-3M19 23l2-3"/>'
};
const TEST_TIMES = { sumTwo: 2600, sumThree: 3200 };
const TOUCH = {};

// The usual mix-up: the resultant instead of the force that holds it, or the other way round
function missOf({ type, fields }, setting) {
  if (!/^(sum|balance)T/.test(type)) return null;
  return fields.every(({ id, answer }) => setting[id] === -answer) ? (type.startsWith('sum') ? 'thatHolds' : 'thatPulls') : null;
}

/* ---------- On the grid ---------- */

const KNOT = { x: 60, y: 40, square: 6.4 };
const place = ({ x, y }) => [KNOT.x + x / STEP * KNOT.square, KNOT.y - y / STEP * KNOT.square];
const drawGrid = shape(Array.from({ length: 31 }, (_, i) => `M${KNOT.x + (i - 15) * KNOT.square} -60V140`).join('') + Array.from({ length: 31 }, (_, i) => `M-40 ${KNOT.y + (i - 15) * KNOT.square}H160`).join(''), 'grid');
const force = (from, to, kind) => arrow(...from, ...to, kind);

// A name next to the end of an arrow, on the far side of the knot
function nameAt([x, y], words, kind = '') {
  const long = Math.hypot(x - KNOT.x, y - KNOT.y) || 1;
  return text(clamp(x + (x - KNOT.x) / long * 6, 5, 115), clamp(y + (y - KNOT.y) / long * 6 + 1.8, 4, 79), words, kind);
}

function gridScene(exercise, setting, p) {
  const { type, forces } = exercise, sums = type.startsWith('sum'), mine = { x: setting.x, y: setting.y }, middle = [KNOT.x, KNOT.y], parts = [drawGrid];
  if (sums) {
    // Head to tail: the arrows line up one after the other and end where the resultant ends
    let from = { x: 0, y: 0 };
    forces.forEach((one, i) => {
      const q = i === 0 ? 0 : smooth(during(p, (i - 1) / (forces.length - 1) * 0.8, i / (forces.length - 1) * 0.8)), start = { x: from.x * q, y: from.y * q };
      if (q > 0) parts.push(force(middle, place(one), 'arrow off'));
      parts.push(force(place(start), place({ x: start.x + one.x, y: start.y + one.y }), 'arrow given'), nameAt(place({ x: start.x + one.x, y: start.y + one.y }), `F${'₁₂₃'[i]}`));
      from = { x: from.x + one.x, y: from.y + one.y };
    });
    parts.push(force(middle, place(mine), 'arrow asked thick'), circle(...middle, 2, 'wheel'));
    if (p > 0.8) parts.push(circle(...place(from), 3.4, 'aim'));
  } else {
    // The ring goes where the sum of all forces pulls it
    const all = [...forces, mine], net = { x: all.reduce((sum, one) => sum + one.x, 0), y: all.reduce((sum, one) => sum + one.y, 0) }, size_ = Math.hypot(net.x, net.y), pull = size_ ? Math.min(16, 6 + size_ * 0.12) * smooth(p) / size_ : 0, dx = net.x * pull, dy = -net.y * pull;
    forces.forEach((one, i) => { const [x, y] = place(one); parts.push(line(KNOT.x + dx, KNOT.y + dy, x + (x - KNOT.x) * 9, y + (y - KNOT.y) * 9, 'rope soft-rope'), force([KNOT.x + dx, KNOT.y + dy], [x + dx, y + dy], 'arrow given'), nameAt([x + dx, y + dy], `F${'₁₂₃'[i]}`)); });
    const [x, y] = place(mine);
    parts.push(force([KNOT.x + dx, KNOT.y + dy], [x + dx, y + dy], 'arrow asked thick'), circle(...middle, 5.500, 'aim'), circle(KNOT.x + dx, KNOT.y + dy, 3, 'ring'));
    if (p < 1) parts.push(circle(x + dx, y + dy, 2.600, 'handle'));
    return parts.join('');
  }
  if (p < 1) parts.push(circle(...place(mine), 2.600, 'handle'));
  return parts.join('');
}
for (const type of ['sumTwo', 'sumThree', 'balanceTwo', 'balanceThree']) {
  SCENES[type] = gridScene;
  TOUCH[type] = { grab: () => 'x', drag: (exercise, setting, id, x, y) => ({ x: (x - KNOT.x) / KNOT.square * STEP, y: (KNOT.y - y) / KNOT.square * STEP }) };
}

/* ---------- With angles ---------- */

// An arrow from (x, y) under an angle. 0 is to the right and 90 is up.
const rayEnd = (x, y, long, angle) => [x + long * cosine(angle), y - long * sine(angle)];
const ray = (x, y, long, angle, kind) => arrow(x, y, ...rayEnd(x, y, long, angle), kind);
const label = (x, y, long, angle, words, kind = '') => { const [tx, ty] = rayEnd(x, y, long, angle); return text(tx, ty + 1.8, words, kind); };

SCENES.sumAngles = (exercise, setting, p) => {
  const { f, k, a, b } = exercise.values, [size_, angle] = exercise.fields.map(field => field.answer), scale = 50 / Math.max(f, k, size_), x = b > 90 ? 48 : 30, y = 68, off = offBy(exercise, setting, { id: 'r', most: 1.3, least: 0.5 }), turn = setting.t === undefined ? angle : clamp(setting.t, 0, 180);
  const [x1, y1] = rayEnd(x, y, f * scale, a), q = smooth(p), start = [x + (x1 - x) * q, y + (y1 - y) * q];
  return line(x - 34, y, x + 72, y, 'dots') + ray(x, y, f * scale, a, 'arrow given') + ray(...start, k * scale, b, 'arrow given') + label(...start, k * scale + 6, b, withUnit(k, 'N')) + label(x, y, f * scale + (a < 20 ? 0 : 9), a < 20 ? -8 : a - 9, withUnit(f, 'N')) +
    (a ? angleMark(x, y, 16, 0, a, `${a}°`, 'small') : '') + angleMark(x, y, 9, 0, b, '', '') + label(x, y, 12, b - 12, `${b}°`, 'small') + (setting.r === undefined ? '' : ray(x, y, size_ * scale * off, turn, 'arrow asked thick')) + text(114, 9, `F = ${asked(setting.r, 'N')}`, 'end answer') + text(114, 17, `α = ${asked(setting.t, '°')}`, 'end answer') + circle(x, y, 2, 'wheel');
};

SCENES.balanceAngles = (exercise, setting, p) => {
  const { f, k, a, b } = exercise.values, [size_, angle] = exercise.fields.map(field => field.answer), scale = 40 / Math.max(f, k, size_), off = setting.r === undefined ? 1 : clamp(setting.r / size_, 0.3, 1.6), turn = setting.t === undefined ? angle : clamp(setting.t, 0, 90);
  const right = isRight(exercise, setting), mineX = -size_ * off * cosine(turn), mineY = -size_ * off * sine(turn), netX = right ? 0 : f * cosine(a) + k * cosine(b) + mineX, netY = right ? 0 : f * sine(a) - k * sine(b) + mineY, net = Math.hypot(netX, netY) || 1, pull = right ? 0 : 11 * smooth(p) / net, x = 60 + netX * pull, y = 40 - netY * pull;
  return line(60, 40, 114, 40, 'dots') + line(6, 40, 60, 40, 'dots') + ray(x, y, f * scale, a, 'arrow given') + ray(x, y, k * scale, -b, 'arrow given') + label(x, y, f * scale + 5, a, withUnit(f, 'N')) + label(x, y, k * scale + 5, -b, withUnit(k, 'N')) + label(60, 40, 21, a / 2, `${a}°`, 'small') + label(60, 40, 21, -b / 2, `${b}°`, 'small') +
    ray(x, y, size_ * scale * off, 180 + turn, 'arrow asked thick') + text(6, 9, `F₃ = ${asked(setting.r, 'N')}`, 'start answer') + text(6, 17, `α = ${asked(setting.t, '°')}`, 'start answer') + circle(60, 40, 5.500, 'aim') + circle(x, y, 3, 'ring');
};

/* ---------- Splitting a force ---------- */

// A force from (x, y) with its two parts, and how long the parts are with your answer
function flatSplit(exercise, setting, p, angle, long, words, parts) {
  const x = 26, y = 66, [tx, ty] = rayEnd(x, y, long, angle), back = exercise.type === 'splitBack', q = p ? smooth(p) : 0, wide = tx - x, high = y - ty;
  const offX = back ? 1 : offBy(exercise, setting, { id: 'x', most: 1.3, least: 0.4 }), offY = back ? 1 : offBy(exercise, setting, { id: 'y', most: 1.3, least: 0.4 });
  return line(x - 14, y, 112, y, 'dots') + line(x, 78, x, 4, 'dots') + line(tx, ty, tx, ty + high * q, 'beam-line') + line(tx, ty, tx - wide * q, ty, 'beam-line') + arrow(x, y, x + wide * offX, y, back ? 'arrow given' : 'arrow asked') + arrow(x, y, x, y - high * offY, back ? 'arrow given' : 'arrow asked') +
    words + parts + circle(x, y, 2, 'wheel');
}
SCENES.splitFlat = (exercise, setting, p) => {
  const { f, a } = exercise.values, long = Math.min(62, 56 / sine(a));
  return flatSplit(exercise, setting, p, a, long, ray(26, 66, long, a, 'arrow given thick') + label(26, 66, long + 7, a, withUnit(f, 'N'), 'start') + label(26, 66, 17, a / 2, `${a}°`), text(114, 75, `Fx = ${asked(setting.x, 'N')}`, 'end answer') + text(23, 8, asked(setting.y, 'N'), 'end answer'));
};
SCENES.splitBack = (exercise, setting, p) => {
  const { x, y } = exercise.values, real = exercise.fields[1].answer, long = Math.min(66, 56 / sine(real)), off = offBy(exercise, setting, { id: 'f', most: 1.25, least: 0.4 }), turn = setting.t === undefined ? real : clamp(setting.t, 0, 90);
  return flatSplit(exercise, setting, p, real, long, ray(26, 66, long * off, turn, 'arrow asked thick') + text(114, 9, `F = ${asked(setting.f, 'N')}`, 'end answer') + text(114, 17, `α = ${asked(setting.t, '°')}`, 'end answer'), text(80, 75, withUnit(x, 'N')) + text(23, 20, withUnit(y, 'N'), 'end'));
};

SCENES.splitSlope = (exercise, setting, p) => {
  const { m, a } = exercise.values, slope = clamp(a, 10, 40), x = 62, y = 46, long = 28, along = offBy(exercise, setting, { id: 'x', most: 1.4, least: 0.4 }), across = offBy(exercise, setting, { id: 'y', most: 1.3, least: 0.4 }), into = 270 + slope;
  const tan = Math.tan(degrees(slope)), floorY = at => y + 7 + (x - at) * tan, [ax, ay] = rayEnd(x, y, long * sine(slope), 180 + slope), [bx, by] = rayEnd(x, y, long * cosine(slope), into), q = smooth(p);
  return shape(`M-200 ${floorY(-200)}L320 ${floorY(320)}V500H-200Z`, 'floor') + group(`translate(${x} ${y}) rotate(${-slope})`, rect(-10, -7, 20, 14, 'box soft-box', 1.500)) + arrow(x, y, x, y + long, 'arrow given thick') + text(x + 4, y + long + 2, withUnit(m, 'kg') + ' × g', 'start on-floor') +
    ray(x, y, long * sine(slope) * along, 180 + slope, 'arrow asked') + ray(x, y, long * cosine(slope) * across, into, 'arrow asked') + line(x, y + long, x + (ax - x) * q, y + long + (ay - y - long) * q, 'beam-line') + line(x, y + long, x + (bx - x) * q, y + long + (by - y - long) * q, 'beam-line') + circle(x, y, 1.6, 'wheel') +
    text(6, 9, `F₁ = ${asked(setting.x, 'N')}`, 'start answer') + text(6, 17, `F₂ = ${asked(setting.y, 'N')}`, 'start answer') + text(6, 77, `α = ${a}°`, 'start on-floor');
};

// In space, seen at a slant: x to the right, y to the back, z up
SCENES.splitSpace = (exercise, setting, p) => {
  const { f, a, b, h } = exercise.values, scale = Math.min(50 / h, 60 / (a + b * 0.5)), at = (x, y, z) => [34 + (x + y * 0.5) * scale, 66 - (y * 0.35 + z) * scale], top = at(0, 0, h), end = at(a, b, 0), q = 0.45, off = id => offBy(exercise, setting, { id, most: 1.4, least: 0.4 });
  const tip = (x, y, z) => at(a * q * x, b * q * y, h - h * q * z), parts = [floor(48)];
  parts.push(shape(`M${at(0, 0, 0).join(' ')}L${at(a, 0, 0).join(' ')}L${end.join(' ')}L${at(0, b, 0).join(' ')}Z`, 'ground-line'), line(...at(0, 0, 0), ...top, 'mast'), line(...top, ...end, 'rope'), arrow(...top, ...tip(1, 1, 1), 'arrow given thick'));
  parts.push(arrow(...top, ...tip(off('x'), 0, 0), 'arrow asked'), arrow(...top, ...tip(0, off('y'), 0), 'arrow asked'), arrow(...top, ...tip(0, 0, off('z')), 'arrow asked'));
  if (p) parts.push(shape(`M${tip(1, 0, 0).join(' ')}L${tip(1, 1, 0).join(' ')}L${tip(1, 1, p).join(' ')}M${tip(0, 1, 0).join(' ')}L${tip(1, 1, 0).join(' ')}M${tip(0, 0, 1).join(' ')}L${tip(p, p, 1).join(' ')}`, 'beam-line'));
  const [ex, ey] = at(a / 2, 0, 0), [fx, fy] = at(a, b / 2, 0);
  return parts.join('') + text(ex, ey + 6, withUnit(a, 'm'), 'on-floor') + text(fx + 3, fy + 3, withUnit(b, 'm'), 'start on-floor') + text(31, 44, withUnit(h, 'm'), 'end') + text(116, 9, `F = ${withUnit(f, 'N')}`, 'end') + ['x', 'y', 'z'].map((id, i) => text(116, 18 + i * 7.500, `F${id} = ${asked(setting[id], 'N')}`, 'end answer')).join('');
};

/* ---------- Cables ----------
   Too little force and the load sinks, more on one side and it moves that way. */

function cableScene(exercise, setting, p) {
  const { type, values } = exercise, { m, a, b = a } = values, same = type === 'cableSame', wall = type === 'cableWall', q = smooth(p), top = 8, knotY = 42, long = Math.min(48, (knotY - top) / sine(a)), other = Math.min(48, (knotY - top) / sine(b));
  const [off1, off2] = same ? [missBy(exercise, setting, 'x'), missBy(exercise, setting, 'x')] : [missBy(exercise, setting, 'p'), missBy(exercise, setting, 'q')];
  const dy = -(off1 + (wall ? 0 : off2)) * 5 * q, dx = (off2 - off1) * 7 * q * (same ? 0 : 1), x = 60 + dx, y = knotY + dy, [x1, y1] = rayEnd(60, knotY, long, 180 - a), [x2, y2] = wall ? [106, knotY] : rayEnd(60, knotY, other, b);
  const part = (x0, y0, times) => { const far = Math.hypot(x0 - x, y0 - y), l = 17 * times; return arrow(x, y, x + (x0 - x) / far * l, y + (y0 - y) / far * l, 'arrow asked'); };
  return shape(`M${x1 - 6} ${y1}H${x1 + 6}`, 'pole') + hatch(x1 - 6, y1, x1 + 6, y1, 3, -3) + (wall ? hatch(106, knotY - 9, 106, knotY + 9, 3, 3) : hatch(x2 - 6, y2, x2 + 6, y2, 3, -3)) + line(x1, y1, x, y, 'rope') + line(x, y, x2, y2, 'rope') + line(x, y, x, y + 10, 'rope') + box(x, y + 23, withUnit(m, 'kg'), { wide: 24, high: 13 }) +
    line(28, knotY, 92, knotY, 'dots') + label(60, knotY, a < 35 ? 26 : 15, 180 - Math.min(a, 60) / 2, `${a}°`, 'small') + (wall ? '' : label(60, knotY, b < 35 ? 26 : 15, Math.min(b, 60) / 2, `${b}°`, 'small')) + part(x1, y1, 1 + off1 * 0.4) + part(x2, y2, 1 + off2 * 0.4) + circle(x, y, 2.200, 'ring') +
    (same ? text(114, 76, `F = ${asked(setting.x, 'N')}`, 'end answer') : text(6, 76, `F₁ = ${asked(setting.p, 'N')}`, 'start answer') + text(114, 76, `F₂ = ${asked(setting.q, 'N')}`, 'end answer'));
}
for (const type of ['cableSame', 'cableWall', 'cableAngles']) SCENES[type] = cableScene;

SCENES.cableWeights = (exercise, setting, p) => {
  const { p: left, q: right, w } = exercise.values, [s, t] = exercise.fields.map(field => field.answer), wide = 72, x1 = 24, x2 = 96, top = 12, guess = id => clamp(setting[id] ?? 35, 5, 80);
  // Where the knot hangs with two angles: from your angles it goes to the place where it really hangs still
  const knot = (one, two) => { const down = wide / (1 / Math.tan(degrees(one)) + 1 / Math.tan(degrees(two))); return [x1 + down / Math.tan(degrees(one)), Math.min(top + down, 56)]; };
  const [ax, ay] = knot(guess('s'), guess('t')), [bx, by] = knot(s, t), known = setting.s !== undefined && setting.t !== undefined, q = smooth(p), x = ax + (bx - ax) * q, y = ay + (by - ay) * q, sinks = (y - 30) * 0.2;
  return hatch(16, 4, 104, 4, 3, -3) + line(x1, 4, x1, top, 'pole') + line(x2, 4, x2, top, 'pole') + line(x1, top - 3, x, y, 'rope') + line(x2, top - 3, x, y, 'rope') + line(x1 - 3.500, top, x1 - 3.500, 40 - sinks, 'rope') + line(x2 + 3.500, top, x2 + 3.500, 40 - sinks, 'rope') + circle(x1, top, 3.500, 'metal') + circle(x2, top, 3.500, 'metal') +
    box(x1 - 3.500 + 1, 50 - sinks, withUnit(left, 'kg'), { wide: 17, high: 10 }) + box(x2 + 2.500, 50 - sinks, withUnit(right, 'kg'), { wide: 17, high: 10 }) + line(x, y, x, y + 6, 'rope') + box(x, y + 17, withUnit(w, 'kg'), { wide: 18, high: 11 }) + line(x - 16, y, x + 16, y, 'dots') + circle(x, y, 2, 'ring') + (known ? circle(ax, ay, 4.500, 'aim') : '') +
    text(6, 77, `α₁ = ${asked(setting.s, '°')}`, 'start answer') + text(114, 77, `α₂ = ${asked(setting.t, '°')}`, 'end answer');
};

/* ---------- Friction ---------- */

function gripScene(exercise, setting, p) {
  const { type, values } = exercise, { m, u, a = 0 } = values, up = type === 'gripUp', rope = type === 'gripRope', slope = up ? clamp(a, 8, 32) : 0, off = offBy(exercise, setting, { most: 1.4, least: 0.4 }), x0 = 40, ground = 60, tan = Math.tan(degrees(slope));
  const moves = off < 1 ? Math.sin(p * 30) * 0.4 * (p > 0 && p < 1 ? 1 : 0) : 30 * smooth(p) * Math.min(1.2, off), angle = rope ? a : 0, floorY = x => ground - (x - x0) * tan;
  const block = rect(-10, -14, 20, 14, 'box', 1.500) + (m ? text(0, -5.300, withUnit(m, 'kg'), 'on-box') : '') + ray(10, -7, 20 * off, angle, 'arrow asked') + arrow(-10, -1.500, -22, -1.500, 'arrow reaction') + (rope ? line(10, -7, 28, -7, 'dots') + text(33, -5, `${a}°`, 'small') : '');
  return shape(`M-200 ${floorY(-200)}L320 ${floorY(320)}V500H-200Z`, 'floor') + group(`translate(${x0 + moves * cosine(slope)} ${floorY(x0 + moves * cosine(slope))}) rotate(${-slope})`, block) + text(6, 10, `μ = ${showNumber(u)}`, 'start') + text(114, 10, asked(setting.x, 'N'), 'end answer large') + (up ? text(114, 76, `α = ${a}°`, 'end on-floor') : '');
}
for (const type of ['gripFlat', 'gripUp', 'gripRope']) SCENES[type] = gripScene;

// The plank tilts up to your angle. Too steep and the box slides off on the way.
SCENES.gripAngle = (exercise, setting, p) => {
  const { u } = exercise.values, real = exercise.fields[0].answer, given = setting.x === undefined ? 0 : isRight(exercise, setting) ? real : clamp(setting.x, 0, 60), tilt = given * smooth(during(p, 0, 0.6)), slides = p && given > real ? during(p, 0.6, 1) ** 2 * 44 : isRight(exercise, setting) ? during(p, 0.8, 1) * 4 : 0;
  return floor(70) + group(`translate(18 68) rotate(${-tilt})`, rect(0, -2, 88, 3, 'plank') + rect(54 - slides, -15, 18, 13, 'box', 1.500)) + circle(18, 68, 2, 'wheel') + angleMark(18, 68, 22, 0, Math.max(tilt, 0.1), '', '') + text(6, 10, `μ = ${showNumber(u)}`, 'start') + text(114, 10, asked(setting.x, '°'), 'end answer large');
};
