/*
  1560 Games Runaway Cheese, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the hill, everything on the path, the cheese and the mice.

  We look from a little above and behind the cheese. What is twice as far away is drawn half as big: that is
  all there is to the depth. place() turns a place on the hill into a place on the board and a size.
*/

const HIGH = 16;                   // the board is this high, in the units we draw in
const HORIZON = 4.4;               // how far down the sky ends
const EYE = 3.2, BACK = 3.7;       // our eye is this high, and this far behind the cheese
const NEAR = 8.9;                  // how big everything is
const FAR = 62;                    // how far we see, in metres

// The colours of the places you roll through, one after the other
// sky: top and bottom. hills: far and near. grass, path: two bands that take turns. edge: the side of the path.
const LANDS = [
  { sky: ['#6db9ec', '#dff1fb'], hills: ['#9fc9b8', '#79b58a'], grass: ['#7cc36a', '#72b961'], path: ['#dcbf8c', '#d3b480'], edge: '#b8945c', trees: 'round' },
  { sky: ['#f7b267', '#fdebc8'], hills: ['#c79a86', '#b3805f'], grass: ['#d6b04c', '#cba442'], path: ['#c99c6d', '#bf9161'], edge: '#96683f', trees: 'autumn' },
  { sky: ['#8fa9cc', '#eef3f9'], hills: ['#c3d1e2', '#a9bdd4'], grass: ['#eef4fa', '#e2ebf5'], path: ['#b9c0cf', '#aeb6c7'], edge: '#8b93a8', trees: 'pine' },
  { sky: ['#4a3f86', '#e88f8a'], hills: ['#6c5594', '#54457f'], grass: ['#4f8a6c', '#478063'], path: ['#a88a9b', '#9c7e90'], edge: '#6f566f', trees: 'poplar' }
];
const LAND_LONG = 450;             // metres
const RIND = '#f3b33d', RIND_DARK = '#d98f22', RIND_LIGHT = '#ffd673', INSIDE = '#ffe08a', WAX = '#d8343f', GRAPE = '#7a3fa8', INKY = '#33224a';

// Always the same "random" number for the same place
const speckle = (a, b) => { const mixed = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return mixed - Math.floor(mixed); };

let eye = { x: 0, z: 0, wide: 9, bend: 0, dip: 0 };

// size: how long one lane is at that distance
function place(x, y, z) {
  const far = Math.max(.35, z - eye.z), size = NEAR / far;
  return { x: eye.wide / 2 + (x - eye.x + eye.bend * far * far) * size, y: HORIZON + (EYE - y + eye.dip * far * far) * size, size };
}

function shape(pen, colour, points) {
  pen.fillStyle = colour;
  pen.beginPath();
  points.forEach(({ x, y }, i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.fill();
}
function round(pen, colour, x, y, wide, high = wide) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.ellipse(x, y, Math.max(0, wide), Math.max(0, high), 0, 0, 2 * Math.PI);
  pen.fill();
}
function box(pen, colour, x, y, wide, high, corner = 0) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.roundRect(x, y, wide, high, corner);
  pen.fill();
}

/* ---------- The hill ---------- */

