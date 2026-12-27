/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  draw-screen.js: draws the street and everybody in it on a <canvas>, in the style of an old 8-bit game.
  A canvas is an empty sheet: we draw everything again for every frame, sixty times a second.
  The canvas is very small, about 180 pixels wide, and the browser enlarges it without making it smooth
  (image-rendering: pixelated in style.css). That gives the big square pixels, and costs very little time.

  rules.js counts in metres. One metre is METRE pixels here. Everything is rounded to whole pixels.
*/

const METRE = 16;
// The colours of the street at night. They do not follow the theme of the app: a street stays a street.
const COLOURS = {
  safeLine: '#7ff0c4',
  night: '#150f26', window: '#ffc95e', brick: '#7c4a5c', roofLight: '#4b3d70', pavement: '#7d749e', kerb: '#a79fc2',
  wood: '#b0713e', woodLight: '#d99a58', woodDark: '#6e4024', leaf: '#2f7a5e', leafLight: '#54b183', leafDark: '#1d4f45',
  lamp: [255, 190, 96], safe: [96, 240, 180], danger: [255, 60, 90],
  health: '#ff5d73', damage: '#ffc95e', speed: '#7cc7ff', wire: '#fff6e0', aim: '#ff4d5e'
};
// Every street has its own stones and houses, so that you see where you are. The names are those in map.js.
// stone: how wide and high the stones are, in pixels. shift: how far every other row moves to the side.
const LOOKS = {
  gateStreet: {                                // purple paving stones
    stone: [16, 8], shift: 8, road: '#544c74', roadLight: '#625985', roadDark: '#473f66', joint: '#352e52',
    pavement: '#7d749e', pavementDark: '#6a618a', kerb: '#a79fc2',
    roof: '#33284f', roofDark: '#281e40', roofLight: '#4b3d70', brick: '#7c4a5c', brickDark: '#5c3247'
  },
  marketStreet: {                              // small warm cobbles, red roofs
    stone: [8, 8], shift: 4, road: '#80594a', roadLight: '#966c56', roadDark: '#6b483f', joint: '#472d30',
    pavement: '#b08a64', pavementDark: '#926c50', kerb: '#dcbb8a',
    roof: '#7c3430', roofDark: '#5e2528', roofLight: '#a64c3a', brick: '#b98450', brickDark: '#8e5f38'
  },
  churchStreet: {                              // large cold slabs, slate roofs
    stone: [24, 12], shift: 12, road: '#3c6270', roadLight: '#4a7481', roadDark: '#315360', joint: '#1f3742',
    pavement: '#719a98', pavementDark: '#5a817f', kerb: '#abd0c6',
    roof: '#1f4152', roofDark: '#17313f', roofLight: '#34637a', brick: '#66797f', brickDark: '#4c5c62'
  },
  towerSquare: {                               // dark red tiles
    stone: [16, 16], shift: 0, road: '#6a2f47', roadLight: '#80405a', roadDark: '#4d2036', joint: '#2f1324',
    pavement: '#94606a', pavementDark: '#784a55', kerb: '#d09a8c',
    roof: '#2c1a30', roofDark: '#201224', roofLight: '#5a3350', brick: '#6d3a4c', brickDark: '#4f2738'
  },
  quayStreet: {                                // long wooden planks, blue roofs
    stone: [32, 6], shift: 16, road: '#5d5566', roadLight: '#71687a', roadDark: '#4d4657', joint: '#2b2838',
    pavement: '#6f8fa8', pavementDark: '#587389', kerb: '#b4d0de',
    roof: '#223a66', roofDark: '#192c50', roofLight: '#3a5c92', brick: '#a39a8c', brickDark: '#7b7369'
  },
  parkStreet: {                                // grass-green slabs, brown roofs
    stone: [12, 12], shift: 6, road: '#3f6650', roadLight: '#4f7a5f', roadDark: '#345643', joint: '#25402f',
    pavement: '#a39a72', pavementDark: '#857d5a', kerb: '#d6cc9c',
    roof: '#4d3a2c', roofDark: '#3a2b21', roofLight: '#735843', brick: '#8c8f5e', brickDark: '#686b45'
  }
};
// In metres. Just outside the district it is the street next to it.
function lookAt({ streets, width, safeFrom }, x, y) {
  const street = streets[streetAt({ streets }, { x: between(.1, x, width - .1), y: between(.1, y, safeFrom - .1) })] ?? streets[0];
  return LOOKS[street.name];
}
const CARS = [['#a83250', '#d65a70', '#74203c'], ['#2f6aa8', '#5c9bd6', '#1f4778'], ['#6d8a3a', '#9cb85c', '#465c26']];

const canvas = document.getElementById('street');
let pen = canvas.getContext('2d', { alpha: false });
const camera = { x: 15, y: 78, left: 0, top: 0, zoom: 2, shake: 0, hurt: 0, strike: 0 };
const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Pixels ---------- */

