/*
  1560 Games Waffle Watch, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the market and everybody in it, in the style of an old 8-bit game.
  Everything is drawn on a small hidden sheet of 144 by 192 pixels, one tile is 16 of those. Then the sheet is
  copied to the board and enlarged, without making it smooth. That gives the big square pixels.
*/

const TILE = 16, WIDE = COLUMNS_WIDE * TILE, HIGH = ROWS_HIGH * TILE;

// The colours of a market. They do not follow the theme of the app: grass stays green.
// ground and road: the colour, a lighter and a darker one. f and F: the leaves of the trees. house: walls.
const LOOKS = {
  village: { ground: ['#79b558', '#8cc569', '#69a54a'], road: ['#dcb984', '#ebcd9c', '#b9935e'], water: ['#4a9ad0', '#8ccbf0'], f: '#5fae4a', F: '#3f8a3a', house: ['#c8644a', '#9c4632'] },
  town: { ground: ['#a79bb0', '#b8adc0', '#94889f'], road: ['#e0cba6', '#eedcbc', '#b59c78'], water: ['#4a86b8', '#86bce0'], f: '#7cb85c', F: '#4f8a44', house: ['#cf8a52', '#a5663a'] },
  harbour: { ground: ['#d8c08c', '#e6d2a4', '#c4a972'], road: ['#a87c54', '#bd9068', '#805a3a'], water: ['#3a88b8', '#74bfe0'], f: '#6cae6a', F: '#43835a', house: ['#5a88a8', '#41677f'] },
  snow: { ground: ['#dde7f2', '#f2f7fc', '#c6d3e4'], road: ['#a8a2b8', '#bbb5c9', '#857f98'], water: ['#9cc8e4', '#cfe8f6'], f: '#e8f1f8', F: '#7aa898', house: ['#b8584a', '#8e3f36'] },
  night: { ground: ['#3c5a68', '#486a78', '#324c59'], road: ['#8e7fa8', '#a294bb', '#6b5d85'], water: ['#28506e', '#4a7c9c'], f: '#4a8068', F: '#2f5c50', house: ['#6a4a6c', '#4e3452'] }
};

const sheet = document.createElement('canvas');
sheet.width = WIDE;
sheet.height = HIGH;
const ink = sheet.getContext('2d');
const block = (pen, colour, x, y, w, h) => { pen.fillStyle = colour; pen.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

// Always the same "random" number for the same place
const speckle = (a, b) => { const mixed = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return mixed - Math.floor(mixed); };

// The middle of a tile, in pixels
const middle = tiles => tiles * TILE + TILE / 2;

/* ---------- The ground, drawn once ---------- */

let ground = null, groundOf = '';              // the picture, and what it shows

function groundFor(world) {
  const name = world.look + world.rows.join('');
  if (name === groundOf) return ground;
  groundOf = name;
  ground = document.createElement('canvas');
  ground.width = WIDE;
  ground.height = HIGH;
  const pen = ground.getContext('2d'), look = LOOKS[world.look];
  const isRoad = (x, y) => y < 0 ? letterAt(world, x, 0) === 'S' : '#SE'.includes(letterAt(world, x, y) ?? '-');
  const isWater = (x, y) => (letterAt(world, x, y) ?? 'W') === 'W';
  block(pen, look.ground[0], 0, 0, WIDE, HIGH);
  // A very soft chessboard shows where the tiles are
  for (let y = 0; y < ROWS_HIGH; y++) for (let x = 0; x < COLUMNS_WIDE; x++) {
    const left = x * TILE, top = y * TILE;
    if ((x + y) % 2) { pen.globalAlpha = .28; block(pen, look.ground[1], left, top, TILE, TILE); pen.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) {
      const a = speckle(x * 9 + i, y * 7), b = speckle(y * 5 + i, x * 3 + 1);
      block(pen, look.ground[i % 2 + 1], left + a * 14, top + b * 14, i % 2 ? 2 : 1, 1);
    }
  }
  const area = (test, [colour, light], dark, edge) => {
    for (let y = 0; y < ROWS_HIGH; y++) for (let x = 0; x < COLUMNS_WIDE; x++) {
      if (!test(x, y)) continue;
      const left = x * TILE, top = y * TILE;
      block(pen, colour, left, top, TILE, TILE);
      for (let i = 0; i < 6; i++) {
        const a = speckle(x * 5 + i, y * 11 + 2), b = speckle(y * 3 + i, x * 13 + 4);
        block(pen, i % 3 ? light : dark, left + 2 + a * 10, top + 2 + b * 11, 3, i % 3 ? 1 : 2);
      }
      // An edge where it stops, and rounded outer corners
      if (!test(x, y - 1)) block(pen, edge, left, top, TILE, 2);
      if (!test(x, y + 1)) block(pen, edge, left, top + 14, TILE, 2);
      if (!test(x - 1, y)) block(pen, edge, left, top, 2, TILE);
      if (!test(x + 1, y)) block(pen, edge, left + 14, top, 2, TILE);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        if (!test(x + a, y) && !test(x, y + b)) block(pen, look.ground[0], a < 0 ? left : left + 13, b < 0 ? top : top + 13, 3, 3);
      }
    }
  };
  area(isWater, [look.water[0], look.water[1]], look.water[1], look.water[1]);
  // On an open square only the gate and the stall have road
  area(isRoad, [look.road[0], look.road[1]], look.road[2], look.road[2]);
  for (let y = 0; y < ROWS_HIGH; y++) for (let x = 0; x < COLUMNS_WIDE; x++) {
    const letter = letterAt(world, x, y);
    if (letter === 'T') pen.drawImage(thingSprite('tree', { f: look.f, F: look.F }), x * TILE, y * TILE - 1);
    if (letter === 'H') pen.drawImage(thingSprite('house', { 1: look.house[speckle(x, y) < .5 ? 0 : 1], 2: look.house[1] }), x * TILE, y * TILE);
    if (letter === 'S') {                      // arrows show where they come from
      for (const down of [3, 8]) for (let i = 0; i < 4; i++) block(pen, look.road[2], x * TILE + 4 + i, y * TILE + down + i, 8 - 2 * i, 1);
    }
  }
  return ground;
}

