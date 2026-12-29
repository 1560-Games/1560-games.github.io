/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)
  blocks.js: the building blocks of the drawings: trees, houses, boats, flowers, birds, fruit and so on.
  Every block draws itself around (0, 0) with the pen it gets. Things that stand on the ground have (0, 0) in the
  middle of their foot, and flowers in their heart. scenes.js puts them in their place, bigger or smaller.
  pen.detail is 0, 1 or 2: with large areas a block has fewer parts, with small areas more.
*/

/* ---------- Trees and plants ---------- */

const TREES = {
  round(pen, { leaf, light, trunk }) {
    pen.fill(trunk, [[-4, 2], [-3, -34], [4, -34], [5, 2]]);
    const crown = pen.fill(leaf, bumpy(0, -58, 29, 31, 9));
    pen.fillOn([crown], light, bumpy(-8, -68, 17, 17, 6));
    if (pen.detail) pen.ink(1, flow([[6, -44], [12, -40], [17, -45]], false), flow([[2, -52], [8, -49], [13, -53]], false));
  },
  poplar(pen, { leaf, light, trunk }) {
    pen.fill(trunk, rectangle(-3, -18, 6, 20));
    const crown = pen.fill(leaf, flow([[0, -112], [11, -78], [13, -42], [7, -14], [-7, -14], [-13, -42], [-11, -78]]));
    if (pen.detail) pen.fillOn([crown], light, flow([[-2, -116], [2, -78], [-1, -40], [-4, -12], [-20, -14], [-20, -80]]));
  },
  fir(pen, { fir, firLight, trunk, snow }) {
    pen.fill(trunk, rectangle(-4, -14, 8, 16));
    for (const [top, foot, half, colour] of [[-58, -10, 27, fir], [-82, -34, 22, firLight], [-104, -60, 16, fir]]) {
      pen.fill(colour, [[0, top], [half, foot], [half * .4, foot + 4], [-half * .4, foot + 4], [-half, foot]]);
      if (snow) pen.fill(snow, [[0, top - 1], [half * .55, top + (foot - top) * .5], [half * .2, top + (foot - top) * .42], [0, top + (foot - top) * .6], [-half * .22, top + (foot - top) * .42], [-half * .55, top + (foot - top) * .5]]);
    }
  },
  blossom(pen, { blossom, blossomLight, trunk }) {
    pen.fill(trunk, thick(flow([[0, 3], [-2, -20], [3, -40]], false), 9, 5), thick([[0, -26], [-16, -46]], 5, 3), thick([[1, -30], [18, -48]], 5, 3));
    const crown = pen.fill(blossom, bumpy(-15, -56, 21, 18, 7), bumpy(16, -58, 21, 19, 7), bumpy(0, -74, 23, 20, 8));
    pen.fillOn([crown], blossomLight, bumpy(-9, -72, 18, 15, 6));
    if (pen.detail > 1) pen.fillOn([crown], blossomLight, bumpy(19, -55, 10, 9, 5));
  }
};

function bush(pen, colour, light) {
  const whole = pen.fill(colour, bumpy(-14, -10, 17, 14, 7), bumpy(13, -9, 18, 13, 7), bumpy(0, -17, 18, 15, 7));
  if (light && pen.detail) pen.fillOn([whole], light, bumpy(-6, -20, 13, 9, 6));
}

// A leaf from one point to another
function leaf(pen, [x, y], [toX, toY], width, colour, light) {
  const dx = toX - x, dy = toY - y, length = Math.hypot(dx, dy), nx = -dy / length * width / 2, ny = dx / length * width / 2;
  const on = (part, side) => [x + dx * part + nx * side, y + dy * part + ny * side];
  const whole = pen.fill(colour, flow([on(0, 0), on(.25, .8), on(.55, 1), on(.85, .45), on(1, 0), on(.85, -.45), on(.55, -1), on(.25, -.8)]));
  if (light && pen.detail > 1) pen.fillOn([whole], light, [on(-.1, 0), on(1.1, 0), on(1.1, 2), on(-.1, 2)]);
  pen.ink(1, [on(.04, 0), on(.9, 0)]);
}

