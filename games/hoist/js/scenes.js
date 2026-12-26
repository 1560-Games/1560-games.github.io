/*
  Hoisting works, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js
  and lab-screen.js. The pictures are not to scale.
*/

const TOPIC_ICONS = {
  power: '<path d="M13 2L5 14h6l-1 8 9-13h-7z"/>',
  yield: '<path d="M2 6h9c5 0 9 0 9 0M2 14h8c4 0 4 3 4 7M17 3l4 3-4 3M11 18l3 4 3-4"/>',
  gears: '<circle cx="8" cy="9" r="4.500"/><path d="M8 2v2.500M8 13.500V16M1 9h2.500M12.500 9H15M3 4l1.800 1.800M11.200 12.200L13 14M13 4l-1.800 1.800M4.800 12.200L3 14"/><circle cx="17.500" cy="17.500" r="3.500"/><path d="M17.500 12.500v1.500M17.500 21v1.500M21 17.500h1.500M12.500 17.500H14"/>',
  pulleys: '<circle cx="12" cy="6" r="4"/><path d="M8 6v9M16 6v14M12 2V0M5 15h6v6H5zM14 18l2 3 2-3"/>',
  build: '<path d="M4 22V3h16M4 9l6-6M16 3v7M13 10h6v6h-6zM1 22h8"/>'
};
const TEST_TIMES = { yieldUseful: 1400, yieldPercent: 1400, gearOne: 2600, beltOne: 2600, gearTwo: 2600, gearDrum: 2600 };
const TOUCH = {};

// For the machines you put together: what goes wrong with your choice?
function missOf({ type, fields }, setting) {
  if (!type.startsWith('build')) return null;
  const [P, s, i] = fields.map(({ id, answer }) => setting[id] - answer);
  return s < 0 ? 'ropesFew' : P < 0 ? 'motorWeak' : i > 0 ? 'ratioSlow' : i < 0 && !P && !s ? 'ratioFast' : 'tooBig';
}

/* ---------- Parts ---------- */

const turned = (x, y, turn, inside) => group(`translate(${x} ${y}) rotate(${turn})`, inside);
// A wheel with spokes, so that you see it turn
const pulley = (x, y, r, turn = 0, kind = 'metal') => turned(x, y, turn, circle(0, 0, r, kind) + line(-r * 0.7, 0, r * 0.7, 0, 'spoke-line') + line(0, -r * 0.7, 0, r * 0.7, 'spoke-line')) + circle(x, y, r * 0.22 + 0.3, 'wheel');
const hook = (x, y) => shape(`M${x} ${y}v3a2.200 2.200 0 1 1 -2.200 2.200`, 'rope thick');
// The frame that a hoist hangs on
const mast = (ground, x = 14) => floor(ground) + shape(`M${x} ${ground}V10H100M${x} 24L${x + 14} 10`, 'mast');

// A load that a motor pulls up. rise: 0 is on the floor, 1 is at the line.
function hoisted(words, rise, { ground = 66, x = 82, motor = '', turn = rise * 700, kind = 'box', given = false } = {}) {
  const bottom = ground - rise * 32;
  return mast(ground) + rect(20, 1, 30, 9, kind, 2) + text(35, 7.200, motor, given ? 'on-asked' : 'on-box') + line(50, 6, x + 4, 6, 'rope') + pulley(x, 10, 4.500, turn) + line(x + 4, 10, x + 4, bottom - 17, 'rope') + line(x + 4, bottom - 17, x, bottom - 12, 'rope') + line(x + 4, bottom - 17, x + 8, bottom - 12, 'rope') + box(x + 4, bottom, words, { high: 12, wide: 22 });
}