function drawHill(pen, world, land) {
  const { wide } = eye, line = HORIZON + EYE * NEAR / FAR + eye.dip * FAR * NEAR;     // line: where the ground begins
  const sky = pen.createLinearGradient(0, 0, 0, HORIZON + 1);
  sky.addColorStop(0, land.sky[0]);
  sky.addColorStop(1, land.sky[1]);
  pen.fillStyle = sky;
  pen.fillRect(0, 0, wide, line + .1);
  for (let i = 0; i < 4; i++) {                    // clouds
    const x = (speckle(i, 1) * 40 + world.time * .12) % (wide + 6) - 3, y = .7 + speckle(i, 2) * 1.8;
    for (const [a, b, size] of [[-.7, .1, .4], [0, -.1, .6], [.75, .12, .35]]) round(pen, 'rgb(255 255 255 / .75)', x + a, y + b, size * 1.3, size * .7);
  }
  // Two rows of hills far away. They move a little when the path bends.
  land.hills.forEach((colour, row) => {
    pen.fillStyle = colour;
    pen.beginPath();
    pen.moveTo(0, line + .3);
    const shift = world.z * .004 * (row + 1) - eye.bend * 500 * (row + 1);
    for (let x = 0; x <= wide + .5; x += .5) pen.lineTo(x, line - (row ? .35 : 1) - Math.sin((x + shift) * (row ? 1.1 : .6) + row * 2) * (row ? .3 : .55) - Math.sin((x + shift) * 1.7) * .15);
    pen.lineTo(wide, line + .3);
    pen.fill();
  });
  // The ground, in bands from far to near
  const step = 2, first = Math.floor(eye.z / step), bands = [];
  for (let i = first + Math.floor(FAR / step); i >= first; i--) {
    bands.push({ far: place(0, 0, (i + 1) * step), near: place(0, 0, Math.max(eye.z + .4, i * step)), kind: Math.floor(i / 2) & 1, hasDash: i & 1 });
  }
  // Each band is a little higher than needed, so that no thin lines show between two bands
  const strip = ({ far, near }, colour, from, to) => shape(pen, colour, [
    { x: far.x + from * far.size, y: far.y - .03 }, { x: far.x + to * far.size, y: far.y - .03 },
    { x: near.x + to * near.size, y: near.y }, { x: near.x + from * near.size, y: near.y }]);
  // First all grass in one colour, and then every other band in the second one
  pen.fillStyle = land.grass[0];
  pen.fillRect(0, bands[0].far.y - .03, wide, HIGH);
  pen.fillStyle = land.grass[1];
  for (const { far, near, kind } of bands) if (kind) pen.fillRect(0, far.y, wide, near.y - far.y + .01);
  for (const band of bands) { strip(band, land.edge, -1.72, -1.6); strip(band, land.edge, 1.6, 1.72); }
  for (const band of bands) strip(band, land.path[band.kind], -1.62, 1.62);
  for (const band of bands) if (band.hasDash) for (const lane of [-.5, .5]) strip(band, 'rgb(255 255 255 / .4)', lane - .025, lane + .025);
}

// Trees and houses beside the path. Which one stands where depends only on the number of the place.
function drawSide(pen, land, i, side, z) {
  const chance = speckle(i, side), out = 2.5 + speckle(i, side + 5) * 3.2, { x, y, size } = place(side * out, 0, z);
  if (x < -3 * size || x > eye.wide + 3 * size) return;
  round(pen, 'rgb(30 20 50 / .16)', x, y, size * .8, size * .14);
  if (chance < .14) return drawHouse(pen, x, y, size, land, i);
  if (chance < .3) {                               // a bush
    const green = { round: '#4f9a4c', autumn: '#c2703a', pine: '#8fb0a4', poplar: '#356b55' }[land.trees];
    for (const [a, b, c] of [[-.3, .22, .28], [.28, .2, .26], [0, .34, .34]]) round(pen, green, x + a * size, y - b * size, c * size);
    return;
  }
  const tall = 1.7 + speckle(i, side + 9) * .9;
  box(pen, '#7d5636', x - .09 * size, y - tall * .5 * size, .18 * size, tall * .5 * size);
  if (land.trees === 'pine') {
    for (let row = 0; row < 3; row++) {
      const half = (.75 - row * .18) * size, foot = y - (tall * .25 + row * .5) * size;
      shape(pen, '#4d7d72', [{ x: x - half, y: foot }, { x: x + half, y: foot }, { x, y: foot - .8 * size }]);
      shape(pen, '#f7fbff', [{ x: x - half * .5, y: foot - .4 * size }, { x: x + half * .5, y: foot - .4 * size }, { x, y: foot - .8 * size }]);
    }
  } else if (land.trees === 'poplar') {
    round(pen, '#2f6350', x, y - tall * .85 * size, .36 * size, tall * .6 * size);
    round(pen, '#3f7a62', x - .08 * size, y - tall * .95 * size, .2 * size, tall * .42 * size);
  } else {
    const [dark, light] = land.trees === 'autumn' ? [['#c9622f', '#e08a3a'], ['#b8892b', '#dcb044']][i & 1] : ['#4a9449', '#66b05e'];
    round(pen, dark, x, y - tall * .8 * size, .78 * size, .72 * size);
    round(pen, light, x - .16 * size, y - (tall * .8 + .14) * size, .52 * size, .46 * size);
  }
}

function drawHouse(pen, x, y, size, land, i) {
  const wall = ['#fff3dc', '#f0d5bd', '#e8e4f0'][Math.abs(i) % 3], roof = land.trees === 'pine' ? '#f4f8fd' : ['#b9493c', '#8d5a44'][i & 1];
  box(pen, wall, x - 1 * size, y - 1.15 * size, 2 * size, 1.15 * size);
  shape(pen, roof, [{ x: x - 1.2 * size, y: y - 1.1 * size }, { x: x + 1.2 * size, y: y - 1.1 * size }, { x: x + .7 * size, y: y - 1.95 * size }, { x: x - .7 * size, y: y - 1.95 * size }]);
  box(pen, '#6d4630', x - .17 * size, y - .7 * size, .34 * size, .7 * size);
  for (const a of [-.72, .42]) box(pen, land.trees === 'poplar' ? '#ffd874' : '#7fb2d6', x + a * size, y - .8 * size, .3 * size, .32 * size);
}

