/*
  1560 Games Eel Pond, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the pond, the shrimps and the eels. We look straight down into the water,
  and the picture moves along with your eel.
*/

const VIEW = 330;                  // how many squares of pond you see. A tall and a wide screen show the same amount
const WATER = ['#1c6f86', '#20768e'], BANK = '#5d8a4a', SAND = '#d8bf8a', REEDS = ['#3f7040', '#6fa055', '#4f8148'];
const SHRIMP = '#ff9d86', SHRIMP_LIGHT = '#ffd9cc', BIG_SHRIMP = '#ffd24a';
// The back and the belly of each eel. The first one is you.
const EELS = [
  ['#ffb52e', '#fff0a8'], ['#7f9a3a', '#c3d67e'], ['#b04a7e', '#eba3c8'], ['#4a5fc4', '#a3b1f2'], ['#a8593a', '#e8a988'], ['#5a4a8c', '#ab9be0'], ['#3a9a6a', '#93e0b8'],
  ['#8a8f9c', '#d5d9e2'], ['#c4493f', '#f5a59d'], ['#2f4f6a', '#86aac8'], ['#8c6d2f', '#d9bf82'], ['#9b4fc0', '#dba9f2'], ['#35707a', '#8fd0d8'], ['#6b3b33', '#c08f86']
];

// Always the same "random" number for the same place
const speckle = (a, b) => { const mixed = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return mixed - Math.floor(mixed); };

function dot(pen, colour, x, y, radius) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.arc(x, y, Math.max(0, radius), 0, 2 * Math.PI);
  pen.fill();
}

/* ---------- The pond ---------- */

// left, top, right, bottom: the part of the pond that is on the screen
function drawWater(pen, world, { left, top, right, bottom }) {
  pen.fillStyle = WATER[0];
  pen.fillRect(left, top, right - left, bottom - top);
  const step = 4.5;
  for (let a = Math.floor(left / step) - 1; a * step < right + step; a++) for (let b = Math.floor(top / step) - 1; b * step < bottom + step; b++) {
    const x = (a + speckle(a, b)) * step, y = (b + speckle(b, a + 9)) * step, kind = speckle(a + 3, b);
    if (kind < .5) {                               // a light patch
      pen.fillStyle = WATER[1];
      pen.beginPath();
      pen.ellipse(x, y, 1 + kind * 2, .5 + kind, speckle(a, b + 4) * 3, 0, 2 * Math.PI);
      pen.fill();
    } else if (kind < .72) {                       // a ripple
      pen.strokeStyle = 'rgb(255 255 255 / .13)';
      pen.lineWidth = .09;
      pen.beginPath();
      const swell = Math.sin(world.time * 1.2 + a + b * 2) * .25;
      pen.moveTo(x - 1, y);
      pen.quadraticCurveTo(x - .5, y - .35 - swell, x, y);
      pen.quadraticCurveTo(x + .5, y + .35 + swell, x + 1, y);
      pen.stroke();
    } else if (kind > .9) drawLeaf(pen, x, y, .8 + speckle(a, b + 7) * .6, speckle(b, a) * 6.28, kind > .96);
  }
}

// A water lily: a round leaf with a cut, lying deep, and sometimes a flower
function drawLeaf(pen, x, y, size, angle, hasFlower) {
  pen.fillStyle = 'rgb(66 140 92 / .75)';
  pen.beginPath();
  pen.moveTo(x, y);
  pen.arc(x, y, size, angle + .3, angle + 6);
  pen.fill();
  if (!hasFlower) return;
  for (let i = 0; i < 6; i++) dot(pen, '#f6c9dc', x + Math.cos(i * 1.05) * size * .32, y + Math.sin(i * 1.05) * size * .32, size * .2);
  dot(pen, '#ffe08a', x, y, size * .17);
}

