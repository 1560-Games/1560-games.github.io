/*
  1560 Games Gable Cat, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the town and everybody in it, in the style of an old 8-bit game.
  Everything is drawn on a small hidden sheet that is 224 pixels high, one square is 16 of those. Then the sheet is
  copied to the board and enlarged, without making it smooth. That gives the big square pixels.
*/

const TILE = 16, HIGH = ROWS * TILE;
const NARROWEST = 11 * TILE, WIDEST = 34 * TILE;         // how much of the street you see, on a tall and on a wide screen

// The colours of the town. They do not follow the theme of the app: a morning stays a morning.
// sky: from top to bottom. far: the houses in the distance. walls: brick, darker brick and joints of each house.
// roof: the edge of the roof, its light top and its shadow. pane: a window.
const LOOKS = {
  morning: { sky: ['#8fd0ee', '#b4e0ee', '#dcefe2', '#fbe9c4'], far: ['#a9cbd8', '#8fb6c8'], walls: [['#c8644a', '#b2523c'], ['#d89a5a', '#c28446'], ['#a8584e', '#924740'], ['#d9b98a', '#c4a272']], roof: ['#5a4a6a', '#8672a0', '#3f3350'], pane: ['#35506b', '#7fb4d4'], water: ['#4a9ac0', '#8ccbe0'], cloud: '#ffffff' },
  noon: { sky: ['#58b0ec', '#7cc4f2', '#a4d8f6', '#cdebf8'], far: ['#8fbfdf', '#74a9cf'], walls: [['#c4553c', '#ac4530'], ['#e0b070', '#cb9a5a'], ['#7a94a8', '#677f93'], ['#e6d6b4', '#d0bd98']], roof: ['#7a3a34', '#b0584a', '#582826'], pane: ['#35506b', '#8cc8e8'], water: ['#3a88c4', '#80c4ea'], cloud: '#ffffff' },
  evening: { sky: ['#5a3c7a', '#a2507e', '#e0785e', '#ffb866'], far: ['#8a4a78', '#6e3c6c'], walls: [['#8e4048', '#7a333e'], ['#a8643e', '#935334'], ['#704058', '#5e344a'], ['#b8805a', '#a26d4a']], roof: ['#3a2850', '#6a4a80', '#281a3a'], pane: ['#ffcf5a', '#fff0a8'], water: ['#5a4080', '#e08a78'], cloud: '#ff9a80' },
  snow: { sky: ['#9cb4d0', '#b8cbe0', '#d4e0ec', '#eaf1f6'], far: ['#b4c4d8', '#9fb2ca'], walls: [['#a85a50', '#944b43'], ['#b8946e', '#a4815c'], ['#7c8298', '#6b7086'], ['#c8b49a', '#b39f86']], roof: ['#c4d6e8', '#ffffff', '#93aac4'], pane: ['#ffd878', '#fff2c0'], water: ['#8fb8d4', '#d4eaf6'], cloud: '#ffffff', snows: true },
  night: { sky: ['#12102e', '#1c1a44', '#2a2860', '#3c3878'], far: ['#24224e', '#1c1a40'], walls: [['#5a3a5c', '#4c304e'], ['#64506a', '#55425a'], ['#46406a', '#3a355a'], ['#6e5468', '#5e4659']], roof: ['#2a2450', '#5e569a', '#1a1636'], pane: ['#ffcf5a', '#fff0a8'], water: ['#20204c', '#5a58a0'], cloud: '#2e2c62', stars: true }
};