/* ---------- On the path ---------- */

function drawThing(pen, thing, look, x, y, size) {
  round(pen, 'rgb(30 20 50 / .22)', x, y, .5 * size, .1 * size);
  const at = (a, b) => ({ x: x + a * size, y: y - b * size });
  const bar = (colour, a, b, wide, high, corner = 0) => box(pen, colour, x + a * size, y - (b + high) * size, wide * size, high * size, corner * size);
  if (thing === 'low') {                           // a hurdle, red and white
    for (const a of [-.4, .3]) bar('#6b4a34', a, 0, .1, .5);
    bar('#ffffff', -.48, .24, .96, .24, .05);
    for (const a of [-.44, -.12, .2]) shape(pen, '#e0434b', [at(a, .24), at(a + .14, .24), at(a + .24, .48), at(a + .1, .48)]);
  } else if (thing === 'high') {                   // a washing line: only a flat cheese gets under it
    for (const a of [-.49, .41]) bar('#6b4a34', a, 0, .08, 1.65);
    bar('#4b3527', -.49, 1.52, .98, .06);
    const colours = ['#3f8fd0', '#ffffff', '#f0c33c', '#e0668a'], shift = look % 4;
    [[-.38, .26, .42], [-.08, .2, .55], [.16, .22, .45]].forEach(([a, wide, foot], i) => {
      bar(colours[(i + shift) % 4], a, foot, wide, 1.54 - foot, .03);
      bar('rgb(30 20 60 / .12)', a, foot, wide, .12, .03);
    });
  } else if (look % 3 === 0) drawCow(pen, bar, at, size, look);
  else if (look % 3 === 1) {                       // a haystack
    round(pen, '#d9a83a', x, y - .55 * size, .5 * size, .55 * size);
    bar('#d9a83a', -.5, 0, 1, .55, .06);
    round(pen, '#efc65a', x - .06 * size, y - .78 * size, .34 * size, .3 * size);
    for (const [a, b] of [[-.36, .2], [-.1, .34], [.18, .16], [.28, .5], [-.24, .62]]) bar('#b98628', a, b, .16, .035);
    bar('#a8473f', -.5, .38, 1, .06);
  } else {                                         // three barrels
    for (const [a, b] of [[-.25, 0], [.25, 0], [0, .62]]) {
      bar('#8a5a33', a - .24, b, .48, .62, .12);
      bar('#a8763e', a - .16, b + .02, .1, .58, .04);
      for (const c of [.12, .42]) bar('#4b4458', a - .24, b + c, .48, .07);
    }
  }
}

function drawCow(pen, bar, at, size, look) {
  const patch = look & 1 ? '#3d3246' : '#a5613a';
  for (const a of [-.34, .2]) { bar('#f7f0e8', a, 0, .14, .4); bar('#3d3246', a, 0, .14, .08); }
  bar('#fffaf2', -.44, .3, .88, .72, .26);
  bar(patch, -.38, .62, .3, .34, .13);
  bar(patch, .12, .42, .26, .3, .12);
  for (const a of [-.34, .2]) bar('#e8a7a0', a, .92, .14, .09, .04);        // ears, seen from the front
  bar('#fffaf2', -.23, .7, .46, .54, .16);
  bar(patch, -.23, .96, .18, .28, .09);
  bar('#f2b8b0', -.23, .66, .46, .22, .1);
  for (const a of [-.11, .11]) {
    const eyeAt = at(a, 1.05), nose = at(a, .77);
    round(pen, INKY, eyeAt.x, eyeAt.y, .035 * size, .05 * size);
    round(pen, '#a8635f', nose.x, nose.y, .03 * size, .03 * size);
  }
  for (const side of [-1, 1]) shape(pen, '#d8cdb8', [at(side * .1, 1.22), at(side * .2, 1.2), at(side * .22, 1.36)]);
}