// Everything outside the circle, drawn over the eels, so nobody hangs over the grass
function drawBank(pen, world, { left, top, right, bottom }) {
  const { radius } = world, corners = [[left, top], [right, top], [left, bottom], [right, bottom]];
  if (Math.max(...corners.map(([x, y]) => Math.hypot(x, y))) < radius - 1) return;
  const ring = (colour, size) => {
    pen.fillStyle = colour;
    pen.beginPath();
    pen.rect(left, top, right - left, bottom - top);
    pen.arc(0, 0, size, 0, 2 * Math.PI, true);
    pen.fill();
  };
  ring(SAND, radius);
  ring(BANK, radius + .9);
  const amount = 150, step = 2 * Math.PI / amount;
  for (let i = 0; i < amount; i++) {               // reeds
    const angle = (i + speckle(i, 1)) * step, x = Math.cos(angle) * (radius + .8), y = Math.sin(angle) * (radius + .8);
    if (x < left - 2 || x > right + 2 || y < top - 2 || y > bottom + 2) continue;
    pen.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const lean = angle + (speckle(i, j + 3) - .5) * 1.4, long = .9 + speckle(i, j + 6) * 1.1;
      pen.strokeStyle = REEDS[j];
      pen.lineWidth = .2;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x + Math.cos(lean) * long, y + Math.sin(lean) * long);
      pen.stroke();
      if (j === 1 && i % 2) dot(pen, '#6b432c', x + Math.cos(lean) * long, y + Math.sin(lean) * long, .2);
    }
  }
}

/* ---------- Shrimps and eels ---------- */

function drawShrimps(pen, world, { left, top, right, bottom }) {
  pen.lineCap = 'round';
  // All shrimps of one kind go in one stroke, that is much faster
  for (const [colour, light, isKind, size] of [[SHRIMP, SHRIMP_LIGHT, worth => worth < 3, .26], [BIG_SHRIMP, '#fff6cf', worth => worth >= 3, .4]]) {
    const seen = world.food.filter(({ x, y, worth }) => isKind(worth) && x > left - 1 && x < right + 1 && y > top - 1 && y < bottom + 1);
    for (const [stroke, thick, part] of [[colour, size * .75, 1], [light, size * .24, .6]]) {
      pen.strokeStyle = stroke;
      pen.lineWidth = thick;
      pen.beginPath();
      for (const { x, y } of seen) {
        const angle = speckle(x, y) * 6.28 + Math.sin(world.time * 2 + x * 3) * .4, bob = Math.sin(world.time * 2.4 + y * 2) * .06;
        pen.moveTo(x + Math.cos(angle) * size, y + bob + Math.sin(angle) * size);
        pen.arc(x, y + bob, size, angle, angle + 3.4 * part);
      }
      pen.stroke();
    }
  }
}

// The way of an eel as a line, drawn in one colour. It starts thin at the tail: the first bit goes in short pieces,
// each a little thicker. The end of the tail slides along, so it does not jump from point to point.
const TAIL = 10;                   // pieces of two points
function strokeEel(pen, { points, x, y, since }, colour, wide, edge = 0) {
  const part = Math.min(1, since / GAP), amount = Math.min(TAIL, Math.floor(points.length / 4) - 1);
  pen.strokeStyle = colour;
  pen.beginPath();
  if (amount < 1) { pen.moveTo(x, y); pen.lineTo(x + .01, y); pen.lineWidth = wide + edge; pen.stroke(); return; }
  pen.moveTo(points[0] + (points[2] - points[0]) * part, points[1] + (points[3] - points[1]) * part);
  for (let i = 0; i < amount; i++) {
    pen.lineTo(points[i * 4 + 2], points[i * 4 + 3]);
    pen.lineTo(points[i * 4 + 4], points[i * 4 + 5]);
    pen.lineWidth = wide * (.25 + .75 * Math.sqrt((i + 1 - part * .5) / TAIL)) + edge;
    pen.stroke();
    pen.beginPath();
    pen.moveTo(points[i * 4 + 4], points[i * 4 + 5]);
  }
  for (let i = amount * 4 + 2; i < points.length; i += 2) pen.lineTo(points[i], points[i + 1]);
  pen.lineTo(x, y);
  pen.lineWidth = wide + edge;
  pen.stroke();
}

