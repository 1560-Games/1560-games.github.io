/*
  1560 Games Waffle Watch, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  sprites.js: the small pictures, drawn as text. Every letter is one pixel, and INKS says which colour
  it has. A dot is see-through. So you can change a picture by typing other letters.
*/

const INKS = {
  K: '#2a2038', E: '#2a2038', W: '#ffffff', w: '#cfd3e2', O: '#f08a24',     // outline, eyes, white, shadow on white, orange
  G: '#a3a0b5', g: '#7f7b95', P: '#f0a0b0', B: '#4a3a52',                     // greys, pink, hooves and wing tips
  T: '#e6cfa8', t: '#c2a478', H: '#8a6a4a',                                   // the goat and its horns
  N: '#7a5240', n: '#5c3a30', M: '#4a2e2a',                                   // the boar and its mane
  C: '#c8643c', c: '#a04a2c', R: '#e0344c', Y: '#ffd24a', y: '#e0a62c',       // the hen, red, yellow
  D: '#8a5a34', d: '#6e4426', S: '#d9a86c',                                   // the bear and its snout
  A: '#7cd0ff', a: '#e8a030', Q: '#e8a030', q: '#c47a18', V: '#a05aa8',       // water, syrup, turnip
  I: '#4a78b0', i: '#7aa8dc', L: '#b98450', l: '#8e5f38', J: '#d9a868', F: '#5aa34a'
};

/* ---------- The animals, looking to the right ----------
   Two pictures each: with those the animal walks. They stand on the lowest row. */
const LEGS = {                     // the last rows of each second picture, the rest is the same
  goose: ['.....O.O........', '....O...O.......', '...OO...OO......'],
  mouse: ['PP..KpKKpKKK....'.replaceAll('p', 'P')],
  goat: ['.KTK...KTKKTK...', 'KTK.....KTK.KTK.', 'KBK.....KBK.KBK.'],
  hen: ['.....YY.........', '....Y..Y........', '...YY..YY.......'],
  boar: ['..KNK..KNK.KNK..', '..KBK..KBK.KBK..'],
  chick: ['.....O..O.......'],
  bear: ['.KDDK..KDDK.KDDK.....', 'KDDK....KDDK.KDDK....', 'KKKK....KKKK.KKKK....']
};
const BODIES = {
  goose: ['.........KKK....', '........KWWWK...', '........KWEWOO..', '........KWWWOO..', '........KWWK....', '.KK.....KWWK....', 'KWWKKKKKWWWK....', 'KwWWWWWWWWWK....',
    '.KwWWwwwWWWK....', '.KwwWWWWWWwK....', '..KwwwwwwwK.....', '...KKKKKKK......', '....O...O.......', '....O...O.......', '....OO..OO......'],
  mouse: ['.........KKK....', '...KKKKKKGPGK...', '..KGGGGGGGPGGK..', '.KGGGGGGGGGEGGK.', 'PKggGGGGGGGGGGPP', 'P.KgggggggggKK..', 'PP.KPKKKKPKK....'],
  goat: ['.........HH.....', '........HH.KKK..', '.........KKTTTK.', '.........KTTETTK', '.KKKKKKKKTTTTTTK', 'KTTTTTTTTTTTTKK.', 'KTTTTTTTTTTK.WW.', 'KTTTTTTTTTTK.W..',
    'KTtTTTTTTTtK....', '.KtttttttttK....', '.KTTKKKKKTTK....', '.KTK...KTKTK....', '.KTK...KTKTK....', '.KBK...KBKBK....'],
  boar: ['...KKKKKK.......', '..KMMMMMMKKKK...', '.KMMNMNMNMNNNK..', 'KNNNNNNNNNNNNNK.', 'KNNNNNNNNNNENNKK', 'KNNNNNNNNNNNNPPK', 'KNNNNNNNNNNWNPPK', 'KnNNNNNNNNNWNKK.',
    '.KnnnnnnnnnnK...', '.KNNKKKKKNNNK...', '..KNK..KNKKNK...', '..KBK..KBKKBK...'],
  hen: ['.........RR.....', '........RRRR....', '........KCCK....', '.KK.....KCECK...', 'KCCK....KCCCYY..', 'KCCCK..KCCCRR...', '.KCCCKKCCCCR....', '.KCCccccCCCK....',
    '.KCCCcccCCCK....', '..KCCCCCCCK.....', '...KKCCCKK......', '.....Y.Y........', '.....Y.Y........', '.....YYYY.......'],
  chick: ['.......KKK......', '......KYYYK.....', '......KYEYOO....', '...KKKYYYYK.....', '...KYYyyYYK.....', '....KYYYYK......', '.....KKKK.......', '......O.O.......'],
  bear: ['.............KK..KK..', '............KDDKKDDK.', '............KDDDDDDK.', '............KDDDDEDDK', '..KKKKKKKKKKDDDDDDSSK', '.KDDDDDDDDDDDDDDSSSEK', 'KDDDDDDDDDDDDDDDSSSK.', 'KDDDDDDDDDDDDDDDDKK..',
    'KDDDDDDDDDDDDDDDK....', 'KDDDDDDDDDDDDDDDK....', 'KdDDDDDDDDDDDDDDK....', 'KdddDDDDDDDDDDDDK....', '.KdddddddddddDDDK....', '.KDDDDKKKKKDDDDDK....', '..KDDK..KDDKKDDK.....', '..KDDK..KDDKKDDK.....', '..KKKK..KKKKKKKK.....']
};
const GULL = [
  ['..KK............', '..KBKK..........', '...KgggK........', '....KgggK..KKK..', '.....KgggKKWWWK.', '.KKKKKggggWWEWOO', '.KWWWWWWWWWWWWO.', '..KKwwwwwwwwKK..', '....KKKKKKKK....', '................', '................', '................'],
  ['................', '................', '................', '...........KKK..', '.KKKKKKKKKKWWWK.', '.KWWWggggWWWEWOO', '..KKWgggggWWWWO.', '....KgggggwwKK..', '....KgggKKKK....', '...KgggK........', '..KBKK..........', '..KK............']
];
const FRAMES = { gull: GULL };
for (const [kind, body] of Object.entries(BODIES)) FRAMES[kind] = [body, [...body.slice(0, body.length - LEGS[kind].length), ...LEGS[kind]]];