const sheet = document.createElement('canvas');
sheet.height = HIGH;
const ink = sheet.getContext('2d');
const block = (pen, colour, x, y, w, h) => { pen.fillStyle = colour; pen.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

// Always the same "random" number for the same place
const speckle = (a, b) => { const mixed = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return mixed - Math.floor(mixed); };

/* ---------- The houses, drawn once per piece ---------- */

const facades = new Map();         // the look, the name and which house it is -> a picture

function facadeOf(world, piece) {
  const key = `${world.look} ${piece.name} ${piece.x % 8}`;
  if (facades.has(key)) return facades.get(key);
  if (facades.size > 40) facades.clear();
  const rows = rowsOf(piece.name), look = LOOKS[world.look], picture = document.createElement('canvas');
  picture.width = piece.wide * TILE;
  picture.height = HIGH;
  const pen = picture.getContext('2d');
  const letter = (x, y) => rows[y]?.[x] ?? (y >= JOIN && x !== undefined ? '#' : '.');
  let house = piece.x % 4;
  for (let x = 0; x < piece.wide; x++) {
    // A new house after a gap. A wide row of roofs is two or three houses next to each other.
    if (letter(x, ROWS - 1) === '#' && (letter(x - 1, ROWS - 1) !== '#' || (x % 7 === 0 && letter(x - 1, JOIN - 1) === letter(x, JOIN - 1) && letter(x, JOIN - 1) !== '#'))) house++;
    for (let y = 0; y < ROWS; y++) if (letter(x, y) === '#') drawBrick(pen, look, look.walls[house % 4], x, y, letter, piece);
  }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < piece.wide; x++) {
    const left = x * TILE, top = y * TILE, one = letter(x, y);
    if (one === 'c' || one === 'C') {
      block(pen, INKS.K, left + 1, top - 2, 14, 18);
      block(pen, look.walls[0][0], left + 3, top + 3, 10, 13);
      for (let row = 0; row < 3; row++) block(pen, look.walls[0][1], left + 3, top + 6 + row * 4, 10, 1);
      block(pen, one === 'C' ? '#e8e0d8' : look.roof[1], left + 2, top - 1, 12, 3);
      if (one === 'C') block(pen, INKS.R, left + 3, top + 4, 10, 2);           // a red band: careful, hot
    }
    if (one === '=') {
      block(pen, INKS.K, left, top, TILE, 5);
      block(pen, INKS.T, left, top + 1, TILE, 2);
      block(pen, INKS.N, left, top + 3, TILE, 1);
      // Washing: one thing on every second plank
      const colour = ['#ffffff', '#e0344c', '#7cc4e8', '#ffd24a'][Math.floor(speckle(x + piece.x, y) * 4)];
      if (x % 2 === 0) {
        block(pen, INKS.K, left + 3, top + 4, 10, 10);
        block(pen, colour, left + 4, top + 5, 8, 8);
        block(pen, INKS.K, left + 7, top + 10, 2, 4);
      }
    }
    if (one === '^') {
      block(pen, INKS.K, left, top + 1, TILE, 9);
      for (let i = 0; i < 4; i++) block(pen, i % 2 ? '#ffffff' : '#e0344c', left + i * 4, top + 2, 4, 6);
      block(pen, INKS.K, left + 1, top + 10, 2, 5);
      block(pen, INKS.K, left + 13, top + 10, 2, 5);
    }
  }
  facades.set(key, picture);
  return picture;
}

function drawBrick(pen, look, [wall, dark], x, y, letter, piece) {
  const left = x * TILE, top = y * TILE, isFree = (a, b) => letter(a, b) !== '#';
  block(pen, wall, left, top, TILE, TILE);
  for (let row = 0; row < 4; row++) {
    block(pen, dark, left, top + row * 4 + 3, TILE, 1);
    for (const shift of [2, 10]) block(pen, dark, left + (shift + row % 2 * 4) % TILE, top + row * 4, 1, 3);
  }
  // Windows, in rows, where there is wall all around
  const isInside = [-1, 0, 1].every(a => !isFree(x + a, y)) && !isFree(x, y - 1) && letter(x - 1, y) === '#' && letter(x + 1, y) === '#';
  if (isInside && (x + piece.x) % 3 === 1 && y % 2 === 1 && y < ROWS - 1) {
    const [pane, shine] = look.pane;
    block(pen, INKS.K, left + 3, top + 2, 10, 13);
    block(pen, pane, left + 4, top + 3, 8, 11);
    block(pen, shine, left + 5, top + 4, 2, 4);
    block(pen, look.snows ? '#ffffff' : '#fff6e0', left + 8, top + 3, 1, 11);
    block(pen, look.snows ? '#ffffff' : '#fff6e0', left + 4, top + 8, 8, 1);
    block(pen, INKS.K, left + 2, top + 14, 12, 2);
  }
  if (isFree(x - 1, y)) { block(pen, INKS.K, left, top, 1, TILE); block(pen, 'rgb(255 255 255 / .18)', left + 1, top, 2, TILE); }
  if (isFree(x + 1, y)) { block(pen, INKS.K, left + 15, top, 1, TILE); block(pen, 'rgb(20 10 40 / .2)', left + 12, top, 3, TILE); }
  if (!isFree(x, y - 1)) return;
  // The edge of the roof, that you walk on
  const [roof, light, shade] = look.roof, isLeft = isFree(x - 1, y), isRight = isFree(x + 1, y);
  block(pen, INKS.K, left, top, TILE, 7);
  block(pen, light, left + (isLeft ? 1 : 0), top + 1, TILE - (isLeft ? 1 : 0) - (isRight ? 1 : 0), 2);
  block(pen, roof, left + (isLeft ? 1 : 0), top + 3, TILE - (isLeft ? 1 : 0) - (isRight ? 1 : 0), 3);
  for (const tile of [3, 11]) block(pen, shade, left + tile, top + 3, 1, 3);
}