function liftScene(exercise, setting, p) {
  const { type, values } = exercise, { m, h, t, v, y, z } = values, field = exercise.fields[0], given = asked(setting[field.id], field.unit), off = offBy(exercise, setting, { most: 1.3, least: 0.3 }), ground = 66;
  // An answer about the motor decides how fast the load goes. With an asked speed or a meter the load just goes up.
  const ownMotor = field.id === 'P', motor = ownMotor ? given : values.P ? withUnit(values.P, type === 'powerTime' ? 'W' : 'kW') : 'M', rise = smooth(p) * (type === 'powerTime' || ownMotor ? (off < 1 ? off * 0.7 : off) : 1);
  const parts = [hoisted(withUnit(m, 'kg'), rise, { motor, kind: ownMotor ? 'box asked' : 'box', given: ownMotor }), line(68, ground - 32, 104, ground - 32, 'goal')];
  if (h) parts.push(sizeUp(107, ground - 32, ground, withUnit(h, 'm'), false, -1));
  const time = t ? withUnit(round(t * p), 's') : type === 'powerTime' ? (setting.t === undefined ? '? s' : withUnit(round(setting.t * p || setting.t), 's')) : '';
  if (time) parts.push(clock(36, 38, p), text(36, 55, p || !t ? time : withUnit(t, 's'), type === 'powerTime' ? 'answer large' : 'large'));
  if (v || field.id === 'v') parts.push(arrow(66, 58, 66, 58 - 16, v ? 'arrow given' : 'arrow asked'), text(63, 51, v ? withUnit(v, 'm/s') : given, v ? 'end' : 'end answer'));
  if (z) parts.push(text(26, 22, `η₁ = ${y} %`, 'start'), text(26, 30, `η₂ = ${z} %`, 'start'));
  if (type === 'yieldDay') parts.push(rect(20, 32, 36, 14, 'screen', 2), text(38, 41, given, 'on-screen'), text(38, 53, `${values.n} ×`, ''), text(26, 22, `η = ${y} %`, 'start'));
  return parts.join('');
}
const clock = (x, y, p) => circle(x, y, 9, 'dial') + turned(x, y, p * 360, line(0, 0, 0, -6.500, 'pole')) + circle(x, y, 1, 'wheel');
for (const type of ['powerLift', 'powerTime', 'powerSpeed', 'powerFast', 'yieldChain', 'yieldDay']) SCENES[type] = liftScene;

SCENES.powerSlope = (exercise, setting, p) => {
  const { m, angle, km, f } = exercise.values, off = offBy(exercise, setting, { most: 1.2, least: 0.3 }), slope = 8 + angle, tan = Math.tan(degrees(slope)), y = x => 66 - (x - 10) * tan, x = 20 + 72 * p * off, goal = 92;
  const car = turned(x, y(x), -slope, shape('M-11 -3.500V-8l4-1 3-5h8l3.500 5 4 1v4.500z', 'car') + circle(-6, -2.600, 2.600, 'wheel') + circle(6.500, -2.600, 2.600, 'wheel'));
  return shape(`M-150 ${y(-150)}L300 ${y(300)}V400H-150Z`, 'floor') + flag(goal, y(goal), '') + car + arrow(48, 24, 66, 24, 'arrow given') + text(57, 19, withUnit(km, 'km/h')) + text(6, 12, withUnit(m, 'kg'), 'start') + text(6, 21, `Fw = ${withUnit(f, 'N')}`, 'start') + text(60, 76, `α = ${angle}°`, 'on-floor') + text(114, 10, asked(setting.P, 'kW'), 'end answer large');
};

SCENES.powerPump = (exercise, setting, p) => {
  const { l, h, y } = exercise.values, off = offBy(exercise, setting, { most: 1, least: 0.3 }), ground = 60, rise = Math.min(1, during(p, 0, 0.6) * off / 0.95), top = 18, reach = ground + 8 - rise * (ground + 8 - top + 3), fills = off < 1 ? 0 : during(p, 0.6, 1) * 11;
  return floor(ground) + shape(`M4 ${ground}V74H34V${ground}Z`, 'water') + rect(76, 22, 34, 14, 'tank', 1) + rect(77, 35 - fills, 32, fills, 'water', 0.5) + shape(`M80 36V${ground}M106 36V${ground}`, 'mast') +
    shape(`M28 70V${top}H84V24`, 'pipe') + (p ? shape(`M28 70V${Math.max(top, reach)}${off >= 1 && p > 0.58 ? 'H84V26' : ''}`, 'pipe-water') : '') + circle(28, ground - 5, 6.500, 'box asked') + shape(`M26 ${ground - 8}l5 3-5 3z`, 'wheel') +
    text(37, ground - 3, asked(setting.P, 'kW'), 'start answer large') + sizeUp(68, top, ground + 4, withUnit(h, 'm'), false, -1) + text(93, ground - 14, withUnit(l, 'l/s'), 'large') + text(93, ground - 4, `η = ${y} %`);
};

