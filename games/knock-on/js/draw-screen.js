/*
  1560 Games Knock-On, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the board and all parts. One unit is one square of the board, see parts.js.
*/

const LOOKS = {
  light: { wall: '#f4e6cf', line: '#e6d2b3', frame: '#a8703a', dot: '#b06a2c', aim: '#241a36' },
  dark:  { wall: '#2b2745', line: '#38335a', frame: '#5d3d22', dot: '#ffd866', aim: '#ffffff' }
};
const DARK = '#241a36';

let bits = [];                             // little stars that fly up
const squeezed = {};                       // seconds that a trampoline still looks pushed in

function splash(x, y, isBig) {
  if (isCalm.matches) return;
  for (let i = 0; i < (isBig ? 22 : 5); i++) {
    const angle = Math.random() * 2 * Math.PI, fast = (isBig ? 3 : 1.4) * (.5 + Math.random());
    bits.push({ x, y, right: Math.cos(angle) * fast, down: Math.sin(angle) * fast, look: ['#ffd866', '#ff8aa5', '#7fd6ff'][i % 3], size: isBig ? .11 : .06, age: 0 });
  }
}

/* ---------- The board ---------- */

const backdrop = document.createElement('canvas');         // the background does not move, so it is drawn once
let backdropKey = '';

function drawBoard(pen, time) {
  const { world } = game, { width, height } = boardSize(), look = LOOKS[colours.isDark ? 'dark' : 'light'];
  const key = [canvas.width, canvas.height, colours.isDark].join();
  if (key !== backdropKey) {
    backdropKey = key;
    backdrop.width = canvas.width; backdrop.height = canvas.height;
    const back = backdrop.getContext('2d');
    back.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    back.fillStyle = look.frame; back.fillRect(0, 0, width, height);
    back.fillStyle = look.wall; back.beginPath(); back.roundRect(EDGE, EDGE, BOARD.width, BOARD.height, .15); back.fill();
    back.strokeStyle = look.line; back.lineWidth = .04; back.beginPath();
    for (let x = 1; x < BOARD.width; x++) { back.moveTo(EDGE + x, EDGE); back.lineTo(EDGE + x, EDGE + BOARD.height); }
    for (let y = 1; y < BOARD.height; y++) { back.moveTo(EDGE, EDGE + y); back.lineTo(EDGE + BOARD.width, EDGE + y); }
    back.stroke();
  }
  pen.drawImage(backdrop, 0, 0, width, height);
  pen.save();
  pen.translate(EDGE, EDGE);
  pen.lineCap = pen.lineJoin = 'round';
  const isRunning = world.phase !== 'build', parts = partsOf(world), fixedCount = world.machine.things.length;
  for (const [x, y] of trail) disc(pen, look.dot, x, y, .07);

  const bodies = new Map(world.bodies.filter(({ part }) => part !== undefined).reverse().map(body => [body.part, body]));
  parts.forEach((thing, part) => {
    const mine = part - fixedCount;
    if (held?.index === mine && mine >= 0 && held.hasMoved) return;            // that one hangs on your finger
    const body = isRunning ? bodies.get(part) : null;
    if (mine >= 0 && mine === chosen && !isRunning) drawRing(pen, thing, look.aim);
    drawThing(pen, thing, {
      body, isFixed: mine < 0 && !isLoose(thing), isRunning, isOn: isRunning && (!thing.waits || world.isOn),
      isDone: world.rung[part] === true, time: world.time, squeeze: squeezed[part] ?? 0
    });
    if (squeezed[part] > 0) squeezed[part] -= time;
  });
  if (isRunning) for (const { part, x, y, right, down, reach, waits } of world.fans) if (!waits || world.isOn) drawWind(pen, x, y, right, down, reach, world.time + part);
  if (held?.hasMoved) {
    pen.globalAlpha = held.isOff ? .4 : .85;
    drawRing(pen, held.thing, held.isFine || held.isOff ? look.aim : '#e0304f');
    drawThing(pen, held.thing, {});
    if (!held.isFine && !held.isOff) { pen.strokeStyle = '#e0304f'; pen.lineWidth = .16; const { x, y } = held.thing; pen.beginPath(); pen.moveTo(x - .35, y - .35); pen.lineTo(x + .35, y + .35); pen.moveTo(x + .35, y - .35); pen.lineTo(x - .35, y + .35); pen.stroke(); }
    pen.globalAlpha = 1;
  }
  for (const bit of bits) {
    bit.age += time; bit.down += 5 * time; bit.x += bit.right * time; bit.y += bit.down * time;
    pen.globalAlpha = Math.max(0, 1 - bit.age * 1.3);
    disc(pen, bit.look, bit.x, bit.y, bit.size);
  }
  pen.globalAlpha = 1;
  bits = bits.filter(({ age }) => age < .75);
  if (world.rule.wind) drawBreeze(pen, isRunning ? world.time : 0, look.aim);
  pen.restore();
  drawBanner(pen, time, width, height, .3);
}