/* ---------- Everything that moves ---------- */

function pixelText(pen, text, x, y, colour) {
  const letters = String(text), left = Math.round(x - letters.length * 2);
  for (const [paint, moves] of [[INKS.K, [[-1, 0], [1, 0], [0, -1], [0, 1]]], [colour, [[0, 0]]]]) {
    pen.fillStyle = paint;
    [...letters].forEach((letter, i) => [...DIGITS[letter]].forEach((dot, at) => {
      if (dot === 'X') for (const [a, b] of moves) pen.fillRect(left + i * 4 + at % 3 + a, Math.round(y) + Math.floor(at / 3) + b, 1, 1);
    }));
  }
}

function pixelCircle(pen, x, y, radius, colour, dotted) {
  const dots = Math.ceil(radius * 6.3);
  pen.fillStyle = colour;
  for (let dot = 0; dot < dots; dot++) {
    if (dotted && dot % 6 > 3) continue;
    const angle = dot / dots * Math.PI * 2;
    pen.fillRect(Math.round(x + Math.cos(angle) * radius), Math.round(y + Math.sin(angle) * radius), 1, 1);
  }
}

function pixelDisc(pen, x, y, radius, colour) {
  pen.fillStyle = colour;
  for (let row = -Math.floor(radius); row <= radius; row++) {
    const half = Math.round(Math.sqrt(radius * radius - row * row));
    pen.fillRect(Math.round(x) - half, Math.round(y) + row, half * 2 + 1, 1);
  }
}

// The four corners of a square around a tile
function drawCorners(pen, x, y, colour) {
  const left = x * TILE, top = y * TILE;
  for (const [paint, out] of [[INKS.K, 0], [colour, 1]]) {
    const near = out, far = TILE - 1 - out;
    for (const a of [near, far]) for (const b of [near, far]) {
      block(pen, paint, left + (a === near ? a : a - 3), top + b, 4, 1);
      block(pen, paint, left + a, top + (b === near ? b : b - 3), 1, 4);
    }
  }
}

function drawAnimal(pen, world, animal) {
  // Each keeps to its own side of the road a little, so that you can count them
  const lane = animal.kind === 'bear' ? 0 : animal.id * 7 % 5 - 2;
  const walks = Math.floor((world.time * animal.speed * (animal.slow ? animal.slowed : 1) * 5 + animal.id) % 2);
  const state = world.time - (animal.hurt ?? -1) < .06 ? 'white' : animal.slow && !animal.flies ? 'sticky' : '';
  const sprite = animalSprite(animal.kind, walks, animal.right, state);
  const x = Math.round(middle(animal.x) - sprite.width / 2), feet = Math.round(middle(animal.y) + 6 + lane), lift = animal.flies ? 9 : 0;
  pen.globalAlpha = .25;
  block(pen, '#1a1026', x + 3, feet - 1, sprite.width - 6, 2);
  pen.globalAlpha = 1;
  pen.drawImage(sprite, x, feet - sprite.height - lift);
  if (animal.courage < animal.most) {
    const wide = animal.kind === 'bear' ? 18 : 10, left = Math.round(middle(animal.x) - wide / 2), top = feet - sprite.height - lift - 3;
    block(pen, INKS.K, left - 1, top - 1, wide + 2, 3);
    block(pen, animal.courage > animal.most * .35 ? '#7ff06c' : '#ff9a3c', left, top, Math.max(1, wide * animal.courage / animal.most), 1);
  }
}

function drawTower(pen, world, tower) {
  const sprite = towerSprite(tower.kind, tower.level), kicks = tower.wait > valueAt(tower, 'reload') - .12 && tower.kind !== 'syrup' ? 1 : 0;
  pen.globalAlpha = .25;
  block(pen, '#1a1026', tower.x * TILE, tower.y * TILE + 14, TILE, 2);
  pen.globalAlpha = 1;
  pen.drawImage(sprite, tower.x * TILE, tower.y * TILE - 2 + kicks);
}