/* ---------- Flowers ---------- */

const FLOWERS = {
  daisy(pen, [petal, light, heart]) {
    const count = [8, 10, 12][pen.detail];
    const one = i => { const a = (i + .5) / count * 2 * Math.PI; return ellipse(Math.cos(a) * 19, Math.sin(a) * 19, 12.5, 6.6 * 9 / count + 1, a); };
    const even = Array.from({ length: count }, (_, i) => i);
    pen.fill(petal, ellipse(0, 0, 14), ...even.map(one));
    if (pen.detail > 1) for (const i of even) if (i % 2) pen.fill(light, one(i));
    pen.ink(.9, ...even.map(i => { const a = i / count * 2 * Math.PI; return [[Math.cos(a) * 9, Math.sin(a) * 9], [Math.cos(a) * 21, Math.sin(a) * 21]]; }));
    pen.fill(heart, ellipse(0, 0, 9.5));
  },
  sunflower(pen, [petal, light, heart]) {
    const count = [10, 12, 14][pen.detail];
    const one = (i, out) => { const a = i / count * 2 * Math.PI, w = 3.3 / count;
      const on = (part, r) => [Math.cos(a + part) * r, Math.sin(a + part) * r]; return flow([on(-w * .7, 10), on(-w, 22), on(0, out), on(w, 22), on(w * .7, 10)]); };
    const all = Array.from({ length: count }, (_, i) => i);
    pen.fill(petal, ellipse(0, 0, 15), ...all.map(i => one(i + .5, 36)));
    if (pen.detail > 1) for (const i of all) pen.fill(light, one(i, 33));
    else pen.fill(light, ...all.map(i => one(i, 31)));
    const middle = pen.fill(heart, ellipse(0, 0, 14));
    pen.ink(1, ellipse(0, 0, 8.5));
    pen.ink(1, ellipse(0, 0, 4));
    return middle;
  },
  rose(pen, [petal, light, heart]) {
    pen.fill(petal, bumpy(0, 0, 27, 26, 5, .4));
    pen.fill(light, bumpy(0, -1, 19, 18, 4, 1));
    pen.fill(heart, bumpy(0, -1, 10.5, 10, 3, .3));
    const spiral = Array.from({ length: 26 }, (_, i) => { const a = i * .42, r = 1 + i * .32; return [Math.cos(a) * r, Math.sin(a) * r - 1]; });
    pen.ink(1, spiral);
    pen.ink(1, flow([[-18, 12], [-6, 19], [9, 16]], false), flow([[15, -14], [20, -2], [15, 10]], false));
  },
  poppy(pen, [petal, light, heart]) {
    pen.fill(petal, ellipse(-13, 1, 16, 15, .3), ellipse(13, 1, 16, 15, -.3));
    pen.fill(light, ellipse(0, -9, 19, 13));
    pen.fill(petal, ellipse(0, 11, 18, 12));
    pen.fill(heart, ellipse(0, 1, 7.5));
    pen.ink(1, [[-16, 0], [-9, 1]], [[9, 1], [16, 0]], [[0, 11], [0, 17]], [[-6, 9], [-9, 15]], [[6, 9], [9, 15]]);
  },
  tulip(pen, [petal, light, heart]) {
    pen.fill(heart, flow([[0, -34], [9, -20], [6, 8], [-6, 8], [-9, -20]]));
    pen.fill(petal, flow([[-17, -31], [-5, -14], [2, 14], [-10, 13], [-18, -2]]));
    pen.fill(petal, flow([[17, -31], [18, -2], [10, 13], [-2, 14], [5, -14]]));
    pen.fill(light, flow([[0, -22], [9, -6], [7, 12], [0, 17], [-7, 12], [-9, -6]]));
    pen.ink(1, [[0, -10], [0, 10]]);
  },
  bell(pen, [petal, light, heart]) {                       // a small round flower that fills gaps
    pen.fill(petal, ...[0, 1, 2, 3, 4].map(i => { const a = (i / 5 - .25) * 2 * Math.PI; return ellipse(Math.cos(a) * 9, Math.sin(a) * 9, 8.5); }));
    pen.fill(heart, ellipse(0, 0, 5.5));
  }
};