// A stream of power that splits: the useful part goes on, the rest leaks away as heat
function shareScene(exercise, setting, p) {
  const { type, values, fields } = exercise, { P } = values, useful = type === 'yieldUseful', part = useful ? values.y / 100 : values.U / P, off = offBy(exercise, setting, { most: Math.min(1.5, 1 / part), least: 0.3 }), wide = 34;
  const real = wide * part, given = setting[fields[0].id], mark = given === undefined ? 0 : real * off, top = 18, flow = smooth(during(p, 0, 1)), end = 52 + 48 * flow;
  return shape(`M8 ${top}H52V${top + wide}H8Z`, 'stream') + shape(`M50 ${top}H102V${top - 4}L114 ${top + real / 2}L102 ${top + real + 4}V${top + real}H50Z`, 'stream-out') + shape(`M50 ${top + real}H52C64 ${top + real} 72 56 72 66H${72 - (wide - real)}C${72 - (wide - real)} ${top + wide + 6} 56 ${top + wide} 50 ${top + wide}Z`, 'heat') +
    (p ? shape(`M8 ${top}H${end}V${top + real}H50V${top + wide}H8Z`, 'stream-done') : '') + rect(42, top - 5, 13, wide + 10, 'box', 2) + text(48.500, top + wide / 2 + 2, 'η', 'on-box') +
    text(24, top + wide / 2 + 2, withUnit(P, 'W'), 'plain large') + text(82, 10, useful ? asked(given, 'W') : withUnit(values.U, 'W'), useful ? 'answer large' : 'large') + text(48.500, 9, useful ? withUnit(values.y, '%') : asked(given, '%'), useful ? '' : 'answer') + text(74, 72, 'Q', 'start') +
    (mark ? line(92, top + mark, 118, top + mark, 'goal') : '');
}
SCENES.yieldUseful = SCENES.yieldPercent = shareScene;

SCENES.yieldLake = (exercise, setting, p) => {
  const { E, h, y, z } = exercise.values, ground = 58, up = during(p, 0, 0.5), down = during(p, 0.5, 1), level = 9 * (up - down);
  return floor(ground) + shape(`M66 ${ground}L76 20H79V30H109V20H112L130 ${ground}Z`, 'hill') + rect(79, 28 - level, 30, 3 + level, 'water', 0.5) + shape(`M4 ${ground}V72H40V${ground}Z`, 'floor') + rect(4, ground + 2 + level, 36, 13 - level, 'water', 0.5) +
    shape(`M34 66L48 50L84 29`, 'pipe') + (p > 0 && p < 1 ? shape('M34 66L48 50L84 29', 'pipe-water') : '') + turned(48, 50, up * 900 - down * 900, circle(0, 0, 6, 'box') + line(-4, 0, 4, 0, 'spoke-line') + line(0, -4, 0, 4, 'spoke-line')) +
    text(94, 12, `V = ${asked(setting.V, 'm³')}`, 'answer') + text(6, 14, `${withUnit(E, 'kWh')} → η₁ = ${y} %`, 'start') + text(6, 24, `η₂ = ${z} % → ${asked(setting.B, 'kWh')}`, 'start answer') + sizeUp(118, 24, ground, '') + text(114, ground + 9, withUnit(h, 'm'), 'end on-floor');
};

/* ---------- Gears and belts ---------- */

// A gear with z teeth. Teeth are drawn at their real number, so what you see is right.
function gear(x, y, r, z, turn, kind = 'gear') {
  const path = Array.from({ length: z }, (_, i) => [[-0.27, 1 - 0.9 / r], [-0.14, 1 + 1 / r], [0.14, 1 + 1 / r], [0.27, 1 - 0.9 / r]].map(([a, far]) => { const at = (i + a) / z * 2 * Math.PI; return `${round(r * far * Math.cos(at), 2)} ${round(r * far * Math.sin(at), 2)}`; }).join('L')).join('L');
  return turned(x, y, turn, shape(`M${path}Z`, kind) + circle(r * 0.6, 0, Math.min(1.5, r * 0.16), 'hole')) + circle(x, y, Math.min(2, r * 0.25), 'hole');
}
// The second gear is turned so that its teeth fall between those of the first one, when it stands to the right
const meshed = (turn, z1, z2) => 180 - turn * z1 / z2 + 180 / z2;
const speed = number => `${showNumber(round(number, Math.abs(number) < 100 ? 1 : 0))} min⁻¹`;

