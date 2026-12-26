/*
  Set it free, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  scenes.js: draws the pictures and the tests. The tools, and what SCENES and TOUCH are, stand in lab-drawing.js
  and lab-screen.js. The pictures are not to scale.
*/

const TOPIC_ICONS = {
  isolate: '<path d="M8 9h8v7H8zM12 9V2M10 4l2-2 2 2M12 16v6M10 20l2 2 2-2M3 21h5M16 21h5"/>',
  supports: '<path d="M2 9h20M5 9l-2.500 5h5zM12 9V2M10 7l2 2 2-2"/><circle cx="19" cy="11.500" r="2"/><path d="M2 18h20"/>',
  turn: '<path d="M4 20l9-9M12 6a5 5 0 1 0 6 6l-3 .500-2-1-1-2zM17 3a8 8 0 0 1 4 4"/>',
  lean: '<path d="M4 21L16 4M8 21L20 4M7.500 16h4M11 11h4M14 7h4M2 21h20"/>',
  centre: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/><path d="M12 12V4a8 8 0 0 1 8 8zM12 12v8a8 8 0 0 1-8-8z" fill="currentColor"/>'
};
const TEST_TIMES = {};
const TOUCH = {};

// For the arrows: are there too many, too few, or both?
function missOf({ type, fields }, setting) {
  if (!type.startsWith('free')) return null;
  const extra = fields.some(({ id, answer }) => setting[id] && !answer), short = fields.some(({ id, answer }) => !setting[id] && answer);
  return extra && short ? 'bothWrong' : extra ? 'tooMany' : short ? 'tooFew' : null;
}

/* ---------- Which forces act? ---------- */

const ladder = (x1, y1, x2, y2) => {
  const angle = Math.atan2(y1 - y2, x2 - x1), dx = 2 * Math.sin(angle), dy = 2 * Math.cos(angle), rungs = [];
  for (let i = 1; i < 8; i++) { const x = x1 + (x2 - x1) * i / 8, y = y1 + (y2 - y1) * i / 8; rungs.push(`M${x - dx} ${y - dy}L${x + dx} ${y + dy}`); }
  return shape(`M${x1 - dx} ${y1 - dy}L${x2 - dx} ${y2 - dy}M${x1 + dx} ${y1 + dy}L${x2 + dx} ${y2 + dy}${rungs.join('')}`, 'ladder');
};
const support = (x, y) => shape(`M${x} ${y}l5 8h-10z`, 'support') + line(x - 8, y + 8.5, x + 8, y + 8.5, 'pole');
const roller = (x, y) => circle(x, y + 3.6, 3.4, 'support') + line(x - 8, y + 8.5, x + 8, y + 8.5, 'pole');
const wall = (x, y1, y2) => hatch(x, y1, x, y2, -3, 3);
const beam = (x1, x2, y = 38) => rect(x1, y, x2 - x1, 5, 'body');
const lamp = shape('M53 56a7 7 0 1 1 14 0z', 'body') + rect(56.5, 42, 7, 5, 'metal');

// What stands still (behind), and the body that you set free (front)
const SCENERY = {
  freeBox: () => [floor(60), rect(44, 40, 32, 20, 'body')],
  freeLamp: () => [hatch(44, 6, 76, 6, 3, -3) + line(60, 6, 60, 42, 'rope'), lamp],
  freeSled: () => [floor(60), rect(46, 44, 28, 16, 'body')],
  freeSlope: () => [shape('M-10 87.200L130 24.800V200H-10Z', 'floor'), group('translate(60 56) rotate(-24)', rect(-10, -12, 20, 12, 'body'))],
  freeBeam: () => [support(22, 43) + roller(98, 43), beam(18, 102)],
  freeBeamAngle: () => [support(22, 43) + roller(98, 43), beam(18, 102)],
  freeWall: () => [wall(26, 24, 58), beam(26, 106)],
  freeWallAngle: () => [wall(26, 24, 58), beam(26, 106)],
  freeLadder: () => [floor(62) + rect(76, 2, 60, 60, 'tower', 0), ladder(40, 62, 75, 14)],
  freeLadderPerson: () => [floor(62) + rect(76, 2, 60, 60, 'tower', 0), ladder(40, 62, 75, 14) + circle(62, 9, 3, 'person') + shape('M62 12v10M62 14l7 3M62 22l5 4M62 22l-2 9', 'person-line')],
  freeBoom: () => [wall(20, 6, 70) + line(20, 14, 94, 57, 'rope'), rect(20, 55, 75, 4, 'body') + circle(20, 57, 1.6, 'wheel')],
  freeTruck: () => [floor(66) + shape('M34 48H88V58H34ZM89 38h11l6 9v11H89Z', 'truck') + [44, 78, 98].map(x => circle(x, 61, 5, 'wheel')).join('') + arrow(88, 26, 104, 26, 'arrow'), rect(48, 30, 24, 18, 'body')],
  freeSwing: () => [hatch(36, 6, 64, 6, 3, -3) + shape('M22 56A57 57 0 0 0 78 56', 'dots') + line(50, 6, 78, 56, 'rope'), circle(78, 56, 5, 'body')],
  freeLift: () => [shape('M34 20H86V74H34Z', 'cabin') + line(60, 20, 60, 42, 'rope') + line(60, 20, 60, -10, 'pole') + arrow(98, 56, 98, 38, 'arrow'), lamp]
};