const FLOWER_COLOURS = {
  daisy: [['#ffffff', '#dfe6f2', '#f2b632'], ['#f7b3c6', '#e8849f', '#f5d04c'], ['#f59a4a', '#f7bd6d', '#7a4322'], ['#b49be0', '#8f73c9', '#f5d04c']],
  sunflower: [['#e29a1f', '#f8c93a', '#6b3f1f']],
  rose: [['#b52a3f', '#d9485a', '#8c1b30'], ['#e88ba0', '#f6b6c2', '#cf6480'], ['#f1c45c', '#f9df95', '#d99d33'], ['#f4e6d4', '#fdf7ee', '#e5c9a6']],
  poppy: [['#d8412f', '#ee6a4c', '#33262b'], ['#ee8540', '#f7ab63', '#4a2c26']],
  tulip: [['#d23c4b', '#e9626a', '#a82a3d'], ['#eeb52f', '#f8d35f', '#cf8a20'], ['#8d5cb5', '#ad82cf', '#6b4094'], ['#ee8ba6', '#f8b4c5', '#d6617f']],
  bell: [['#5d7fc9', '#5d7fc9', '#f5d873'], ['#ffffff', '#ffffff', '#f2b632'], ['#c86aa8', '#c86aa8', '#f8dd85']]
};

/* ---------- Buildings ---------- */

function windowPane(pen, x, y, width, height, glass, frame) {
  if (pen.detail && frame) pen.fill(frame, rectangle(x - 1.8, y - 1.8, width + 3.6, height + 3.6));
  pen.fill(glass, rectangle(x, y, width, height));
  pen.ink(1.2, [[x + width / 2, y], [x + width / 2, y + height]], [[x, y + height * .45], [x + width, y + height * .45]]);
}

const archedDoor = (x, width, height) => [[x - width / 2, 0], [x - width / 2, -height + width / 2],
  ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 + i / 8); return [x + Math.cos(a) * width / 2, -height + width / 2 + Math.sin(a) * width / 2]; }), [x + width / 2, 0]];

// A long low farmhouse
function farmhouse(pen, { wall, roof, door, glass, shutter, chimney, snow }) {
  pen.fill(chimney, rectangle(26, -76, 12, 24));
  pen.fill(wall, rectangle(-52, -36, 104, 36));
  const top = pen.fill(snow ?? roof, [[-59, -34], [-42, -68], [42, -68], [59, -34]]);
  if (!snow) pen.ink(.9, [[-50, -45], [50, -45]], [[-45, -56], [45, -56]]);
  else pen.fillOn([top], roof, [[-59, -34], [-55, -42], [-30, -39], [0, -43], [30, -39], [55, -42], [59, -34]]);
  pen.fill(door, rectangle(-7, -27, 15, 27));
  pen.ink(1, [[.5, -27], [.5, 0]]);
  for (const x of [-38, 24]) {
    pen.fill(shutter, rectangle(x - 7, -27, 6.5, 16), rectangle(x + 14.5, -27, 6.5, 16));
    windowPane(pen, x, -27, 14, 16, glass);
  }
}

// A town house with a stepped gable, as in Flemish towns
function gableHouse(pen, { wall, trim, door, glass, roof }, width, height, rows) {
  const half = width / 2, steps = 4, rise = width * .17, run = half * .8 / steps;
  const left = [], right = [];
  for (let step = 0; step < steps; step++) {
    left.push([-half + step * run, -height - step * rise], [-half + (step + 1) * run, -height - step * rise]);
    right.unshift([half - (step + 1) * run, -height - step * rise], [half - step * run, -height - step * rise]);
  }
  const top = -height - steps * rise;
  pen.fill(wall, [[-half, 0], ...left, [-half + steps * run, top], [half - steps * run, top], ...right, [half, 0]]);
  if (pen.detail) pen.fill(trim, rectangle(-half, -height + 1, width, 4));
  const glassHeight = height / (rows + 1) * .58, glassWidth = width * .23;
  for (let row = 0; row < rows; row++) {
    const y = -height + 11 + row * (height - 34) / rows;
    for (const x of [-half * .52, half * .52]) windowPane(pen, x - glassWidth / 2, y, glassWidth, glassHeight, glass, trim);
  }
  pen.fill(glass, ellipse(0, -height - rise * 1.6, width * .1));
  pen.fill(door, archedDoor(-half * .45, width * .3, 27));
  windowPane(pen, half * .12, -23, width * .32, 15, glass, trim);
}