/* ---------- The towers ----------
   A thing on a base. The base is wood, stone or gold: that is how you see the level. */
const DEVICES = {
  water: ['......KKKK......', '.....KiiiiK.....', '......KKKK......', '...KKKKIIKKKKK..', '..KiiiiIIiiiiiKA', '..KIIIIIIIIIIIKA', '...KKKKIIKKKKK..', '....KKIIIIKK....', '....KiIIIIIK....', '....KiIIIIIK....', '....KiIIIIIK....'],
  drum: ['..J..........J..', '...J........J...', '....JKKKKKKJ....', '..KKKWWWWWWKKK..', '.KWWWWWWWWWWWWK.', '.KRKKWWWWWWKKRK.', '.KRRRKKKKKKRRRK.', '.KYRRRYRRYRRRYK.', '.KRYRYRYYRYRYRK.', '.KRRYRRRRRRYRRK.', '.KRRRRRRRRRRRRK.'],
  catapult: ['...........FF...', '..........KFFK..', '.........KVVVVK.', '.........KVWWVK.', '........KLKWWK..', '.......KLKKKK...', '......KLK.......', '..KK.KLK...KK...', '.KJLKLKKKKKJLK..', '.KJLLKLLLLLJLK..', '.KJLKKKKKKKJLK..'],
  syrup: ['.....J..........', '.....JJ.........', '......JJKKKK....', '..KKKKKJJaaaKK..', '.KaaaaaaaaaaaaK.', '.KKKaaaaaaKKaKK.', 'KgKGKKKKKKGKKKgK', 'KKKGGGKaKGGGgKKK', '..KGGGGKGGGGgK..', '..KGGGGGGGGggK..', '...KGGGGGGggK...'],
  sling: ['..KK........KK..', '.KJLKccccccKJLK.', '.KJLK..KK..KJLK.', '..KJLKKCCKKJLK..', '..KJLKKCCKKJLK..', '...KJLKKKKJLK...', '....KJLLLJLK....', '.....KJLLLK.....', '......KJLK......', '......KJLK......', '......KJLK......']
};
const BASE = ['.KKKKKKKKKKKKKK.', 'K11111111111111K', 'K22222222222222K', 'K23222322232223K', 'K33333333333333K', '.KKKKKKKKKKKKKK.'];
const BASES = [
  { 1: '#d9a868', 2: '#b98450', 3: '#8e5f38' },
  { 1: '#dfe3ee', 2: '#a9afc4', 3: '#7d839c' },
  { 1: '#fff0a8', 2: '#ffc93c', 3: '#d9962a' }
];