// What the last wheel must do, and what it does with your choice
const result = (exercise, setting, p, real, x, y, name) => text(x, y, `${name} = ${speed(exercise.values.m)}`, 'goal-text') + (p > 0.2 && real ? text(x, y + 9, `${speed(real)}`, isRight(exercise, setting) ? 'answer large' : 'wrong large') : '');

SCENES.gearOne = (exercise, setting, p) => {
  const { a, n } = exercise.values, b = setting.b, options = exercise.fields[0].options, scale = Math.min(50 / (a + options.at(-1)), 21 / Math.max(a, options.at(-1))), r1 = a * scale, r2 = (b ?? options[2]) * scale, y = 27, x1 = 60 - (r1 + r2) / 2 - r1 / 2 + r2 / 2 - (r2 - r1) / 2, x2 = x1 + r1 + r2, turn = p * 540;
  return gear(x1, y, r1, a, turn) + (b ? gear(x2, y, r2, b, meshed(turn, a, b), 'gear asked') : circle(x2, y, r2, 'ghost') + text(x2, y + 2.500, '?', 'answer large')) +
    text(26, 62, `z₁ = ${a}`) + text(26, 71, `n₁ = ${speed(n)}`, '') + text(92, 55, b ? `z₂ = ${b}` : '', 'answer') + result(exercise, setting, p, b && n * a / b, 92, 63, 'n₂');
};

SCENES.beltOne = (exercise, setting, p) => {
  const { a, n } = exercise.values, b = setting.b, options = exercise.fields[0].options, scale = 23 / Math.max(a, options.at(-1)), r1 = Math.max(3, a * scale), r2 = Math.max(3, (b ?? options[2]) * scale), y = 32, x1 = 28, x2 = 90, tilt = Math.asin((r2 - r1) / (x2 - x1)), dx = Math.sin(tilt), dy = Math.cos(tilt);
  const belt = shape(`M${x1 - r1 * dx} ${y - r1 * dy}L${x2 - r2 * dx} ${y - r2 * dy}M${x1 - r1 * dx} ${y + r1 * dy}L${x2 - r2 * dx} ${y + r2 * dy}`, 'belt') + circle(x1, y, r1 + 0.4, 'belt') + circle(x2, y, r2 + 0.4, 'belt');
  return belt + pulley(x1, y, r1, p * 720) + (b ? pulley(x2, y, r2, p * 720 * a / b, 'box asked') : circle(x2, y, r2, 'ghost') + text(x2, y + 2.500, '?', 'answer large')) +
    text(x1, 65, `d₁ = ${withUnit(a, 'mm')}`) + text(x1, 74, `n₁ = ${speed(n)}`) + (p > 0.2 ? '' : text(x2, 65, b ? `d₂ = ${withUnit(b, 'mm')}` : '', 'answer')) + result(exercise, setting, p, b && n * a / b, x2, p > 0.2 ? 65 : 74, 'n₂');
};

SCENES.gearTwo = (exercise, setting, p) => {
  const { a, b, c, n } = exercise.values, d = setting.d, options = exercise.fields[0].options, most = options.at(-1), scale = Math.min(96 / (a + 2 * b + c + 2 * most), 23 / Math.max(b, most)), [r1, r2, r3, r4] = [a, b, c, d ?? options[2]].map(z => z * scale), y = 29, x1 = 10 + r1, x2 = x1 + r1 + r2, x4 = x2 + r3 + r4, turn = p * 900, second = meshed(turn, a, b), third = -turn * a / b;
  return gear(x1, y, r1, a, turn) + gear(x2, y, r2, b, second) + (d ? gear(x4, y, r4, d, meshed(third, c, d), 'gear asked') : circle(x4, y, r4, 'ghost') + text(x4, y + 2.500, '?', 'answer large')) + gear(x2, y, r3, c, third, 'gear front') +
    text(6, 62, `z₁ = ${a},  z₂ = ${b}`, 'start') + text(6, 69, `z₃ = ${c}${d ? `,  z₄ = ${d}` : ''}`, 'start') + text(6, 76, `n₁ = ${speed(n)}`, 'start') + result(exercise, setting, p, d && n * a / b * c / d, 92, 66, 'n₃');
};