const block = (ink, colour, x, y, w, h) => { ink.fillStyle = colour; ink.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

// From metres in the street to pixels on the canvas
const across = x => Math.round(x * METRE) - camera.left;
const down = y => Math.round(y * METRE) - camera.top;

// From a place on the page, in pixels from the corner of the canvas, to metres in the street
const placeAt = (x, y) => ({ x: (x / camera.zoom + camera.left) / METRE, y: (y / camera.zoom + camera.top) / METRE });

// A straight line of separate pixels. The browser's own lines are smooth, and that does not fit here.
// `skip` leaves out pixels: (step) => true or false.
function pixelLine(x, y, toX, toY, colour, size = 1, skip = () => false) {
  const steps = Math.max(Math.abs(toX - x), Math.abs(toY - y), 1);
  pen.fillStyle = colour;
  for (let step = 0; step <= steps; step++) {
    if (!skip(step)) pen.fillRect(Math.round(x + (toX - x) * step / steps), Math.round(y + (toY - y) * step / steps), size, size);
  }
}

function pixelCircle(x, y, radius, colour, skip = () => false) {
  const dots = Math.ceil(radius * 6);
  pen.fillStyle = colour;
  for (let dot = 0; dot < dots; dot++) {
    if (skip(dot / dots)) continue;
    const angle = dot / dots * Math.PI * 2 - Math.PI / 2;
    pen.fillRect(Math.round(x + Math.cos(angle) * radius), Math.round(y + Math.sin(angle) * radius), 1, 1);
  }
}

function pixelNumber(number, x, y, colour) {
  const digits = String(number), left = Math.round(x - digits.length * 2);
  // First the dark edge, then the digits on top of it
  for (const [ink, moves] of [[COLOURS.night, [[-1, 0], [1, 0], [0, -1], [0, 1]]], [colour, [[0, 0]]]]) {
    pen.fillStyle = ink;
    [...digits].forEach((digit, place) => [...DIGITS[digit]].forEach((letter, dot) => {
      if (letter === 'X') for (const [dx, dy] of moves) pen.fillRect(left + place * 4 + dot % 3 + dx, Math.round(y) + Math.floor(dot / 3) + dy, 1, 1);
    }));
  }
}

/* ---------- The size of the screen ---------- */

function resizeCanvas() {
  const sharp = devicePixelRatio || 1, wide = canvas.parentElement.clientWidth * sharp, high = canvas.parentElement.clientHeight * sharp;
  if (!wide || !high || camera.size === `${wide} ${high}`) return;
  camera.size = `${wide} ${high}`;
  // One pixel of the picture becomes a whole number of pixels of the screen, so they are all equally big.
  // At least ten metres of the street fit in the width.
  const zoom = Math.max(1, Math.floor(Math.min(wide / 10, high / 13, 60 * sharp) / METRE));
  canvas.width = Math.ceil(wide / zoom);
  canvas.height = Math.ceil(high / zoom);
  canvas.style.width = canvas.width * zoom / sharp + 'px';
  canvas.style.height = canvas.height * zoom / sharp + 'px';
  camera.zoom = zoom / sharp;                  // from pixels of the picture to the pixels that CSS counts in
}

/* ---------- The street, drawn once ----------
   The street itself never changes. It is drawn on a hidden sheet, and copied from there for every frame. */

const SIDE = 5;                                // metres of houses around the street
let ground = null, groundOf = null;           // the picture, and the map it shows

// Always the same "random" number for the same place
const speckle = (a, b) => { const mixed = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return mixed - Math.floor(mixed); };

function makeGround(map) {
  if (groundOf === map.groups) return;
  groundOf = map.groups;
  ground = document.createElement('canvas');
  ground.width = (map.width + 2 * SIDE) * METRE;
  ground.height = (map.height + 2 * SIDE) * METRE;
  const ink = ground.getContext('2d', { willReadFrequently: true });
  ink.translate(SIDE * METRE, SIDE * METRE);
  const width = map.width * METRE, height = map.height * METRE;
  drawStones(ink, map);
  drawFloor(ink, map.home);

  // The light falls on the stones, but not on the roofs and the things that are drawn later
  const square = map.streets.at(-1).area, { home } = map;
  const lights = [{ x: map.start.x, y: map.safeFrom, reach: 5, colour: COLOURS.safe, strength: 2 }, { x: home.x + 2.4, y: home.y + 1.4, reach: 4.5, colour: COLOURS.lamp, strength: 2.6 },
    { x: home.x + home.w - 1.6, y: home.y + 2, reach: 4, colour: COLOURS.lamp, strength: 2.2 }, { x: square.x + square.w / 2, y: square.y + 1, reach: 11, colour: COLOURS.danger, strength: 1.7 }];
  const stations = map.stations ?? [];
  lights.push(...stations.map(({ x, y }) => ({ x, y: y + .5, reach: 3, colour: COLOURS.wire.match(/\w\w/g).map(part => parseInt(part, 16)), strength: 2 })));
  const lamps = map.streets.flatMap(lampsOf);
  const isFree = lamp => ![...map.walls, ...map.low, ...map.water, ...(map.island ? [map.island] : [])].some(block => isInside(lamp, block, .5));
  shine(ink, [...lights, ...lamps.filter(isFree).map(lamp => ({ ...lamp, reach: 5, colour: COLOURS.lamp, strength: 2.6 }))]);

  if (map.gates) for (const { x, y, isUpright } of map.gates) drawBorder(ink, isUpright ? x : x - GATE / 2, isUpright ? y - GATE / 2 : y, GATE, isUpright);
  else for (const { top } of map.streets) if (top) drawBorder(ink, 0, top, map.width);
  drawWater(ink, map);
  // The houses around the district
  for (const { name, area } of map.streets) {
    const left = area.x || -SIDE, right = area.x + area.w === map.width ? map.width + SIDE : area.x + area.w;
    if (!area.y) drawRoof(ink, LOOKS[name], left * METRE, -SIDE * METRE, (right - left) * METRE, SIDE * METRE, true);
  }
  for (let y = -SIDE, house = 0; y < map.safeFrom + 2; house++) {
    const long = Math.round(5 + speckle(house, 3) * 4);
    drawRoof(ink, lookAt(map, 0, y + long / 2), -SIDE * METRE, y * METRE, SIDE * METRE, long * METRE, false);
    drawRoof(ink, lookAt(map, map.width, y - 2 + long / 2), width, (y - 2) * METRE, SIDE * METRE, long * METRE, false);
    y += long;
  }
  // From top to bottom, because the front of a house lies over what is behind it
  const houses = map.walls.filter(({ isHome }) => !isHome).sort((a, b) => a.y + a.h - b.y - b.h);
  for (const wall of houses) drawRoof(ink, lookAt(map, wall.x + wall.w / 2, wall.y + wall.h), wall.x * METRE, wall.y * METRE, wall.w * METRE, wall.h * METRE, true);
  for (const station of stations) drawStation(ink, station);
  drawFlats(ink, map);
  for (const { x, y } of lamps.filter(isFree)) drawLamp(ink, x * METRE, y * METRE);
  for (const thing of map.low) if (thing.kind !== 'chest' && !thing.isHome) drawThing(ink, thing);     // a chest can open, so it is not on this sheet
  for (const { perch, x } of map.groups.flatMap(({ enemies }) => enemies)) if (perch !== undefined) drawBalcony(ink, x * METRE, (map.walls[perch].y + map.walls[perch].h) * METRE);
}

// Lamps on both sides of a street, every nine metres. In a wide street there are more of them, closer to the middle.
function lampsOf({ area, isAcross }) {
  const { x, y, w, h } = area, long = isAcross ? w : h, wide = isAcross ? h : w, lamps = [], add = (side, at) => lamps.push(isAcross ? { x: x + at, y: y + side } : { x: x + side, y: y + at });
  for (let at = 5; at < long; at += 9) {
    add(isAcross || x ? 2.2 : 1.2, at); add(wide - (isAcross ? 2.2 : 1.2), at + 4.5);
    if (wide > 20) { add(8.6, at + 6); add(wide - 8.6, at + 2); }
  }
  return lamps.filter(lamp => lamp.x < x + w - 1 && lamp.y < y + h - 1);
}

// The stones of the road, and pavements on both sides, for one street after the other
function drawStones(ink, map) {
  for (const { name, area, isAcross } of map.streets) {
    const look = LOOKS[name], [wide, high] = look.stone, [from, top, width, long] = [area.x, area.y, area.w, area.h].map(size => Math.round(size * METRE)), end = top + long;
    ink.save();
    ink.beginPath();
    ink.rect(from, top, width, long);
    ink.clip();                                // nothing of this street gets into the next one
    block(ink, look.joint, from, top, width, long);
    for (let row = 0; top + row * high < end; row++) {
      for (let stone = -1; stone * wide < width; stone++) {
        const x = from + stone * wide + row % 2 * look.shift, y = top + row * high, chance = speckle(stone, row);
        const isDark = look.shift ? chance < .16 : (stone + row) % 2;                       // the square is a chessboard
        block(ink, isDark ? look.roadDark : chance > .8 ? look.roadLight : look.road, x, y, wide - 1, high - 1);
        if (chance > .4 && chance < .62) block(ink, look.roadLight, x + 1, y, wide / 3, 1);
        if (chance > .62 && chance < .72) block(ink, look.roadDark, x + wide / 2, y + high / 2, 3, 1);
      }
    }
    // In a district that the game made, the houses between two streets cover one metre of each
    const near = isAcross ? (top ? METRE : 0) : (map.gates && from ? METRE : 0), far = isAcross ? (end < map.safeFrom * METRE ? METRE : 0) : (map.gates && area.x + area.w < map.width ? METRE : 0);
    for (const [at, kerb] of [[near, 22], [(isAcross ? long : width) - 24 - far, 0]]) {
      const put = (colour, side, along, size, length) => (isAcross ? block(ink, colour, from + along, top + at + side, length, size) : block(ink, colour, from + at + side, top + along, size, length));
      const length = isAcross ? width : long;
      put(look.pavementDark, 0, 0, 24, length);
      for (let along = 0; along < length; along += 12) { put(look.pavement, 0, along, 11, 11); put(look.pavement, 12, along, 11, 11); }
      put(look.kerb, kerb, 0, 2, length);
    }
    ink.restore();
  }
  for (const [middle, y] of map.drains) {
    const x = Math.round(middle * METRE) - 6, top = y * METRE - 6;
    block(ink, COLOURS.night, x + 2, top, 8, 12); block(ink, COLOURS.night, x, top + 2, 12, 8);
    for (let bar = 2; bar < 10; bar += 3) block(ink, COLOURS.pavement, x + 2, top + bar, 8, 1);
  }
  for (const [x, y, w] of map.puddles) {
    const left = x * METRE, top = y * METRE;
    block(ink, '#3f4a86', left + 2, top, w - 4, 9); block(ink, '#3f4a86', left, top + 2, w, 5);
    block(ink, '#7f92d6', left + 4, top + 2, w / 3, 1); block(ink, '#7f92d6', left + 7, top + 4, w / 4, 1);
  }
}

// The border between two streets: a doorstep of light stone with a yellow line
// In metres: its left or upper end, and how long it is.
function drawBorder(ink, x, y, long, isUpright = false) {
  const [left, top, end] = [x, y, long].map(size => Math.round(size * METRE));
  const put = (colour, along, side, length, size) => (isUpright ? block(ink, colour, left - 7 + side, top + along, size, length) : block(ink, colour, left + along, top - 7 + side, length, size));
  put(COLOURS.night, 0, 0, end, 15);
  for (let at = 0; at < end; at += 14) {
    const length = Math.min(13, end - at);
    put('#c9bfae', at, 1, length, 13); put('#efe6d2', at, 1, length, 2); put('#9c917f', at, 12, length, 2);
    put('#d9962e', at + 3, 6, Math.min(8, length), 3);
  }
}

// The entrance of the metro: steps going down behind an arch in the houses, and a lit sign above it
function drawStation(ink, { x: middle, y: foot }) {
  const x = Math.round(middle * METRE), y = Math.round(foot * METRE);
  block(ink, COLOURS.night, x - 14, y - 18, 28, 19);
  block(ink, '#c9cede', x - 13, y - 17, 26, 2);
  for (const side of [x - 13, x + 11]) block(ink, '#8c93ad', side, y - 15, 2, 16);
  for (let step = 0; step < 5; step++) block(ink, ['#241c38', '#39415f', '#5a6589', '#8c93ad', '#c9cede'][step], x - 10, y - 14 + step * 3, 20, 2);
  block(ink, COLOURS.wire, x - 14, y + 1, 28, 2);
  // The sign: a white train on blue
  block(ink, COLOURS.night, x - 9, y - 33, 18, 15);
  block(ink, '#1f62b0', x - 8, y - 32, 16, 13);
  ink.drawImage(pictureSprite('metro', '#fff6e0'), x - 5, y - 31);
}

/* ---------- The safe house ----------
   An apartment on the top floor of a block of flats, see furnish() in map.js. Around it is the flat roof, and below the map you
   see the front of the building with the windows of the neighbours. */

const HOME = { roof: '#4a4668', roofDark: '#3d3959', roofLight: '#625d85', wall: '#d8c9a8', wallDark: '#b8a683', skirting: '#8a5a38', plank: '#a06a42', plankLight: '#b57d50', plankDark: '#7f5032',
  front: '#8b5a5e', frontDark: '#744a50', stone: '#c9bfae' };

function drawFloor(ink, { x, y, w, h }) {
  const [left, top, width, height] = [x, y, w, h].map(size => Math.round(size * METRE));
  block(ink, HOME.plankDark, left, top, width, height);
  for (let row = 0; row * 7 < height; row++) for (let plank = -1; plank * 34 < width; plank++) {
    const from = Math.max(0, plank * 34 + row % 3 * 11), to = Math.min(width, plank * 34 + row % 3 * 11 + 33), chance = speckle(plank + 5, row + 3);
    if (to > from) block(ink, chance > .7 ? HOME.plankLight : HOME.plank, left + from, top + row * 7, to - from, Math.min(6, height - row * 7));
  }
}

function drawFlats(ink, map) {
  const { home, safeFrom, width, height } = map, [left, top, w, h] = [home.x, home.y, home.w, home.h].map(size => Math.round(size * METRE));
  const start = -SIDE * METRE, roofTop = Math.round(safeFrom * METRE), bottom = height * METRE, end = (width + SIDE) * METRE, right = left + w, door = Math.round(home.door * METRE), doorEnd = door + Math.round(DOOR * METRE);

  // The roof with its raised edge, around the room and above the wall with the door
  const roof = (x, y, wide, high) => {
    block(ink, HOME.roof, x, y, wide, high);
    for (let row = y - y % 16 + 16; row < y + high; row += 16) block(ink, HOME.roofDark, x, row, wide, 1);
    for (let column = x - x % 24 + 24; column < x + wide; column += 24) block(ink, HOME.roofDark, column, y, 1, high);
  };
  roof(start, roofTop, left - start, bottom - roofTop);
  roof(right, roofTop, end - right, bottom - roofTop);
  for (const [x, wide] of [[start, door - start], [doorEnd, end - doorEnd]]) {
    block(ink, HOME.roof, x, roofTop, wide, 6);
    block(ink, COLOURS.night, x, roofTop, wide, 1); block(ink, HOME.roofLight, x, roofTop + 1, wide, 3);
  }
  // What stands on the roof: boxes with a fan, and chimneys
  for (let x = start + 20, number = 0; x < end - 30; x += 58, number++) {
    if (x + 30 > left && x < right + 4) continue;
    const y = roofTop + 24 + Math.round(speckle(number, 9) * 22);
    block(ink, 'rgb(21 15 38 / .5)', x + 1, y + 20, 26, 4);
    if (number % 3 === 1) {
      for (const pipe of [x + 4, x + 16]) { block(ink, COLOURS.night, pipe, y - 4, 9, 24); block(ink, HOME.front, pipe + 1, y - 3, 7, 22); block(ink, HOME.stone, pipe, y - 5, 9, 4); }
    } else {
      block(ink, COLOURS.night, x, y, 26, 21); block(ink, '#8c93ad', x + 1, y + 1, 24, 13); block(ink, '#6b7290', x + 1, y + 14, 24, 6);
      for (let ring = 0; ring < 3; ring++) block(ink, ring % 2 ? '#8c93ad' : COLOURS.night, x + 6 + ring * 2, y + 2 + ring * 2, 13 - ring * 4, 11 - ring * 4);
    }
  }

  // The wall with the door, seen from inside: wallpaper with a skirting board
  for (const [x, wide] of [[left, door - left], [doorEnd, right - doorEnd]]) {
    block(ink, HOME.wall, x, top - 10, wide, 10);
    for (let stripe = x + 3; stripe < x + wide; stripe += 6) block(ink, HOME.wallDark, stripe, top - 10, 1, 8);
    block(ink, HOME.skirting, x, top - 2, wide, 2);
    block(ink, 'rgb(21 15 38 / .3)', x, top, wide, 2);
  }
  for (const x of [left - 4, right]) { block(ink, COLOURS.night, x, top - 13, 4, h + 13); block(ink, HOME.roofLight, x + 1, top - 12, 2, h + 11); }
  // The open door with a mat in the colour of safety, and the line that nobody crosses
  for (const x of [door - 3, doorEnd]) { block(ink, COLOURS.night, x, roofTop, 3, top - roofTop + 1); block(ink, COLOURS.woodLight, x + 1, roofTop + 1, 1, top - roofTop - 1); }
  block(ink, HOME.plankDark, door, roofTop, doorEnd - door, top - roofTop);
  for (let x = door + 1; x < doorEnd; x += 8) block(ink, COLOURS.safeLine, x, roofTop, 4, 1);
  block(ink, COLOURS.night, door + 7, top + 3, doorEnd - door - 14, 11); block(ink, COLOURS.leaf, door + 8, top + 4, doorEnd - door - 16, 9); block(ink, COLOURS.safeLine, door + 10, top + 6, doorEnd - door - 20, 1); block(ink, COLOURS.safeLine, door + 10, top + 10, doorEnd - door - 20, 1);

  // The board with everybody who still has to be found, joined by a red thread
  const board = left + 32;
  block(ink, COLOURS.night, board, top - 12, 26, 11); block(ink, COLOURS.woodLight, board + 1, top - 11, 24, 9);
  [[3, -10], [10, -8], [17, -10]].forEach(([x, y]) => block(ink, '#fff6e0', board + x, top + y, 4, 5));
  ink.fillStyle = COLOURS.aim;
  for (let step = 0; step < 16; step++) ink.fillRect(board + 4 + step, top - 8 + (step < 8 ? step >> 2 : 16 - step >> 2), 1, 1);

  // A round rug, under everything else
  const rugX = map.start.x * METRE, rugY = map.start.y * METRE + 4;
  for (let row = -15; row <= 15; row++) for (const [colour, more] of [['#5c3247', 0], ['#b8505f', 2], ['#e8c27a', 7], ['#b8505f', 9]]) {
    const half = Math.round(Math.sqrt(Math.max(0, (15 - more) ** 2 - row * row)) * 1.7);
    if (half) block(ink, colour, rugX - half, rugY + row, half * 2, 1);
  }
  for (const thing of map.low) if (thing.isHome) drawFurniture(ink, thing);

  // The front of the building, floor below floor
  block(ink, HOME.front, start, bottom, end - start, SIDE * METRE);
  for (let row = 0; row * 4 < SIDE * METRE; row++) {
    block(ink, HOME.frontDark, start, bottom + row * 4 + 3, end - start, 1);
    for (let brick = row % 2 * 4; brick < end - start; brick += 8) block(ink, HOME.frontDark, start + brick, bottom + row * 4, 1, 3);
  }
  block(ink, COLOURS.night, start, bottom - 1, end - start, 1); block(ink, HOME.stone, start, bottom, end - start, 4); block(ink, COLOURS.night, start, bottom + 4, end - start, 1);
  for (let floor = 0; floor < 3; floor++) {
    const y = bottom + 9 + floor * 25;
    for (let x = start + 8, number = 0; x < end - 16; x += 24, number++) {
      const isLit = speckle(number, floor + 20) > .55;
      block(ink, COLOURS.night, x, y, 13, 14); block(ink, isLit ? COLOURS.window : '#3f4a86', x + 1, y + 1, 11, 12); block(ink, isLit ? '#fff0b0' : '#6474b8', x + 1, y + 1, 5, 3); block(ink, COLOURS.night, x + 6, y + 1, 1, 12);
      if (number % 3 !== 1) { block(ink, HOME.stone, x - 1, y + 14, 15, 2); continue; }
      // A balcony
      block(ink, COLOURS.night, x - 4, y + 8, 21, 10); block(ink, HOME.stone, x - 3, y + 15, 19, 2);
      for (let bar = x - 3; bar < x + 16; bar += 3) block(ink, '#a79fc2', bar, y + 9, 1, 6);
    }
  }
}

function drawFurniture(ink, { kind, ...thing }) {
  const [x, y, w, h] = [thing.x, thing.y, thing.w, thing.h].map(size => Math.round(size * METRE)), night = COLOURS.night;
  block(ink, 'rgb(21 15 38 / .4)', x + 1, y + h, w, 2);
  if (kind === 'bed') {
    block(ink, night, x, y - 5, w, h + 5); block(ink, COLOURS.woodDark, x + 1, y - 4, w - 2, 5);
    block(ink, '#fff6e0', x + 1, y + 1, w - 2, h - 5); block(ink, '#c9cede', x + 5, y + 3, w - 10, 8); block(ink, '#ffffff', x + 5, y + 3, w - 10, 3);
    block(ink, '#39415f', x + 1, y + 14, w - 2, h - 18); block(ink, '#5a6589', x + 1, y + 14, w - 2, 3); block(ink, '#e0344c', x + 1, y + 24, w - 2, 3);
    block(ink, COLOURS.wood, x + 1, y + h - 4, w - 2, 3);
  }
  if (kind === 'sofa') {
    block(ink, night, x, y - 3, w, h + 3); block(ink, '#2f7a5e', x + 1, y - 2, w - 2, h + 1); block(ink, '#54b183', x + 5, y - 2, w - 10, 7);
    block(ink, night, x + w / 2, y - 1, 1, 6); block(ink, '#1d4f45', x + 1, y + h - 5, w - 2, 4); for (const side of [x + 1, x + w - 5]) block(ink, '#54b183', side, y - 1, 4, 3);
  }
  if (kind === 'kitchen') {
    block(ink, night, x, y - 6, w, h + 6); block(ink, '#c9cede', x + 1, y - 5, w - 2, 7); block(ink, '#5a6589', x + 1, y + 2, w - 2, h - 3);
    for (let front = x + 11; front < x + w - 14; front += 11) { block(ink, night, front, y + 2, 1, h - 3); block(ink, '#c9cede', front - 5, y + 4, 3, 1); }
    block(ink, '#8c93ad', x + 6, y - 4, 9, 5); block(ink, '#39415f', x + 7, y - 3, 7, 3);       // the sink
    for (const ring of [x + 21, x + 28]) { block(ink, night, ring, y - 4, 5, 4); block(ink, COLOURS.aim, ring + 1, y - 3, 3, 2); }
    block(ink, night, x + w - 14, y - 14, 14, h + 14); block(ink, '#fff6e0', x + w - 13, y - 13, 12, h + 12); block(ink, '#a79fc2', x + w - 13, y - 5, 12, 1); block(ink, '#8c93ad', x + w - 11, y - 3, 1, 5);      // the fridge
  }
  if (kind === 'table') {
    for (const side of [x - 7, x + w + 1]) { block(ink, night, side, y + 2, 7, 9); block(ink, COLOURS.wood, side + 1, y + 3, 5, 5); }
    block(ink, night, x, y - 3, w, h + 3); block(ink, COLOURS.woodLight, x + 1, y - 2, w - 2, h - 3); block(ink, COLOURS.wood, x + 1, y + h - 5, w - 2, 4);
    // The owl of the logo, from behind, with its mirror
    ink.drawImage(owlSprite(), x + 3, y - 13);
  }
  if (kind === 'plant') {
    block(ink, night, x + 1, y + 1, w - 2, h - 1); block(ink, COLOURS.brick, x + 2, y + 2, w - 4, h - 3);
    for (const [dx, dy, size] of [[-1, -7, 6], [6, -9, 6], [2, -13, 7], [3, -4, 6]]) { block(ink, night, x + dx - 1, y + dy - 1, size + 2, size + 2); block(ink, COLOURS.leaf, x + dx, y + dy, size, size); block(ink, COLOURS.leafLight, x + dx, y + dy, size - 3, 2); }
  }
}

// A basin with a stone edge, and the posts for the wire
function drawWater(ink, { water, posts, island }) {
  // First all edges and then all water, so that pieces next to each other become one
  for (const [colour, edge] of [[COLOURS.night, 3], [COLOURS.kerb, 2]]) for (const { x, y, w, h } of water) {
    block(ink, colour, x * METRE - edge, y * METRE - edge, w * METRE + 2 * edge, h * METRE + 2 * edge);
  }
  for (const part of water) {
    const [x, y, w, h] = [part.x, part.y, part.w, part.h].map(size => size * METRE);
    block(ink, '#26356e', x, y, w, h);
    for (let row = 3; row < h - 1; row += 5) for (let wave = Math.round(speckle(row, x + y) * 8); wave < w - 7; wave += 13) {
      block(ink, '#4b64b8', x + wave, y + row, 6, 1); block(ink, '#7f92d6', x + wave + 2, y + row - 1, 2, 1);
    }
  }
  if (island) {
    const [x, y, w, h] = [island.x, island.y, island.w, island.h].map(size => size * METRE);
    block(ink, COLOURS.kerb, x, y, w, h);
    block(ink, COLOURS.night, x, y + h, w, 3);
    for (let row = 0; row < h - 2; row += 8) for (let stone = row % 16 / 2; stone < w; stone += 16) block(ink, COLOURS.pavement, x + 1 + stone, y + row + 1, Math.min(15, w - stone - 1), 7);
  }
  for (const post of posts) {
    const middle = post.x * METRE, bottom = post.y * METRE + 4;
    block(ink, COLOURS.night, middle - 3, bottom - 14, 7, 15);
    block(ink, COLOURS.wood, middle - 2, bottom - 13, 5, 13); block(ink, COLOURS.woodLight, middle - 2, bottom - 13, 2, 13);
    block(ink, COLOURS.wire, middle - 2, bottom - 10, 5, 2);
  }
}

// The railing in front of somebody who stands high. y is the lower edge of the wall.
function drawBalcony(ink, x, y) {
  block(ink, COLOURS.night, x - 15, y - 9, 30, 10);
  block(ink, COLOURS.roofLight, x - 14, y - 2, 28, 2);
  for (let bar = -13; bar < 14; bar += 4) block(ink, COLOURS.kerb, x + bar, y - 8, 1, 6);
  block(ink, COLOURS.kerb, x - 14, y - 9, 28, 1);
}

function drawChest(chest, isOpen) {
  const x = across(chest.x), y = down(chest.y), w = chest.w * METRE, h = chest.h * METRE;
  block(pen, 'rgb(21 15 38 / .5)', x + 1, y + h, w, 3);
  block(pen, COLOURS.night, x, y - 5, w, h + 5);
  block(pen, isOpen ? '#241c38' : COLOURS.woodLight, x + 1, y - 4, w - 2, 7);
  block(pen, COLOURS.wood, x + 1, y + 4, w - 2, h - 5);
  for (const side of [x + 3, x + w - 5]) block(pen, COLOURS.damage, side, isOpen ? y + 4 : y - 4, 2, isOpen ? h - 5 : h + 3);
  if (!isOpen) { block(pen, COLOURS.night, x + w / 2 - 2, y + 1, 4, 5); block(pen, COLOURS.damage, x + w / 2 - 1, y + 2, 2, 3); }
}

// Light in three steps. Between two steps the pixels alternate in a fixed pattern ("dithering"):
// that is how old games made soft light with few colours.
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(number => (number + .5) / 16);

function shine(ink, lights) {
  const { width, height } = ground, picture = ink.getImageData(0, 0, width, height), { data } = picture;
  for (const { x, y, reach, colour, strength } of lights) {
    const middleX = Math.round((x + SIDE) * METRE), middleY = Math.round((y + SIDE) * METRE), radius = reach * METRE;
    for (let row = Math.max(0, middleY - radius); row < Math.min(height, middleY + radius); row++) {
      for (let column = Math.max(0, middleX - radius); column < Math.min(width, middleX + radius); column++) {
        const far = Math.hypot(column - middleX, row - middleY) / radius;
        if (far >= 1) continue;
        const step = Math.floor((1 - far) ** 1.4 * strength + PATTERN[row % 4 * 4 + column % 4]);
        if (!step) continue;
        const place = (row * width + column) * 4;
        for (let part = 0; part < 3; part++) data[place + part] += (colour[part] - data[place + part]) * step * .15;
      }
    }
  }
  ink.putImageData(picture, 0, 0);
}

// A roof with tiles. With `hasFront` you also see the wall below it, with windows.
function drawRoof(ink, look, x, y, w, h, hasFront) {
  const front = hasFront ? Math.min(18, Math.round(h * .55)) : 0, roof = h - front;
  if (hasFront) block(ink, 'rgb(21 15 38 / .55)', x, y + h, w, 4);
  block(ink, COLOURS.night, x, y, w, h);
  block(ink, look.roof, x + 1, y + 1, w - 2, roof - 2);
  for (let row = 0; row * 6 + 3 < roof; row++) {
    block(ink, look.roofDark, x + 1, y + row * 6 + 6, w - 2, 1);
    for (let tile = row % 2 * 4 + 4; tile < w - 1; tile += 8) block(ink, look.roofDark, x + tile, y + row * 6 + 1, 1, 5);
  }
  block(ink, look.roofLight, x + 1, y + 1, w - 2, 1);
  if (!front) { block(ink, COLOURS.night, x, y, 1, h); block(ink, COLOURS.night, x + w - 1, y, 1, h); return; }

  const top = y + roof;
  block(ink, look.roofLight, x + 1, top - 1, w - 2, 2);
  block(ink, look.brick, x + 1, top + 1, w - 2, front - 2);
  for (let row = 0; row * 4 + 1 < front - 2; row++) {
    block(ink, look.brickDark, x + 1, top + row * 4 + 4, w - 2, 1);
    for (let brick = row % 2 * 4 + 5; brick < w - 1; brick += 8) block(ink, look.brickDark, x + brick, top + row * 4 + 1, 1, 3);
  }
  if (front < 13) return;
  for (let left = 8; left + 12 < w; left += 20) {
    const isLit = speckle(x + left, y) > .4;
    block(ink, COLOURS.night, x + left, top + 3, 11, front - 7);
    block(ink, isLit ? COLOURS.window : '#3f4a86', x + left + 1, top + 4, 9, front - 9);
    block(ink, isLit ? '#fff0b0' : '#6474b8', x + left + 1, top + 4, 4, 2);
    block(ink, COLOURS.night, x + left + 5, top + 4, 1, front - 9);
  }
}

function drawLamp(ink, x, y) {
  block(ink, 'rgb(21 15 38 / .5)', x - 3, y + 1, 8, 2);
  block(ink, COLOURS.night, x - 1, y - 18, 3, 20);
  block(ink, COLOURS.kerb, x, y - 17, 1, 18);
  block(ink, COLOURS.night, x - 3, y - 25, 7, 8);
  block(ink, COLOURS.window, x - 2, y - 24, 5, 6);
  block(ink, '#fff6e0', x - 1, y - 23, 3, 3);
}

// The low things that stop you: cars, trees in a pot and crates
function drawThing(ink, thing) {
  const [x, y, w, h] = [thing.x, thing.y, thing.w, thing.h].map(size => Math.round(size * METRE));
  block(ink, 'rgb(21 15 38 / .5)', x + 1, y + h, w, 3);
  if (thing.kind === 'crate') {
    block(ink, COLOURS.night, x, y - 4, w, h + 4);
    block(ink, COLOURS.woodLight, x + 1, y - 3, w - 2, 6);         // the lid
    block(ink, COLOURS.wood, x + 1, y - 1, w - 2, 1);
    block(ink, COLOURS.wood, x + 1, y + 4, w - 2, h - 5);          // the front
    for (let plank = y + 8; plank < y + h - 1; plank += 5) block(ink, COLOURS.woodDark, x + 1, plank, w - 2, 1);
    for (const side of [x + 3, x + w - 6]) { block(ink, COLOURS.woodLight, side, y + 4, 3, h - 5); block(ink, COLOURS.woodDark, side + 1, y + 6, 1, 1); block(ink, COLOURS.woodDark, side + 1, y + h - 3, 1, 1); }
  } else if (thing.kind === 'pillar') {
    block(ink, COLOURS.night, x - 1, y - 14, w + 2, h + 14);
    block(ink, '#c9bfae', x, y - 13, w, h + 12);
    block(ink, '#efe6d2', x, y - 13, w, 4);
    block(ink, '#9c917f', x, y - 5, w, 1); block(ink, '#9c917f', x, y + 3, w, 1); block(ink, '#9c917f', x, y + 11, w, 1);
    block(ink, COLOURS.night, x + 3, y - 24, w - 6, 11);
    block(ink, COLOURS.damage, x + 4, y - 23, w - 8, 9); block(ink, '#fff6e0', x + 6, y - 20, w - 12, 5);
  } else if (thing.kind === 'tree') {
    block(ink, COLOURS.night, x + 2, y + 8, w - 4, h - 8);
    block(ink, COLOURS.brick, x + 3, y + 9, w - 6, h - 10);
    block(ink, '#b87a78', x + 3, y + 12, w - 6, 2);
    const middle = x + w / 2, top = y + 1;
    for (let row = -12; row <= 11; row++) {
      const half = Math.round(Math.sqrt(Math.max(0, 144 - row * row)) + speckle(row, x) * 1.6 - .5);
      if (half < 2) continue;
      block(ink, COLOURS.night, middle - half, top + row, half * 2, 1);
      for (let dot = -half + 1; dot < half - 1; dot++) {
        const light = (-row - dot) / 22 + speckle(dot >> 1, row >> 1) * .8;
        block(ink, light > .62 ? COLOURS.leafLight : light < .12 ? COLOURS.leafDark : COLOURS.leaf, middle + dot, top + row, 1, 1);
      }
    }
  } else {
    const [paint, light, dark] = CARS[thing.colour], glass = '#1d2448';
    for (const wheel of [9, h - 18]) block(ink, COLOURS.night, x - 2, y + wheel, w + 4, 10);
    block(ink, COLOURS.night, x + 2, y - 1, w - 4, h + 2); block(ink, COLOURS.night, x, y + 1, w, h - 2);
    block(ink, paint, x + 2, y, w - 4, h); block(ink, paint, x + 1, y + 2, w - 2, h - 4);
    block(ink, light, x + 3, y + 1, w - 6, 2); block(ink, light, x + 2, y + 4, 2, h - 14);
    block(ink, dark, x + 6, y + 6, w - 12, 1); block(ink, dark, x + 1, y + h - 7, w - 2, 5);
    block(ink, glass, x + 3, y + 17, w - 6, 9); block(ink, '#6474b8', x + 5, y + 18, 4, 2); block(ink, '#6474b8', x + 7, y + 20, 3, 1);
    block(ink, glass, x + 3, y + 28, 2, 18); block(ink, glass, x + w - 5, y + 28, 2, 18);
    block(ink, light, x + 6, y + 27, w - 12, 20); block(ink, paint, x + 7, y + 29, w - 13, 18);
    block(ink, glass, x + 4, y + 48, w - 8, 7);
    for (const side of [x + 2, x + w - 7]) { block(ink, '#fff0b0', side, y, 5, 2); block(ink, '#ff4d5e', side, y + h - 3, 5, 2); }
  }
}

/* ---------- Things that you can hit ---------- */

function drawTarget({ x: placeX, y: placeY, look, state, timer = 0 }, kind, isWhite) {
  const x = across(placeX), feet = down(placeY) + 6, paint = colour => (isWhite ? '#ffffff' : colour);
  const isLit = state === 'fuse' && Math.floor(timer * 12) % 2 === 0;
  pen.fillStyle = 'rgb(21 15 38 / .45)';
  pen.fillRect(x - 8, feet - 2, 17, 4);
  if (kind === 'stash') {
    // A green box with a white cross band
    block(pen, COLOURS.night, x - 9, feet - 15, 18, 16);
    block(pen, paint('#4fae83'), x - 8, feet - 14, 16, 5); block(pen, paint('#2f7a5e'), x - 8, feet - 8, 16, 8);
    block(pen, paint('#fff6e0'), x - 2, feet - 14, 4, 14); block(pen, paint('#fff6e0'), x - 8, feet - 6, 16, 2);
    block(pen, COLOURS.night, x - 8, feet - 9, 16, 1);
  }
  if (kind === 'barrel') {
    block(pen, COLOURS.night, x - 6, feet - 17, 12, 18); block(pen, COLOURS.night, x - 7, feet - 15, 14, 14);
    block(pen, paint(isLit ? '#ffc95e' : '#d42a48'), x - 6, feet - 15, 12, 14); block(pen, paint(isLit ? '#fff0b0' : '#f2697d'), x - 4, feet - 15, 2, 14);
    block(pen, paint('#8a1c33'), x - 5, feet - 16, 10, 2); block(pen, paint('#8a1c33'), x - 6, feet - 5, 12, 1);
    // A flame on a yellow label
    block(pen, paint('#ffc95e'), x - 3, feet - 12, 7, 6); block(pen, COLOURS.night, x, feet - 11, 1, 1); block(pen, COLOURS.night, x - 1, feet - 10, 3, 3);
    if (state === 'fuse') { block(pen, '#fff0b0', x - 1, feet - 21, 3, 4); block(pen, '#ff7a5c', x, feet - 23, 1, 3); }
  }
  if (kind === 'turret') {
    const way = { x: Math.cos(look), y: Math.sin(look) };
    block(pen, COLOURS.night, x - 7, feet - 5, 14, 6); block(pen, paint('#6b7290'), x - 6, feet - 4, 12, 4);
    block(pen, COLOURS.night, x - 3, feet - 10, 6, 6); block(pen, paint('#8c93ad'), x - 2, feet - 10, 4, 6);
    if (way.y < 0) pixelLine(x, feet - 13, x + way.x * 11, feet - 13 + way.y * 9, INKS.K, 3);
    block(pen, COLOURS.night, x - 7, feet - 18, 14, 10); block(pen, paint('#c9cede'), x - 6, feet - 17, 12, 4); block(pen, paint('#8c93ad'), x - 6, feet - 13, 12, 4);
    if (way.y >= 0) pixelLine(x - 1, feet - 13, x + way.x * 11 - 1, feet - 13 + way.y * 9, INKS.K, 3);
    block(pen, COLOURS.aim, x - 1, feet - 16, 2, 2);
  }
}

/* ---------- People ----------
   The letters in sprites.js show a person from the front, the back and the side. The left side is the right side in a mirror. */

function viewOf(look) {
  const x = Math.cos(look), y = Math.sin(look);
  return Math.abs(x) > Math.abs(y) ? { view: 'side', isMirrored: x < 0 } : { view: y > 0 ? 'front' : 'back', isMirrored: false };
}

// person: { x, y, look, walking }. x and y are the middle of the feet.
function drawPerson(person, kind, { isWhite = false, isWalking = false, strike = 0, aims = false, holds = null } = {}) {
  if (ENEMIES[kind]?.isStill) return drawTarget(person, kind, isWhite);
  const { view, isMirrored } = viewOf(person.look), x = across(person.x), feet = down(person.y) + 6;
  if (kind === 'collector') {
    pen.fillStyle = 'rgb(21 15 38 / .45)';
    pen.fillRect(x - 10, feet - 2, 20, 5);
    pen.save();
    pen.translate(x, 0);
    if (isMirrored) pen.scale(-1, 1);
    pen.drawImage(personSprite(kind, view, 0, isWhite), -12, feet - 23 - (isWalking ? Math.floor(person.walking * 2) % 2 : 0));
    pen.restore();
    return;
  }
  const frame = isWalking ? 1 + Math.floor(person.walking * 2.2) % 2 : 0;
  const way = { x: Math.cos(person.look), y: Math.sin(person.look) }, hand = { x: x + Math.round(way.x * 5), y: feet - 7 + Math.round(way.y * 3) };
  pen.fillStyle = 'rgb(21 15 38 / .45)';
  pen.fillRect(x - 6, feet - 2, 12, 4); pen.fillRect(x - 4, feet - 3, 8, 6);

  const drawHands = () => {
    if (kind === 'hero' && holds !== 'pistol') {
      if (holds === 'knife') pixelLine(hand.x + way.x * 2, hand.y + way.y * 2, hand.x + way.x * 6, hand.y + way.y * 5, INKS.W);
    } else if (kind === 'hero' || kind === 'gunman') {
      const long = aims || kind === 'hero' ? 6 : 3;
      pixelLine(hand.x, hand.y, hand.x + way.x * long, hand.y + way.y * long * .8, INKS.K, 2);
      if (kind === 'hero') pixelLine(hand.x + way.x * 3, hand.y + way.y * 2.4, hand.x + way.x * long, hand.y + way.y * long * .8, INKS.D);
    } else {
      // A stick, lifted before the blow
      const angle = person.look - 1.5 + strike * .2;
      const from = strike ? { x: hand.x, y: hand.y - 4 } : { x: x + (isMirrored ? 6 : -6), y: feet - 6 };
      const to = strike ? { x: from.x + Math.cos(angle) * 9, y: from.y + Math.sin(angle) * 9 } : { x: from.x, y: from.y - 8 };
      pixelLine(from.x, from.y, to.x, to.y, INKS.K, 3); pixelLine(from.x + 1, from.y + 1, to.x + 1, to.y + 1, INKS.N, 1);
    }
  };
  if (view === 'back') drawHands();            // then the hands are behind the body
  pen.save();
  pen.translate(x, 0);
  if (isMirrored) pen.scale(-1, 1);
  pen.drawImage(personSprite(kind, view, frame, isWhite), -8, feet - 19 - (frame === 1 ? 1 : 0));
  pen.restore();
  if (view !== 'back') drawHands();
}

// The white curve of the knife. It goes round while part goes from 1 to 0.
function drawSlash(hero, part) {
  const x = across(hero.x), y = down(hero.y) - 3;
  for (let dot = 0; dot < 12; dot++) {
    const angle = hero.look - 1 + dot / 6 + (1 - part) * .5;
    if (dot / 12 > 1.5 - part) continue;
    const size = dot > 2 && dot < 10 ? 2 : 1;
    block(pen, dot % 3 ? '#ffffff' : COLOURS.speed, x + Math.cos(angle) * 16, y + Math.sin(angle) * 14, size, size);
  }
}

// An arm or a leg that shoots out. part goes from 1 to 0.
function drawBlow(hero, id, part) {
  const isFoot = id === 'foot', far = Math.sin(part * Math.PI) * (isFoot ? 15 : 12), way = { x: Math.cos(hero.look), y: Math.sin(hero.look) };
  const x = across(hero.x) + way.x * 4, y = down(hero.y) - (isFoot ? 1 : 4), toX = x + way.x * far, toY = y + way.y * far * .85;
  pixelLine(x, y, toX, toY, INKS.K, 4);
  pixelLine(x + 1, y + 1, toX + 1, toY + 1, isFoot ? INKS.P : INKS.C, 2);
  const size = id === 'palm' ? 5 : 4;
  block(pen, INKS.K, toX - 1, toY - 1, size + 2, size + 2);
  block(pen, isFoot ? INKS.D : INKS.S, toX, toY, size, size);
}

// A notebook page with the picture of what it improves
function drawPage(page, x, y) {
  block(pen, COLOURS.night, x - 6, y - 6, 11, 12);
  block(pen, '#fff6e0', x - 5, y - 5, 9, 10);
  pen.drawImage(pictureSprite(page, { health: '#d42a48', damage: '#b86400', recovery: '#1d8a55', speed: '#1f62b0' }[page]), x - 4, y - 4);
}

// The bar, the dots for the strength and the page above an enemy
function drawAbove(enemy, showPage) {
  const x = across(enemy.x), y = down(enemy.y) - (isBoss(enemy) ? 24 : 18);
  if (enemy.health < enemy.maxHealth) {
    block(pen, COLOURS.night, x - 8, y, 16, 4);
    block(pen, COLOURS.health, x - 7, y + 1, Math.ceil(14 * Math.max(0, enemy.health / enemy.maxHealth)), 2);
  } else if (enemy.kind !== 'barrel') {
    const left = x - Math.round((enemy.strength + 1) * 1.5 + enemy.strength * .5);
    for (let dot = 0; dot <= enemy.strength; dot++) { block(pen, COLOURS.night, left + dot * 4 - 1, y, 4, 4); block(pen, '#fff6e0', left + dot * 4, y + 1, 2, 2); }
  }
  if (showPage && enemy.page) drawPage(enemy.page, x + 1, y - 7);
}

/* ---------- Things that last only a moment ----------
   screen.js turns the events of the fight into effects. `age` counts up to `last`, in seconds. */

let effects = [];
const addEffect = effect => effects.push({ age: 0, last: .5, ...effect });

function showEvent(event) {
  const { type, x, y } = event;
  if (type === 'hit') {
    event.enemy.flash = .1;
    addEffect({ kind: 'number', text: short(event.points), isWeak: event.isWeak, x: x + (Math.random() - .5) * .6, y: y - .9, last: .7 });
    addEffect({ kind: 'spark', x, y: y - .3, last: .15 });
  }
  if (type === 'spark') addEffect({ kind: 'spark', x, y, last: .12, isSmall: true });
  if (type === 'beaten') addEffect({ kind: 'body', person: event.kind, x, y, look: event.look, walking: 0, last: .7 });
  if (type === 'page') addEffect({ kind: 'page', page: event.page, x, y, last: .6 });
  if (type === 'strike') { camera.strike = 1; camera.blow = event.weapon; }
  if (type === 'slam') { addEffect({ kind: 'slam', x, y, reach: event.reach, last: .35 }); if (!isCalm()) camera.shake = 1; }
  if (type === 'blast') { addEffect({ kind: 'blast', x, y, reach: event.reach, last: .4 }); if (!isCalm()) camera.shake = 1; }
  if (type === 'noticed') addEffect({ kind: 'noticed', x, y: y - 2, last: .6 });
  if (type === 'caught' || type === 'pulled') addEffect({ kind: 'ring', x, y, last: .25 });
  if (type === 'hurt') { camera.hurt = 1; if (!isCalm()) camera.shake = 1; }
}

function drawEffect(effect, hero) {
  const part = effect.age / effect.last, x = across(effect.x), y = down(effect.y);
  if (effect.kind === 'body') {
    // Beaten enemies blink, and disappear in a small cloud
    if (part < .6) { if (Math.floor(effect.age * 16) % 2 === 0) drawPerson(effect, effect.person); return; }
    const far = 3 + (part - .6) * 20;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const size = part < .8 ? 5 : 3;
      block(pen, '#a79fc2', x + dx * far - size / 2, y - 4 + dy * far * .7 - size / 2, size, size);
      block(pen, '#fff6e0', x + dx * far - size / 2, y - 4 + dy * far * .7 - size / 2, size - 1, size - 2);
    }
  }
  if (effect.kind === 'spark') {
    const far = effect.isSmall ? 2 : 3 + Math.round(part * 3);
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) block(pen, '#fff0b0', x + dx * far, y + dy * far, effect.isSmall ? 1 : 2, effect.isSmall ? 1 : 2);
    block(pen, '#ffffff', x - 1, y - 1, 2, 2);
  }
  if (effect.kind === 'slam') for (let ring = 0; ring < 3; ring++) pixelCircle(x, y, effect.reach * METRE * (.4 + part * .6) - ring * 3, ring ? '#a79fc2' : '#fff0b0', turn => Math.floor(turn * 40) % 3 > 1);
  if (effect.kind === 'blast') {
    // Rough blocks that fly apart, first white and then red
    for (let piece = 0; piece < 22; piece++) {
      const angle = piece * 2.4, far = effect.reach * METRE * Math.sqrt((piece + 1) / 22) * (.3 + part * .7), size = Math.max(1, Math.round((1 - part) * (6 + piece % 4)));
      block(pen, ['#ffffff', '#fff0b0', '#ffc95e', '#ff7a5c'][Math.min(3, Math.floor(part * 3) + piece % 2)], x + Math.cos(angle) * far - size / 2, y - 3 + Math.sin(angle) * far * .85 - size / 2, size, size);
    }
    pixelCircle(x, y, effect.reach * METRE * (.5 + part * .5), '#fff0b0', turn => Math.floor(turn * 40) % 3 > 1);
  }
  if (effect.kind === 'ring') pixelCircle(x, y - 3, 6 + part * 9, COLOURS.wire, turn => Math.floor(turn * 16) % 2);
  if (effect.kind === 'page') {
    const way = part * part;                   // flies to the hero, faster and faster
    drawPage(effect.page, across(effect.x + (hero.x - effect.x) * way), down(effect.y + (hero.y - effect.y) * way) - Math.round(Math.sin(part * Math.PI) * 6) - 4);
  }
  if (effect.kind === 'number') pixelNumber(effect.text, x, y - part * 12, effect.isWeak ? COLOURS.damage : '#ffffff');
  if (effect.kind === 'noticed') { block(pen, COLOURS.night, x - 2, y - 6, 5, 13); block(pen, COLOURS.aim, x - 1, y - 5, 3, 7); block(pen, COLOURS.aim, x - 1, y + 3, 3, 3); }
}