/* ---------- The sky and the town far away ---------- */

function drawSky(pen, world, left, wide) {
  const look = LOOKS[world.look], band = HIGH / look.sky.length;
  look.sky.forEach((colour, i) => {
    block(pen, colour, 0, i * band, wide, band + 1);
    if (!i) return;
    // Two rows of dots make one colour go over into the next
    for (let x = 0; x < wide; x += 4) { block(pen, look.sky[i - 1], x, i * band, 2, 1); block(pen, look.sky[i - 1], x + 2, i * band + 2, 1, 1); }
  });
  if (look.stars) {
    for (let i = 0; i < 40; i++) block(pen, i % 5 ? '#8a86c8' : '#ffffff', speckle(i, 1) * WIDEST, speckle(i, 2) * 120, 1, 1);
    const moon = wide - 46;
    block(pen, '#fff0c0', moon + 3, 18, 14, 20); block(pen, '#fff0c0', moon, 21, 20, 14); block(pen, '#e6cf90', moon + 4, 24, 3, 3); block(pen, '#e6cf90', moon + 11, 29, 4, 3);
  }
  // Clouds go slower than the houses, so they look far away
  for (let i = 0; i < 6; i++) {
    const x = ((i * 97 - left * .12 - world.time * 2) % 540 + 540) % 540 - 60, y = 14 + speckle(i, 5) * 60;
    pen.globalAlpha = .75;
    block(pen, look.cloud, x, y + 4, 38, 6); block(pen, look.cloud, x + 7, y, 20, 5); block(pen, look.cloud, x + 14, y - 3, 9, 4);
    pen.globalAlpha = 1;
  }
  for (const [layer, colour] of look.far.entries()) {
    const slow = layer ? .35 : .2, shift = left * slow, unit = layer ? 26 : 34, first = Math.floor(shift / unit);
    for (let i = first; i * unit - shift < wide + 40; i++) {
      const x = i * unit - shift, y = (layer ? 128 : 104) + speckle(i, layer + 9) * 26, kind = Math.floor(speckle(i, layer + 3) * 4);
      block(pen, colour, x, y + 16, unit, HIGH);
      if (kind === 3 && i % 3 === 0) {                       // a church tower
        block(pen, colour, x + 6, y - 34, 14, 60);
        for (let step = 0; step < 7; step++) block(pen, colour, x + 6 + step, y - 34 - step * 4, 14 - step * 2, 4);
      } else for (let step = 0; step < 4; step++) block(pen, colour, x + 2 + step * 3, y + 12 - step * 4, unit - 4 - step * 6, 5);   // a stepped gable
      if (layer) block(pen, look.stars ? '#ffcf5a' : look.far[0], x + unit / 2 - 2, y + 22, 3, 5);
    }
  }
}

/* ---------- Everybody ---------- */

function drawCat(pen, world, left) {
  const { cat } = world;
  if (cat.safe && Math.floor(cat.safe * 10) % 2) return;                      // blinks while nothing can hurt it
  const speed = Math.abs(cat.right);
  const [name, frame] = !cat.onGround ? [cat.down < 0 ? 'jump' : 'fall', 0]
    : speed > .5 ? ['run', Math.floor(cat.x * 1.6) & 1] : ['sit', world.time % 3 > 2.7 ? 1 : 0];
  const sprite = catSprite(name, frame, cat.face > 0, world.breed);
  pen.drawImage(sprite, Math.round(cat.x * TILE - left - 9), Math.round(cat.y * TILE) - sprite.height + 1);
}

function drawFoe(pen, world, foe, left) {
  const pace = { pigeon: 6, gull: 5, dog: foe.mood === 'runs' ? 14 : foe.mood === 'barks' ? 9 : 5 }[foe.kind];
  const sprite = spriteOf(foe.kind, Math.floor(world.time * pace + foe.mid) & 1, foe.way > 0);
  const x = Math.round(foe.x * TILE - left - sprite.width / 2), y = Math.round(foe.y * TILE) - sprite.height + (foe.kind === 'gull' ? 2 : 1);
  pen.drawImage(sprite, x, y);
  // An exclamation mark jumps up above a dog that barks, and stays while it runs
  if (foe.mood === 'barks' || foe.mood === 'runs') {
    const top = y - 15 - (foe.mood === 'barks' ? Math.floor(world.time * 9) % 2 * 3 : 0), colour = foe.mood === 'barks' ? '#ffd24a' : '#ff6a5a';
    block(pen, INKS.K, x + 7, top, 6, 14);
    block(pen, colour, x + 8, top + 1, 4, 7);
    block(pen, colour, x + 8, top + 10, 4, 3);
  }
}