// Where an arrow begins and ends, and where its number stands
function placeArrow({ x, y, fx, fy, push, moment }) {
  if (moment !== undefined) return { x1: x, y1: y, badge: [x, y - 14] };
  const [x1, y1, x2, y2] = push ? [x - fx, y - fy, x, y] : [x, y, x + fx, y + fy], long = Math.hypot(fx, fy);
  // The number stands at the end that is away from the body
  const side = push ? -1 : 1, [ex, ey] = push ? [x1, y1] : [x2, y2];
  return { x1, y1, x2, y2, badge: [ex + side * fx / long * 4, ey + side * fy / long * 4] };
}

function freeScene(exercise, setting, p, { tested }) {
  const { type, values, arrows, fields } = exercise, chosen = i => setting[fields[i].id], right = isRight(exercise, setting);
  const flip = inside => (values.mirror ? group('translate(120 0) scale(-1 1)', inside) : inside);
  // How much force and moment there is, compared to how it should be. The middle of the picture is the point to turn around.
  let dx = 0, dy = 0, turns = 0;
  arrows.forEach(({ x, y, fx = 0, fy = 0, moment = 0, right }, i) => {
    const more = (chosen(i) ? 1 : 0) - (right ? 1 : 0);
    dx += more * fx; dy += more * fy;
    turns += more * (moment + (x - 60) * fy - (y - 45) * fx);
  });
  const goes = tested ? p * p : 0, moves = inside => group(`translate(${clamp(dx * 1.6, -45, 45) * goes} ${clamp(dy * 1.6, -40, 40) * goes}) rotate(${clamp(turns * 0.04, -50, 50) * goes} 60 45)`, inside);
  const drawn = arrows.map((arrowOf, i) => {
    const { x1, y1, x2, y2 } = placeArrow(arrowOf), kind = chosen(i) ? (tested && p === 1 && right ? 'arrow asked' : 'arrow reaction') : 'arrow off';
    if (arrowOf.moment === undefined) return arrow(x1, y1, x2, y2, kind);
    return arrowOf.moment > 0 ? turnArrow(x1, y1, 9, 150, 30, kind) : turnArrow(x1, y1, 9, 30, 150, kind);
  });
  const badges = arrows.map((arrowOf, i) => {
    const [bx, by] = placeArrow(arrowOf).badge, x = values.mirror ? 120 - bx : bx;
    return circle(x, by, 3.6, chosen(i) ? 'badge on' : 'badge') + text(x, by + 1.8, i + 1, chosen(i) ? 'badge-text on' : 'badge-text');
  });
  const [behind, body] = SCENERY[type](values), on = i => chosen(i);
  return flip(behind + moves(body + drawn.filter((_, i) => on(i)).join('')) + (goes ? '' : drawn.filter((_, i) => !on(i)).join(''))) + (goes ? '' : badges.join(''));
}
for (const type of Object.keys(SCENERY)) {
  SCENES[type] = freeScene;
  TOUCH[type] = {
    // The arrow that is nearest to the finger, along its whole length
    grab({ values, arrows, fields }, setting, x, y) {
      if (values.mirror) x = 120 - x;
      const far = arrows.map(arrowOf => {
        const { x1, y1, x2, y2, badge: [bx, by] } = placeArrow(arrowOf), toBadge = Math.hypot(x - bx, y - by) - 2;
        if (x2 === undefined) return Math.min(toBadge, Math.abs(Math.hypot(x - x1, y - y1) - 9));
        const along = clamp(((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2), 0, 1);
        return Math.min(toBadge, Math.hypot(x - x1 - along * (x2 - x1), y - y1 - along * (y2 - y1)));
      });
      const nearest = Math.min(...far);
      return nearest < 8 ? fields[far.indexOf(nearest)].id : null;
    }
  };
}

/* ---------- The forces of the supports ----------
   In the test the beam only rests on the forces you gave. Too little and that end sinks, too much and it goes up. */

function beamScene(exercise, setting, p) {
  const { type, values, fields } = exercise, { f, a, h, b, q, l, angle } = values, fixed = type === 'beamWall', x0 = 20, long = Math.max(l, b ?? 0);
  const at = metres => x0 + (fixed ? 78 : 80) * metres / long, top = 30, under = top + 4, go = smooth(p), shown = p > 0;
  const upA = -missBy(exercise, setting, 'A') * 13 * go, upB = fixed ? upA : -missBy(exercise, setting, 'B') * 13 * go, side = missBy(exercise, setting, 'H') * 10 * go;
  const tilt = fixed ? -missBy(exercise, setting, 'M') * 16 * go : Math.atan2(upB - upA, at(l) - x0) * 180 / Math.PI;
  const loads = [];
  if (q) loads.push(shape(Array.from({ length: 11 }, (_, i) => `M${x0 + (at(l) - x0) * i / 10} ${top - 7}V${top - 0.5}`).join('') + `M${x0} ${top - 7}H${at(l)}`, 'spread'), text(at(l) - (a > l * 0.6 ? 62 : 14), top - 9, withUnit(q, 'kN/m')));
  const load = (metres, words) => arrow(at(metres), 9, at(metres), top - 0.5, 'arrow given') + text(clamp(at(metres), 10, 110), 6.5, words);
  if (angle) {
    const dx = 20 / Math.tan(degrees(angle));
    loads.push(arrow(at(a) + dx, top - 20.5, at(a), top - 0.5, 'arrow given'), text(clamp(at(a) + dx, 10, 108), 6.5, withUnit(f, 'kN')), text(at(a) + 14, top - 2, `${angle}°`, 'small'));
  } else loads.push(load(a, withUnit(f, 'kN')));
  if (b) loads.push(load(b, withUnit(h, 'kN')));
  const word = id => { const { unit } = fields.find(field => field.id === id); return asked(setting[id], unit); };
  const reaction = (x, id) => arrow(x, under + 17, x, under + 0.5, 'arrow asked') + text(clamp(x, 14, 106), under + 24, word(id), 'answer');
  const forces = [reaction(fixed ? x0 + 1 : x0, 'A')];
  if (!fixed) forces.push(reaction(at(l), 'B'));
  if (fixed) forces.push(turnArrow(x0, top + 2, 11, -30, 210 - 90, 'arrow asked'), text(34, under + 13, word('M'), 'answer start'));
  if (angle) forces.push(arrow(3, top + 2, x0 - 1, top + 2, 'arrow asked'), text(3, top - 3, word('H'), 'answer start'));
  const sizes = [size(x0, at(a), 66, withUnit(a, 'm'))];
  if (b) sizes[0] += size(x0, at(b), 71.5, withUnit(b, 'm'));
  sizes.push(size(x0, at(l), 77, withUnit(l, 'm')));
  const ghosts = shown ? '' : fixed ? wall(x0, 14, 46) : group('', support(x0, under) + roller(at(l), under), 'ghost');
  return (fixed ? wall(x0, 14, 46) : ghosts) + group(`translate(${side} ${upA}) rotate(${tilt} ${x0} ${top + 2})`, rect(x0 - (fixed ? 0 : 3), top, at(long) - x0 + (fixed ? 2 : 6), 4, 'plank') + loads.join('')) + forces.join('') + sizes.join('');
}
for (const type of ['beamOne', 'beamTwo', 'beamSpread', 'beamAngle', 'beamWall']) SCENES[type] = beamScene;

/* ---------- Moment ---------- */

// A spanner on a bolt. Too little and it stays loose, too much and the bolt breaks.
function boltScene(exercise, setting, p) {
  const { cm, angle = 90, f, M } = exercise.values, off = offBy(exercise, setting), asksMoment = exercise.type === 'turnMoment', x = 26, y = 50, far = 74;
  const turned = -20 + 20 * smooth(during(p, 0, 0.6)) * Math.min(1, off) + (off > 1 ? 24 * smooth(during(p, 0.6, 0.9)) : 0), tight = p > 0.6 && off === 1;
  const reach = 24, dx = -reach * Math.cos(degrees(angle)), dy = -reach * Math.sin(degrees(angle)), force = asksMoment ? withUnit(f, 'N') : asked(setting.f, 'N');
  return group(`rotate(${turned} ${x} ${y})`, shape(`M${x} ${y - 9}a9 9 0 1 0 8 13H${x + far}a4 4 0 0 0 0-8H${x + 8}a9 9 0 0 0-8-5z`, 'metal') +
      arrow(x + far + dx, y + dy - 4, x + far, y - 4, asksMoment ? 'arrow given' : 'arrow asked', 4) + text(x + far + dx - (angle < 70 ? 4 : 3), y + dy + 1, force, asksMoment ? 'end' : 'end answer') +
      (angle < 90 ? angleMark(x + far, y - 4, 12, 180 - angle, 180, `${angle}°`) : '') + size(x, x + far, y + 16, withUnit(cm, 'cm'))) +
    shape(`M${x + 5.200} ${y}L${x + 2.600} ${y + 4.500}H${x - 2.600}L${x - 5.200} ${y}L${x - 2.600} ${y - 4.500}H${x + 2.600}Z`, tight ? 'bolt tight' : 'bolt') +
    (off > 1 && p > 0.75 ? shape(`M${x - 5} ${y - 3}l4 3-2 2 6 3`, 'crack') : '') +
    turnArrow(x, y, 15, 200, 100, asksMoment ? 'arrow asked' : 'arrow given') + text(6, 14, `M = ${asksMoment ? asked(setting.M, 'Nm') : withUnit(M, 'Nm')}`, asksMoment ? 'start answer large' : 'start large');
}
SCENES.turnMoment = SCENES.turnForce = SCENES.turnAngle = boltScene;

SCENES.turnSpring = (exercise, setting, p) => {
  const { angle, C } = exercise.values, off = offBy(exercise, setting, { most: 1.5 }), x = 60, y = 46, now = (p > 0 ? smooth(during(p, 0, 0.8)) : 0) * angle * off;
  const coil = Array.from({ length: 81 }, (_, i) => { const r = 4 + 14 * i / 80, turn = degrees(i * 9 + now * (1 - i / 80)); return `${round(x + r * Math.cos(turn), 2)} ${round(y + r * Math.sin(turn), 2)}`; });
  const at = (degree, r) => [x + r * Math.sin(degrees(degree)), y - r * Math.cos(degrees(degree))], [tx, ty] = at(angle, 31), [hx, hy] = at(now, 27);
  return circle(x, y, 27, 'rim') + shape('M' + coil.join('L'), 'spring') + line(...at(angle, 23), ...at(angle, 30), 'goal') + text(tx + (tx > x + 1 ? 2 : 0), ty + 2, `${angle}°`, 'start') +
    line(x, y, hx, hy, 'pole') + circle(hx, hy, 2.6, 'handle') + text(6, 14, `C = ${withUnit(C, 'Nm/rad')}`, 'start') + text(114, 14, asked(setting.M, 'Nm'), 'end answer large');
};

SCENES.turnBracket = (exercise, setting, p) => {
  const { b, h, angle, f } = exercise.values, off = offBy(exercise, setting), x = 16, y = 62, wide = b * 0.8, high = h * 0.75;
  const falls = off < 1 ? 30 * smooth(p) : off > 1 ? -16 * smooth(p) : 0, tx = x + wide, ty = y - high, dx = 20 * Math.cos(degrees(angle)), dy = 20 * Math.sin(degrees(angle));
  return wall(x, 40, 76) + group(`rotate(${falls} ${x} ${y})`, shape(`M${x} ${y}H${tx}V${ty}`, 'bracket') + arrow(tx - 0, ty, tx + dx, ty + dy, 'arrow given', 4) + text(tx + dx + 3, ty + dy - 1, withUnit(f, 'N'), 'start') + line(tx, ty, tx + 13, ty, 'dots') + text(tx + 17, ty + 2, `${angle}°`, 'start small')) +
    size(x, tx, 74, withUnit(b, 'cm')) + sizeUp(tx - 7, ty, y, withUnit(h, 'cm'), false, -1) +
    turnArrow(x, y, 12, 60, -60 + 120 + 80, 'arrow asked') + text(6, 12, `M = ${asked(setting.M, 'Nm')}`, 'start answer large');
};

SCENES.turnDisc = (exercise, setting, p) => {
  const { mu, mm, M } = exercise.values, off = offBy(exercise, setting), x = 62, y = 40, turn = p * 420, slips = off < 1 ? 1 - off * 0.8 : 0, press = p > 0 ? smooth(during(p, 0, 0.2)) : 0;
  const disc = (left, turned, kind) => rect(left, y - 24, 5, 48, kind) + [-1, 0, 1].map(i => { const at = Math.sin(degrees(turned + i * 60)) * 22; return Math.cos(degrees(turned + i * 60)) > 0 ? rect(left, y + at - 1, 5, 2, 'wheel', 0.4) : ''; }).join('');
  return rect(20, y - 3, x - 26, 6, 'metal') + rect(x + 6, y - 3, 42, 6, 'metal') + disc(x - 9 - 4 * (1 - press), turn, 'box') + disc(x + 8 + 4 * (1 - press), turn, 'box') + disc(x - 1, turn * (1 - slips), 'plank') +
    arrow(x - 30, y - 16, x - 15, y - 16, 'arrow asked') + arrow(x + 34, y - 16, x + 19, y - 16, 'arrow asked') + text(x - 33, y - 14, asked(setting.f, 'N'), 'end answer') +
    text(6, 74, `μ = ${showNumber(mu)}`, 'start') + text(60, 74, `r = ${withUnit(mm, 'mm')}`) + text(114, 74, `M = ${withUnit(M, 'Nm')}`, 'end') + (slips && p > 0.3 ? text(x + 1, y - 28, '!', 'wrong large') : '');
};

/* ---------- Cranes and ladders ---------- */

function craneScene(exercise, setting, p) {
  const { m, a, b = 0, c = 0 } = exercise.values, { type } = exercise, off = offBy(exercise, setting), asksFar = type === 'craneFar', x = 46, top = 22, ground = 66;
  const back = 30 * (asksFar ? off : 1) * (setting.b === undefined && asksFar ? 1 : 1), front = 54, tilt = off === 1 ? 0 : Math.sign(1 - off) * 14 * smooth(during(p, 0.2, 1));
  return floor(ground) + group(`rotate(${tilt} ${x} ${ground})`, shape(`M${x - 3} ${ground}V${top}M${x + 3} ${ground}V${top}` + Array.from({ length: 6 }, (_, i) => `M${x - 3} ${top + 4 + i * 7}l6 7`).join(''), 'ladder') +
      shape(`M${x - 38} ${top}H${x + front + 4}M${x - 30} ${top}L${x} ${top - 12}L${x + front} ${top}`, 'ladder') +
      line(x + front, top, x + front, top + 14, 'rope') + box(x + front, top + 25, withUnit(m, 't'), { wide: 16 }) +
      box(x - back, top + 11, asksFar ? withUnit(c, 't') : asked(setting.c, 't'), { wide: 14, isAsked: !asksFar })) +
    size(x - back, x, 73, asksFar ? asked(setting.b, 'm') : withUnit(b, 'm'), asksFar) + size(x, x + front, 73, withUnit(a, 'm'));
}
SCENES.craneFar = SCENES.craneMass = craneScene;

function ladderScene(exercise, setting, p) {
  const { g, h, b, p: person, x } = exercise.values, hasPerson = person !== undefined, off = offBy(exercise, setting, { id: 'H' }), ground = 62, wallX = 80, foot = 36, topY = hasPerson ? 20 : 12;
  const slides = off < 1 ? 20 * smooth(p) : 0, leans = off > 1 ? -9 * smooth(p) : 0, long = Math.hypot(wallX - foot, ground - topY), x1 = foot - slides, y2 = ground - Math.sqrt(Math.max(0, long ** 2 - (wallX - x1) ** 2));
  const at = part => [x1 + (wallX - x1) * part, ground + (y2 - ground) * part], [gx, gy] = at(0.5), [px, py] = at(hasPerson ? x / b : 0);
  return floor(ground) + rect(wallX, 2, 60, 60, 'tower', 0) + group(`rotate(${leans} ${x1} ${ground})`, ladder(x1, ground, wallX - 1, y2) +
      arrow(gx, gy, gx, gy + 13, 'arrow given') + text(gx + 2, gy + 14, withUnit(g, 'N'), 'start') +
      (hasPerson ? circle(px - 3, py - 14, 2.8, 'person') + shape(`M${px - 3} ${py - 11}V${py - 4}L${px} ${py}M${px - 3} ${py - 9}l6 1`, 'person-line') + arrow(px, py, px, py + 11, 'arrow given') + text(px + (x / b > 0.4 ? -7 : 3), py + (x / b > 0.4 ? -15 : 4), withUnit(person, 'N'), x / b > 0.4 ? 'end' : 'start') : '')) +
    arrow(wallX + 17, y2, wallX + 1, y2, 'arrow asked') + text(wallX + 10, y2 - 4, asked(setting.H, 'N'), 'answer on-tower') +
    (hasPerson ? text(foot - 6, ground - 3, `μ = ${asked(setting.mu)}`, 'end answer') + size(foot, foot + (wallX - foot) * x / b, 69, withUnit(x, 'm')) : '') + size(foot, wallX, hasPerson ? 76 : 71, withUnit(b, 'm')) + sizeUp(110, topY, ground, withUnit(h, 'm'), false, -1);
}
SCENES.ladder = SCENES.ladderPerson = ladderScene;

SCENES.boom = (exercise, setting, p) => {
  const { f, g, angle } = exercise.values, x = 18, y = 53, long = 70, up = Math.min(47, long * Math.tan(degrees(angle)) * 0.9), sinks = -missBy(exercise, setting, 'T') * 13 * smooth(p), side = missBy(exercise, setting, 'H') * 7 * smooth(p);
  const tx = x + long, ty = y + sinks;
  return wall(x, 2, 70) + line(x, y - up, tx, ty, 'rope') + group(`translate(${side} 0) rotate(${Math.atan2(sinks, long) * 180 / Math.PI} ${x} ${y})`, rect(x, y - 2, long + 2, 4, 'plank') + arrow(x + long / 2, y, x + long / 2, y + 12, 'arrow given') + text(x + long / 2 + 3, y + 12, withUnit(g, 'kN'), 'start')) +
    circle(x, y, 2, 'wheel') + line(tx, ty, tx, ty + 6, 'rope') + box(tx, ty + 16, withUnit(f, 'kN'), { high: 10, wide: 18 }) +
    text(tx - 25, ty - 3.5, `${angle}°`, 'small') + text(x + long * 0.55, y - up * 0.62 - 3, `T = ${asked(setting.T, 'kN')}`, 'start answer') +
    arrow(x, y + 6, x + 16, y + 6, 'arrow asked') + text(x + 2, y + 13, asked(setting.H, 'kN'), 'start answer');
};

/* ---------- The centre of gravity ---------- */

const finger = (x, y) => shape(`M${x} ${y}l4 7v20h-8v-20z`, 'finger');

function barScene(exercise, setting, p) {
  const { type, values } = exercise, truck = type === 'centreTruck', { m, k, l, a, b, n, c } = values, x0 = 16, whole = truck ? c + 1 : l, scale = 88 / whole, at = metres => x0 + metres * scale, y = 38;
  const { x } = setting, right = exercise.fields[0].answer, off = offBy(exercise, setting, { most: 1.6 }), place = x === undefined ? 60 : at(clamp(off === 1 ? right : right * off, 0.05 * whole, 0.97 * whole));
  const tilt = off === 1 || !p ? 0 : Math.sign(at(right) - place) * 20 * smooth(during(p, 0.1, 1)), wide = truck ? 15 : 17;
  const loads = truck ? [[a, m], [b, k], [c, n]] : [[0, m], [l, k]];
  return group(`rotate(${tilt} ${place} ${y})`, rect(x0 - 4, y - 3, at(whole) - x0 + 8, 3, 'plank') + loads.map(([metres, mass]) => box(at(metres), y - 3, withUnit(mass, truck ? 't' : 'kg'), { wide })).join('')) + finger(place, y) +
    size(x0, place, 58, asked(x, 'm'), true) + (truck ? size(x0, at(a), 64, withUnit(a, 'm')) + size(x0, at(b), 70, withUnit(b, 'm')) + size(x0, at(c), 76, withUnit(c, 'm')) : size(x0, at(l), 68, withUnit(l, 'm')));
}
SCENES.centreTwo = SCENES.centreTruck = barScene;

// A plate seen from the front. Only on its centre of gravity it stays level.
SCENES.centrePlate = (exercise, setting, p) => {
  const { b, d, h, e } = exercise.values, scale = Math.min(74 / b, 52 / (d + h)), x0 = 26, y0 = 62, { x, y } = setting, right = rightAnswer(exercise);
  const limit = (given, most) => clamp(given, 0, most * 1.1), px = x === undefined ? null : x0 + limit(x, b) * scale, py = y === undefined ? null : y0 - limit(y, d + h) * scale;
  const good = isRight(exercise, setting), turn = good || !p || px === null || py === null ? 0 : clamp((x0 + right.x * scale - px) * 3 + (py - y0 + right.y * scale) * 1.2, -40, 40) * smooth(p);
  return group(`rotate(${turn} ${px ?? 60} ${py ?? 40})`, shape(`M${x0} ${y0}h${b * scale}v${-d * scale}h${-(b - e) * scale}v${-h * scale}h${-e * scale}z`, 'body')) +
    (px !== null ? line(px, y0 + 2, px, y0 - (d + h) * scale - 2, 'goal') : '') + (py !== null ? line(x0 - 2, py, x0 + b * scale + 2, py, 'goal') : '') + (px !== null && py !== null ? circle(px, py, 2, 'handle') : '') +
    size(x0, x0 + b * scale, 74, `${b}`) + size(x0, x0 + e * scale, y0 - (d + h) * scale - 5, `${e}`) + sizeUp(x0 + b * scale + 6, y0 - d * scale, y0, `${d}`) + sizeUp(x0 - 6, y0 - (d + h) * scale, y0 - d * scale, `${h}`, false, -1) +
    text(114, 10, `x = ${asked(x, 'mm')}`, 'end answer') + text(114, 18, `y = ${asked(y, 'mm')}`, 'end answer');
};
SCENES.centreHole = (exercise, setting, p) => {
  const { b, h, d, a } = exercise.values, scale = Math.min(84 / b, 38 / h), x0 = 18, y0 = 48, right = exercise.fields[0].answer, off = offBy(exercise, setting, { most: 1.4 }), place = x0 + (setting.x === undefined ? b / 2 : right * off) * scale;
  const tilt = off === 1 || !p ? 0 : Math.sign(off - 1) * -18 * smooth(p), hole = d / 2 * scale, hx = x0 + a * scale, hy = y0 - h / 2 * scale;
  return group(`rotate(${tilt} ${place} ${y0})`, `<path class="body" fill-rule="evenodd" d="M${x0} ${y0}h${b * scale}v${-h * scale}h${-b * scale}zM${hx - hole} ${hy}a${hole} ${hole} 0 1 0 ${2 * hole} 0a${hole} ${hole} 0 1 0 ${-2 * hole} 0z"/>` + text(hx, hy + 1.8, `⌀ ${d}`)) +
    finger(place, y0) + size(x0, place, 58, asked(setting.x, 'mm'), true) + size(x0, hx, 66, `${a}`) + size(x0, x0 + b * scale, 74, `${b}`) + sizeUp(x0 - 5, y0 - h * scale, y0, `${h}`, false, -1);
};