// A dashed line around the part you picked
function drawRing(pen, thing, look) {
  const { wide, high } = sizeOf(thing), foot = thing.kind === 'seesaw' ? .85 : 0, isFlat = thing.kind === 'seesaw';
  pen.save();
  pen.translate(thing.x, thing.y);
  if (!isFlat) pen.rotate(angleOf(thing));
  pen.strokeStyle = look; pen.lineWidth = .08; pen.setLineDash([.25, .22]);
  pen.beginPath(); pen.roundRect(-wide / 2 - .2, -high / 2 - (isFlat ? .7 : .2), wide + .4, high + (isFlat ? .7 : .4) + foot, .25); pen.stroke();
  pen.restore();
}

function drawWind(pen, x, y, right, down, reach, time) {
  pen.save();
  pen.translate(x, y); pen.rotate(Math.atan2(down, right));
  pen.strokeStyle = colours.isDark ? 'rgb(190 230 255 / .55)' : 'rgb(60 130 190 / .5)'; pen.lineWidth = .07;
  pen.beginPath();
  for (let i = 0; i < 6; i++) {
    const from = .6 + ((time * 5 + i * .93) % Math.max(.4, reach - .6)), aside = ((i * 7) % 5 - 2) * .28;
    pen.moveTo(from, aside); pen.lineTo(Math.min(reach, from + .6), aside);
  }
  pen.stroke();
  pen.restore();
}

// Three arrows at the top: it blows everywhere
function drawBreeze(pen, time, look) {
  pen.strokeStyle = look; pen.globalAlpha = .45; pen.lineWidth = .1; pen.beginPath();
  for (let i = 0; i < 3; i++) { const x = 5 + i * .9 + Math.sin(time * 3) * .1; pen.moveTo(x, .35); pen.lineTo(x + .5, .35); pen.moveTo(x + .3, .18); pen.lineTo(x + .5, .35); pen.lineTo(x + .3, .52); }
  pen.stroke(); pen.globalAlpha = 1;
}

/* ---------- The parts ---------- */

// state: { body, isFixed, isRunning, isOn, isDone, time, squeeze }. body: where it is now, when the machine runs.
function drawThing(pen, thing, state) {
  const { kind } = thing, { wide, high } = sizeOf(thing), { body, isFixed } = state;
  pen.save();
  pen.lineCap = pen.lineJoin = 'round';
  pen.translate(body?.x ?? thing.x, body?.y ?? thing.y);
  if (kind === 'seesaw') drawFoot(pen, wide);
  pen.rotate(body?.angle ?? angleOf(thing));
  DRAWINGS[kind](pen, wide, high, state, thing);
  if (isFixed && !['bell', 'basket', 'button', 'fan'].includes(kind)) for (const way of [-1, 1]) drawScrew(pen, wide > high ? way * (wide / 2 - .24) : 0, wide > high ? 0 : way * (high / 2 - .24));
  pen.restore();
}

// A block with a dark edge
function slab(pen, look, x, y, wide, high, round = .1) {
  pen.fillStyle = DARK; pen.beginPath(); pen.roundRect(x, y, wide, high, round); pen.fill();
  pen.fillStyle = look; pen.beginPath(); pen.roundRect(x + .06, y + .06, wide - .12, high - .12, Math.max(0, round - .05)); pen.fill();
}
function drawScrew(pen, x, y) {
  disc(pen, DARK, x, y, .13); disc(pen, '#cfd4e2', x, y, .09);
  pen.strokeStyle = DARK; pen.lineWidth = .035; pen.beginPath(); pen.moveTo(x - .05, y - .05); pen.lineTo(x + .05, y + .05); pen.stroke();
}
// Fixed to the red button: a plug that lights up
function drawPlug(pen, x, y, isOn) {
  disc(pen, DARK, x, y, .17); disc(pen, isOn ? '#5fe08a' : '#e0304f', x, y, .11);
}
function drawFoot(pen, wide) {
  slab(pen, '#8c5a2e', -wide / 2 + .1, SEESAW.base - .125, wide - .2, .25, .08);
  pen.fillStyle = DARK; pen.beginPath(); pen.moveTo(-.5, SEESAW.base - .08); pen.lineTo(0, -.12); pen.lineTo(.5, SEESAW.base - .08); pen.fill();
  pen.fillStyle = '#c98a45'; pen.beginPath(); pen.moveTo(-.37, SEESAW.base - .13); pen.lineTo(0, .05); pen.lineTo(.37, SEESAW.base - .13); pen.fill();
}

