/*
  1560 Games Guppies and Galaxies, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: puts everything on the board: the water or the sky, the others, you and your school.
  The drawings themselves are in draw-fish.js. We count in paces here: the board is about 15 by 15 of them.
*/

const VIEW = 240;                  // how many squares of a pace you see. A tall and a wide screen show the same amount

// The owl of the logo, as a picture that can go on a canvas
const owlPicture = new Image();
owlPicture.src = 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="-46 4 256 256" color="#5d5580">${owl(false)}</svg>`);

// For every water: the colours at the top and the bottom, and what floats in the background
const SCENES = [
  { top: '#7fa05a', bottom: '#3c5a38', bits: 'weed' }, { top: '#4f9aa0', bottom: '#1f5560', bits: 'bubbles' },
  { top: '#3f9ad0', bottom: '#14508c', bits: 'bubbles' }, { top: '#1f5f9c', bottom: '#0a2350', bits: 'bubbles' },
  { top: '#5a9ae0', bottom: '#c4e2f8', bits: 'wind' }, { top: '#2a2462', bottom: '#0d0a2c', bits: 'stars' },
  { top: '#3a1a5c', bottom: '#120824', bits: 'stars' }, { top: '#0c1438', bottom: '#05040f', bits: 'stars' }
];

const channels = colour => [1, 3, 5].map(at => parseInt(colour.slice(at, at + 2), 16));
const mix = (from, to, part) => `rgb(${channels(from).map((value, i) => Math.round(value + (channels(to)[i] - value) * part)).join(' ')})`;

// Always the same "random" number for the same place
const speckle = (a, b) => { const mixed = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return mixed - Math.floor(mixed); };

// scene: { water, part, x, y }. water is the one you see, part how far the next one has come up. x and y: how far you have swum
function drawScene(pen, { from, to, part, x, y }, time, width, height) {
  const before = SCENES[from], after = SCENES[to], colour = pen.createLinearGradient(0, 0, 0, height);
  colour.addColorStop(0, mix(before.top, after.top, part));
  colour.addColorStop(1, mix(before.bottom, after.bottom, part));
  pen.fillStyle = colour;
  pen.fillRect(0, 0, width, height);
  if (part < 1) drawBits(pen, before.bits, 1 - part, x, y, time, width, height);
  drawBits(pen, after.bits, part, x, y, time, width, height);
}

// Small things far away. They move slower than you, so you see that you swim.
function drawBits(pen, bits, strength, moveX, moveY, time, width, height) {
  const step = bits === 'stars' ? 2.2 : 3.4, x0 = moveX * .45, y0 = moveY * .45;
  pen.lineCap = 'round';
  for (let a = Math.floor(x0 / step) - 1; a * step < x0 + width + step; a++) for (let b = Math.floor(y0 / step) - 1; b * step < y0 + height + step; b++) {
    const kind = speckle(a + 3, b), x = (a + speckle(a, b)) * step - x0, y = (b + speckle(b, a + 9)) * step - y0;
    pen.globalAlpha = strength * (.12 + kind * .25);
    if (bits === 'stars') {
      pen.globalAlpha = strength * (.35 + .5 * Math.abs(Math.sin(time * .8 + kind * 40)));
      pen.fillStyle = kind > .8 ? '#ffe9b0' : WHITE;
      pen.beginPath();
      pen.arc(x, y, .03 + kind * .05, 0, 2 * Math.PI);
      pen.fill();
    } else if (bits === 'weed' && kind > .55) {
      pen.strokeStyle = '#1f3a22';
      pen.lineWidth = .22;
      pen.beginPath();
      pen.moveTo(x, y + 1.6);
      pen.quadraticCurveTo(x + Math.sin(time + a) * .5, y + .6, x + Math.sin(time + a + 1) * .6, y - .7);
      pen.stroke();
    } else if (bits === 'wind') {
      pen.strokeStyle = WHITE;
      pen.lineWidth = .1;
      pen.beginPath();
      pen.moveTo(x - 1, y);
      pen.quadraticCurveTo(x, y - .3, x + 1 + kind, y);
      pen.stroke();
    } else {
      pen.strokeStyle = WHITE;
      pen.lineWidth = .06;
      pen.beginPath();
      pen.arc(x, y + Math.sin(time + a * 3) * .25, .1 + kind * .2, 0, 2 * Math.PI);
      pen.stroke();
    }
  }
  pen.globalAlpha = 1;
}

/* ---------- You and the others ---------- */

// Draws at a place on the board, in the right size and the right way round. Things that do not swim are never mirrored.
function placed(pen, x, y, size, faces, turn, draw) {
  pen.save();
  pen.translate(x, y);
  pen.scale(size * faces, size);
  if (turn) pen.rotate(turn);
  draw();
  pen.restore();
}

// What swims up or down leans a little that way
const leanOf = way => Math.atan2(Math.sin(way), Math.abs(Math.cos(way)) + .6) * .6;

function drawOther(pen, other, world, x, y, size, marks) {
  const isFish = Object.hasOwn(FISH, other.kind);
  const mood = other.isAngry ? 'angry' : other.isAfraid ? 'afraid' : '';
  if (marks && !world.calm && canBite(world, other)) {       // on Easy you see who bites
    pen.strokeStyle = 'rgb(255 70 70 / .75)';
    pen.lineWidth = .1;
    pen.setLineDash([.5, .35]);
    pen.beginPath();
    pen.ellipse(x, y, size * 1.5, size * .95, 0, 0, 2 * Math.PI);
    pen.stroke();
    pen.setLineDash([]);
  }
  placed(pen, x, y, size, isFish || other.kind === 'gull' || other.kind === 'frog' ? other.faces : 1, isFish ? leanOf(other.way) : 0, () => {
    if (isFish) drawFish(pen, other.kind, world.time, { mood, look: other.look });
    else THINGS[other.kind](pen, world.time + other.look, other.look);
  });
}

// scene: see drawScene(). open: your mouth, from 0 to 1
function drawWorld(pen, world, width, height, { scene, open, marks, effects }) {
  const { zoom } = world, toX = x => (x - world.x) * zoom + width / 2, toY = y => (y - world.y) * zoom + height / 2;
  pen.save();
  pen.beginPath();
  pen.rect(0, 0, width, height);
  pen.clip();
  drawScene(pen, scene, world.time, width, height);

  // The largest ones first, so that nothing small hides behind them
  const seen = world.others.filter(({ x, y, size }) => Math.abs(toX(x) - width / 2) < width / 2 + size * zoom * 2 && Math.abs(toY(y) - height / 2) < height / 2 + size * zoom * 2);
  for (const other of seen.sort((a, b) => b.size - a.size)) drawOther(pen, other, world, toX(other.x), toY(other.y), other.size * zoom, marks);
  if (world.goal) placed(pen, toX(world.goal.x), toY(world.goal.y), world.goal.size * zoom, 1, 0, () => THINGS.universe(pen, world.time));

  const size = radiusOf(world) * zoom, lean = Math.hypot(world.right, world.down) > .5 ? leanOf(Math.atan2(world.down, world.right)) : 0;
  for (const { x, y, faces } of world.school) placed(pen, toX(x), toY(y), Math.max(.22, size * .32), faces, 0, () => drawFish(pen, 'you', world.time + x, { water: world.water }));
  if (world.over !== 'eaten') {
    if (world.safe && !world.goal) pen.globalAlpha = .6 + Math.sin(world.time * 14) * .25;
    placed(pen, width / 2, height / 2, size, world.faces, lean, () => drawFish(pen, 'you', world.time, { open, water: world.water }));
    pen.globalAlpha = 1;
  }
  drawEffects(pen, effects, toX, toY);
  pen.restore();
}

// Rings where something was eaten, and how many pearls it gave
function drawEffects(pen, effects, toX, toY) {
  for (const { x, y, age, lasts, size, colour, words } of effects) {
    const part = age / lasts;
    pen.globalAlpha = 1 - part;
    if (words) {
      pen.fillStyle = colour;
      pen.font = `800 ${size}px ${colours.font}`;
      pen.textAlign = 'center';
      pen.fillText(words, toX(x), toY(y) - 1 - part * 1.2);
    } else {
      pen.strokeStyle = colour;
      pen.lineWidth = .12;
      pen.beginPath();
      pen.arc(toX(x), toY(y), size * part, 0, 2 * Math.PI);
      pen.stroke();
    }
  }
  pen.globalAlpha = 1;
}

// The bar at the top: how far you are to the next water
function drawProgress(pen, part, width) {
  pen.fillStyle = 'rgb(10 6 30 / .45)';
  pen.beginPath();
  pen.roundRect(.6, .5, width - 1.2, .5, .25);
  pen.fill();
  pen.fillStyle = '#ffc23c';
  pen.beginPath();
  pen.roundRect(.6, .5, Math.max(.5, (width - 1.2) * part), .5, .25);
  pen.fill();
}

// The end: an even bigger fish closes its mouth around you, and around the board. closed: from 0 to 1
function drawJaws(pen, closed, width, height) {
  const teeth = 7, wide = width / teeth, reach = (height / 2 + 1.4) * closed;
  for (const way of [1, -1]) {                               // the upper and the lower jaw
    pen.save();
    pen.translate(0, way === 1 ? 0 : height);
    pen.scale(1, way);
    for (const [colour, move] of [[WHITE, 0], ['#2a0f3a', -1.3]]) {
      pen.fillStyle = colour;
      pen.beginPath();
      pen.moveTo(0, -2);
      pen.lineTo(0, reach + move - 1.2);
      for (let i = 0; i < teeth; i++) { pen.lineTo((i + .5) * wide, reach + (colour === WHITE ? 0 : move - 1)); pen.lineTo((i + 1) * wide, reach + move - 1.2); }
      pen.lineTo(width, -2);
      pen.fill();
    }
    pen.restore();
  }
}