function drawEel(pen, world, eel, isLargest, see) {
  const thick = thickOf(eel), { points, x, y, angle } = eel;
  const isNear = Math.abs(x - see.middleX) < see.wide + lengthOf(eel) && Math.abs(y - see.middleY) < see.high + lengthOf(eel);
  if (!isNear) return;
  const [back, belly] = EELS[eel.colour % EELS.length], isYou = eel === world.eels[0];
  if (eel.safe) pen.globalAlpha = .55 + Math.sin(world.time * 14) * .2;
  pen.lineCap = pen.lineJoin = 'round';
  // First a light edge while it sprints, or else a dark one
  strokeEel(pen, eel, eel.isFast ? 'rgb(255 255 255)' : isYou ? '#8a4a12' : '#0f3f50', thick * 2, .22);
  strokeEel(pen, eel, back, thick * 2);
  strokeEel(pen, eel, belly, thick * .55);
  // Spots on the back
  pen.fillStyle = back;
  pen.beginPath();
  for (let i = points.length - 10; i > 40; i -= 8) { pen.moveTo(points[i] + thick * .3, points[i + 1]); pen.arc(points[i], points[i + 1], thick * .3, 0, 2 * Math.PI); }
  pen.fill();

  pen.save();                                      // the head. From here on the eel looks to the right
  pen.translate(x, y);
  pen.rotate(angle);
  for (const side of [-1, 1]) {
    pen.fillStyle = belly;
    pen.beginPath();
    pen.ellipse(-thick * .9, side * thick * 1.15, thick * .55, thick * .28, side * (.7 + Math.sin(world.time * 9) * .25), 0, 2 * Math.PI);
    pen.fill();
  }
  pen.fillStyle = back;
  pen.beginPath();
  pen.ellipse(thick * .15, 0, thick * 1.25, thick * 1.06, 0, 0, 2 * Math.PI);
  pen.fill();
  for (const side of [-1, 1]) {
    dot(pen, '#ffffff', thick * .55, side * thick * .52, thick * .36);
    dot(pen, '#1a1430', thick * .68, side * thick * .5, thick * .19);
  }
  if (isLargest) {                                 // a small crown
    pen.fillStyle = '#ffd24a';
    pen.strokeStyle = '#7a4d10';
    pen.lineWidth = thick * .1;
    pen.beginPath();
    [[-.2, -.5], [-1, -.75], [-.72, -.35], [-1.15, 0], [-.72, .35], [-1, .75], [-.2, .5]].forEach(([a, b], i) => (i ? pen.lineTo(a * thick, b * thick) : pen.moveTo(a * thick, b * thick)));
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  pen.restore();
  pen.globalAlpha = 1;
}

/* ---------- Everything together ---------- */

// wide and high: the size of the board. camera: { x, y, zoom }, the place in the middle.
function drawPond(pen, world, wide, high, camera, effects = [], hasMap = true) {
  const { x, y, zoom } = camera, halfWide = wide / 2 / zoom, halfHigh = high / 2 / zoom;
  const see = { left: x - halfWide, right: x + halfWide, top: y - halfHigh, bottom: y + halfHigh, middleX: x, middleY: y, wide: halfWide + 2, high: halfHigh + 2 };
  pen.save();
  pen.beginPath();
  pen.rect(0, 0, wide, high);
  pen.clip();
  pen.translate(wide / 2, high / 2);
  pen.scale(zoom, zoom);
  pen.translate(-x, -y);
  drawWater(pen, world, see);
  drawShrimps(pen, world, see);
  const inPond = world.eels.filter(isIn), largest = inPond.reduce((most, eel) => (!most || eel.mass > most.mass ? eel : most), null);
  for (const eel of [...inPond].sort((a, b) => a.mass - b.mass)) drawEel(pen, world, eel, eel === largest, see);
  drawBank(pen, world, see);
  for (const { x, y, age, lasts, colour, size } of effects) {        // rings in the water
    pen.globalAlpha = 1 - age / lasts;
    pen.strokeStyle = colour;
    pen.lineWidth = .14;
    for (const part of [1, .55]) {
      pen.beginPath();
      pen.arc(x, y, size * age / lasts * part, 0, 2 * Math.PI);
      pen.stroke();
    }
  }
  pen.restore();
  if (hasMap) drawMap(pen, world, wide);
}

// The whole pond in the corner: you, and the others as large as they are
function drawMap(pen, world, wide) {
  const size = 1.9, x = wide - size - .5, y = size + .5, scale = size / world.first;
  dot(pen, 'rgb(10 26 40 / .5)', x, y, size);
  if (world.radius < world.first) dot(pen, 'rgb(80 180 200 / .35)', x, y, world.radius * scale);
  for (let i = world.eels.length - 1; i >= 0; i--) {
    const eel = world.eels[i];
    if (isIn(eel)) dot(pen, i ? 'rgb(255 255 255 / .75)' : EELS[0][0], x + eel.x * scale, y + eel.y * scale, (i ? .09 : .17) + thickOf(eel) * .08);
  }
}