function drawItem(pen, { type }, x, y, size, time) {
  if (type === 'grape') {
    const r = .105 * size;
    for (const [a, b] of [[-1, -.8], [1, -.8], [0, -.9], [-.55, .5], [.55, .5], [0, 1.7]]) {
      round(pen, GRAPE, x + a * r, y + b * r, r * 1.05);
      round(pen, '#b78ade', x + (a - .3) * r, y + (b - .35) * r, r * .32);
    }
    shape(pen, '#4f9a4c', [{ x, y: y - 1.5 * r }, { x: x + 2 * r, y: y - 3 * r }, { x: x + .4 * r, y: y - 3 * r }]);
    return;
  }
  // A pot of red wax, with a glow
  round(pen, `rgb(255 240 160 / ${.35 + Math.sin(time * 6) * .12})`, x, y, .46 * size);
  box(pen, '#8d95a8', x - .24 * size, y - .16 * size, .48 * size, .4 * size, .07 * size);
  round(pen, '#c3c9d6', x, y - .16 * size, .24 * size, .1 * size);
  round(pen, WAX, x, y - .16 * size, .19 * size, .07 * size);
  box(pen, WAX, x - .16 * size, y - .16 * size, .1 * size, .24 * size, .05 * size);
}

/* ---------- The cheese and the mice ---------- */

function drawCheese(pen, world, isOver) {
  if (world.safe && Math.floor(world.safe * 12) % 2 && !isOver) return;       // blinks after a bump
  const ground = place(world.x, 0, world.z), { x, y, size } = place(world.x, world.y, world.z);
  const coat = world.waxed ? [WAX, '#a81f2c', '#f0707a'] : [RIND, RIND_DARK, RIND_LIGHT];
  round(pen, 'rgb(30 20 50 / .28)', ground.x, ground.y, (world.flat ? .46 : .36) * size * (1 - world.y * .25), .1 * size);
  if (world.flat || isOver) {                      // on its side, spinning
    const wide = .47 * size, high = .19 * size, top = y - .24 * size;
    round(pen, coat[1], x, y - .1 * size, wide, high);
    box(pen, coat[1], x - wide, top, wide * 2, .14 * size);
    round(pen, coat[0], x, top, wide, high);
    round(pen, INSIDE, x, top, wide * .86, high * .82);
    for (let i = 0; i < 5; i++) {
      const angle = i * 2.4 + (isOver ? 0 : world.time * 9), out = .25 + i * .11;
      round(pen, '#e3b04a', x + Math.cos(angle) * wide * out * 1.1, top + Math.sin(angle) * high * out, wide * .11, high * .15);
    }
    return;
  }
  // Rolling away from us: we see the round side as a barrel, with everything on it going over the top
  const half = .29 * size, radius = .42 * size, middle = y - radius, lean = (world.lane - world.x) * .3;
  pen.save();
  pen.translate(x, middle);
  pen.rotate(lean);
  // A bit of its flat side, with holes
  round(pen, coat[1], half - .02 * size, 0, .17 * size, radius * .97);
  round(pen, INSIDE, half + .01 * size, 0, .12 * size, radius * .82);
  for (const angle of [0, 2.2, 4.3]) round(pen, '#e3b04a', half + (.065 + Math.cos(angle + world.z / .42) * .03) * size, Math.sin(angle + world.z / .42) * radius * .5, .025 * size, .06 * size);
  box(pen, coat[0], -half, -radius, half * 2, radius * 2, .13 * size);
  box(pen, coat[2], -half + .05 * size, -radius * .9, half * .35, radius * 1.8, .08 * size);
  const turned = world.z / .42;
  const onRind = (angle, draw) => {                // draws something that sits on the rind
    const now = angle - turned, front = Math.cos(now);
    if (front <= .08) return;
    pen.save();
    pen.translate(0, Math.sin(now) * radius * .94);
    pen.scale(1, front);
    draw();
    pen.restore();
  };
  for (const angle of [Math.PI * .75, Math.PI * 1.25, Math.PI * 1.75]) onRind(angle, () => box(pen, coat[1], -half, -.02 * size, half * 2, .045 * size));
  // Its face comes round once every turn
  onRind(0, () => {
    for (const side of [-1, 1]) {
      round(pen, '#ffffff', side * .12 * size, -.05 * size, .085 * size, .1 * size);
      round(pen, INKY, side * .11 * size, -.03 * size, .04 * size, .055 * size);
    }
    round(pen, INKY, 0, .12 * size, .07 * size, .055 * size);
  });
  pen.restore();
}