// An arrow at the edge of the screen, to somebody who is further away. Only when nobody stands between the numbers at
// the top and the buttons below.
function drawArrow(goal, visible, clock) {
  const { width, height } = canvas, top = 118 / camera.zoom, bottom = height - 130 / camera.zoom;
  const isInView = place => isClear(world.hero, place, wallsFor(world, place)) && across(place.x) > 0 && across(place.x) < width && down(place.y) > top && down(place.y) < bottom;
  if (!goal || isInView(goal) || visible.some(isInView)) return;
  const corner = nextCorner(world, goal), x = across(corner.x), y = down(corner.y);       // around the houses, not through them
  const middle = { x: across(world.hero.x), y: down(world.hero.y) }, way = direction(middle, { x, y });
  // As far as fits
  const far = Math.min(way.x ? ((way.x > 0 ? width - 12 : 12) - middle.x) / way.x : Infinity, way.y ? ((way.y > 0 ? bottom : top) - middle.y) / way.y : Infinity);
  const bounce = Math.floor(clock / 300) % 2 * 2, tipX = middle.x + way.x * (far - bounce), tipY = middle.y + way.y * (far - bounce);
  for (const [ink, more] of [[COLOURS.night, 2], [COLOURS.damage, 0]]) for (let step = 0; step < 8; step++) {
    const half = step * .75 + more / 2;
    pixelLine(tipX - way.x * step - way.y * half, tipY - way.y * step + way.x * half, tipX - way.x * step + way.y * half, tipY - way.y * step - way.x * half, ink, 1 + more);
  }
}

