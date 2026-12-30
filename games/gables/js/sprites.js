/*
  1560 Games Gable Cat, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  sprites.js: the small pictures, drawn as text. Every letter is one pixel, and INKS says which colour
  it has. A dot is see-through. So you can change a picture by typing other letters.
*/

const INKS = {
  K: '#2a2038', E: '#2a2038', W: '#fff8ea', w: '#d8cfc4', O: '#f0913a', o: '#c96a22', P: '#f0a0b0', R: '#e0344c',   // the cat
  G: '#9a98b0', g: '#74718c', V: '#7a5c9a', Y: '#ffb03a', B: '#4a3a52', S: '#ffffff', s: '#cfd3e2',                  // the birds
  D: '#8a5a34', d: '#6e4426', T: '#c89058',                                                                             // the dog
  F: '#7cc4e8', f: '#4a90c0', L: '#d8f2ff',                                                                             // the fish
  A: '#ffd24a', a: '#d9962a', H: '#fff0a8', N: '#8e5f38', n: '#6b4428'                                                  // the bell and wood
};

/* ---------- Everybody looks to the right, and stands on the lowest row ---------- */
const FRAMES = {
  sit: [
    ['..KK..............', '.KOOK.......KK..KK', '.KOOK......KOOKKOK', '..KOOK.....KOOOOOK', '...KOOK....KWEWWEK', '...KOOKKKKKKWWWPWK', '...KOOOOWWOKRRRRK.', '...KWOOOWWWWWWWK..', '...KWWWWWWWWWWWK..', '...KWWWWWWWWWWWK..', '...KWWKKKKKWWKWK..', '...KWWK...KWWKWK..', '...KKKK...KKKKKK..'],
    ['..................', '.KKK........KK..KK', 'KOOOK......KOOKKOK', '.KKOOK.....KOOOOOK', '...KOOK....KWWWWWK', '...KOOKKKKKKKWWKWK', '...KOOOOWWOKRRRRK.', '...KWOOOWWWWWWWK..', '...KWWWWWWWWWWWK..', '...KWWWWWWWWWWWK..', '...KWWKKKKKWWKWK..', '...KWWK...KWWKWK..', '...KKKK...KKKKKK..']
  ],
  run: [
    ['............KK..KK', '...........KOOKKOK', 'KKK........KOOOOOK', 'KOOKK......KWEWWEK', '.KOOOKKKKKKKWWWPWK', '..KKOOOWWOOKRRRRK.', '...KOOOWWOWWWWWK..', '...KWOWWWWWWWWWK..', '..KWWWWWWWWWWWWWK.', '.KWWKKKKKKKKKKWWWK', '.KWK..........KKWK', '.KK.............KK'],
    ['............KK..KK', '...........KOOKKOK', '.KK........KOOOOOK', '.KOKK......KWEWWEK', '..KOOKKKKKKKWWWPWK', '...KOOOWWOOKRRRRK.', '...KOOOWWOWWWWWK..', '...KWOWWWWWWWWWK..', '...KWWWWWWWWWWWK..', '....KWWWKKWWWWK...', '.....KKWWKWWKK....', '......KKKKKK......'],
  ],
  jump: [
    ['.............KK.KK', '............KOKKOK', '............KOOOOK', '...........KWEWWEK', '......KKKKKKWWWPWK', '..KKKKOOWWOKRRRRKK', '.KOOKOOOWWOWWWWWWK', 'KOOKKWOWWWWWWWKKK.', 'KKK.KWWWWWWWWK....', '...KWWWKKKKKK.....', '..KWWKK...........', '..KKK.............'],
  ],
  fall: [
    ['KK................', 'KOK.........KK..KK', 'KOOK.......KOOKKOK', '.KOOK......KOOOOOK', '..KOOKKKKKKKWEWWEK', '...KOOOWWOOKWWWPWK', '...KOOOWWOWRRRRRK.', '...KWOWWWWWWWWWK..', '...KWWWWWWWWWWWWK.', '...KWWKKKKKKKKWWWK', '...KWWK.......KKWK', '....KKK.........KK'],
  ],
  pigeon: [
    ['.......KKK..', '......KGGGK.', '......KGEGYY', '......KVVK..', 'KK...KKVVK..', 'KGKKKGGGGK..', 'KgGGGgGGGK..', '.KggggGGK...', '..KKKKKK....', '....P.P.....', '...PP.PP....'],
    ['............', '.......KKK..', '......KGGGK.', '......KGEGYY', 'KK...KKVVK..', 'KGKKKGVVGK..', 'KgGGGgGGGK..', '.KggggGGK...', '..KKKKKK....', '...P...P....', '..PP..PP....']
  ],
  gull: [
    ['..KK............', '..KBKK..........', '...KgggK........', '....KgggK..KKK..', '.....KgggKKSSSK.', '.KKKKKggggSSESYY', '.KSSSSSSSSSSSSY.', '..KKsssssssSKK..', '....KKKKKKKK....', '................', '................', '................'],
    ['................', '................', '................', '...........KKK..', '.KKKKKKKKKKSSSK.', '.KSSSggggSSSESYY', '..KKSgggggSSSSY.', '....KgggggssKK..', '....KgggKKKK....', '...KgggK........', '..KBKK..........', '..KK............']
  ],
  dog: [
    ['KK...........KKKK...', 'KDK.........KDDDDKK.', '.KDK.......KdKDDDDDK', '.KDK.......KdKDEDDDK', '..KDKKKKKKKKdKDDDDBK', '..KDDDDDDDDDKDTTTTK.', '..KDDDDDDDDDRRKKKK..', '..KDDDDDDDDDDDK.....', '..KTTDDDDDDDDDK.....', '..KDDKKKKKKDDDK.....', '..KDK.....KDKDK.....', '..KDK.....KDKDK.....', '..KKK.....KKKKK.....'],
    ['.KK..........KKKK...', '.KDK........KDDDDKK.', '.KDK.......KdKDDDDDK', '..KDK......KdKDEDDDK', '..KDKKKKKKKKdKDDDDBK', '..KDDDDDDDDDKDTTTTK.', '..KDDDDDDDDDRRKPKK..', '..KDDDDDDDDDDDKPK...', '..KTTDDDDDDDDDK.....', '..KDDKKKKKKDDDDK....', '.KDKDK....KDKKDDK...', '.KDKKDK..KDK..KDK...', '.KKK.KK..KK...KK....']
  ],
  fish: [['..KKKKK..K', '.KLFFFfKKf', 'KEFFFFFffK', 'KFFFFfKKfK', '.KKKKK..KK']],
  bell: [['.......KK.......', '......KNNK......', '......KKKK......', '.....KHAAaK.....', '....KHAAAAaK....', '....KHAAAAaK....', '...KHAAAAAAaK...', '...KHAAAAAAaK...', '...KHAAAAAAaK...', '..KHAAAAAAAAaK..', '..KHAAAAAAAAaK..', '.KHHAAAAAAAAaaK.', 'KAAAAAAAAAAAAaaK', 'KKKKKKKKKKKKKKKK', '......KaaK......', '.......KK.......']],
  paw: [['.K.KK.K.', 'KWKWWKWK', 'KWKWWKWK', '.K.KK.K.', '..KWWK..', '.KWWWWK.', '.KWWWWK.', '..KKKK..']]
};

