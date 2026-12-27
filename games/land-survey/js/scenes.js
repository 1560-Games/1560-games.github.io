/*
  The surveyor, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js
  and lab-screen.js. The maps have the right shape, and in a test your own measurement is laid over them.
*/

const TOPIC_ICONS = {
  heights: '<path d="M2 21h20M17 21V5h4v16M2 21L17 5"/>',
  sines: '<path d="M3 19h18L9 4z"/><path d="M7 19a4 4 0 0 0-2.500-3.500M17 19a4 4 0 0 1 1.500-3"/>',
  cosines: '<path d="M3 19h18L9 4z"/><path d="M6.700 8.500a5 5 0 0 0 5.700-.200"/>',
  areas: '<path d="M4 20L2 8l11-5 9 9-6 8z"/><path d="M8 16l6-6M12 17l5-5"/>'
};
const TEST_TIMES = {};
const TOUCH = {};
const missOf = () => null;

/* ---------- Side view: towers ----------
   The beam goes from the eye to the top. With a wrong answer it goes over it, or ends lower. */

function towerScene(exercise, setting, p) {
  const { type, values, extra = {}, fields: [field] } = exercise, right = field.answer, off = offBy(exercise, setting, { most: 1.4, least: 0.4 }), ground = 68, mast = type === 'mast', asksHeight = field.id === 'h';
  const e = values.e ?? 0, d = values.d && type !== 'towerTwice' ? values.d : type === 'towerFar' ? right : type === 'towerTwice' ? values.d + extra.x : extra.d, whole = mast ? values.H + right : type === 'towerAngle' || type === 'towerFar' ? values.h : right;
  const foot = mast ? 90 : 100, scale = Math.min((foot - 18) / d, 50 / whole), eye = foot - d * scale, up = metres => ground - metres * scale, eyeUp = up(e);
  // Where the beam meets the tower, with your answer
  const mine = asksHeight ? (mast ? values.H + right * off : whole * off) : type === 'towerAngle' ? d * Math.tan(degrees(clamp(right * off, 3, 80))) : whole * off, q = smooth(p), beamX = eye + (foot - eye) * q;
  const beam = p > 0 ? line(eye, eyeUp, beamX, eyeUp + (up(mine) - eyeUp) * q, 'beam-ray') : '', shown = asked(setting[field.id], field.unit), hit = p === 1 ? circle(foot, up(mine), 2, off === 1 ? 'handle good' : 'handle bad') : '';
  const sight = (from, height, angle, name) => line(from, eyeUp, foot, up(height), 'dashed') + text(from + 13, eyeUp - 2, name ?? `${angle}°`, 'start small');
  const parts = [floor(ground), rect(foot, up(mast ? values.H : whole), 12, ground - up(mast ? values.H : whole), 'tower'), beam];
  if (mast) parts.push(line(foot + 6, up(values.H), foot + 6, up(whole), 'pole'), line(eye, eyeUp, foot, up(values.H), 'dashed'), line(eye, eyeUp, foot, up(whole), 'dashed'), text(foot + 15, up(values.H / 2) + 2, `${values.H} m`, 'start on-floor small'), text(foot - 3, up(whole) - 2, shown, 'end answer large'), text(4, 12, `α = ${values.a}°, β = ${values.b}°`, 'start'));
  else if (type === 'towerTwice') { const second = foot - extra.x * scale; parts.push(sight(eye, whole, values.a), line(second, eyeUp, foot, up(whole), 'dashed'), text(second + 7, eyeUp - 2, `${values.b}°`, 'start small'), size(eye, second, ground + 6, `${values.d} m`), circle(second, ground, 1.6, 'wheel')); }
  else parts.push(line(eye, eyeUp, foot, eyeUp, 'dots'), sight(eye, whole, values.a, type === 'towerAngle' ? asked(setting.a, '°') : null), size(eye, foot, ground + 6, type === 'towerFar' ? asked(setting.d, 'm') : `${values.d} m`, type === 'towerFar'));
  if (!mast) parts.push(text(118, up(whole) - 4, asksHeight ? shown : `${whole} m`, asksHeight ? 'end answer large' : 'end'));
  if (e) parts.push(text(eye - 1, ground - 10, withUnit(e, 'm'), 'small'));
  return parts.join('') + circle(eye, eyeUp, 1.8, 'wheel') + hit;
}
for (const type of ['towerHeight', 'towerFar', 'towerEye', 'towerAngle', 'towerTwice', 'mast']) SCENES[type] = towerScene;

/* ---------- Maps, seen from above ----------
   A map is a row of corners in metres. fit() turns and scales nothing but the size: the angles stay right. */

