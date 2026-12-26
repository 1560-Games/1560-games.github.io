/*
  Physics lab, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the picture of an exercise, and the test of an answer.
  drawScene(exercise, given, p) gives the inside of an <svg> of 120 wide and 80 high.
    given  the answer of the player, or null while there is none
    p      how far the test is, from 0 (start) to 1 (end)
  screen.js calls it again for every frame with a slightly higher p. So a picture never remembers
  anything: the same three things always give the same drawing.

  The pictures are not to scale. A small mistake is drawn larger, or nobody would see it.
*/

const WIDE = 120, HIGH = 80;

/* ---------- Tools ---------- */

const clamp = (number, low, high) => Math.min(high, Math.max(low, number));
// How far a part of the test is: during(p, 0.2, 0.6) goes from 0 to 1 while p goes from 0.2 to 0.6
const during = (p, from, to) => clamp((p - from) / (to - from), 0, 1);
const smooth = q => q * q * (3 - 2 * q);

// The answer divided by the right one: 1 is right, 1.5 is half too much. A wrong answer is
// at least 15% off here, so that you can see it, and never more than `most`, so that it stays in the picture.
function offBy(exercise, given, most = 1.6) {
  if (given === null || isRight(exercise, given)) return 1;
  const times = given / exercise.answer;
  return times > 1 ? clamp(times, 1.15, most) : clamp(times, 0.1, 0.85);
}

// A number as people write it here: 1.5, or 1,5 in Dutch, French and German
const showNumber = number => String(Math.round(number * 100) / 100).replace('.', language === 'en' ? '.' : ',');
const withUnit = (number, unit) => `${showNumber(number)} ${unit}`;