/* ---------- One frame ---------- */

// Keeps the hero near the middle of the free part of the screen, and shows no more than the street
function moveCamera(time, isNew) {
  const { hero, map } = world, wide = canvas.width / METRE, high = canvas.height / METRE;
  const inside = (low, value, most) => (low > most ? (low + most) / 2 : Math.max(low, Math.min(most, value)));
  const x = inside(wide / 2 - 1, hero.x, map.width + 1 - wide / 2), y = inside(high / 2 - 3.6, hero.y - 1.2, map.height + 2.8 - high / 2);
  const part = isNew ? 1 : 1 - Math.exp(-time * 9);
  camera.x += (x - camera.x) * part;
  camera.y += (y - camera.y) * part;
  camera.shake = Math.max(0, camera.shake - time * 5);
  const shake = Math.round(Math.sin(performance.now() / 14) * camera.shake * 2);
  camera.left = Math.round((camera.x - wide / 2) * METRE) + shake;
  camera.top = Math.round((camera.y - high / 2) * METRE);
}

// time: since the last frame. aim: the arrow of the wire button, or null. stick: the thumb, or null.
function drawStreet(time, { aim = null, stick = null, isNew = false } = {}) {
  resizeCanvas();
  makeGround(world.map);
  if (isNew) { effects = []; camera.hurt = camera.shake = camera.strike = 0; }
  moveCamera(time, isNew);
  const { hero, wire } = world, { width, height } = canvas, clock = performance.now();
  block(pen, COLOURS.night, 0, 0, width, height);
  pen.drawImage(ground, -SIDE * METRE - camera.left, -SIDE * METRE - camera.top);
  const isVisible = ({ x, y }) => across(x) > -20 && across(x) < width + 20 && down(y) > -20 && down(y) < height + 34;

  const heroX = across(hero.x), heroY = down(hero.y) - 3;
  // How far the wire reaches, only while aiming
  if (aim) pixelLine(heroX, heroY, heroX + aim.x * WIRE.range * METRE, heroY + aim.y * WIRE.range * METRE, COLOURS.wire, 2, step => step < 10 || step % 8 > 3);
  // The enemy that a tap on the button would pull
  const target = !aim && !world.noWire && wire.state === 'ready' && !wire.wait ? wireTarget(world) : null;
  const visible = world.enemies.filter(enemy => !enemy.beaten && isVisible(enemy));

  for (const enemy of visible) {
    if (enemy.state === 'aim') {
      const x = across(enemy.x), y = down(enemy.y) - 2, isClose = enemy.timer < .2;
      pixelLine(x, y, x + Math.cos(enemy.look) * 150, y + Math.sin(enemy.look) * 150, COLOURS.aim, isClose ? 2 : isBoss(enemy) ? 3 : 1, step => !isClose && step % 6 > 2);
    }
    if (enemy.state === 'strike') {
      const { windUp } = ENEMIES[enemy.kind];
      pixelCircle(across(enemy.x), down(enemy.y), 11, COLOURS.aim, turn => turn > 1 - enemy.timer / windUp);
    }
    if (enemy.state === 'fuse') {
      const { blast, fuse } = ENEMIES.barrel, x = across(enemy.x), y = down(enemy.y);
      pixelCircle(x, y, blast * METRE, COLOURS.aim);
      pixelCircle(x, y, blast * METRE * (1 - Math.max(0, enemy.timer) / fuse), '#ff9aa4');
    }
    // The ground where the boss is about to hit. The inner circle grows until it is as large as the outer one.
    if (enemy.state === 'slam') {
      const { windUp, reach } = ENEMIES[enemy.kind], x = across(enemy.x), y = down(enemy.y);
      pixelCircle(x, y, reach * METRE, COLOURS.aim);
      pixelCircle(x, y, reach * METRE - 1, COLOURS.aim);
      pixelCircle(x, y, reach * METRE * (1 - Math.max(0, enemy.timer) / windUp), '#ff9aa4');
    }
    if (enemy === target) pixelCircle(across(enemy.x), down(enemy.y), 12, COLOURS.wire, turn => Math.floor(turn * 16 + clock / 160) % 2);
  }

  const post = !aim && !target && !world.noWire && wire.state === 'ready' && !wire.wait ? wirePost(world) : null;
  if (post) pixelCircle(across(post.x), down(post.y), 10, COLOURS.wire, turn => Math.floor(turn * 16 + clock / 160) % 2);

  // Who stands lower on the screen is closer to you, so is drawn later
  camera.strike = Math.max(0, camera.strike - time * 6);
  hero.wasAt ??= hero.walking;
  const isDown = hero.health <= 0, walks = person => { const moved = person.walking !== person.wasAt; person.wasAt = person.walking; return moved; };
  const people = visible.map(enemy => ({ y: enemy.y, draw: () => {
    enemy.flash = Math.max(0, (enemy.flash ?? 0) - time);
    // Somebody new blinks for a moment
    if (enemy.appeared && world.time - enemy.appeared < .6 && Math.floor(world.time * 16) % 2) return;
    drawPerson(enemy, enemy.kind, { isWhite: enemy.flash > 0, isWalking: walks(enemy), aims: enemy.state === 'aim',
      strike: enemy.state === 'strike' ? 1 - enemy.timer / ENEMIES[enemy.kind].windUp + .01 : 0 });
    if (enemy.dizzy > 0) for (let star = 0; star < 3; star++) {
      const angle = clock / 200 + star * 2.1;
      block(pen, COLOURS.damage, across(enemy.x) + Math.cos(angle) * 8 - 1, down(enemy.y) - (isBoss(enemy) ? 20 : 14) + Math.sin(angle) * 3, 2, 2);
    }
  } }));
  people.push({ y: hero.y, draw: () => {
    if (isDown && Math.floor(clock / 70) % 2) return;
    const holds = ['pistol', 'knife'].find(id => hero.weapons.some(carried => carried.id === id));
    drawPerson(hero, 'hero', { isWhite: camera.hurt > .7, isWalking: walks(hero), holds });
    if (camera.strike > 0) {
      if (['knife', 'legKick'].includes(camera.blow)) drawSlash(hero, camera.strike);
      else drawBlow(hero, camera.blow, camera.strike);
    }
  } });
  if (!world.noChests) for (const chest of world.map.chests) people.push({ y: chest.y + chest.h, draw: () => drawChest(chest, world.opened.has(chest.id)) });
  for (const effect of effects) {
    effect.age += time;
    if (effect.kind === 'body') people.push({ y: effect.y, draw: () => drawEffect(effect, hero) });
  }
  people.sort((a, b) => a.y - b.y).forEach(person => person.draw());

  if (wire.state !== 'ready') {
    const end = wire.state === 'pull' ? wire.target : wire.state === 'swing' ? wire.post : wire, x = across(end.x), y = down(end.y) - 4;
    pixelLine(heroX, heroY + 1, x, y + 1, COLOURS.night);
    pixelLine(heroX, heroY, x, y, COLOURS.wire);
    block(pen, COLOURS.night, x - 2, y - 2, 5, 5); block(pen, COLOURS.wire, x - 1, y - 1, 3, 3);
  }
  for (const enemy of visible) drawAbove(enemy, !world.fixed);
  for (const { x, y, way, carried } of world.bullets) {
    const toX = across(x), toY = down(y) - 4;
    if (carried) pixelLine(toX - way.x * 5, toY - way.y * 5, toX, toY, '#fff0b0', 2);
    else { block(pen, COLOURS.night, toX - 3, toY - 3, 6, 6); block(pen, '#ff7a5c', toX - 2, toY - 2, 4, 4); block(pen, '#fff0b0', toX - 1, toY - 1, 2, 2); }
  }
  for (const effect of effects) if (effect.kind !== 'body') drawEffect(effect, hero);
  effects = effects.filter(({ age, last }) => age < last);

  camera.hurt = Math.max(0, camera.hurt - time * 3);
  // A red edge when you are hit, and one that blinks while you are weak
  const isWeak = !isDown && hero.health < maxHealth(hero) * .3 && (isCalm() || Math.floor(clock / 400) % 2);
  if (camera.hurt > .2 || isWeak) {
    pen.fillStyle = COLOURS.aim;
    for (let step = 0; step < Math.max(width, height); step += 2) for (let edge = 0; edge < 3; edge++) {
      const shift = step + edge % 2;
      pen.fillRect(shift, edge, 1, 1); pen.fillRect(shift, height - 1 - edge, 1, 1);
      pen.fillRect(edge, shift, 1, 1); pen.fillRect(width - 1 - edge, shift, 1, 1);
    }
  }
  if (!isDown && world.auto === null && !aim) drawArrow(nextGoal(world), visible, clock);
  if (stick?.way.x || stick?.way.y) {
    const x = stick.x / camera.zoom, y = stick.y / camera.zoom, radius = STICK / camera.zoom;
    pixelCircle(x, y, radius, '#c9cede', turn => Math.floor(turn * 32) % 2);
    const knob = { x: x + stick.way.x * radius, y: y + stick.way.y * radius };
    pen.fillStyle = 'rgb(255 246 224 / .55)';
    pen.fillRect(Math.round(knob.x) - 5, Math.round(knob.y) - 7, 10, 14); pen.fillRect(Math.round(knob.x) - 7, Math.round(knob.y) - 5, 14, 10);
  }
}