function fit(points, { left = 14, right = 106, top = 11, bottom = 69 } = {}) {
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y), wide = Math.max(...xs) - Math.min(...xs), high = Math.max(...ys) - Math.min(...ys), scale = Math.min((right - left) / wide, (bottom - top) / high);
  const x0 = (left + right) / 2 - (Math.max(...xs) + Math.min(...xs)) / 2 * scale, y0 = (top + bottom) / 2 + (Math.max(...ys) + Math.min(...ys)) / 2 * scale;
  return { scale, put: ([x, y]) => [x0 + x * scale, y0 - y * scale] };
}
const towards = ([x, y], angle, far) => [x + far * cosine(angle), y + far * sine(angle)];
const outline = (points, kind) => shape(`M${points.map(point => point.join(' ')).join('L')}Z`, kind);
const ray = (from, to, kind) => line(...from, ...to, kind);
// The words along a side stand on the outer side of the map
function sideText([x1, y1], [x2, y2], [cx, cy], words, kind = '') {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = y2 - y1, ny = x1 - x2, long = Math.hypot(nx, ny) || 1, side = nx * (mx - cx) + ny * (my - cy) < 0 ? -1 : 1, wide = plain(String(words)).length * 1.4;
  return text(clamp(mx + side * nx / long * (4 + wide * Math.abs(nx / long)), wide + 2, 118 - wide), clamp(my + side * ny / long * 5 + 1.8, 6, 78), words, kind);
}
// An angle in the corner `at`, with its size between the two sides
function cornerText(at, one, two, words, kind = 'small') {
  const unit = ([x, y]) => { const long = Math.hypot(x - at[0], y - at[1]) || 1; return [(x - at[0]) / long, (y - at[1]) / long]; }, [ax, ay] = unit(one), [bx, by] = unit(two), long = Math.hypot(ax + bx, ay + by) || 1;
  const cross = ax * by - ay * bx, r = 6, away = 11.5;
  return shape(`M${at[0] + ax * r} ${at[1] + ay * r}A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${at[0] + bx * r} ${at[1] + by * r}`, 'line') + (words === '' ? '' : text(at[0] + (ax + bx) / long * away, at[1] + (ay + by) / long * away + 1.6, words, kind));
}
const post = ([x, y], name, [cx, cy]) => { const long = Math.hypot(x - cx, y - cy) || 1; return circle(x, y, 1.7, 'wheel') + (name ? text(x + (x - cx) / long * 5.5, y + (y - cy) / long * 5.5 + 1.8, name) : ''); };
const middleOf = points => [points.reduce((sum, [x]) => sum + x, 0) / points.length, points.reduce((sum, [, y]) => sum + y, 0) / points.length];
// A measurement laid along a side: it stops too early or goes too far
const laid = (from, to, off, p, isRight_) => { const q = smooth(p) * off, end = [from[0] + (to[0] - from[0]) * q, from[1] + (to[1] - from[1]) * q]; return p > 0 ? ray(from, end, 'beam-ray') + circle(...end, 1.8, p < 1 ? 'handle' : isRight_ ? 'handle good' : 'handle bad') : ''; };

function mapOf({ type, values, extra = {}, fields }) {
  const { a, b, c } = values, [{ answer }] = fields;
  if (type === 'acrossRiver' || type === 'towerAcross') return [[0, 0], [c, 0], towards([0, 0], a, type === 'acrossRiver' ? answer : extra.d)];
  if (type === 'findAngle') { const third = inDegrees(Math.asin(b * sine(values.A) / a)); return [[0, 0], [a * sine(180 - values.A - third) / sine(values.A), 0], towards([0, 0], values.A, b)]; }        // A, B, C
  if (type === 'throughHill' || type === 'plotAngle') return [[0, 0], [a, 0], towards([0, 0], values.C, b)];                                                      // the angle is in the first one
  if (type === 'threeSides' || type === 'plotSides' || type === 'roundabout') return [[0, 0], [a, 0], towards([0, 0], angleOpposite(a, b, c), b)];
  if (type === 'twoBoats') return [[0, 0], towards([0, 0], 90 - a, extra.x), towards([0, 0], 90 - b, extra.y)];
  // Four corners A, B, C, D, with B at the origin
  const A = [a, 0], C = towards([0, 0], values.B, b), e = Math.hypot(A[0] - C[0], A[1] - C[1]), [toD, fromA] = type === 'fourCorners' ? [values.d, answer] : [c, values.d], back = inDegrees(Math.atan2(A[1] - C[1], A[0] - C[0]));
  return [A, [0, 0], C, towards(C, back + angleOpposite(e, toD, fromA), toD)];
}