const line = (x1, y1, x2, y2, kind = 'line') => `<path class="${kind}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
const text = (x, y, words, kind = '') => `<text class="${kind}" x="${x}" y="${y}">${words}</text>`;
const group = (transform, inside) => `<g transform="${transform}">${inside}</g>`;
// Much larger than the picture, so that it fills the screen on tall and on wide phones
const floor = y => `<path class="floor" d="M${-WIDE * 2} ${y}H${WIDE * 3}V${HIGH * 5}H${-WIDE * 2}Z"/>`;

// The answer in the picture: a question mark until there is one
const asked = (given, unit) => (given === null ? '?' : withUnit(given, unit));

// A measuring line with a size on it. `isAsked` gives it the colour of what you must find.
// The words stand in a gap in the line, or next to it when the line is too short.
function size(x1, x2, y, words, isAsked = false) {
  const middle = (x1 + x2) / 2, half = String(words).length * 1.5 + 1, kind = isAsked ? 'size asked' : 'size', fits = x2 - x1 > 2 * half + 3;
  const ends = `M${x1} ${y - 2}v4M${x2} ${y - 2}v4`;
  if (fits) return `<path class="${kind}" d="${ends}M${x1} ${y}H${middle - half}M${middle + half} ${y}H${x2}"/>` + text(middle, y + 1.8, words, kind);
  return `<path class="${kind}" d="${ends}M${x1} ${y}H${x2}"/>` + (middle > 60 ? text(x2 + 2, y + 1.8, words, kind + ' start') : text(x1 - 2, y + 1.8, words, kind + ' end'));
}

// A box with its weight on it. x is the middle, y the bottom.
function box(x, y, words, { high = 11, isAsked = false } = {}) {
  const wide = 19;
  return `<rect class="${isAsked ? 'box asked' : 'box'}" x="${x - wide / 2}" y="${y - high}" width="${wide}" height="${high}" rx="1.5"/>` +
    text(x, y - high / 2 + 1.7, words, (isAsked ? 'on-asked' : 'on-box') + (String(words).length > 7 ? ' small' : ''));
}

function arrow(x1, y1, x2, y2, kind = 'arrow') {
  const angle = Math.atan2(y2 - y1, x2 - x1), tip = turn => `${x2 - 3.4 * Math.cos(angle + turn)} ${y2 - 3.4 * Math.sin(angle + turn)}`;
  return `<path class="${kind}" d="M${x1} ${y1}L${x2} ${y2}M${tip(0.5)}L${x2} ${y2}L${tip(-0.5)}"/>`;
}

const flag = (x, y, words, isAsked = false) => `<path class="pole" d="M${x} ${y}V${y - 22}"/><path class="flag" d="M${x} ${y - 22}l11 4-11 4z"/>` + (words ? text(clamp(x, 10, 110), y - 32, words, isAsked ? 'answer' : '') : '');

// A little robot on wheels, standing at x. `turn` is how far the wheels have turned.
function robot(x, y, turn, kind = 'robot', looksLeft = false) {
  const wheel = at => `<g transform="translate(${at} -2.6) rotate(${turn})"><circle class="wheel" r="2.6"/><path class="spoke" d="M-1.6 0H1.6"/></g>`;
  return group(`translate(${x} ${y})${looksLeft ? ' scale(-1 1)' : ''}`,
    `<path class="pole" d="M-3 -16v-3"/><circle class="flag" cx="-3" cy="-19.5" r="1.2"/>
    <rect class="${kind}" x="-7" y="-16" width="13" height="12" rx="2.5"/><circle class="eye" cx="2" cy="-11.5" r="2"/><circle class="pupil" cx="2.6" cy="-11.5" r=".9"/>` + wheel(-4) + wheel(3));
}

const basket = (x, y) => `<path class="basket" d="M${x - 5} ${y - 6}H${x + 5}L${x + 3.5} ${y}H${x - 3.5}Z"/>`;
const ball = (x, y) => `<circle class="ball" cx="${x}" cy="${y}" r="2.2"/>`;

/* ---------- Seesaw ---------- */

function seesawScene({ type, values, answer, unit }, given, p, off) {
  const middle = 60, plankY = 40, each = 10, scale = d => d * each;     // 10 wide for every metre
  const { a, b, m1, d1, m2, d2, m3, p: plank } = values;
  const asksDistance = unit === 'm', left = [], right = [], sizes = [];
  const drop = -16 * (1 - smooth(during(p, 0, 0.25)));                   // the new box comes down first
  const label = asked(given, unit);

  if (type === 'seesawAdd') {
    left.push(box(middle - 40, plankY, `${a} kg`, { high: 14 }));
    right.push(box(middle + 40, plankY, `${b} kg`, { high: 9 }), box(middle + 40, plankY - 9 + drop, label, { high: 9, isAsked: true }));
  } else {
    left.push(box(middle - scale(d1), plankY, `${m1} kg`));
    sizes.push(size(middle - scale(d1), middle, 65, withUnit(d1, 'm')));
    if (type === 'seesawThree') {
      left.push(box(middle - scale(d2), plankY, `${m2} kg`));
      sizes.push(size(middle - scale(d2), middle, 73, withUnit(d2, 'm')));
    }
    if (type === 'seesawPlank') {
      left.push(arrow(middle - scale(a), plankY + 1, middle - scale(a), plankY + 14), text(middle - scale(a) - 2, plankY + 12, `${plank} kg`, 'end'));
      sizes.push(size(middle - scale(a), middle, 73, withUnit(a, 'm')));
    }
    // A distance that nobody knows yet is drawn at the end of the plank
    const place = !asksDistance ? d2 : given === null ? 4.4 : clamp(answer * off, 0.95, 5.4);
    right.push(asksDistance ? box(middle + scale(place), plankY + drop, `${type === 'seesawThree' ? m3 : m2} kg`)
      : box(middle + scale(place), plankY + drop, label, { isAsked: true }));
    sizes.push(size(middle, middle + scale(place), 65, asksDistance ? label : withUnit(d2, 'm'), asksDistance));
  }

  // The board turns when the turning forces differ. In balance it only trembles a little.
  const q = during(p, 0.25, 1), most = 11;
  const angle = off === 1 ? 2.5 * Math.sin(q * 14) * (1 - q) ** 2 : Math.sign(off - 1) * most * Math.min(1, q * q * 2.4);
  const from = type === 'seesawPlank' ? middle - 50 : middle - 54, to = type === 'seesawPlank' ? middle + 50 - 2 * scale(a) + 4 : middle + 54;
  return floor(56) + `<path class="support" d="M${middle} ${plankY + 2}L${middle + 7} 56H${middle - 7}Z"/>` +
    group(`rotate(${angle} ${middle} ${plankY + 2})`, `<rect class="plank" x="${from}" y="${plankY}" width="${to - from}" height="3" rx="1.5"/>` + left.join('') + right.join('')) + sizes.join('');
}

/* ---------- Motion ---------- */

// One robot and a flag. Also used by the marble: what moves is given by `mover`.
function robotScene({ type, values, answer }, given, p, off) {
  const ground = 58, start = 12, end = 72;                               // `end` is the right place, seen from the start
  const q = during(p, 0, 0.85), fromRest = type === 'motionStart' || type === 'motionPull', placesFlag = type === 'motionFar' || type === 'motionStart';
  const stops = placesFlag ? end : Math.min(end * off, 98), flagAt = placesFlag ? (given === null ? 92 : Math.min(end * off, 96)) : end;
  const way = stops * (fromRest ? q * q : q), clock = type === 'motionTime' ? given : values.s;
  const speed = type === 'motionSpeed' ? asked(given, 'm/s') : type === 'motionPull' ? asked(given, 'm/s²') : type === 'motionStart' ? withUnit(values.a, 'm/s²') : `${values.v} m/s`;
  return floor(ground) + flag(start + flagAt, ground, placesFlag ? asked(given, 'm') : withUnit(values.x, 'm'), placesFlag) +
    robot(start + way, ground, way * 22) +
    text(Math.max(17, start + way - 1), ground - 25, speed, type === 'motionSpeed' || type === 'motionPull' ? 'answer' : '') +
    text(60, 73, p > 0 ? withUnit(Math.round(clock * q * 10) / 10, 's') : type === 'motionTime' ? '? s' : `${values.s} s`, type === 'motionTime' ? 'answer on-floor large' : 'on-floor large');
}

function meetScene({ values }, given, p, off) {
  const ground = 58, { v1, v2, x } = values, first = 10, last = 110, gap = last - first - 14;
  const wanted = off * during(p, 0, 0.85), done = Math.min(wanted, 1);   // they cannot drive through each other
  const x1 = first + gap * v1 / (v1 + v2) * done, x2 = last - gap * v2 / (v1 + v2) * done;
  const bump = off > 1 && wanted > 1 ? `<path class="bump" d="M${(x1 + x2) / 2} ${ground - 48}l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z"/>` : '';
  return floor(ground) + robot(x1, ground, x1 * 22) + robot(x2, ground, x2 * 22, 'robot other', true) +
    text(x1 + 6, ground - 24, `${v1} m/s`, 'end') + text(x2 - 6, ground - 24, `${v2} m/s`, 'start') + bump +
    size(first, last, 70, `${x} m`) + text(60, 14, p > 0 ? withUnit(Math.round(given * during(p, 0, 0.85) * 10) / 10, 's') : '? s', 'answer large');
}

// Something flies from (0, h) with speed (vx, vy). Everything is in metres, and scaled to fit.
function flightScene({ type, values, answer, unit }, given, p, off) {
  const ground = 64, { h = 0, x, v, g, angle = 0 } = values, asksSpeed = unit === 'm/s';
  const target = asksSpeed ? x : answer, speed = asksSpeed ? answer * off : v;
  const vx = speed * Math.cos(degrees(angle)), vy = speed * Math.sin(degrees(angle));
  const time = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g, lands = vx * time;
  const basketAt = asksSpeed ? target : given === null ? target * 1.25 : target * off;

  // The scale does not depend on the answer, so nothing jumps when the test starts
  const rightVy = (asksSpeed ? answer : v) * Math.sin(degrees(angle)), top = h + rightVy ** 2 / (2 * g);
  const start = h ? 16 : 10, scale = Math.min((112 - start) / (target * 1.62), 46 / (top * (asksSpeed && angle ? 1.6 : 1)));
  const place = (metres, height) => [start + metres * scale, ground - height * scale];

  const q = during(p, 0, 0.8) * time, now = place(vx * q, Math.max(0, h + vy * q - g * q * q / 2));
  const trail = Array.from({ length: Math.floor(q / time * 16 + 1e-6) + 1 }, (_, i) => {
    const s = i * time / 16, [cx, cy] = place(vx * s, h + vy * s - g * s * s / 2);
    return `<circle class="trail" cx="${cx}" cy="${cy}" r=".7"/>`;
  }).join('');
  const [, startY] = place(0, h), speedWords = asksSpeed ? asked(given, 'm/s') : `${v} m/s`;
  const reach = angle ? 19 : 15, tipX = start + reach * Math.cos(degrees(angle)), tipY = startY - 2 - reach * Math.sin(degrees(angle));
  const [basketX] = place(basketAt, 0);
  const tower = h ? `<path class="tower" d="M${start - 9} ${startY}H${start + 1}V${ground}H${start - 9}Z"/>` + text(start + 3, (startY + ground) / 2 + 4, `${h} m`, 'start') : '';
  return floor(ground) + tower + basket(basketX, ground) + arrow(start, startY - 2, tipX, tipY, asksSpeed ? 'arrow asked' : 'arrow') +
    text(tipX + 2, tipY - (angle ? 1 : 3), speedWords, asksSpeed ? 'start answer' : 'start') +
    (angle ? `<path class="line" d="M${start + 9} ${ground}A9 9 0 0 0 ${start + 9 * Math.cos(degrees(angle))} ${ground - 9 * Math.sin(degrees(angle))}"/>` + text(start + 17, ground - 3, `${angle}°`) : '') +
    (p > 0 ? trail : '') + ball(now[0], now[1] - 2) + size(start, basketX, 73, asksSpeed ? `${x} m` : asked(given, 'm'), !asksSpeed);
}

/* ---------- Slope ---------- */

// A marble rolls off a ramp and over the floor, slower and slower
function marbleScene({ type, values, answer }, given, p, off) {
  const ground = 60, foot = 36, steps = type === 'slopeFar', end = 48;
  // The ramp is 10 steps high. A height is drawn a bit higher or lower than the right one when it is wrong.
  const high = steps ? values.n * 4.2 : given === null ? 26 : 26 * Math.min(off, 1.55);
  const rampAt = y => foot - y * 0.72;                                   // how far left the ramp is at this height
  const flagAt = steps ? (given === null ? 70 : end * off) : end, rolls = steps ? end : end * high / 26;
  const down = during(p, 0, 0.3) ** 2, roll = 1 - (1 - during(p, 0.3, 0.95)) ** 2;
  const height = high * (1 - down), x = down < 1 ? rampAt(height) : foot + rolls * roll;
  const marks = steps ? Array.from({ length: 10 }, (_, i) => {
    const y = (i + 1) * 4.2;
    return line(rampAt(y) - 2.5, ground - y, rampAt(y), ground - y, i + 1 === values.n ? 'step chosen' : 'step');
  }).join('') + text(rampAt(high) - 1, ground - high - 6, values.n, 'large') : '';
  const measure = steps ? '' : `<path class="size asked" d="M${foot + 5} ${ground}v${-high}M${foot + 3} ${ground - high}h4"/>` + line(rampAt(high) + 3, ground - high, foot + 5, ground - high, 'dots') + text(foot + 8, ground - high + 1.8, asked(given, 'cm'), 'start answer');
  return floor(ground) + `<path class="ramp" d="M${rampAt(43)} ${ground - 43}L${foot} ${ground}H${rampAt(43)}Z"/>` + marks + measure +
    flag(foot + flagAt, ground, steps ? asked(given, 'cm') : `${values.x2} cm`, steps) + `<circle class="ball" cx="${x + 1.6}" cy="${ground - height - 2.3}" r="2.4"/>` + size(foot, foot + flagAt, 71, steps ? asked(given, 'cm') : `${values.x2} cm`, steps);
}

// Pulling a crate up. Angles are drawn as they are, between 10 and 30 degrees.
function crateScene({ type, values, answer }, given, p, off) {
  const { w, m, l, h, f, angle, mu, g } = values, ground = 64, x1 = 8, x2 = 106;
  const steep = angle ? degrees(angle) : Math.asin(h / l), up = (x2 - x1) * Math.tan(steep), long = (x2 - x1) / Math.cos(steep);
  const along = angle ? m * g * Math.sin(steep) : (w ?? m * g) * h / l;       // how hard the weight pulls down the slope
  const friction = Math.max(0, answer - along);
  const slides = off < 1 && given < along - friction;                         // otherwise friction holds the crate where it is
  const q = during(p, 0.12, 1), first = long * 0.3, room = long * 0.42;
  const place = first + (off === 1 ? room * q : off > 1 ? (long - first + 2) * q * q : slides ? -(first - 11) * q * q : 0.4 * Math.sin(q * 60) * (1 - q));
  const crate = `<rect class="box" x="${place - 9.5}" y="-12" width="19" height="12" rx="1.5"/>` + text(place, -4.4, w ? `${w} N` : `${m} kg`, 'on-box') +
    arrow(place + 9.5, -6, place + 24, -6, 'arrow asked') + text(place + 17, -10, given === null ? '? N' : withUnit(given, 'N'), 'answer') +
    (f ? arrow(place - 9.5, -3, place - 21, -3) + text(place - 17, -6.5, `${f} N`) : '');
  const about = angle ? text(x1 + 33, ground - 2.5, `${angle}°`) + text(82, 74, `μ = ${showNumber(mu)}`, 'on-floor')
    : text(x2 + 2, ground - up / 2 + 2, `${h} m`, 'start');
  return floor(ground) + `<path class="ramp" d="M${x1} ${ground}L${x2} ${ground - up}V${ground}Z"/>` + about + group(`translate(${x1} ${ground}) rotate(${-steep * 180 / Math.PI})`, (l ? text(long * 0.84, 6.4, `← ${l} m →`, 'on-ramp') : '') + crate);
}

/* ---------- Beam ---------- */

function pillarScene({ type, values, unit }, given, p, off) {
  const x1 = 14, x2 = 106, top = 34, ground = 60, { m, m1, m2, w, f1, f2, a, a1, a2, l } = values;
  const place = metres => x1 + (x2 - x1) * metres / l, middle = (x1 + x2) / 2;
  const loads = { beamMiddle: () => [[middle, `${m} kg`]], beamStack: () => [[middle, `${m1} kg`], [middle, `${m2} kg`, 10]], beamRight: () => [[place(a), `${m} kg`]],
    beamLeft: () => [[place(a), `${w} N`]], beamTwo: () => [[place(a1), `${f1} kN`], [place(a2), `${f2} kN`]] }[type]();
  const both = type === 'beamMiddle' || type === 'beamStack', askedSides = both ? ['left', 'right'] : [type === 'beamLeft' ? 'left' : 'right'];

  const drop = -14 * (1 - smooth(during(p, 0, 0.3))) * (p > 0 ? 1 : 0), sinks = off < 1 ? 17 * smooth(during(p, 0.4, 0.85)) : 0;
  const y1 = top + (askedSides.includes('left') ? sinks : 0), y2 = top + (askedSides.includes('right') ? sinks : 0);
  const pillar = (x, y, isAsked) => {
    const wide = isAsked ? 13 * clamp(off, 0.65, 1.5) : 9, crack = isAsked && sinks > 2;
    return `<rect class="${isAsked ? 'pillar asked' : 'pillar'}" x="${x - wide / 2}" y="${y + 3}" width="${wide}" height="${ground - y - 3}" rx="1"/>` +
      (crack ? `<path class="crack" d="M${x - wide / 2} ${y + 5}l${wide / 3} 2 ${wide / 4} -2 ${wide / 2.4} 2"/>` : '');
  };
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  // The strength stands above the pillar, where nothing can fall on it
  const strength = askedSides.map(side => text(side === 'left' ? 4 : 116, 14, given === null ? `? ${unit}` : withUnit(given, unit), side === 'left' ? 'start answer large' : 'end answer large')).join('');
  const sizes = l ? size(x1, x2, 75, `${l} m`) + (a ? size(x1, place(a), 67, withUnit(a, 'm')) : size(x1, place(a1), 67, `${a1} m`) + size(place(a1), place(a2), 67, withUnit(a2 - a1, 'm'))) : '';
  return floor(ground) + pillar(x1, y1, askedSides.includes('left')) + pillar(x2, y2, askedSides.includes('right')) + strength +
    group(`translate(${x1} ${y1}) rotate(${angle})`, `<rect class="plank" x="-6" y="0" width="${x2 - x1 + 12}" height="3" rx="1"/>` +
      loads.map(([x, words, higher = 0]) => box(x - x1, drop - higher, words, { high: 10 })).join('')) + sizes;
}

// The beam bends under its load. If it is not strong enough, it breaks where the moment is largest.
function bendingScene({ type, values, unit }, given, p, off) {
  const x1 = 12, x2 = 108, top = 38, ground = 58, { f, q: spread, a, l } = values;
  const breaks = type === 'beamPoint' ? x1 + (x2 - x1) * a / l : 60;
  const load = smooth(during(p, 0, 0.45)), broken = off < 1 ? smooth(during(p, 0.5, 0.8)) : 0;
  const sag = given === null ? 0 : load * (off > 1 ? 1.5 : 5) + broken * 13, wide = given === null ? 4 : 4 * clamp(off, 0.7, 1.7);
  // The real shape of a loaded beam that bends, from its lowest point (1) to the supports (0).
  // A broken beam has two straight halves instead. u goes from 0 to 1 along the beam.
  const part = (breaks - x1) / (x2 - x1), rest = 1 - part;
  const bend = u => (spread ? (u - 2 * u ** 3 + u ** 4) * 3.2
    : u <= part ? rest * u * (1 - rest * rest - u * u) : part * (1 - u) * (1 - part * part - (1 - u) ** 2));
  const places = Array.from({ length: 41 }, (_, i) => i / 40), deepest = Math.max(...places.map(bend));
  const shape = u => (broken ? Math.min(u / part, (1 - u) / rest) : bend(u) / deepest);
  // How low the beam is at x, also for the arrows on it
  const at = x => top + sag * shape((x - x1) / (x2 - x1));
  const curve = broken ? `M${x1} ${top}L${breaks - 0.6} ${top + sag}M${breaks + 0.6} ${top + sag}L${x2} ${top}`
    : 'M' + places.map(u => `${x1 + u * (x2 - x1)} ${at(x1 + u * (x2 - x1))}`).join('L');
  const push = given === null || p === 0 ? 0 : 1.5 * load;
  const arrows = spread ? Array.from({ length: 9 }, (_, i) => x1 + 2 + i * (x2 - x1 - 4) / 8).filter(x => !f || x !== 60).map(x => arrow(x, at(x) - 12 + push, x, at(x) - 3)).join('') : '';
  const point = f ? arrow(breaks, at(breaks) - 21 + push, breaks, at(breaks) - 3, 'arrow heavy') + text(breaks + (breaks > 85 ? -3 : 3), at(breaks) - 18, `${f} kN`, breaks > 85 ? 'end' : 'start') : '';
  const words = spread ? text(x1, top - 15, `${spread} kN/m`, 'start') : '';
  const support = x => `<path class="support" d="M${x} ${top + 2}l6 ${ground - top - 2}h-12z"/>`;
  return floor(ground) + support(x1) + support(x2) + `<path class="beam" stroke-width="${wide}" d="${curve}"/>` + arrows + point + words +
    text(60, 10, `M = ${asked(given, unit)}`, 'answer large') + size(x1, x2, 75, `${l} m`) + (type === 'beamPoint' ? size(x1, breaks, 66, `${a} m`) : '');
}

/* ---------- Which picture ---------- */

const SCENES = {
  seesawAdd: seesawScene, seesawDistance: seesawScene, seesawMass: seesawScene, seesawThree: seesawScene, seesawPlank: seesawScene,
  motionFar: robotScene, motionStart: robotScene, motionPull: robotScene, motionTime: robotScene, motionSpeed: robotScene, motionMeet: meetScene,
  motionTower: flightScene, motionTowerSpeed: flightScene, motionAngle: flightScene, motionAngleSpeed: flightScene,
  slopeFar: marbleScene, slopeHeight: marbleScene, slopePull: crateScene, slopeFriction: crateScene, slopeAngle: crateScene,
  beamMiddle: pillarScene, beamStack: pillarScene, beamRight: pillarScene, beamLeft: pillarScene, beamTwo: pillarScene,
  beamPoint: bendingScene, beamSpread: bendingScene, beamBoth: bendingScene
};
// Speeds count double in the distance of a ball, so those may be less far off
const MOST_OFF = { throw: 1.25 };

function drawScene(exercise, given, p) {
  return SCENES[exercise.type](exercise, given, p, offBy(exercise, given, MOST_OFF[exercise.miss]));
}