/* ---------- Things on the map ---------- */
const THINGS = {
  tree: ['.....KKKKK......', '...KKfffffKK....', '..KffffffffFK...', '.KfffffFffFFFK..', '.KffFfffffFFFK..', 'KfffffffFFFFFFK.', 'KffffFffFFFFFFK.', 'KFfffffFFFFFFFK.', '.KFFfFFFFFFFFK..', '.KFFFFFFFFFFFK..', '..KKFFFFFFFKK...', '....KKKLKKK.....', '......KLlK......', '......KLlK......', '.....KLLllK.....', '.....KKKKKK.....'],
  house: ['.......KK.......', '.....KK11KK.....', '.....K1111K.....', '...KKK1111KKK...', '...K11111111K...', '.KKK11KKKK11KKK.', '.K1111KYYK1111K.', '.K1111KYYK1111K.', '.K1111KKKK1111K.', '.K111111111111K.', '.K1KKKK11KKKK1K.', '.K1KYYK11KllK1K.', '.K1KYYK11KllK1K.', '.K1KKKK11KllK1K.', '.K2222222KllK2K.', '.KKKKKKKKKKKKKK.'],
  waffle: ['.KKKKKK.', 'KJJQJJQK', 'KQQQQQQK', 'KJJQJJQK', 'KJJQJJQK', 'KQQQQQQK', 'KJJQJJQK', '.KKKKKK.'],
  coin: ['..KKKK..', '.KYYYYK.', 'KYWYYyyK', 'KYWYyyyK', 'KYYYyyyK', 'KYYyyyyK', '.KyyyyK.', '..KKKK..'],
  stall: [
    '....KKKKKKKKKKKKKKKK....', '...KRRRWWWRRRWWWRRRWK...', '..KRRRRWWWRRRWWWRRRRWK..', '.KRRRRWWWWRRRWWWWRRRRWK.', 'KRRRRWWWWRRRRWWWWRRRRWWK', 'KRRRRWWWWRRRRWWWWRRRRWWK', 'KRRRRWWWWRRRRWWWWRRRRWWK', '.KRRKKWWKKRRKKWWKKRRKKK.', '.KJKkkKKkkKKkkKKkkKKKJK.',
    '.KJKkkkkkkkkkkkkkkkkKJK.', '.KJKkkKKKKkkkKKKKkkkKJK.', '.KJKkKJQJQKkKJQJQKkkKJK.', '.KJKkKQQQQKkKQQQQKkkKJK.', '.KJKkKJQJQKkKJQJQKkkKJK.', 'KKKKKKKKKKKKKKKKKKKKKKKK', 'KJJJJJJJJJJJJJJJJJJJJJJK', 'KKKKKKKKKKKKKKKKKKKKKKKK', '.KLLLLLLLLLLLLLLLLLLLLK.', '.KLlLLLlLLLlLLLlLLLlLLK.', '.KLlLLLlLLLlLLLlLLLlLLK.', '.KllllllllllllllllllllK.', '.KKKKKKKKKKKKKKKKKKKKKK.']
};
INKS.k = '#4a3450';
INKS.f = '#7cc05c';

// Digits and signs of 3 by 5 pixels
const DIGITS = { ...['XXXX.XX.XX.XXXX', '.X.XX..X..X.XXX', 'XXX..XXXXX..XXX', 'XXX..XXXX..XXXX', 'X.XX.XXXX..X..X', 'XXXX..XXX..XXXX', 'XXXX..XXXX.XXXX', 'XXX..X..X.X..X.', 'XXXX.XXXXX.XXXX', 'XXXX.XXXX..XXXX'],
  '+': '....X.XXX.X....', '-': '......XXX......', '×': '...X.X.X.X.X...' };

/* ---------- From letters to a picture that can be copied quickly ---------- */

function makeSprite(rows, inks = INKS) {
  const sheet = document.createElement('canvas');
  sheet.width = Math.max(...rows.map(row => row.length));
  sheet.height = rows.length;
  const ink = sheet.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter === '.') return;
    ink.fillStyle = inks[letter];
    ink.fillRect(x, y, 1, 1);
  }));
  return sheet;
}

// The same picture, looking the other way
function mirror(sprite) {
  const sheet = document.createElement('canvas');
  sheet.width = sprite.width;
  sheet.height = sprite.height;
  const ink = sheet.getContext('2d');
  ink.translate(sprite.width, 0);
  ink.scale(-1, 1);
  ink.drawImage(sprite, 0, 0);
  return sheet;
}

const sprites = {};                // every picture is made only once

// state: 'white' for an animal that is just hit, 'sticky' for one with syrup on its feet, or nothing
function animalSprite(kind, frame, toRight, state = '') {
  const name = kind + frame + toRight + state;
  if (sprites[name]) return sprites[name];
  const inks = { ...INKS };
  if (state === 'white') for (const letter of Object.keys(inks)) if (!'KE'.includes(letter)) inks[letter] = '#ffffff';
  let rows = FRAMES[kind][frame];
  if (state === 'sticky') rows = rows.map((row, y) => (y >= rows.length - 2 ? row.replace(/[^.]/g, 'a') : row));
  const sprite = makeSprite(rows, inks);
  return sprites[name] = toRight ? sprite : mirror(sprite);
}

const towerSprite = (kind, level) => sprites[kind + level] ??= makeSprite([...DEVICES[kind], ...BASE], { ...INKS, ...BASES[level - 1] });
const thingSprite = (name, inks = {}) => sprites[name + JSON.stringify(inks)] ??= makeSprite(THINGS[name], { ...INKS, ...inks });