const DRAWINGS = {
  plank(pen, wide, high, { isFixed }) {
    slab(pen, isFixed ? '#b98d5e' : '#e0a45c', -wide / 2, -high / 2, wide, high);
    pen.strokeStyle = isFixed ? '#96703f' : '#b97a35'; pen.lineWidth = .05;
    pen.beginPath(); pen.moveTo(-wide * .3, -.06); pen.lineTo(wide * .12, -.06); pen.moveTo(-wide * .08, .09); pen.lineTo(wide * .3, .09); pen.stroke();
  },
  wall(pen, wide, high) { slab(pen, '#8f8799', -wide / 2, -high / 2, wide, high); },
  trampoline(pen, wide, high, { squeeze }) {
    const dip = squeeze > 0 ? .16 : 0;
    pen.strokeStyle = DARK; pen.lineWidth = .1; pen.beginPath();
    for (const way of [-1, 1]) { pen.moveTo(way * (wide / 2 - .15), -high / 2 + .1); pen.lineTo(way * (wide / 2 - .4), high / 2 - .05); pen.moveTo(way * (wide / 2 - .55), high / 2 - .05); pen.lineTo(way * (wide / 2 - .2), high / 2 - .05); }
    pen.stroke();
    pen.strokeStyle = DARK; pen.lineWidth = .24; pen.beginPath(); pen.moveTo(-wide / 2 + .12, -high / 2 + .12); pen.quadraticCurveTo(0, -high / 2 + .12 + dip * 2, wide / 2 - .12, -high / 2 + .12); pen.stroke();
    pen.strokeStyle = '#ff5f86'; pen.lineWidth = .13; pen.stroke();
  },
  belt(pen, wide, high, { isOn, time = 0 }, { turn = 0, waits }) {
    const way = turn < 12 ? 1 : -1, shift = isOn ? (time * BELT_SPEED * way % .75 + .75) % .75 : .2;
    slab(pen, '#4b5270', -wide / 2, -high / 2, wide, high, .25);
    pen.save(); pen.beginPath(); pen.roundRect(-wide / 2 + .08, -high / 2 + .08, wide - .16, high - .16, .17); pen.clip();
    pen.strokeStyle = '#ffd866'; pen.lineWidth = .08; pen.beginPath();
    for (let x = -wide / 2 - .75 + shift; x < wide / 2 + .5; x += .75) { pen.moveTo(x - way * .08, -.12); pen.lineTo(x + way * .08, 0); pen.lineTo(x - way * .08, .12); }
    pen.stroke(); pen.restore();
    if (waits) drawPlug(pen, 0, high / 2, isOn);
  },
  fan(pen, wide, high, { isOn, time = 0 }, { waits }) {
    slab(pen, '#58b7c9', -.5, -.5, .62, 1, .16);
    pen.strokeStyle = DARK; pen.lineWidth = .1; pen.beginPath(); pen.moveTo(.1, 0); pen.lineTo(.32, 0); pen.stroke();
    const size = isOn && !isCalm.matches ? Math.abs(Math.cos(time * 22)) * .34 + .1 : .44;
    pen.fillStyle = DARK; pen.beginPath(); pen.ellipse(.34, -.02, .13, size + .05, 0, 0, 2 * Math.PI); pen.fill();
    pen.fillStyle = '#ffffff'; pen.beginPath(); pen.ellipse(.34, -.02, .07, size, 0, 0, 2 * Math.PI); pen.fill();
    // An arrow, so you see which way it blows before you start
    pen.strokeStyle = '#ffffff'; pen.lineWidth = .08; pen.beginPath(); pen.moveTo(-.36, 0); pen.lineTo(-.04, 0); pen.moveTo(-.17, -.13); pen.lineTo(-.04, 0); pen.lineTo(-.17, .13); pen.stroke();
    if (waits) drawPlug(pen, -.38, .38, isOn);
  },
  seesaw(pen, wide, high) {
    slab(pen, '#ffb347', -wide / 2, -high / 2, wide, high, .08);
    disc(pen, DARK, 0, 0, .13); disc(pen, '#cfd4e2', 0, 0, .07);
  },
  domino(pen, wide, high) {
    slab(pen, '#ffffff', -wide / 2, -high / 2, wide, high, .07);
    pen.fillStyle = DARK; pen.fillRect(-wide / 2 + .06, -.02, wide - .12, .04);
    disc(pen, '#e0304f', 0, -high / 4, .06); disc(pen, '#2f8fe0', 0, high / 4 - .12, .05); disc(pen, '#2f8fe0', 0, high / 4 + .12, .05);
  },
  crate(pen, wide, high) {
    slab(pen, '#d59a4f', -wide / 2, -high / 2, wide, high, .06);
    pen.strokeStyle = '#8c5a2e'; pen.lineWidth = .09; pen.strokeRect(-.34, -.34, .68, .68);
    pen.beginPath(); pen.moveTo(-.34, -.34); pen.lineTo(.34, .34); pen.stroke();
  },
  ball(pen) {
    disc(pen, DARK, 0, 0, .5); disc(pen, '#f0443f', 0, 0, .44);
    pen.fillStyle = '#ffffff'; pen.beginPath(); pen.moveTo(0, 0); pen.arc(0, 0, .44, -.45, .45); pen.fill(); pen.beginPath(); pen.moveTo(0, 0); pen.arc(0, 0, .44, Math.PI - .45, Math.PI + .45); pen.fill();
    disc(pen, DARK, 0, 0, .12); disc(pen, '#ffd866', 0, 0, .07);
  },
  balloon(pen, wide, high, { body }) {
    pen.rotate(-(body?.angle ?? 0));       // always hangs straight
    pen.strokeStyle = DARK; pen.lineWidth = .05; pen.beginPath(); pen.moveTo(0, .5); pen.quadraticCurveTo(.15, .75, 0, 1); pen.stroke();
    pen.fillStyle = DARK; pen.beginPath(); pen.moveTo(-.13, .6); pen.lineTo(.13, .6); pen.lineTo(0, .42); pen.fill();
    disc(pen, DARK, 0, 0, .5); disc(pen, '#b06be0', 0, 0, .44); disc(pen, 'rgb(255 255 255 / .55)', -.16, -.18, .1);
  },
  button(pen, wide, high, { isOn, isRunning }) {
    const down = isRunning && game?.world.isOn ? .09 : 0;
    slab(pen, '#e0304f', -.34, -high / 2 - .06 + down, .68, .28, .1);
    slab(pen, '#cfd4e2', -wide / 2, 0, wide, high / 2, .05);
  },
  bell(pen, wide, high, { isDone, time = 0 }) {
    if (isDone && !isCalm.matches) pen.rotate(Math.sin(time * 30) * .22);
    disc(pen, DARK, 0, .34, .14);
    pen.fillStyle = DARK; pen.beginPath(); pen.moveTo(-.5, .34); pen.quadraticCurveTo(-.36, .2, -.34, -.08); pen.quadraticCurveTo(-.3, -.44, 0, -.46); pen.quadraticCurveTo(.3, -.44, .34, -.08); pen.quadraticCurveTo(.36, .2, .5, .34); pen.closePath(); pen.fill();
    pen.fillStyle = '#ffc52e'; pen.beginPath(); pen.moveTo(-.38, .27); pen.quadraticCurveTo(-.29, .15, -.27, -.08); pen.quadraticCurveTo(-.24, -.37, 0, -.39); pen.quadraticCurveTo(.24, -.37, .27, -.08); pen.quadraticCurveTo(.29, .15, .38, .27); pen.closePath(); pen.fill();
    pen.strokeStyle = 'rgb(255 255 255 / .8)'; pen.lineWidth = .07; pen.beginPath(); pen.moveTo(-.13, .05); pen.quadraticCurveTo(-.13, -.17, -.02, -.25); pen.stroke();
  },
  basket(pen, wide, high, { isDone }) {
    pen.fillStyle = isDone ? 'rgb(95 224 138 / .45)' : 'rgb(120 80 40 / .22)'; pen.fillRect(-wide / 2 + .2, -high / 2 + .1, wide - .4, high - .2);
    const look = '#c98a45';
    slab(pen, look, -wide / 2, -high / 2, .25, high, .08); slab(pen, look, wide / 2 - .25, -high / 2, .25, high, .08); slab(pen, look, -wide / 2, high / 2 - .25, wide, .25, .08);
  }
};
