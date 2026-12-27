/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  lab-drawing.js: the drawing tools of the physics and maths games for school. Every tool gives a piece of SVG as text.
  This file is the same in every such game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". The colours are in lab.css.

  A game draws in its js/scenes.js, with SCENES[type](exercise, setting, p, look):
    setting   the answer so far: { id: value }. A number that is not typed yet is undefined.
    p         how far the test is, from 0 (before it starts) to 1 (over)
    look      { selected, tested }: the field that is picked, and whether the picture shows a tested answer
  It is called again for every frame with a slightly higher p, and never remembers anything:
  the same things always give the same drawing. The picture is 120 wide and 80 high.
*/

const WIDE = 120, HIGH = 80;

const clamp = (number, low, high) => Math.min(high, Math.max(low, number));
// How far a part of the test is: during(p, 0.2, 0.6) goes from 0 to 1 while p goes from 0.2 to 0.6
const during = (p, from, to) => clamp((p - from) / (to - from), 0, 1);
const smooth = q => q * q * (3 - 2 * q);

// The answer divided by the right one: 1 is right, 1.5 is half too much. A wrong answer is at least
// 15% off here, so that you can see it, and never more than `most`, so that it stays in the picture.
function offBy({ fields }, setting, { most = 1.6, least = 0.1, id = fields[0].id } = {}) {
  const field = fields.find(field => field.id === id), given = setting[id];
  if (given === undefined || isFieldRight(field, given)) return 1;
  const times = given / field.answer;
  return times > 1 ? clamp(times, 1.15, most) : clamp(times, least, 0.85);
}

// How far a number is off: from -1 (much too small) to 1 (much too large), and 0 when it is right
function missBy({ fields }, setting, id) {
  const field = fields.find(field => field.id === id), given = setting[id];
  if (!field || given === undefined || isFieldRight(field, given)) return 0;
  const off = given / field.answer - 1;
  return Math.sign(off) * clamp(Math.abs(off) * 1.5, 0.25, 1);
}

// A number as people write it here: 1.5, or 1,5 in Dutch, French and German. Thousands get a small space.
function showNumber(number) {
  const digits = Math.abs(number) < 1 ? 4 : Math.abs(number) < 10 ? 3 : 2;
  const [whole, part] = String(Math.abs(round(number, digits))).split('.');
  const spaced = whole.length > 4 ? whole.replace(/\B(?=(\d{3})+$)/g, '\u202f') : whole;
  return (number < 0 ? '−' : '') + spaced + (part ? (language === 'en' ? '.' : ',') + part : '');
}
const PI_UNIT = 'π/12';
// Twelfths of π, written as a fraction: 10 gives 5π/6
function piText(twelfths) {
  const size = Math.abs(twelfths), share = [12, 6, 4, 3, 2, 1].find(part => size % part === 0), above = size / share, below = 12 / share;
  if (size === 0) return '0';
  return (twelfths < 0 ? '−' : '') + (above === 1 ? '' : above) + 'π' + (below === 1 ? '' : '/' + below);
}
const withUnit = (number, unit) => (unit === PI_UNIT ? piText(number) : unit === '°' ? showNumber(number) + unit : unit ? `${showNumber(number)}\u00a0${unit}` : showNumber(number));
// The answer in the picture: a question mark until there is one
const asked = (given, unit = '') => (given === undefined ? '?' : withUnit(given, unit));