/* ---------- The picture of the start screen ----------
   A piece of the same street, with the same people. */

function drawPicture(sheet) {
  const streetPen = pen, streetCamera = { ...camera };
  pen = sheet.getContext('2d', { alpha: false });
  makeGround(readyMap(OLD_TOWN));
  Object.assign(camera, { left: Math.round(12.8 * METRE), top: 59 * METRE });
  block(pen, COLOURS.night, 0, 0, sheet.width, sheet.height);
  pen.drawImage(ground, -SIDE * METRE - camera.left, -SIDE * METRE - camera.top);
  const hero = { x: 16, y: 63.3, look: -.6, walking: 0 }, gunman = { x: 18.6, y: 61.2, look: 2.5, walking: 0 };
  drawPerson(gunman, 'gunman', { aims: true });
  drawAbove({ ...gunman, kind: 'gunman', health: 1, maxHealth: 1, strength: 0, page: 'damage' }, true);
  const from = { x: across(hero.x) + 5, y: down(hero.y) - 4 }, to = { x: across(gunman.x) - 3, y: down(gunman.y) - 3 };
  pixelLine(from.x, from.y + 1, to.x, to.y + 1, COLOURS.night);
  pixelLine(from.x, from.y, to.x, to.y, COLOURS.wire);
  block(pen, COLOURS.night, to.x - 2, to.y - 2, 5, 5); block(pen, COLOURS.wire, to.x - 1, to.y - 1, 3, 3);
  drawPerson(hero, 'hero', { holds: 'pistol' });
  pen = streetPen;
  Object.assign(camera, streetCamera);
}