SCENES.gearDrum = (exercise, setting, p) => {
  const { n, d, v } = exercise.values, i = setting.i, off = i ? clamp(exercise.fields[0].answer / i, 0.35, 1.5) : 1, rise = smooth(p) * off * 20, real = i && Math.PI * d / 1000 * n / 60 / i;
  return rect(6, 18, 24, 16, 'box', 2) + text(18, 28, 'M', 'on-box large') + text(18, 43, speed(n)) + line(30, 26, 86, 26, 'shaft') + rect(40, 14, 24, 24, 'box asked', 2) + text(52, 28, `i = ${i ? showNumber(i) : '?'}`, 'on-asked') +
    pulley(88, 26, 12, -rise * 9, 'metal') + text(88, 9, `d = ${withUnit(d, 'mm')}`) + line(100, 26, 100, 60 - rise, 'rope') + rect(93, 60 - rise, 14, 10, 'box', 1) + text(84, 62, withUnit(v, 'm/s'), 'end goal-text large') + arrow(88, 66, 88, 50, 'arrow given') + (p > 0.2 && real ? text(84, 72, withUnit(figures(real), 'm/s'), isRight(exercise, setting) ? 'end answer large' : 'end wrong large') : '');
};

/* ---------- Pulley blocks ---------- */

// n pieces of rope between the beam and the load. Returns the drawing and where the free end hangs.
function ropes(n, x, top, y, { broken = false, turn = 0 } = {}) {
  const gap = Math.min(6, 26 / Math.max(1, n)), wide = gap * (n - 1), xs = Array.from({ length: n }, (_, i) => x - wide / 2 + i * gap), low = Math.min(3, gap / 2), parts = [];
  for (const at of xs) parts.push(broken ? shape(`M${at} ${top}v8l1.500 2M${at} ${y - 9}v-5l-1.500-2`, 'rope') : line(at, top, at, y - 3, 'rope'));
  // One wheel below for every two ropes, and the wheels above that turn the rope back down
  for (let i = n - 1; i > 0; i -= 2) parts.push(pulley(xs[i] - gap / 2, y - 3, low, -turn));
  for (let i = n - 2; i > 0; i -= 2) parts.push(pulley(xs[i] - gap / 2, top, low, turn));
  if (n % 2) parts.push(circle(xs[0], y - 3, 1, 'wheel'));
  else parts.push(circle(xs[0], top - 2, 1, 'wheel'));
  parts.push(rect(x - Math.max(wide / 2 + 2, 5), y - 1, Math.max(wide + 4, 10), 2.500, 'wheel', 1));
  return { parts: parts.join(''), last: xs.at(-1) };
}

function blockScene(exercise, setting, p) {
  const { type, values } = exercise, { m, n, h, y: percent } = values, asksForce = type !== 'blockRope', ground = 72, go = smooth(p), off = asksForce ? offBy(exercise, setting, { id: 'f' }) : 1, offS = type === 'blockRope' || type === 'blockBoth' ? offBy(exercise, setting, { id: 's', most: 1.4 }) : 1;
  // Pull too little and the load stays where it is. Then the length of rope decides how high it gets.
  const goal = 16, rise = go * (off < 1 ? 0 : Math.min(1.4, offS) * goal), lift = off < 1 ? 0 : rise, top = 15, y = ground - 14 - lift, { parts, last } = ropes(n, 38, top, y, { turn: lift * 20 });
  const wheel = 72, hand = 40 + go * (off < 1 ? 0 : 18) * Math.min(1.3, offS);
  return floor(ground) + hatch(14, 5, 96, 5, 3, -3) + line(38, 5, 38, top, 'pole') + line(wheel, 5, wheel, 12, 'pole') + parts + line(last, top - (n > 1 ? 0 : 3), wheel, 8, 'rope') + pulley(wheel, 12, 4, lift * 20) + line(wheel + 4, 12, wheel + 4, hand, 'rope') + circle(wheel + 4, hand, 1.8, 'person') +
    arrow(wheel + 4, hand + 3, wheel + 4, hand + 15, asksForce ? 'arrow asked' : 'arrow given') + text(wheel + 9, hand + 11, asksForce ? asked(setting.f, 'N') : 'F', asksForce ? 'start answer' : 'start') + (m ? box(38, ground - lift, withUnit(m, 'kg'), { wide: 24, high: 12.500 }) : box(38, ground - lift, '', { wide: 24, high: 12.500 })) +
    (h ? line(23, ground - goal, 56, ground - goal, 'goal') + sizeUp(20, ground - goal, ground, withUnit(h, 'm'), false, -1) : '') + (type === 'blockRope' || type === 'blockBoth' ? text(wheel + 9, 30, `s = ${asked(setting.s, 'm')}`, 'start answer') : '') + (percent ? text(114, 24, `η = ${percent} %`, 'end') : '');
}
for (const type of ['blockForce', 'blockRope', 'blockBoth', 'blockYield']) SCENES[type] = blockScene;