const line = (x1, y1, x2, y2, kind = 'line') => `<path class="${kind}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
const shape = (path, kind) => `<path class="${kind}" d="${path}"/>`;
const rect = (x, y, wide, high, kind, round = 1) => `<rect class="${kind}" x="${x}" y="${y}" width="${Math.max(0, wide)}" height="${Math.max(0, high)}" rx="${round}"/>`;
const circle = (x, y, r, kind) => `<circle class="${kind}" cx="${x}" cy="${y}" r="${r}"/>`;
const text = (x, y, words, kind = '') => `<text class="${kind}" x="${x}" y="${y}">${words}</text>`;
const group = (transform, inside, kind = '') => `<g class="${kind}" transform="${transform}">${inside}</g>`;
// Much larger than the picture, so that it fills the screen on tall and on wide phones
const floor = y => shape(`M${-WIDE * 2} ${y}H${WIDE * 3}V${HIGH * 5}H${-WIDE * 2}Z`, 'floor');

// A measuring line with a size on it. `isAsked` gives it the colour of what you must find.
// The words stand in a gap in the line, or next to it when the line is too short.
function size(x1, x2, y, words, isAsked = false) {
  const middle = (x1 + x2) / 2, half = String(words).length * 1.5 + 1, kind = isAsked ? 'size asked' : 'size', fits = x2 - x1 > 2 * half + 3;
  const ends = `M${x1} ${y - 2}v4M${x2} ${y - 2}v4`;
  if (fits) return shape(`${ends}M${x1} ${y}H${middle - half}M${middle + half} ${y}H${x2}`, kind) + text(middle, y + 1.8, words, kind);
  return shape(`${ends}M${x1} ${y}H${x2}`, kind) + (middle > 60 ? text(x1 - 2, y + 1.8, words, kind + ' end') : text(x2 + 2, y + 1.8, words, kind + ' start'));
}
// The same, standing up. The words stand on the right, or on the left with side -1.
function sizeUp(x, y1, y2, words, isAsked = false, side = 1) {
  const kind = isAsked ? 'size asked' : 'size';
  return shape(`M${x - 2} ${y1}h4M${x - 2} ${y2}h4M${x} ${y1}V${y2}`, kind) + text(x + 3 * side, (y1 + y2) / 2 + 1.8, words, `${kind} ${side > 0 ? 'start' : 'end'}`);
}

// A box with words on it. x is the middle, y the bottom.
function box(x, y, words, { high = 11, wide = 19, isAsked = false } = {}) {
  return rect(x - wide / 2, y - high, wide, high, isAsked ? 'box asked' : 'box', 1.5) +
    text(x, y - high / 2 + 1.7, words, (isAsked ? 'on-asked' : 'on-box') + (String(words).length > wide / 2.7 ? ' small' : ''));
}

function arrow(x1, y1, x2, y2, kind = 'arrow', head = 3.4) {
  const angle = Math.atan2(y2 - y1, x2 - x1), tip = turn => `${round(x2 - head * Math.cos(angle + turn), 3)} ${round(y2 - head * Math.sin(angle + turn), 3)}`;
  if (Math.hypot(x2 - x1, y2 - y1) < 0.3) return '';
  return shape(`M${x1} ${y1}L${x2} ${y2}M${tip(0.5)}L${x2} ${y2}L${tip(-0.5)}`, kind);
}

// A piece of a circle around (x, y) with an arrow at the end, from one angle to another in degrees.
// 0 is to the right and 90 is up, as in maths.
function turnArrow(x, y, r, from, to, kind = 'arrow') {
  const at = angle => [x + r * Math.cos(degrees(angle)), y - r * Math.sin(degrees(angle))], [x1, y1] = at(from), [x2, y2] = at(to);
  const before = at(to - Math.sign(to - from) * 14);
  const angle = Math.atan2(y2 - before[1], x2 - before[0]), tip = turn => `${x2 - 3 * Math.cos(angle + turn)} ${y2 - 3 * Math.sin(angle + turn)}`;
  return shape(`M${x1} ${y1}A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 0 : 1} ${x2} ${y2}M${tip(0.5)}L${x2} ${y2}L${tip(-0.5)}`, kind);
}
// An angle with its size
const angleMark = (x, y, r, from, to, words, kind = '') => {
  const at = (angle, far = r) => `${x + far * Math.cos(degrees(angle))} ${y - far * Math.sin(degrees(angle))}`, middle = (from + to) / 2;
  const [tx, ty] = at(middle, r + 6).split(' ').map(Number);
  return shape(`M${at(from)}A${r} ${r} 0 0 0 ${at(to)}`, 'line') + text(tx, ty + 1.8, words, kind);
};

// A little cart on wheels, standing at x. `turn` is how far the wheels have turned.
function cart(x, y, turn = 0, words = '', kind = 'box') {
  const wheel = at => `<g transform="translate(${at} -2.2) rotate(${turn})"><circle class="wheel" r="2.2"/><path class="spoke" d="M-1.4 0H1.4"/></g>`;
  return group(`translate(${x} ${y})`, `<path class="${kind}" d="M-8 -10.500H8L6.500 -3.500H-6.500Z"/>` + (words ? text(0, -5.400, words, 'on-box small') : '') + wheel(-4) + wheel(4));
}

const flag = (x, y, words, isAsked = false) => shape(`M${x} ${y}V${y - 20}`, 'pole') + shape(`M${x} ${y - 20}l9 3.500-9 3.500z`, 'flag') +
  (words ? text(clamp(x, 8, 112), y - 23, words, isAsked ? 'answer' : '') : '');

// Slanted lines along a wall or floor that something is fixed to. dx, dy: which way the lines point.
function hatch(x1, y1, x2, y2, dx, dy) {
  const count = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 3));
  return shape(Array.from({ length: count }, (_, i) => `M${x1 + (x2 - x1) * (i + 0.5) / count} ${y1 + (y2 - y1) * (i + 0.5) / count}l${dx} ${dy}`).join(''), 'hatch') + line(x1, y1, x2, y2, 'pole');
}

// A spring from (x1, y) to (x2, y), or standing up when `isUp`
function spring(x1, x2, y, isUp = false) {
  const turns = 7, step = (x2 - x1) / (turns * 2 + 2), point = (along, off) => (isUp ? `${y + off} ${along}` : `${along} ${y + off}`);
  const points = Array.from({ length: turns * 2 }, (_, i) => point(x1 + step * (i + 1.5), i % 2 ? 3 : -3));
  return shape(`M${point(x1, 0)}L${point(x1 + step, 0)}L${points.join('L')}L${point(x2 - step, 0)}L${point(x2, 0)}`, 'spring');
}

// The table of drawings. A game fills it in js/scenes.js.
const SCENES = {};
const drawScene = (exercise, setting, p, look = {}) => SCENES[exercise.type](exercise, setting, p, look);