// The other breeds are the same cat with other colours. marks: at some of these letters comes another colour, for spots or
// stripes. where: at which ones, x and y count from the top left.
const COATS = {
  ginger: { inks: {} },
  siamese: { inks: { O: '#5c4038', W: '#f4e6cc', P: '#c88a80', E: '#2f86dc', R: '#3c9a78' } },
  bengal: { inks: { O: '#d8923a', o: '#6a3c1c', W: '#f2cc8c', E: '#2c7a40', R: '#3a78c8' }, marks: 'OW', where: (x, y) => (x + y * 2) % 5 === 0 && y % 2 === 0 },
  coon: { inks: { O: '#8a7868', o: '#54463e', W: '#d6cabc', E: '#8a6a10', R: '#8a5ac0' }, marks: 'O', where: x => x % 3 === 0 }
};

// Digits and signs of 3 by 5 pixels
const DIGITS = { ...['XXXX.XX.XX.XXXX', '.X.XX..X..X.XXX', 'XXX..XXXXX..XXX', 'XXX..XXXX..XXXX', 'X.XX.XXXX..X..X', 'XXXX..XXX..XXXX', 'XXXX..XXXX.XXXX', 'XXX..X..X.X..X.', 'XXXX.XXXXX.XXXX', 'XXXX.XXXX..XXXX'],
  '+': '....X.XXX.X....', '-': '......XXX......' };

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

// The coat of a breed on a picture of the cat
function wearCoat(rows, { marks = '', where }) {
  return rows.map((row, y) => [...row].map((letter, x) => (marks.includes(letter) && where(x, y) ? 'o' : letter)).join(''));
}
function catSprite(name, frame = 0, toRight = true, breed = 'ginger') {
  const coat = COATS[breed];
  return sprites[`${name}${frame}${toRight}${breed}`] ??= makeSprite(wearCoat(FRAMES[name][frame], coat).map(row => (toRight ? row : [...row].reverse().join(''))), { ...INKS, ...coat.inks });
}

const sprites = {};                // every picture is made only once
function spriteOf(name, frame = 0, toRight = true) {
  return sprites[`${name}${frame}${toRight}`] ??= makeSprite(toRight ? FRAMES[name][frame] : FRAMES[name][frame].map(row => [...row].reverse().join('')));
}
