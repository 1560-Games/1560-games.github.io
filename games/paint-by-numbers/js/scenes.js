/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)
  scenes.js: puts the blocks of blocks.js together into whole pictures. Every kind of picture has a function here,
  and the number of the picture decides everything else: the season, the light, what stands where and in which colour.
  So there are thousands of pictures, and picture 12 is the same on every device.

  Never change a scene without need: a picture that somebody is painting would then get other areas.
*/

/* ---------- Light and seasons ---------- */

const LIGHTS = {
  day: { sky: ['#8cc4ea', '#b5daf1', '#d9ecf5'], sun: '#fbe07a', cloud: '#ffffff', far: '#a9c3cf', water: ['#4f93c0', '#78b1d3', '#a2cde2'] },
  morning: { sky: ['#a7c8e8', '#f3cfc6', '#fbe6c5'], sun: '#f8c95b', cloud: '#fff3ea', far: '#b3a9c4', water: ['#6f94c2', '#a5b2d2', '#efc9bd'] },
  evening: { sky: ['#6d6bab', '#e58f7e', '#f8c47c'], sun: '#fbe39a', cloud: '#f6b89b', far: '#84709f', water: ['#50588f', '#95719d', '#eda083'] }
};
const SEASONS = {
  spring: { grass: ['#8fc15f', '#74ac4c', '#5b9440'], leaf: '#6cab4b', light: '#a3cf6d', field: '#cbd96f' },
  summer: { grass: ['#a3be57', '#7da346', '#5e8a3c'], leaf: '#4a8a44', light: '#7db35a', field: '#eecb62' },
  autumn: { grass: ['#bdb258', '#98994a', '#76823f'], leaf: '#cf7a2c', light: '#eba844', field: '#d9a55a' },
  winter: { grass: ['#f2f6fa', '#dde8f1', '#c5d6e5'], leaf: '#8a9aa6', light: '#dbe6ee', field: '#e8eff5' }
};
const plantColours = season => ({ ...SEASONS[season], trunk: '#76513a', fir: '#2f6b55', firLight: '#4b8a6b', blossom: '#eb9db5', blossomLight: '#f8cad5', snow: season === 'winter' ? '#fbfdff' : undefined, snowRoof: season === 'winter' ? '#b4cbe0' : undefined });

const ROOFS = ['#b5482f', '#8c4a3a', '#5a6478', '#c4683c'], WALLS = ['#f3e7d0', '#e8c9a0', '#fbf6ea', '#d9a27c'], DOORS = ['#3f7a5a', '#33658a', '#8a3b34', '#6b4b8a'];
const GLASS = '#5d7f9c';

/* ---------- Parts that many scenes share ---------- */

// The sky in bands, with a sun. horizon: where the land begins
function drawSky(pen, light, horizon, sun = true) {
  const { dice } = pen, bands = pen.detail ? 3 : 2;
  pen.fill(light.sky[0], rectangle(-5, -5, 310, 420));
  for (let band = 1; band < bands; band++) {
    const y = horizon * (band / bands + .05);
    pen.fill(light.sky[bands === 2 ? 2 : band], below([-10, 60, 150, 230, 310].map(x => [x, y + dice.between(-9, 9)])));
  }
  if (sun) pen.fill(light.sun, ellipse(dice.pick([55, 80, 225, 245]), horizon * dice.between(.3, .5), 21));
}

// Clouds need a place of their own, so that they do not hide each other
function drawClouds(pen, light, horizon, count) {
  const { dice } = pen, places = dice.shuffle([[62, .2], [232, .26], [150, .5], [275, .58], [30, .55]]).slice(0, count);
  for (const [x, part] of places) cloud(pen.at(x + dice.between(-12, 12), horizon * part), light.cloud, dice.between(72, 104));
}

function drawFarBirds(pen, horizon) {
  const { dice } = pen, x = dice.between(90, 210), y = horizon * dice.between(.2, .4);
  pen.ink(1.6, ...farBird(x, y, 8), ...farBird(x + 20, y + 9, 6), ...farBird(x - 17, y + 12, 6));
}

const hillLine = (dice, y, height, points = 5) => Array.from({ length: points }, (_, i) => [-12 + i * 324 / (points - 1), y + dice.between(-height, height)]);

function drawFlowerRow(pen, y, kinds, size) {
  const { dice } = pen, count = Math.round(300 / (size * 62));
  for (let i = 0; i < count; i++) {
    const kind = dice.pick(kinds), x = (i + .5) * 300 / count + dice.between(-6, 6), high = y + dice.between(-14, 14), foot = 412;
    pen.fill('#4d8a45', thick(flow([[x, high], [x + dice.between(-6, 6), (high + foot) / 2], [x, foot]], false), 5));
    const side = dice.chance(.5) ? 1 : -1;
    leaf(pen, [x, high + 62 * size + 6], [x + side * 26 * size, high + 26 * size], 13 * size, '#6aa653', '#4d8a45');
    FLOWERS[kind](pen.at(x, high, size, { turn: kind === 'tulip' ? 0 : dice.between(-.3, .3) }), dice.pick(FLOWER_COLOURS[kind]));
  }
}