function church(pen, { wall, wallDark, roof, door, glass }) {
  pen.fill(wall, rectangle(-6, -44, 74, 44));
  pen.fill(roof, [[-10, -42], [4, -74], [62, -74], [73, -42]]);
  for (const x of [14, 34, 54]) pen.fill(glass, archedDoor(x, 9, 32).map(([px, py]) => [px, py - 7]));
  pen.fill(wallDark, rectangle(-32, -96, 32, 96));
  pen.fill(roof, [[-37, -94], [-16, -168], [5, -94]]);
  pen.ink(1.6, [[-16, -168], [-16, -182]], [[-21, -177], [-11, -177]]);
  pen.fill(glass, ellipse(-16, -78, 8));
  pen.ink(1.2, [[-16, -78], [-16, -84]], [[-16, -78], [-12, -76]]);
  pen.fill(door, archedDoor(-16, 15, 28));
}

function windmill(pen, { wall, cap, sail, door, glass, wood }, turn) {
  pen.fill(wall, [[-27, 0], [-17, -92], [17, -92], [27, 0]]);
  pen.fill(cap, flow([[-20, -91], [-17, -106], [0, -116], [17, -106], [20, -91], [0, -89]]));
  pen.fill(door, archedDoor(0, 16, 27));
  windowPane(pen, -5.5, -50, 11, 13, glass);
  if (pen.detail) { pen.fill(wood, rectangle(-34, -34, 68, 5)); pen.ink(1, [[-34, -43], [34, -43]], ...[-32, -20, 20, 32].map(x => [[x, -43], [x, -34]])); }
  for (let i = 0; i < 4; i++) {
    const arm = pen.at(0, -98, 1, { turn: turn + i * Math.PI / 2 });
    arm.fill(wood, rectangle(0, -2, 78, 4));
    arm.fill(sail, rectangle(16, 2, 61, 15));
    arm.ink(1, [[16, 9.5], [77, 9.5]], ...[28, 40, 53, 65].map(x => [[x, 2], [x, 17]]));
  }
  pen.fill(wood, ellipse(0, -98, 5.5));
}

function lighthouse(pen, { white, red, glass, light, door }) {
  const half = part => 21 - 8 * part;                       // the tower becomes narrower towards the top
  for (let i = 0; i < 5; i++) {
    const low = i / 5, high = (i + 1) / 5;
    pen.fill(i % 2 ? red : white, [[-half(low), -120 * low], [half(low), -120 * low], [half(high), -120 * high], [-half(high), -120 * high]]);
  }
  pen.fill(red, rectangle(-19, -126, 38, 7));
  pen.fill(light, rectangle(-10, -146, 20, 20));
  pen.ink(1.2, [[0, -146], [0, -126]]);
  pen.fill(red, flow([[-14, -145], [0, -162], [14, -145]], false));
  pen.fill(door, archedDoor(0, 14, 23));
  pen.fill(glass, ellipse(0, -60, 5));
}

/* ---------- Boats and balloons ---------- */

function sailingBoat(pen, { hull, stripe, sail, jib, flag }) {
  pen.ink(2.4, [[0, -8], [0, -98]]);
  pen.fill(sail, flow([[4, -94], [26, -54], [42, -16], [4, -14]], false));
  pen.fill(jib, flow([[-4, -86], [-22, -48], [-35, -14], [-4, -14]], false));
  if (pen.detail) pen.ink(.9, [[4, -66], [21, -62]], [[4, -40], [33, -36]]);
  pen.fill(flag, [[0, -99], [18, -93], [0, -87]]);
  const body = pen.fill(hull, flow([[-46, -10], [48, -12], [36, 10], [-32, 10]].flatMap((point, i, all) => [point, point, [(point[0] * 2 + all[(i + 1) % 4][0]) / 3, (point[1] * 2 + all[(i + 1) % 4][1]) / 3]])));
  pen.fillOn([body], stripe, rectangle(-60, -5, 120, 6));
}