function mapScene(exercise, setting, p) {
  const { type, values, extra, fields: [field] } = exercise, points = mapOf(exercise), { put, scale } = fit(points, type === 'towerAcross' ? { right: 88 } : type === 'roundabout' ? { left: 34, right: 86, top: 16, bottom: 64 } : undefined), at = points.map(put), [A, B, C, D] = at, centre = middleOf(at), off = offBy(exercise, setting, { most: 1.35, least: 0.35 }), good = isRight(exercise, setting), shown = asked(setting[field.id], field.unit);
  const side = (from, to, words, isAsked = false) => sideText(from, to, centre, words, isAsked ? 'answer' : ''), { a, b, c, d } = values;
  const names = at.map((point, i) => post(point, type === 'twoBoats' ? '' : 'ABCD'[i], centre)).join(''), land = kind => outline(at, kind);
  // A wrong angle: the side turns too far, or not far enough
  const swung = (corner, from, to) => {
    if (p === 0) return '';
    const start = Math.atan2(from[1] - corner[1], from[0] - corner[0]), whole = Math.atan2(to[1] - corner[1], to[0] - corner[0]) - start, turn = Math.atan2(Math.sin(whole), Math.cos(whole)) * off * smooth(p), long = Math.hypot(to[0] - corner[0], to[1] - corner[1]);
    const end = [corner[0] + long * Math.cos(start + turn), corner[1] + long * Math.sin(start + turn)];
    return ray(corner, end, 'beam-ray') + circle(...end, 1.8, p < 1 ? 'handle' : good ? 'handle good' : 'handle bad');
  };
  if (type === 'acrossRiver') return shape(`M-200 ${A[1] - 5}H320V${C[1] + 5}H-200Z`, 'water') + land('plot') + side(A, B, `${c} m`) + side(A, C, shown, true) + cornerText(A, B, C, `${values.a}°`) + cornerText(B, A, C, `${values.b}°`) + laid(A, C, off, p, good) + names;
  if (type === 'towerAcross') {
    const top = clamp(C[1] - 6, 14, 60), high = 40, tall = high * Math.min(off, 1.25) * smooth(p);
    return shape(`M-200 ${A[1] - 5}H320V${C[1] + 5}H-200Z`, 'water') + land('plot') + side(A, B, `${c} m`) + cornerText(A, B, C, `${values.a}°`) + cornerText(B, A, C, `${values.b}°`) + names + rect(101, 62 - high, 10, high, 'tower') + line(94, 62, 117, 62, 'line') + (p > 0 ? line(98, 62, 98, 62 - tall, 'beam-ray') + circle(98, 62 - tall, 1.8, p < 1 ? 'handle' : good ? 'handle good' : 'handle bad') : '') + text(106, 72, shown, 'answer') + text(106, 14, `${values.e}°`, '');
  }
  if (type === 'findAngle') return land('plot') + side(B, C, `${a} m`) + side(A, C, `${b} m`) + cornerText(A, B, C, `${values.A}°`) + cornerText(B, A, C, asked(setting.B, '°'), 'small answer') + swung(B, A, C) + names;
  if (type === 'throughHill') return shape(`M${(B[0] + C[0]) / 2 - 12} ${(B[1] + C[1]) / 2 + 4}q12 -22 24 0z`, 'hill') + land('plot') + side(A, B, `${a} m`) + side(A, C, `${b} m`) + side(B, C, shown, true) + cornerText(A, B, C, `${values.C}°`) + laid(B, C, off, p, good) + post(A, 'C', centre) + post(B, 'B', centre) + post(C, 'A', centre);
  if (type === 'threeSides') return land('plot') + side(A, B, `${a} m`) + side(A, C, `${b} m`) + side(B, C, `${c} m`) + cornerText(A, B, C, asked(setting.C, '°'), 'small answer') + swung(A, B, C) + at.map(point => post(point, '', centre)).join('');
  if (type === 'twoBoats') {
    const go = p > 0 ? smooth(during(p, 0, 0.6)) : 1, on = to => [A[0] + (to[0] - A[0]) * go, A[1] + (to[1] - A[1]) * go], ship = to => shape(`M${on(to)[0] - 4} ${on(to)[1] - 1.500}h8l-1.500 3h-5zM${on(to)[0]} ${on(to)[1] - 2}v-5l3.500 4z`, 'boat');
    return rect(-240, -160, 600, 400, 'water', 0) + ray(A, B, 'dashed') + ray(A, C, 'dashed') + arrow(A[0], A[1], A[0], A[1] - 11, 'arrow') + text(A[0], A[1] - 13, t('north'), 'small') + side(A, B, `${values.a}°`) + side(A, C, `${values.b}°`) + ship(B) + ship(C) + (p > 0 ? laid(B, C, off, during(p, 0.6, 1), good) : '') + side(B, C, shown, true) + circle(...A, 1.6, 'wheel');
  }
  if (type === 'plotAngle' || type === 'plotSides') return land('plot') + mown(at, off, p) + land('plot-line') + side(A, B, `${a} m`) + side(A, C, `${b} m`) + (type === 'plotSides' ? side(B, C, `${c} m`) : cornerText(A, B, C, `${values.C}°`)) + text(centre[0], centre[1] + 2, shown, 'answer large');
  if (type === 'plotFour') return land('plot') + mown(at, off, p) + land('plot-line') + ray(A, C, 'dashed') + side(A, B, `${a} m`) + side(B, C, `${b} m`) + side(C, D, `${c} m`) + side(D, A, `${d} m`) + cornerText(B, A, C, `${values.B}°`) + text(centre[0], centre[1] + 2, shown, 'answer large') + names;
  if (type === 'fourCorners') return land('plot') + ray(A, C, 'dashed') + side(A, B, `${a} m`) + side(B, C, `${b} m`) + side(C, D, `${d} m`) + side(D, A, shown, true) + cornerText(B, A, C, `${values.B}°`) + cornerText(C, B, D, `${values.C}°`) + laid(D, A, off, p, good) + names;
  // The circle through the three corners, with your radius around the right middle
  const R = field.answer * scale, [ux, uy] = circumcentre(at), mine = R * off * (p > 0 ? smooth(p) : 0);
  return land('plot') + side(A, B, `${a} m`) + side(A, C, `${b} m`) + side(B, C, `${c} m`) + (p > 0 ? circle(ux, uy, mine, 'ring-line' + (p < 1 ? '' : good ? ' good' : ' bad')) + circle(ux, uy, 1.4, 'point') : '') + text(8, 12, `R = ${shown}`, 'start answer') + at.map(point => post(point, '', centre)).join('');
}
function circumcentre([[ax, ay], [bx, by], [cx, cy]]) {
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), [a, b, c] = [ax * ax + ay * ay, bx * bx + by * by, cx * cx + cy * cy];
  return [(a * (by - cy) + b * (cy - ay) + c * (ay - by)) / d, (a * (cx - bx) + b * (ax - cx) + c * (bx - ax)) / d];
}
// The grass seed is spread from the middle: too little leaves an edge bare, too much falls over it
function mown(points, off, p) {
  if (p === 0) return '';
  const [cx, cy] = middleOf(points), q = Math.sqrt(off) * smooth(p);
  return outline(points.map(([x, y]) => [cx + (x - cx) * q, cy + (y - cy) * q]), 'grass');
}
for (const type of ['acrossRiver', 'towerAcross', 'findAngle', 'throughHill', 'threeSides', 'twoBoats', 'fourCorners', 'plotAngle', 'plotSides', 'plotFour', 'roundabout']) SCENES[type] = mapScene;