function drawSteam(pen, world, x, y, left) {
  const now = steamOf(world, x), middle = x * TILE + 8 - left, top = y * TILE - 2;
  if (now === 'off') return;
  for (let i = 0; i < (now === 'on' ? 11 : 3); i++) {
    const rise = (world.time * (now === 'on' ? 3.2 : 1.5) + i * .091 * (now === 'on' ? 1 : 3)) % 1, size = now === 'on' ? 4 + rise * 7 : 3;
    pen.globalAlpha = now === 'on' ? .95 - rise * .35 : .7;
    block(pen, i % 3 ? '#ffffff' : '#ffd9c8', middle - size / 2 + Math.sin(i * 2.4 + world.time * 9) * (1 + rise * 3), top - rise * (now === 'on' ? STEAM.high * TILE - 4 : 9) - size / 2, size, size);
  }
  pen.globalAlpha = 1;
}

// Where the left side of the picture is, in pixels of the street. The cat stands left of the middle, so you see what comes.
const cameraFor = (world, wide) => Math.max(0, world.cat.x * TILE - wide * .36 + world.cat.face * 6);

function drawTown(pen, world, wide, view, effects, isDark) {
  if (sheet.width !== wide) sheet.width = wide;
  const left = Math.round(view), look = LOOKS[world.look], isSeen = (x, far = 32) => x * TILE > left - far && x * TILE < left + wide + far;
  drawSky(ink, world, left, wide);
  // The canal
  block(ink, look.water[0], 0, HIGH - 12, wide, 12);
  for (let x = -(left % 12); x < wide; x += 12) block(ink, look.water[1], x + Math.round(Math.sin(world.time * 2 + (x + left) * .3) * 2), HIGH - 11 + (Math.floor((x + left) / 12) % 3) * 3, 6, 1);

  for (const piece of world.pieces) {
    if ((piece.x + piece.wide) * TILE < left || piece.x * TILE > left + wide) continue;
    ink.drawImage(facadeOf(world, piece), piece.x * TILE - left, 0);
    const rows = rowsOf(piece.name);
    rows.forEach((row, y) => [...row].forEach((letter, column) => {
      const x = piece.x + column;
      if (letter === 'C') drawSteam(ink, world, x, y, left);
      if (letter === 'b') drawBoardTile(ink, world, x, y, left);
    }));
    if (piece.name === 'finish') drawBell(ink, world, piece, left);
  }
  for (const { x, y, isLift, midY } of world.hoists) {
    if (!isSeen(x, 80)) continue;
    const a = Math.round(x * TILE) - left, b = Math.round(y * TILE);
    if (isLift) { block(ink, INKS.K, a - 1, 0, 2, b); block(ink, '#c0b090', a, 0, 1, b); }
    else { block(ink, INKS.K, a - 22, b - 30, 1, 30); block(ink, INKS.K, a + 21, b - 30, 1, 30); block(ink, INKS.K, a - 22, b - 31, 44, 2); }
    block(ink, INKS.K, a - 24, b, 48, 8);
    block(ink, INKS.T, a - 23, b + 1, 46, 3);
    block(ink, INKS.N, a - 23, b + 4, 46, 3);
  }
  for (const { x, y } of world.items) {
    if (isSeen(x)) ink.drawImage(spriteOf('fish'), Math.round(x * TILE) - left - 5, Math.round(y * TILE - 3 + Math.sin(world.time * 4 + x) * 1.5));
  }
  for (const foe of world.foes) if (isSeen(foe.x)) drawFoe(ink, world, foe, left);
  if (world.lives > 0) drawCat(ink, world, left);
  if (look.snows) for (let i = 0; i < 34; i++) {
    const x = ((speckle(i, 7) * 500 - left * .8 + Math.sin(world.time + i) * 8) % wide + wide) % wide;
    block(ink, '#ffffff', x, (speckle(i, 8) * HIGH + world.time * (14 + i % 5 * 5)) % HIGH, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
  }
  if (isDark) drawDark(ink, world, left, wide);
  for (const effect of effects) drawEffect(ink, effect, left);
  pen.imageSmoothingEnabled = false;
  pen.drawImage(sheet, 0, 0, wide, HIGH);
}

function drawBoardTile(pen, world, x, y, left) {
  const since = world.time - (world.loose[`${x},${y}`] ?? -99), a = x * TILE - left;
  if (since >= LOOSE.back) drawPlank(0, 0);
  else if (since <= LOOSE.holds) drawPlank(Math.floor(since * 30) % 2, 0);    // shakes
  else drawPlank(0, (since - LOOSE.holds) ** 2 * 260);
  function drawPlank(right, down) {
    block(pen, INKS.K, a + right, y * TILE + down, TILE, 7);
    block(pen, INKS.D, a + right + 1, y * TILE + down + 1, 14, 2);
    block(pen, INKS.d, a + right + 1, y * TILE + down + 3, 14, 3);
    block(pen, INKS.K, a + right + 7, y * TILE + down + 2, 1, 3);             // a crack
  }
}

function drawBell(pen, world, piece, left) {
  const { x, y } = bellOf(piece), a = Math.round(x * TILE) - left, b = Math.round(y * TILE), swings = world.over === 'won' ? Math.round(Math.sin(performance.now() / 90) * 3) : 0;
  const floor = rowsOf('finish').findIndex(row => row[Math.floor(x - piece.x)] === '#') * TILE;
  for (const side of [-15, 12]) { block(pen, INKS.K, a + side - 1, b - 16, 5, floor - b + 16); block(pen, INKS.N, a + side, b - 15, 3, floor - b + 15); }
  for (let step = 0; step < 5; step++) block(pen, INKS.K, a - 19 + step * 4, b - 19 - step * 3, 38 - step * 8, 4);
  for (let step = 0; step < 4; step++) block(pen, INKS.R, a - 17 + step * 4, b - 18 - step * 3, 34 - step * 8, 2);
  pen.drawImage(spriteOf('bell'), a - 8 + swings, b - 9);
}

// Dark, except around the cat. The light has steps, like everything here.
const darkness = document.createElement('canvas');
function drawDark(pen, world, left, wide) {
  if (darkness.width !== wide || darkness.height !== HIGH) { darkness.width = wide; darkness.height = HIGH; }
  const dark = darkness.getContext('2d'), x = world.cat.x * TILE - left, y = world.cat.y * TILE - 8;
  dark.globalCompositeOperation = 'source-over';
  dark.clearRect(0, 0, wide, HIGH);
  dark.fillStyle = '#080618';
  dark.globalAlpha = .93;
  dark.fillRect(0, 0, wide, HIGH);
  dark.globalCompositeOperation = 'destination-out';
  for (const [size, light] of [[74, .4], [62, .5], [50, 1]]) {
    dark.globalAlpha = light;
    for (let row = -size; row < size; row += 2) { const half = Math.round(Math.sqrt(size * size - row * row) / 2) * 2; dark.fillRect(Math.round(x) - half, Math.round(y) + row, half * 2, 2); }
  }
  pen.drawImage(darkness, 0, 0);
}

function pixelText(pen, text, x, y, colour) {
  const letters = String(text), left = Math.round(x - letters.length * 2);
  for (const [paint, moves] of [[INKS.K, [[-1, 0], [1, 0], [0, -1], [0, 1]]], [colour, [[0, 0]]]]) {
    pen.fillStyle = paint;
    [...letters].forEach((letter, i) => [...DIGITS[letter]].forEach((dot, at) => {
      if (dot === 'X') for (const [a, b] of moves) pen.fillRect(left + i * 4 + at % 3 + a, Math.round(y) + Math.floor(at / 3) + b, 1, 1);
    }));
  }
}

/* ---------- Things that show for a moment ----------
   { type, x, y, age, lasts, ... }, with x and y in squares and the age in seconds. See onEvent() in screen.js. */
function drawEffect(pen, { type, x, y, age, lasts, text, colour, size, kind, right }, left) {
  const part = age / lasts, a = x * TILE - left, b = y * TILE;
  if (type === 'text') pixelText(pen, text, a, b - 6 - part * 14, colour);
  if (type === 'bits') {
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4 + .3, way = size * TILE * Math.sqrt(part) * (i % 2 ? 1 : .7);
      block(pen, colour, a + Math.cos(angle) * way, b + Math.sin(angle) * way * .8 - Math.sin(part * Math.PI) * 5, part < .6 ? 2 : 1, part < .6 ? 2 : 1);
    }
  }
  if (type === 'dust') for (const side of [-1, 1]) block(pen, '#ffffff', a + side * (3 + part * 9), b - 2 - part * 4, part < .5 ? 3 : 2, 2);
  if (type === 'flee') {                       // the bird flies off
    const sprite = spriteOf(kind, Math.floor(age * 16) % 2, right);
    pen.drawImage(sprite, Math.round(a - sprite.width / 2 + (right ? 1 : -1) * part * 70), Math.round(b - sprite.height - part * part * 120));
  }
}