function fishingBoat(pen, { hull, stripe, cabin, roof, glass, flag }) {
  pen.ink(2.2, [[-20, -20], [-20, -82]], [[-20, -78], [36, -26]], [[-20, -78], [-52, -18]]);
  pen.fill(flag, [[-20, -82], [-38, -76], [-20, -70]]);
  pen.fill(cabin, rectangle(-14, -48, 36, 32));
  pen.fill(roof, rectangle(-19, -54, 46, 8));
  windowPane(pen, -8, -41, 10, 11, glass);
  windowPane(pen, 7, -41, 10, 11, glass);
  const body = pen.fill(hull, [[-56, -24], [-50, -18], [44, -18], [62, -32], [46, 12], [-44, 12]]);
  pen.fillOn([body], stripe, rectangle(-70, -10, 140, 6));
}

function balloon(pen, colours, basket) {
  const edge = Array.from({ length: 25 }, (_, i) => {       // half the width of the balloon, from top to bottom
    const a = i / 24 * Math.PI * .84;
    return [Math.sin(a) * 40 * (a > 1.6 ? 1 - (a - 1.6) * .17 : 1), -78 - Math.cos(a) * 44];
  });
  const gores = pen.detail ? 7 : 5;
  const at = part => Math.sin((part - .5) * Math.PI);       // the bands seem narrower at the sides
  for (let i = 0; i < gores; i++) {
    const left = at(i / gores), right = at((i + 1) / gores);
    pen.fill(colours[i % colours.length], [...edge.map(([w, y]) => [w * left, y]), ...edge.map(([w, y]) => [w * right, y]).reverse()]);
  }
  pen.ink(1, [[-13, -40], [-7, -17]], [[13, -40], [7, -17]], [[0, -39], [0, -17]]);
  pen.fill(basket, [[-9, -17], [9, -17], [7, -2], [-7, -2]]);
  pen.ink(.9, [[-8.5, -12], [8.5, -12]], [[-8, -7], [8, -7]]);
}

function cloud(pen, colour, wide) {
  pen.fill(colour, ellipse(-wide * .3, -4, wide * .24, 9), ellipse(0, -9, wide * .26, 14), ellipse(wide * .28, -5, wide * .25, 10), ellipse(0, 0, wide * .5, 7));
}

const farBird = (x, y, size) => [flow([[x - size, y - size * .3], [x - size * .45, y - size * .55], [x, y]], false), flow([[x, y], [x + size * .45, y - size * .55], [x + size, y - size * .3]], false)];

/* ---------- Animals ---------- */

// [body, breast, cap, cheek, wing, stripe on the wing, tail, beak]
const BIRDS = {
  robin: ['#8b6b4a', '#e0672f', '#7a5c3e', '#e0672f', '#6d5137', '#a5855f', '#6d5137', '#3d342e'],
  greatTit: ['#f0cf4b', '#f7e07d', '#26303f', '#ffffff', '#6f8d6b', '#e9eef0', '#4f6e8c', '#26303f'],
  blueTit: ['#f4dc62', '#f9ea9b', '#3f7fc4', '#ffffff', '#4f8fd0', '#e8f0f6', '#3a6fb0', '#2f3844'],
  bullfinch: ['#e4785f', '#ef957c', '#272a33', '#e4785f', '#7f8a99', '#eceef0', '#272a33', '#272a33'],
  goldfinch: ['#c9a171', '#f2e6d3', '#c93a34', '#fbf5ea', '#2c2a2c', '#f2c230', '#2c2a2c', '#e8d3b5'],
  kingfisher: ['#ec8f3d', '#f4ab62', '#1f8aa6', '#fbf3e4', '#25a0b8', '#7fd0d8', '#1b6f93', '#33363c']
};