SCENES.blockChain = (exercise, setting, p) => {
  const { m, R, r, y: percent } = exercise.values, off = offBy(exercise, setting), go = off < 1 ? 0 : smooth(p), ground = 72, x = 50, big = 14, small_ = Math.max(8, big * r / R), y = 50 - go * 12;
  return floor(ground) + hatch(30, 4, 70, 4, 3, -3) + line(x, 4, x, 20, 'pole') + pulley(x, 20, big, go * 400) + pulley(x, 20, small_, go * 400, 'metal light') + line(x - big, 20, x - 5, y, 'rope') + line(x + small_, 20, x + 5, y, 'rope') + pulley(x, y, 5, go * 90) + line(x, y, x, y + 8, 'pole') + box(x, y + 20, withUnit(m, 'kg'), { wide: 24, high: 12 }) +
    shape(`M${x + big} 20V${42 + go * 8}`, 'rope') + arrow(x + big, 43 + go * 8, x + big, 56 + go * 8, 'arrow asked') + text(x + big + 5, 53 + go * 8, asked(setting.f, 'N'), 'start answer') + text(116, 14, `R = ${withUnit(R, 'mm')}`, 'end') + text(116, 23, `r = ${withUnit(r, 'mm')}`, 'end') + text(116, 32, `η = ${percent} %`, 'end');
};

/* ---------- Your own machine ---------- */

function buildScene(exercise, setting, p) {
  const { m, h, t, f, d, n, y: percent, v } = exercise.values, right = rightAnswer(exercise), P = setting.P, s = setting.s, i = setting.i, ground = 72, x = 82, strands = s ?? 1;
  const snaps = p > 0.25 && s < right.s, weak = P < right.P, slow = i > right.i ? 0.55 : 1, goal = 26;
  const rise = snaps ? Math.max(0, 5 - during(p, 0.25, 0.4) * 5) : weak ? Math.sin(p * 40) * 0.5 * (p > 0 && p < 1 ? 1 : 0) + 0.6 * (p > 0 ? 1 : 0) : smooth(p) * goal * slow, y = ground - 14 - rise, top = 13;
  const { parts } = ropes(strands, x, top, y, { broken: snaps, turn: rise * 25 });
  const smoke = weak && !snaps && p > 0.3 ? [0, 1, 2].map(k => circle(24 + k * 4, 6 - k * 2 - during(p, 0.3, 1) * 3, 1.600 + k * 0.5, 'smoke')).join('') : '';
  return floor(ground) + shape(`M10 ${ground}V18H104M10 30L24 18`, 'mast') + rect(14, 9, 25, 9, P ? 'box asked' : 'ghost', 2) + text(26.500, 15.300, P ? withUnit(P, 'kW') : '?', P ? 'on-asked' : 'answer') +
    (i || d ? rect(41, 9, 15, 9, i ? 'box asked' : 'ghost', 2) + text(48.500, 15.300, i ? `i ${showNumber(i)}` : '?', i ? 'on-asked small' : 'answer') : '') + line(d ? 56 : 39, 13, 62, 13, 'shaft') + pulley(62, 13, 4, rise * 25) + line(62, 9, x, 9, 'rope') + smoke +
    (s ? parts : text(x, 34, '?', 'answer large')) + box(x, ground - rise, withUnit(m, 'kg'), { wide: 24, high: 12.500 }) + line(66, ground - goal, 98, ground - goal, 'goal') + sizeUp(103, ground - goal, ground, '') + text(118, ground - goal - 3, withUnit(h, 'm'), 'end') +
    [withUnit(t, 's'), `1 × ${withUnit(f, 'kN')}`, ...(percent < 100 ? [`η = ${percent} %`] : []), ...(v ? [`× ${v}`] : []), ...(d ? [`d = ${withUnit(d, 'mm')}`, speed(n)] : [])].map((words, k) => text(17, 30 + k * 7.500, words, 'start')).join('');
}
for (const type of ['buildEasy', 'buildYield', 'buildSafe', 'buildAll']) SCENES[type] = buildScene;