// Two mice behind the cheese. near: 0 is out of sight, 1 is right behind it
function drawMice(pen, world, near) {
  if (near <= 0) return;
  for (const side of [-1, 1]) {
    const step = Math.sin(world.time * 22 + side), { x, y, size } = place(world.x * .8 + side * .52, 0, world.z - 1.15 + .35 * near);
    const foot = y + (1 - near) * 5 - Math.abs(step) * .1 * size, unit = size * .62;
    round(pen, 'rgb(30 20 50 / .22)', x, y + (1 - near) * 5, .3 * unit, .07 * unit);
    pen.strokeStyle = '#e8a0a8';
    pen.lineWidth = .05 * unit;
    pen.lineCap = 'round';
    pen.beginPath();
    pen.moveTo(x, foot - .12 * unit);
    pen.quadraticCurveTo(x + side * .5 * unit, foot + .15 * unit, x + (side * .45 + step * .12) * unit, foot + .5 * unit);
    pen.stroke();
    const fur = side < 0 ? ['#8d8599', '#a79fb3'] : ['#a07a5c', '#ba9472'];
    round(pen, fur[0], x, foot - .3 * unit, .27 * unit, .32 * unit);
    for (const ear of [-1, 1]) {
      round(pen, fur[0], x + ear * .19 * unit, foot - .76 * unit, .15 * unit);
      round(pen, '#e8a0a8', x + ear * .19 * unit, foot - .76 * unit, .085 * unit);
    }
    round(pen, fur[1], x, foot - .62 * unit, .21 * unit, .19 * unit);
  }
}

/* ---------- Everything together ---------- */

function drawRun(pen, world, wide, { near = 0, isFoggy = false, isOver = false, bits = [], shake = 0 } = {}) {
  eye = { x: world.x * .55 + shake, z: world.z - BACK, wide, bend: Math.sin(world.z / 90) * .0011, dip: Math.sin(world.z / 140) * .0009 };
  const land = LANDS[Math.floor(world.z / LAND_LONG) % LANDS.length];
  drawHill(pen, world, land);

  // From far to near, so that what is near covers what is behind it
  const list = [], add = (z, draw) => { if (z > eye.z + .5 && z < eye.z + FAR) list.push({ z, draw }); };
  const step = 3.4, first = Math.ceil(eye.z / step);
  for (let i = first; i * step < eye.z + FAR; i++) for (const side of [-1, 1]) add(i * step, () => drawSide(pen, land, i, side, i * step));
  for (const { z, things, look } of world.rows) things.forEach((thing, i) => thing && add(z, () => {
    const { x, y, size } = place(LANES[i], 0, z);
    drawThing(pen, thing, look + i, x, y, size);
  }));
  for (const item of world.items) add(item.z, () => { const { x, y, size } = place(item.lane, item.y, item.z); drawItem(pen, item, x, y, size, world.time); });
  if (world.rule === 'sprint') add(SPRINT, () => drawFinish(pen));
  add(world.z, () => drawCheese(pen, world, isOver));
  for (const bit of bits) add(bit.z, () => drawBit(pen, bit));
  list.sort((a, b) => b.z - a.z);
  let isFogDone = !isFoggy;
  for (const { z, draw } of list) {
    if (!isFogDone && z < eye.z + 19) { drawFog(pen); isFogDone = true; }
    // What comes very near turns see-through, so it never hides the cheese. New things appear softly in the distance.
    pen.globalAlpha = Math.min(1, Math.max(0, (z - eye.z - .5) / 2), Math.max(0, (eye.z + FAR - z) / 8));
    draw();
  }
  pen.globalAlpha = 1;
  drawMice(pen, world, near);
}

function drawFog(pen) {
  const top = place(0, 0, eye.z + 19).y, mist = pen.createLinearGradient(0, top - 1, 0, top + 1.6);
  pen.globalAlpha = 1;
  mist.addColorStop(0, 'rgb(222 228 238 / .97)');
  mist.addColorStop(1, 'rgb(222 228 238 / 0)');
  pen.fillStyle = mist;
  pen.fillRect(0, 0, eye.wide, top + 1.6);
}

function drawFinish(pen) {
  const { x, y, size } = place(0, 0, SPRINT), square = 3.4 / 12 * size;
  for (const side of [-1.7, 1.62]) box(pen, '#6b4a34', x + side * size, y - 2.6 * size, .1 * size, 2.6 * size);
  for (let i = 0; i < 12; i++) for (let row = 0; row < 2; row++) box(pen, (i + row) & 1 ? '#ffffff' : INKY, x - 1.7 * size + i * square, y - 2.6 * size + row * square, square + .01, square + .01);
}

// Something that flies off: grapes, wax, or what you bumped into. { lane, y, z, right, up, age, colour, wide }
function drawBit(pen, { lane, y, z, right, up, age, colour, wide }) {
  const at = place(lane + right * age, Math.max(.05, y + up * age - 5 * age * age), z);
  pen.save();
  pen.translate(at.x, at.y);
  pen.rotate(age * 9 * (right > 0 ? 1 : -1));
  box(pen, colour, -wide / 2 * at.size, -wide / 3 * at.size, wide * at.size, wide * .66 * at.size, .03 * at.size);
  pen.restore();
}