// A songbird that looks to the right, with its feet at (0, 0)
function songbird(pen, kind) {
  const [body, breast, cap, cheek, wing, stripe, tail, beak] = BIRDS[kind];
  const longBeak = kind === 'kingfisher';
  pen.ink(2, [[-2, -10], [-3, 1]], [[7, -11], [7, 1]]);
  pen.fill(tail, [[-24, -28], longBeak ? [-46, -8] : [-68, -8], longBeak ? [-40, -1] : [-61, 1], [-16, -14]]);
  pen.fill(beak, longBeak ? [[38, -68], [74, -60], [38, -56]] : [[39, -66], [54, -59], [38, -54]]);
  const all = pen.fill(body, flow([[-30, -24], [-17, -42], [2, -56], [12, -70], [26, -78], [39, -70], [42, -56], [38, -34], [24, -15], [2, -8], [-18, -13]]));
  pen.fillOn([all], breast, ellipse(33, -28, 17, 27, .35));
  const hood = pen.fillOn([all], cap, ellipse(25, -76, 22, 14, .05));
  if (cheek !== body) pen.fillOn([all], cheek, ellipse(29, -56, 10, 8));
  const side = pen.fill(wing, flow([[-40, -18], [-20, -38], [0, -48], [15, -42], [14, -28], [-4, -19]]));
  pen.fillOn([side], stripe, flow([[-14, -20], [4, -36], [18, -38], [16, -30], [2, -20]]));
  pen.ink(1, flow([[-34, -20], [-16, -28], [2, -30]], false));
  pen.ink(1, ...[1, .55, .2].map(size => ellipse(30, -66, 2.6 * size)));
  return hood;
}

function butterfly(pen, [wing, inside, spot, body]) {
  for (const side of [-1, 1]) {
    const half = points => flow(points.map(([x, y]) => [x * side, y]));
    const low = pen.fill(inside, half([[3, 2], [26, 3], [40, 15], [35, 36], [19, 42], [8, 24]]));
    pen.fillOn([low], spot, ellipse(25 * side, 21, 8.5, 9));
    const high = pen.fill(wing, half([[1, -5], [9, -29], [33, -45], [53, -38], [49, -12], [27, 4], [5, 5]]));
    pen.fillOn([high], inside, half([[7, -6], [14, -24], [30, -34], [38, -24], [28, -8], [12, 0]]));
    if (pen.detail) pen.fillOn([high], spot, ellipse(43 * side, -25, 5.5, 6.5));
    pen.ink(1, flow([[2 * side, -14], [6 * side, -30], [14 * side, -38]], false));
    pen.ink(1, [[4 * side, -4], [30 * side, -24]]);
  }
  pen.fill(body, ellipse(0, 3, 4, 19), ellipse(0, -15, 4.4));
}

// A cat from behind, looking out of the window. (0, 0) is where it sits.
function cat(pen, [fur, patch]) {
  const all = pen.fill(fur, flow([[-27, 0], [-31, -16], [-24, -42], [-14, -62], [14, -62], [24, -42], [31, -16], [27, 0], [0, 3]]),
    ellipse(0, -74, 20, 17), [[-19, -76], [-17, -102], [-4, -88]], [[19, -76], [17, -102], [4, -88]]);
  pen.fillOn([all], patch, flow([[-8, -98], [10, -84], [8, -58], [18, -34], [10, -14], [-6, -26], [-2, -52], [-12, -70]]));
  pen.fill(patch, thick(flow([[20, -6], [40, 0], [47, 18], [38, 34], [45, 46]], false), 11, 8));
  pen.ink(1.1, flow([[-15, -62], [0, -56], [15, -62]], false), flow([[-18, -6], [-21, -18], [-14, -28]], false), flow([[18, -6], [21, -18], [14, -28]], false));
}