function drawShot(pen, { kind, x, y, fromX, fromY, toX, toY }) {
  let left = middle(x), top = middle(y);
  if (kind === 'water') { block(pen, '#dff4ff', left - 1, top - 1, 3, 3); block(pen, '#4fb4f0', left, top, 2, 2); }
  if (kind === 'sling') { pixelDisc(pen, left, top, 2, INKS.K); block(pen, '#d07a3c', left - 1, top - 1, 2, 2); }
  if (kind === 'catapult') {                   // goes up and comes down again
    const all = Math.hypot(toX - fromX, toY - fromY) || 1, rest = Math.min(1, Math.hypot(toX - x, toY - y) / all);
    pen.globalAlpha = .25;
    block(pen, '#1a1026', left - 2, top + 2, 5, 2);
    pen.globalAlpha = 1;
    top -= Math.sin(rest * Math.PI) * 16;
    pixelDisc(pen, left, top, 3, INKS.K);
    pixelDisc(pen, left, top, 2, INKS.V);
    block(pen, INKS.W, left - 1, top + 1, 3, 1);
    block(pen, INKS.F, left, top - 4, 2, 2);
  }
}

// chosen: the tile you tapped. inHand: the tower you picked and still have to place.
function drawMarket(pen, world, { chosen, inHand }, effects) {
  ink.globalAlpha = 1;
  ink.drawImage(groundFor(world), 0, 0);
  const tower = chosen && towerAt(world, chosen.x, chosen.y);
  if (inHand) {
    // Where can it stand? A dot on every free tile
    for (let y = 0; y < ROWS_HIGH; y++) for (let x = 0; x < COLUMNS_WIDE; x++) {
      if (letterAt(world, x, y) === '.' && !towerAt(world, x, y)) { block(ink, INKS.K, middle(x) - 2, middle(y) - 2, 4, 4); block(ink, '#ffffff', middle(x) - 1, middle(y) - 1, 2, 2); }
    }
  }
  for (const effect of effects) if (effect.isLow) drawEffect(ink, effect);
  if (tower) {
    ink.globalAlpha = .16;
    pixelDisc(ink, middle(tower.x), middle(tower.y), valueAt(tower, 'range') * TILE, '#ffffff');
    ink.globalAlpha = 1;
    pixelCircle(ink, middle(tower.x), middle(tower.y), valueAt(tower, 'range') * TILE, '#ffffff', true);
  }
  // Who stands lower on the board is drawn later, and so stands in front
  const { stall } = wayOf(world), things = [
    ...world.towers.map(one => ({ y: one.y, draw: () => drawTower(ink, world, one) })),
    ...world.animals.filter(({ flies }) => !flies).map(one => ({ y: one.y, draw: () => drawAnimal(ink, world, one) })),
    { y: stall.y + .1, draw: () => ink.drawImage(thingSprite('stall'), stall.x * TILE - 4, stall.y * TILE - 6) }
  ];
  for (const { draw } of things.sort((a, b) => a.y - b.y)) draw();
  for (const animal of world.animals) if (animal.flies) drawAnimal(ink, world, animal);
  for (const shot of world.shots) drawShot(ink, shot);
  if (chosen) drawCorners(ink, chosen.x, chosen.y, '#7ff0c4');
  for (const effect of effects) if (!effect.isLow) drawEffect(ink, effect);
  pen.imageSmoothingEnabled = false;
  pen.drawImage(sheet, 0, 0, WIDE, HIGH);
}

/* ---------- Things that show for a moment ----------
   { type, x, y, age, lasts, ... }, with x and y in tiles and the age in seconds. See onEvent() in screen.js. */
function drawEffect(pen, { type, x, y, age, lasts, text, colour, size, kind, right }) {
  const part = age / lasts, left = middle(x), top = middle(y);
  if (type === 'text') pixelText(pen, text, left, top - 8 - part * 10, colour);
  if (type === 'ring') { pen.globalAlpha = (1 - part) * .7; pixelCircle(pen, left, top, size * TILE * (.4 + .6 * part), colour); pen.globalAlpha = 1; }
  if (type === 'puddle') { pen.globalAlpha = (1 - part) * .3; pixelDisc(pen, left, top, size * TILE, colour); pen.globalAlpha = 1; }
  if (type === 'bits') {
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4 + .3, way = size * TILE * Math.sqrt(part) * (i % 2 ? 1 : .7);
      block(pen, colour, left + Math.cos(angle) * way, top + Math.sin(angle) * way - Math.sin(part * Math.PI) * 4, part < .6 ? 2 : 1, part < .6 ? 2 : 1);
    }
  }
  if (type === 'flee') {                       // it jumps, turns around and runs off
    const sprite = animalSprite(kind, Math.floor(age * 14) % 2, !right);
    pen.globalAlpha = Math.min(1, 2 - part * 2);
    pen.drawImage(sprite, Math.round(left - sprite.width / 2 + (right ? -1 : 1) * part * part * 26), Math.round(top + 6 - sprite.height - Math.sin(Math.min(1, part * 2.5) * Math.PI) * 7 - (kind === 'gull' ? 9 + part * 14 : 0)));
    pen.globalAlpha = 1;
  }
}