/* ---------- The scenes ---------- */

const SCENES = {
  // A street with stepped gables, sometimes along the water
  town(pen) {
    const { dice } = pen, light = LIGHTS[dice.pick(['day', 'day', 'morning', 'evening'])], season = dice.pick(['spring', 'summer', 'autumn']);
    const horizon = 250, plants = plantColours(season);
    drawSky(pen, light, 210);
    drawClouds(pen, light, 110, 2);
    drawFarBirds(pen, 130);
    if (dice.chance(.6)) church(pen.at(dice.pick([95, 215]), horizon, 1.1), { wall: '#cdb89c', wallDark: '#b8a084', roof: '#5a6478', door: '#6b4b3a', glass: GLASS });
    const walls = dice.shuffle(['#c9694a', '#e9d3a7', '#a94f43', '#d99a62', '#f3ead6', '#b9877a', '#88a3a0']);
    const count = pen.detail === 0 ? 3 : 4, width = 312 / count;
    for (let i = 0; i < count; i++) {
      gableHouse(pen.at(-6 + (i + .5) * width, horizon + 45), { wall: walls[i], trim: '#fbf3e0', door: dice.pick(DOORS), glass: GLASS }, width - 2, dice.between(112, 150), pen.detail === 0 ? 1 : 2);
    }
    if (dice.chance(.6)) {                                  // a canal, with the quay in front of the houses
      pen.fill('#b9aa98', rectangle(-5, horizon + 45, 310, 17));
      pen.fill(light.water[0], rectangle(-5, horizon + 62, 310, 100));
      for (const [y, colour] of [[338, light.water[1]], [366, light.water[2]]]) pen.fill(colour, flow([[dice.between(-30, 40), y], [120, y - 7], [dice.between(220, 330), y], [130, y + 8]]));
      const colours = { hull: dice.pick(['#7a3b2e', '#2f5d7c', '#3f7a5a']), stripe: '#f3e3b8', cabin: '#f3ead6', roof: '#b5482f', glass: GLASS, flag: '#e0b13a' };
      fishingBoat(pen.at(dice.between(100, 200), 366, .95, { flip: dice.chance(.5) }), colours);
    } else {                                                // a square with trees
      pen.fill('#cbbba6', rectangle(-5, horizon + 45, 310, 120));
      pen.fill('#b3a18c', [[90, 296], [190, 296], [265, 410], [25, 410]]);
      const kind = season === 'spring' ? 'blossom' : 'round';
      for (const x of [34, 266]) TREES[kind](pen.at(x + dice.between(-8, 8), 372, 1.35), plants);
      if (dice.chance(.5)) for (const x of [34, 266]) bush(pen.at(x, 394, .9), plants.grass[2], plants.grass[0]);
    }
  },

  // A windmill in the fields
  mill(pen) {
    const { dice } = pen, light = LIGHTS[dice.pick(['day', 'morning', 'evening'])], season = dice.pick(['spring', 'spring', 'summer', 'autumn']);
    const horizon = dice.between(205, 225), plants = plantColours(season), { grass, field } = plants;
    drawSky(pen, light, horizon);
    drawClouds(pen, light, horizon, 2);
    drawFarBirds(pen, horizon);
    pen.fill(light.far, below(hillLine(dice, horizon - 8, 7)));
    pen.fill(grass[0], below(hillLine(dice, horizon + 6, 4)));
    const side = dice.pick([95, 205]), other = 300 - side;
    for (let i = 0; i < 3; i++) TREES[dice.pick(['round', 'poplar'])](pen.at(other + (i - 1) * 42 + dice.between(-6, 6), horizon + 18, dice.between(.5, .68)), plants);
    farmhouse(pen.at(other + dice.between(-8, 8), horizon + 36, .72), { wall: dice.pick(WALLS), roof: dice.pick(ROOFS), door: dice.pick(DOORS), glass: GLASS, shutter: '#4f8c6a', chimney: '#a4553f' });
    pen.fill(grass[1], below(hillLine(dice, horizon + 38, 4)));
    windmill(pen.at(side, horizon + 58, 1.28), { wall: dice.pick(['#f3e7d0', '#b9694c', '#e8dcc4']), cap: dice.pick(['#5b4636', '#5a6478', '#3f6b58']), sail: '#f7efdc', door: dice.pick(DOORS), glass: GLASS, wood: '#6b4a35' }, dice.between(.2, 1.3));
    // The fields run towards you: rows of tulips in spring, corn and grass in other seasons
    const top = horizon + 60, rows = pen.detail === 0 ? 6 : 9;
    const colours = season === 'spring' ? ['#d9434f', grass[2], '#f3c53c', grass[2], '#ee8ba6', grass[2], '#8d5cb5', grass[2]] : [field, grass[2], grass[1]];
    const from = dice.between(110, 190);
    for (let i = 0; i < rows; i++) {
      const at = (part, spread) => from + (part / rows - .5) * spread;
      pen.fill(colours[i % colours.length], [[at(i, 330), top], [at(i + 1, 330), top], [at(i + 1, 900), 410], [at(i, 900), 410]]);
    }
    if (dice.chance(.6)) cow(pen.at(dice.between(80, 220), 384, 1.15, { flip: dice.chance(.5) }), dice.pick([['#fbf7ef', '#3a3231', '#eba9a0', '#d8c9a8'], ['#f6e7d2', '#a5603a', '#eba9a0', '#d8c9a8']]));
  },

  // The coast, with a lighthouse and boats
  sea(pen) {
    const { dice } = pen, light = LIGHTS[dice.pick(['day', 'morning', 'evening'])], horizon = dice.between(175, 200), left = dice.chance(.5);
    const place = x => (left ? x : 300 - x);
    drawSky(pen, light, horizon);
    drawClouds(pen, light, horizon, 2);
    drawFarBirds(pen, horizon);
    pen.fill(light.water[2], rectangle(-5, horizon, 310, 230));
    pen.fill(light.water[1], below(hillLine(dice, horizon + 34, 4, 7)));
    const boats = [{ hull: '#a93c33', stripe: '#f6efe0', sail: '#fdf8ec', jib: '#f0c35a', flag: '#a93c33' }, { hull: '#2f5d7c', stripe: '#f0c35a', sail: '#d9674a', jib: '#fdf8ec', flag: '#f0c35a' }, { hull: '#3f7a5a', stripe: '#fdf8ec', sail: '#fdf8ec', jib: '#8bb8a0', flag: '#d9674a' }];
    const [far, near, front] = dice.shuffle(boats);
    sailingBoat(pen.at(place(dice.between(150, 185)), horizon + 26, .62), far);
    sailingBoat(pen.at(place(dice.between(225, 248)), horizon + 62, .95, { flip: dice.chance(.5) }), near);
    pen.fill(light.water[0], below(hillLine(dice, horizon + 76, 5, 8)));
    // The headland
    const rock = [[-12, horizon - 16], [40, horizon - 20], [88, horizon - 6], [112, horizon + 22], [128, horizon + 62], [122, horizon + 92], [-12, horizon + 104]];
    pen.fill('#a08d7c', flow(rock.map(([x, y]) => [place(x), y])));
    pen.fill(SEASONS.summer.grass[0], flow([[-14, horizon - 18], [40, horizon - 24], [92, horizon - 8], [104, horizon + 14], [60, horizon + 20], [-14, horizon + 24]].map(([x, y]) => [place(x), y])));
    lighthouse(pen.at(place(52), horizon + 4, 1.08), { white: '#fbf6ea', red: '#cf4436', glass: GLASS, light: '#fbe07a', door: '#33658a' });
    if (dice.chance(.6)) {                                  // a beach
      pen.fill('#fdf6e6', below(hillLine(dice, 352, 7, 6)));
      pen.fill('#eed3a0', below(hillLine(dice, 364, 6, 6)));
      const x = dice.between(80, 220);
      const parasol = dice.pick([['#d9434f', '#fbf6ea'], ['#33839c', '#fbe9a8'], ['#e8963a', '#fbf6ea']]);
      pen.fill('#8a6a4a', thick([[x, 392], [x + 8, 326]], 4));
      const cover = [[-42, 9], [-22, 1], [0, 4], [22, 1], [42, 9]];
      for (let i = 0; i < 4; i++) pen.fill(parasol[i % 2], flow([[x + 9, 302], [x + 9 + (cover[i][0] + 0) * .75, 312], [x + 9 + cover[i][0], 324 + cover[i][1]], [x + 9 + cover[i + 1][0], 324 + cover[i + 1][1]], [x + 9 + cover[i + 1][0] * .75, 312]], true));
      pen.fill(parasol[0], [[x + 18, 396], [x + 74, 396], [x + 84, 386], [x + 28, 386]]);
    } else {
      fishingBoat(pen.at(place(dice.between(175, 215)), 344, 1.15, { flip: left }), { hull: front.hull, stripe: front.stripe, cabin: '#fdf8ec', roof: '#d9674a', glass: GLASS, flag: '#f0c35a' });
      pen.fill(light.water[1], below(hillLine(dice, 366, 5, 8)));
    }
  },

  // Mountains around a lake, with a balloon
  mountains(pen) {
    const { dice } = pen, light = LIGHTS[dice.pick(['day', 'morning', 'evening'])], season = dice.pick(['summer', 'autumn', 'winter']);
    const plants = plantColours(season), horizon = 235;
    drawSky(pen, light, 190);
    drawClouds(pen, light, 130, 2);
    const rock = dice.pick([['#8a94ab', '#6b7690'], ['#a08f9d', '#7f6f82'], ['#8fa1a6', '#6d8389']]);
    for (const [x, high, half] of dice.shuffle([[60, 118, 95], [235, 100, 105]]).concat([[150, 78, 98]])) {
      const peak = x + dice.between(-10, 10), mountain = pen.fill(rock[0], [[peak - half, horizon + 6], [peak - half * .35, high + 48], [peak, high], [peak + half * .42, high + 56], [peak + half, horizon + 6]]);
      pen.fillOn([mountain], rock[1], [[peak, high - 4], [peak + 9, high + 50], [peak - 6, high + 90], [peak + 14, horizon + 10], [peak + 160, horizon + 10], [peak + 160, high - 4]]);
      pen.fill('#ffffff', [[peak, high - 1], [peak + half * .27, high + 36], [peak + 12, high + 29], [peak + 2, high + 42], [peak - 10, high + 28], [peak - half * .24, high + 34]]);
    }
    pen.fill(plants.fir, below(hillLine(dice, horizon - 6, 6, 9)));
    pen.fill(light.water[2], rectangle(-5, horizon + 8, 310, 180));
    pen.fill(light.water[1], flow([[-20, 282], [90, 270], [190, 279], [330, 268], [330, 300], [180, 306], [60, 298]]));
    pen.fill(light.water[0], below(hillLine(dice, 312, 5, 7)));
    const left = dice.chance(.5), place = x => (left ? x : 300 - x);
    pen.fill(plants.grass[0], flow([[-14, 258], [50, 262], [100, 285], [112, 318], [60, 344], [-14, 346]].map(([x, y]) => [place(x), y])));
    farmhouse(pen.at(place(46), 300, .72), { wall: '#a8714a', roof: '#6d4632', door: '#5b3a2a', glass: '#f6d778', shutter: dice.pick(['#3f7a5a', '#a93c33']), chimney: '#8d8378', snow: plants.snowRoof });
    pen.fill(plants.grass[1], below([[-12, 372], [60, 350], [150, 366], [240, 350], [312, 338]].map(([x, y]) => [x, y + dice.between(-5, 5)])));
    for (const [x, y, size] of [[place(262), 382, 1.25], [place(222), 392, .92], [place(18), 396, 1.05]]) TREES[season === 'autumn' && size < 1 ? 'round' : 'fir'](pen.at(x, y, size), plants);
    const colours = dice.pick([['#d9434f', '#fbe9b8'], ['#e8963a', '#f8d978', '#c9503a'], ['#3f7fb5', '#fbf6ea'], ['#8d5cb5', '#f3c53c']]);
    balloon(pen.at(place(dice.between(188, 215)), 168, 1.08), colours, '#8a5a34');
    if (dice.chance(.6)) sailingBoat(pen.at(place(178), 318, .55), { hull: '#8a3b34', stripe: '#fbf6ea', sail: '#fdf8ec', jib: '#f0c35a', flag: '#d9434f' });
  },

  // Flowers in a vase
  vase(pen) {
    const { dice } = pen, wall = dice.pick([['#dbe7e4', '#c4d7d4'], ['#f3e3cb', '#e8d1b1'], ['#d8d3ea', '#c3bbde'], ['#f5d9d4', '#ecc3bd'], ['#cfe0ee', '#b7cfe3']]);
    const table = dice.pick([['#a9704a', '#8a5638'], ['#c99663', '#a97747'], ['#7a93ad', '#5f7893']]);
    pen.fill(wall[0], rectangle(-5, -5, 310, 420));
    if (dice.chance(.5)) for (let x = 0; x < 300; x += 75) pen.fill(wall[1], rectangle(x + 18, -5, 36, 400));       // wallpaper
    else {                                                  // a window with a view
      pen.fill('#fbf7ee', rectangle(26, 14, 248, 250));
      pen.fill('#b5daf1', rectangle(38, 26, 224, 226));
      pen.fill('#8fc15f', [...flow([[38, 205], [110, 188], [190, 204], [262, 186]], false), [262, 252], [38, 252]]);
      pen.fill('#fbf7ee', rectangle(145, 26, 10, 226));
    }
    pen.fill(table[0], rectangle(-5, 318, 310, 100));
    pen.fill(table[1], rectangle(-5, 376, 310, 40));
    pen.fill(dice.pick(['#f6efe0', '#cf5a4a', '#5d86b5']), ellipse(150, 350, 92, 20));
    const pot = pen.at(150, 354, 1.16), pottery = dice.pick(POTTERY), shape = dice.whole(0, VASES.length - 1), mouth = 354 + VASES[shape][0][1] * 1.16;
    // Where the flowers are: a ring on the outside, one in the middle, small ones at the edge
    const count = [6, 8, 10][pen.detail], big = [], start = dice.between(0, 1);
    for (let i = 0; i < count; i++) {
      const a = Math.PI * (1.02 + (i + start * .4) / count * .98), out = i % 2 ? 1 : .66;
      big.push([150 + Math.cos(a) * 104 * out, 176 + Math.sin(a) * 118 * out + (i % 2 ? 24 : 6)]);
    }
    big.push([150 + dice.between(-10, 10), 182]);
    for (const [x, y] of big) pen.fill('#4d8a45', thick(flow([[x, y], [150 + (x - 150) * .35, (y + mouth) / 2 + 12], [150 + (x - 150) * .06, mouth + 8]], false), 4.5));
    for (const [x, y] of [[40, 250], [260, 246], [70, 200], [232, 196], [96, 262], [206, 262], [112, 108], [190, 104]]) leaf(pen, [150 + (x - 150) * .25, 234], [x, y - 10], 25, dice.pick(['#5f9b4c', '#7db35a', '#3f7a4a']), '#8cbf68');
    const kinds = dice.pick([['rose', 'bell'], ['daisy', 'poppy'], ['sunflower', 'daisy'], ['rose', 'daisy'], ['tulip', 'tulip'], ['poppy', 'sunflower'], ['rose', 'tulip']]);
    const colours = Object.fromEntries(kinds.map(kind => [kind, dice.shuffle(FLOWER_COLOURS[kind]).slice(0, 2)]));
    const size = [1.28, 1.12, .98][pen.detail];
    big.forEach(([x, y], i) => {
      const kind = kinds[i % 2];
      FLOWERS[kind](pen.at(x, y, size * (kind === 'bell' ? 1.25 : 1), { turn: kind === 'tulip' ? (x - 150) / 190 : dice.between(-.4, .4) }), dice.pick(colours[kind]));
    });
    vase(pot, pottery, shape);
    if (dice.chance(.7)) {
      const kind = dice.pick(['apple', 'pear', 'orange', 'lemon']), x = dice.pick([48, 252]);
      FRUIT[kind](pen.at(x, 372, 1.05), dice.pick(FRUIT_COLOURS[kind]));
      if (dice.chance(.5)) FRUIT[kind](pen.at(300 - x, 376, 1.05), dice.pick(FRUIT_COLOURS[kind]));
    }
  },

  // Fruit, a jug, a pot of tea
  table(pen) {
    const { dice } = pen, wall = dice.pick([['#c9d8c8', '#b2c6b2'], ['#e9d6bd', '#dcc19f'], ['#b9cbdc', '#a0b8ce'], ['#e3c4b8', '#d5ab9c']]);
    pen.fill(wall[0], rectangle(-5, -5, 310, 420));
    if (dice.chance(.6)) {                                  // a window with curtains
      pen.fill('#fbf7ee', rectangle(62, 18, 176, 172));
      pen.fill('#aed6ee', rectangle(74, 30, 152, 148));
      pen.fill('#ffffff', ellipse(118, 70, 24, 11), ellipse(138, 64, 20, 13));
      pen.fill('#83b35c', [...flow([[74, 140], [120, 126], [180, 142], [226, 130]], false), [226, 178], [74, 178]]);
      pen.fill('#fbf7ee', rectangle(145, 30, 10, 148), rectangle(74, 98, 152, 9));
      const curtain = dice.pick([['#d9674a', '#b94f38'], ['#5d86b5', '#456d9b'], ['#e3b23f', '#c7952a'], ['#8fae8b', '#71946d']]);
      for (const flip of [false, true]) {
        const side = pen.at(flip ? 300 : 0, 0, 1, { flip });
        side.fill(curtain[0], [[-5, -5], [104, -5], ...flow([[104, 0], [92, 70], [52, 138], [46, 212]], false), [-5, 212]]);
        side.fill(curtain[1], [[36, -5], [64, -5], ...flow([[64, 0], [54, 90], [32, 212]], false), [14, 212], [30, 90]]);
        side.fill('#f3e3b8', thick([[-5, 136], [54, 142]], 9));
      }
    } else {                                                // a framed picture on the wall
      pen.fill('#a9783f', rectangle(72, 30, 156, 116));
      pen.fill('#b5daf1', rectangle(84, 42, 132, 92));
      pen.fill('#6f9ab8', [[84, 112], [118, 66], [146, 98], [176, 58], [216, 112]]);
      pen.fill('#83b35c', rectangle(84, 108, 132, 26));
      for (const x of [18, 258]) pen.fill(wall[1], rectangle(x, -5, 26, 260));
    }
    const cloth = dice.pick([['#fbf7ee', '#d9e3ea', '#5d86b5'], ['#f7e6c4', '#ecd2a0', '#cf5a4a'], ['#e8eef0', '#cfdbe0', '#4f8c7d']]);
    pen.fill(cloth[0], rectangle(-5, 246, 310, 170));
    pen.fill(cloth[1], rectangle(-5, 338, 310, 80));
    pen.fill(cloth[2], rectangle(-5, 372, 310, 13));
    pen.ink(1, ...[40, 95, 150, 205, 260].map(x => [[x, 338], [x + (x - 150) * .08, 410]]));
    const [first, second] = dice.shuffle(POTTERY), left = dice.chance(.5), place = x => (left ? x : 300 - x);
    dice.pick([jug, teapot])(pen.at(place(76), 288, 1.32, { flip: !left }), first);
    // The bowl with fruit: first what lies in it, then the bowl over it
    const kinds = dice.shuffle(Object.keys(FRUIT)), fruit = (kind, x, y, size) => FRUIT[kind](pen.at(x, y, size), dice.pick(FRUIT_COLOURS[kind]));
    const middle = place(208);
    fruit(kinds[0], middle - 34, 274, 1.08);
    fruit(kinds[1], middle + 34, 274, 1.08);
    fruit(kinds[2], middle, 264, 1.18);
    bowl(pen.at(middle, 312, 1.24), second);
    if (dice.chance(.6)) cup(pen.at(place(96), 346, 1.22), dice.pick(POTTERY));
    else { fruit(kinds[3], place(72), 344, 1.1); fruit(kinds[4], place(122), 356, 1.1); }
    if (pen.detail) fruit(kinds[3] === 'grapes' ? 'apple' : kinds[3], place(246), 358, .95);
  },

  // Birds on a branch
  birds(pen) {
    const { dice } = pen, season = dice.pick(['spring', 'summer', 'autumn', 'winter']), plants = plantColours(season);
    const ground = { spring: ['#cfe6ee', '#e4f1ee', '#f7e3e6'], summer: ['#bfe0ea', '#d9ecd2', '#eef3cf'], autumn: ['#f6e3c0', '#f3cf9f', '#e9b98a'], winter: ['#c9d9ea', '#dfe9f3', '#f3f7fb'] }[season];
    pen.fill(ground[0], rectangle(-5, -5, 310, 420));
    pen.fill(ground[1], below(hillLine(dice, 150, 14)));
    pen.fill(ground[2], below(hillLine(dice, 275, 14)));
    if (dice.chance(.6)) pen.fill(season === 'winter' ? '#fbf3d9' : '#fbe08a', ellipse(dice.pick([62, 238]), 62, 30));
    const kinds = dice.shuffle(Object.keys(BIRDS)), bark = '#7d5a40';
    const branches = [[dice.between(148, 168), 1], [dice.between(312, 330), -1]];
    branches.forEach(([y, way], number) => {
      const place = x => (way === 1 ? x : 300 - x), line = flow([[-12, y + 26], [80, y + 6], [170, y + 4], [312, y - 20]].map(([x, high]) => [place(x), high]), false);
      const twigs = [[[62, y + 10], [104, y + 42], [132, y + 70]], [[214, y - 2], [250, y - 46], [262, y - 86]]].map(twig => twig.map(([x, high]) => [place(x), high]));
      const parts = [thick(line, 15, 6), ...twigs.map(twig => thick(flow(twig, false), 7, 3))];
      const ends = [twigs[0][2], twigs[1][2], twigs[0][1], twigs[1][1], [place(284), y - 14], [place(30), y + 22]];
      if (season === 'summer' || season === 'autumn') for (const [x, high] of ends) for (const turn of dice.shuffle([-2.4, -.7, .8, 2.3]).slice(0, 2)) {
        leaf(pen, [x, high], [x + Math.cos(turn) * 36, high + Math.sin(turn) * 36], 19, dice.pick([plants.leaf, plants.light]), plants.light);
      }
      pen.fill(bark, ...parts);
      if (season === 'spring') for (const [x, high] of ends) FLOWERS.bell(pen.at(x, high, dice.between(1.15, 1.5)), ['#f3a9bd', '#f3a9bd', '#fbe9a8']);
      if (season === 'winter') {
        for (const [x, high] of ends.slice(0, 4)) for (const [dx, dy] of [[-7, 3], [6, 6], [0, -7]]) pen.fill('#cf3a3a', ellipse(x + dx, high + dy, 6.5));
        pen.fill('#ffffff', thick(flow([[40, y + 9], [110, y], [190, y - 5]].map(([x, high]) => [place(x), high]), false), 9, 5));
      }
      songbird(pen.at(place(number ? 160 : 140), y + (season === 'winter' ? -4 : 0), 1.32, { flip: way === -1 }), kinds[number]);
    });
  },

  // Butterflies above a flower bed
  butterflies(pen) {
    const { dice } = pen, light = LIGHTS[dice.pick(['day', 'morning'])], season = dice.pick(['spring', 'summer']), plants = plantColours(season);
    drawSky(pen, light, 210, dice.chance(.5));
    pen.fill(plants.grass[0], below(hillLine(dice, 205, 12)));
    for (const x of [30, 270]) bush(pen.at(x + dice.between(-10, 10), 226, 1.4), plants.leaf, plants.light);
    pen.fill(plants.grass[1], below(hillLine(dice, 262, 9)));
    const kinds = dice.pick([['daisy', 'poppy'], ['tulip'], ['sunflower', 'daisy'], ['rose', 'daisy'], ['poppy', 'bell'], ['rose', 'tulip']]);
    drawFlowerRow(pen, 268, kinds, [1.15, .95, .85][pen.detail]);
    drawFlowerRow(pen, 338, kinds, [1.35, 1.15, 1][pen.detail]);
    const wings = dice.shuffle([['#e8852f', '#f8c25a', '#3a2a28', '#3a2a28'], ['#3f7fc4', '#8fc0ea', '#fbf6ea', '#2f3850'], ['#f3cf3f', '#fbe99a', '#e8852f', '#4a3a2a'], ['#a83a4a', '#e8796a', '#f8d978', '#3a2a28'], ['#8d5cb5', '#c9a6e0', '#f8d978', '#3f2f55']]);
    const spots = pen.detail ? [[88, 84, 1.25], [214, 136, 1.05], [226, 44, .8]] : [[94, 86, 1.45], [212, 140, 1.15]];
    spots.forEach(([x, y, size], i) => butterfly(pen.at(x + dice.between(-10, 10), y + dice.between(-8, 8), size, { turn: dice.between(-.5, .5) }), wings[i]));
  },

  // A cat on the window sill
  cat(pen) {
    const { dice } = pen, light = LIGHTS[dice.pick(['day', 'morning', 'evening'])], season = dice.pick(['spring', 'summer', 'autumn', 'winter']), plants = plantColours(season);
    // Outside
    drawSky(pen, light, 190, dice.chance(.6));
    drawClouds(pen, light, 130, 1);
    pen.fill(plants.grass[0], below(hillLine(dice, 190, 8)));
    const outside = dice.pick([60, 235]), tree = { spring: 'blossom', winter: 'fir' }[season] ?? 'round';
    farmhouse(pen.at(300 - outside, 218, .85), { wall: dice.pick(WALLS), roof: dice.pick(ROOFS), door: dice.pick(DOORS), glass: GLASS, shutter: '#4f8c6a', chimney: '#a4553f', snow: plants.snowRoof });
    TREES[tree](pen.at(outside, 240, 1.35), plants);
    pen.fill(plants.grass[1], below(hillLine(dice, 246, 6)));
    // The window
    const frame = dice.pick(['#fbf7ee', '#e8dcc4', '#9fb8a8']), wall = dice.pick(['#d9b48a', '#a8bfcf', '#c9a9a0', '#b9c49a']);
    pen.fill(frame, rectangle(144, -5, 12, 320), rectangle(-5, 108, 310, 10));
    pen.fill(frame, rectangle(26, -5, 12, 320), rectangle(262, -5, 12, 320));
    const curtain = dice.pick([['#d9674a', '#b94f38'], ['#5d86b5', '#456d9b'], ['#e3b23f', '#c7952a'], ['#8a6aa8', '#6e4f8c']]);
    for (const flip of [false, true]) {
      const side = pen.at(flip ? 300 : 0, 0, 1, { flip });
      side.fill(wall, rectangle(-5, -5, 31, 420));
      side.fill(curtain[0], [[-5, -5], [86, -5], ...flow([[86, 0], [74, 90], [40, 190], [36, 306]], false), [-5, 306]]);
      side.fill(curtain[1], [[28, -5], [52, -5], ...flow([[52, 0], [44, 110], [24, 306]], false), [8, 306], [24, 110]]);
    }
    pen.fill('#f3ead6', rectangle(-5, 300, 310, 26));
    pen.fill(wall, rectangle(-5, 326, 310, 90));
    for (const x of [34, 112, 190, 268]) pen.fill('#fbf7ee', rectangle(x - 26, 344, 52, 70));
    // On the sill: the cat and a plant or two
    const fur = dice.pick([['#e08a3c', '#f3b872'], ['#5b5a63', '#8b8a94'], ['#fbf6ea', '#d98a45'], ['#3a3438', '#fbf6ea'], ['#a98a6a', '#7d6048']]);
    const x = dice.pick([112, 188]);
    const pots = dice.shuffle(POTTERY);
    const plant = (px, size, pottery) => {
      const kind = dice.pick(['tulip', 'daisy', 'rose']), colours = dice.pick(FLOWER_COLOURS[kind]);
      for (const [dx, dy] of [[-22, -78], [22, -80], [0, -108]]) {
        pen.fill('#4d8a45', thick([[px + dx * size, 306 + dy * size], [px, 306 - 26 * size]], 4.5));
        leaf(pen, [px, 306 - 34 * size], [px + dx * 1.7 * size, 306 + (dy + 32) * size], 15 * size, '#5f9b4c', '#8cbf68');
      }
      for (const [dx, dy] of [[-22, -78], [22, -80], [0, -108]]) FLOWERS[kind](pen.at(px + dx * size, 306 + dy * size, .8 * size), colours);
      const pot = pen.fill(pottery.body, [[px - 24 * size, 306 - 36 * size], [px + 24 * size, 306 - 36 * size], [px + 17 * size, 308], [px - 17 * size, 308]]);
      pen.fill(pottery.light, rectangle(px - 27 * size, 306 - 44 * size, 54 * size, 11 * size));
    };
    plant(x < 150 ? 232 : 68, 1.12, pots[0]);
    cat(pen.at(x, 308, 1.5, { flip: x > 150 }), fur);
  },

  // Snow
  winter(pen) {
    const { dice } = pen, light = LIGHTS[dice.pick(['day', 'morning', 'evening'])], plants = plantColours('winter'), horizon = 200;
    drawSky(pen, light, horizon);
    drawClouds(pen, light, horizon, 1);
    pen.fill(light.far, below(hillLine(dice, horizon - 34, 18)));
    pen.fill(plants.grass[1], below(hillLine(dice, horizon, 8)));
    const left = dice.chance(.5), place = x => (left ? x : 300 - x);
    if (dice.chance(.6)) church(pen.at(place(212), horizon + 26, .72, { flip: !left }), { wall: '#d9b48a', wallDark: '#c29a70', roof: '#6b7690', door: '#6b4b3a', glass: '#f6d778' });
    for (const [x, y, size] of [[150, horizon + 22, .6], [128, horizon + 30, .72], [286, horizon + 34, .75]]) TREES.fir(pen.at(place(x), y, size), plants);
    pen.fill(plants.grass[0], below(hillLine(dice, horizon + 34, 8)));
    farmhouse(pen.at(place(82), horizon + 78, 1.2), { wall: dice.pick(['#b5533f', '#d9a27c', '#c98a4e']), roof: '#8c4a3a', door: dice.pick(DOORS), glass: '#f8dd85', shutter: '#3f7a5a', chimney: '#8d5a48', snow: plants.snowRoof });
    // A frozen pond
    pen.fill(plants.grass[2], flow([[66, 330], [140, 308], [240, 312], [290, 336], [230, 366], [110, 362]].map(([x, y]) => [place(x), y])));
    pen.fill('#a9cfe4', flow([[80, 332], [146, 315], [236, 319], [276, 337], [224, 358], [116, 354]].map(([x, y]) => [place(x), y])));
    pen.ink(1.2, flow([[place(130), 330], [place(160), 326], [place(192), 332]], false), flow([[place(180), 344], [place(210), 340], [place(236), 344]], false));
    // A snowman
    const man = pen.at(place(238), 330, 1.05), scarf = dice.pick(['#cf3a3a', '#33658a', '#3f8a5a']);
    man.fill('#fbfdff', ellipse(0, -20, 26, 23));
    man.fill('#ffffff', ellipse(0, -54, 19, 18));
    man.fill('#fbfdff', ellipse(0, -82, 14, 14));
    man.fill(scarf, thick(flow([[-15, -70], [0, -66], [15, -70]], false), 8), [[6, -68], [15, -68], [18, -46], [9, -44]]);
    man.fill('#33363c', rectangle(-19, -95, 38, 5), rectangle(-12, -114, 24, 20));
    man.fill('#e8852f', [[1, -84], [17, -80], [1, -78]]);
    man.ink(1.6, ellipse(-5, -86, .9), ellipse(5, -87, .9), ellipse(0, -52, .9), ellipse(0, -42, .9), ellipse(0, -26, .9));
    man.ink(2.2, [[-18, -56], [-38, -72]], [[18, -56], [36, -66]]);
    pen.fill(plants.grass[1], below(hillLine(dice, 380, 6)));
    for (const [x, y, size] of [[24, 392, 1.25], [284, 398, 1]]) TREES.fir(pen.at(place(x), y, size), plants);
  }
};

/* ---------- Making a picture ---------- */

const SCENE_NAMES = Object.keys(SCENES);
const DETAIL = { large: 0, middle: 1, small: 2 };
const SCENE_WIDTH = 540;       // cells: enough for smooth edges on a tablet

// The drawing with this number, as a map (see areas.js). width: how many cells wide, less for a small preview
function drawScene(name, number, level, width = SCENE_WIDTH) {
  // The kind of picture counts along in the seed, so town 5 and sea 5 do not have the same light and clouds
  const pen = new Pen(makeDice(number * 7919 + SCENE_NAMES.indexOf(name) * 104729), DETAIL[level]);
  SCENES[name](pen);
  return drawingToMap(pen, width);
}

const makeScene = (name, number, level) => finishPicture(joinSpecks(drawScene(name, number, level), 90), level);