// A cow in the meadow, looking to the left. Its feet are at (0, 0).
function cow(pen, [skin, patch, nose, horn]) {
  pen.fill(skin, rectangle(-26, -22, 8, 22), rectangle(24, -22, 8, 22));
  pen.fill(patch, rectangle(-15, -22, 8, 22), rectangle(13, -22, 8, 22));
  const body = pen.fill(skin, flow([[-34, -44], [-20, -54], [10, -53], [36, -52], [41, -36], [35, -19], [4, -15], [-26, -18], [-36, -30]]));
  pen.fillOn([body], patch, bumpy(18, -45, 17, 13, 5));
  pen.fillOn([body], patch, bumpy(-17, -30, 11, 11, 4, 1));
  pen.fill(nose, ellipse(12, -15, 7, 5));
  pen.ink(1.6, flow([[39, -47], [46, -34], [43, -16]], false));
  pen.fill(horn, [[-47, -61], [-52, -70], [-42, -63]], [[-36, -61], [-31, -70], [-39, -64]]);
  pen.fill(patch, ellipse(-55, -57, 7, 3.6, .3), ellipse(-31, -57, 7, 3.6, -.3));
  pen.fill(skin, flow([[-51, -62], [-35, -62], [-34, -48], [-38, -34], [-48, -34], [-52, -48]]));
  pen.fill(nose, ellipse(-43, -34, 8, 6));
  pen.ink(2.6, ellipse(-47, -50, .7), ellipse(-39, -50, .7));
  pen.ink(1.6, ellipse(-46, -34, .6), ellipse(-40, -34, .6));
}

/* ---------- On the table ---------- */

const FRUIT = {
  apple(pen, [skin, light]) {
    pen.ink(2, flow([[0, -40], [2, -47], [7, -51]], false));
    const all = pen.fill(skin, flow([[0, -39], [14, -43], [24, -30], [20, -9], [8, 0], [0, -2], [-8, 0], [-20, -9], [-24, -30], [-14, -43]]));
    pen.fillOn([all], light, ellipse(-11, -25, 9, 14, .3));
    leaf(pen, [3, -44], [21, -54], 9, '#5f9b4c');
  },
  pear(pen, [skin, light]) {
    pen.ink(2, flow([[0, -56], [1, -63], [-4, -68]], false));
    const all = pen.fill(skin, flow([[0, -57], [9, -50], [12, -36], [22, -20], [17, -4], [0, 0], [-17, -4], [-22, -20], [-12, -36], [-9, -50]]));
    pen.fillOn([all], light, flow([[-5, -50], [-1, -34], [-5, -14], [-16, -12], [-18, -22], [-9, -36]]));
  },
  orange(pen, [skin, light]) {
    const all = pen.fill(skin, ellipse(0, -21, 22, 21));
    pen.fillOn([all], light, ellipse(-7, -28, 11, 10, .4));
    pen.ink(1.2, [[-2, -37], [2, -34]], [[2, -38], [-2, -34]]);
  },
  lemon(pen, [skin, light]) {
    const all = pen.fill(skin, flow([[-29, -15], [-21, -22], [-4, -30], [16, -25], [24, -17], [29, -14], [23, -9], [12, -1], [-6, 0], [-21, -8]]));
    pen.fillOn([all], light, ellipse(-4, -20, 14, 6.5, -.1));
  },
  grapes(pen, [skin, light]) {
    const rows = pen.detail ? [4, 5, 4, 3, 2] : [3, 4, 3, 2], size = pen.detail ? 8.5 : 10;
    rows.forEach((count, row) => { for (let i = 0; i < count; i++) pen.fill((row + i) % 2 ? skin : light, ellipse((i - (count - 1) / 2) * size * 1.75, row * size * 1.45 - rows.length * size * 1.45 + 2, size)); });
    leaf(pen, [0, -rows.length * size * 1.45 - 2], [22, -rows.length * size * 1.45 - 10], 13, '#5f9b4c');
  }
};
const FRUIT_COLOURS = {
  apple: [['#c8322f', '#e8685a'], ['#86b548', '#b3d47a']], pear: [['#c5b93f', '#e3dc7e'], ['#d59a3c', '#efc472']],
  orange: [['#ee8a26', '#f8b260']], lemon: [['#f3cf3a', '#fbe88b']], grapes: [['#6c3f86', '#9568ae'], ['#8bab45', '#b5cf72']]
};