// One side can swing to two places: two triangles
SCENES.twoTriangles = (exercise, setting, p) => {
  const { a, b, A: corner } = exercise.values, [short, long] = exercise.fields.map(({ answer }) => answer), C = towards([0, 0], corner, b), { put, scale } = fit([[0, 0], [long, 0], C]), [A, near, far, top] = [[0, 0], [short, 0], [long, 0], C].map(put), centre = middleOf([A, far, top]);
  const place = (id, y) => { const right = exercise.fields.find(field => field.id === id), given = setting[id]; return given === undefined ? '' : circle(clamp(A[0] + (isFieldRight(right, given) ? right.answer : given) * scale, 0, 120), y, 2.3, 'handle' + (p < 1 ? '' : isFieldRight(right, given) ? ' good' : ' bad')); };
  const swing = p > 0 ? smooth(during(p, 0.1, 0.9)) : 0, from = Math.atan2(far[1] - top[1], far[0] - top[0]), to = Math.atan2(near[1] - top[1], near[0] - top[0]), now = from + (to - from) * swing, r = a * scale;
  return line(...A, 116, A[1], 'line') + ray(A, top, 'line') + ray(top, far, 'line') + ray(top, near, 'dashed') + (p > 0 ? line(...top, top[0] + r * Math.cos(now), top[1] + r * Math.sin(now), 'beam-ray') : '') + sideText(A, top, centre, `${b} m`) + sideText(top, far, centre, `${a} m`) + cornerText(A, far, top, `${corner}°`) +
    place('s', A[1]) + place('l', A[1]) + post(A, 'A', centre) + post(top, 'C', centre);
};