function jug(pen, { body, light, band }) {
  pen.fill(body, thick(flow([[22, -74], [46, -72], [44, -42], [25, -26]], false), 9));
  const all = pen.fill(body, flow([[-15, -90], [-27, -97], [-4, -92], [18, -92], [16, -76], [29, -48], [29, -22], [18, 0], [-18, 0], [-29, -22], [-29, -48], [-16, -76]]));
  pen.fillOn([all], band, rectangle(-60, -46, 90, 17));
  pen.fillOn([all], light, flow([[-12, -82], [-7, -72], [-12, -52], [-24, -48], [-19, -68]]));
  pen.ink(1.1, flow([[-29, -46], [0, -42], [29, -46]], false), flow([[-29, -29], [0, -25], [29, -29]], false));
}

function teapot(pen, { body, light, band }) {
  pen.fill(body, thick(flow([[31, -46], [54, -48], [54, -22], [32, -16]], false), 8));
  pen.fill(body, [[-30, -30], [-52, -56], [-60, -54], [-44, -14], [-28, -12]]);
  const all = pen.fill(body, flow([[0, -60], [24, -54], [36, -30], [24, -4], [0, 0], [-24, -4], [-36, -30], [-24, -54]]));
  pen.fillOn([all], band, rectangle(-50, -36, 100, 14));
  pen.fillOn([all], light, ellipse(-16, -46, 11, 6, -.4));
  pen.fill(light, flow([[-20, -56], [-12, -64], [0, -67], [12, -64], [20, -56], [0, -53]]));
  pen.fill(band, ellipse(0, -70, 6));
}

function cup(pen, { body, light, band }) {
  pen.fill(light, ellipse(0, -2, 34, 7));
  pen.fill(body, thick(flow([[18, -27], [33, -27], [30, -12], [16, -10]], false), 5.5));
  const all = pen.fill(body, flow([[-22, -34], [22, -34], [19, -14], [9, -3], [-9, -3], [-19, -14]]));
  pen.fillOn([all], band, rectangle(-30, -22, 60, 8));
  pen.fill('#6b4024', ellipse(0, -33, 20, 5.5));
}

function bowl(pen, { body, light, band }) {
  const all = pen.fill(body, flow([[-62, -42], [0, -40], [62, -42], [50, -16], [24, 0], [-24, 0], [-50, -16]]));
  pen.fillOn([all], band, rectangle(-80, -30, 160, 11));
  pen.fill(light, flow([[-66, -45], [0, -42], [66, -45], [64, -37], [0, -34], [-64, -37]]));
}

// The shapes of vases: half the width at some heights, from the top to the foot
const VASES = [
  [[17, -86], [13, -76], [15, -64], [30, -42], [30, -20], [17, 0]],
  [[24, -80], [21, -66], [19, -40], [20, -18], [26, 0]],
  [[20, -74], [14, -64], [26, -50], [36, -28], [28, -6], [18, 0]],
  [[27, -72], [30, -50], [29, -24], [21, 0]]
];
function vase(pen, { body, light, band }, shape) {
  const half = VASES[shape], top = half[0][1], right = flow(half, false);
  const all = pen.fill(body, [...right, ...right.map(([x, y]) => [-x, y]).reverse()]);
  const shine = pen.fillOn([all], light, flow([[-7, top], [-10, top * .7], [-12, top * .3], [-10, 0], [-60, 0], [-60, top]]));
  pen.fillOn([all, shine], band, rectangle(-60, top * .52, 120, 13));
  pen.ink(1.1, ...[0, 13].map(extra => [[-29, top * .52 + extra], [29, top * .52 + extra]]));
  return top;
}
const POTTERY = [
  { body: '#3f6fb0', light: '#7fa6d6', band: '#f4f1e6' }, { body: '#f1ead9', light: '#fffdf6', band: '#4a78b5' },
  { body: '#b9583a', light: '#d98560', band: '#f0d9a8' }, { body: '#4f8c7d', light: '#86b9aa', band: '#f2dfa4' },
  { body: '#7a5a94', light: '#a78abf', band: '#f0cf72' }, { body: '#e3b23f', light: '#f5d57e', band: '#b2542f' }
];
