/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  sprites.js: the small pictures, drawn as text. Every letter is one pixel, and INKS says which colour
  it has. A dot is see-through. So you can change a picture by typing other letters.
*/

const INKS = {
  K: '#150f26', W: '#fff6e0', S: '#eab088', s: '#b8745a', E: '#150f26',      // outline, white, skin, shadow on skin, eyes
  H: '#c9cede', h: '#8c93ad', R: '#e0344c', r: '#96203c',                    // grey hair, red scarf
  C: '#39415f', c: '#5a6589', B: '#241c38', P: '#22263a',                    // coat, light on the coat, shoes, trousers
  G: '#7ff0c4', g: '#2f7a5e', Y: '#ffc95e', L: '#7cc7ff', D: '#6b7290', N: '#7a4a2c'
};
// The enemies have the same body in other colours
const CLOTHES = {
  hero: {},
  runner: { C: '#f0912e', c: '#ffc067', H: '#f0912e', h: '#b05a18', R: '#b05a18', r: '#7c3a10', W: '#ffc067', P: '#4a3a5e' },
  gunman: { C: '#1f8fa8', c: '#5fd0dc', H: '#14566e', h: '#0d3a4e', R: '#14566e', r: '#0d3a4e', W: '#5fd0dc', P: '#263a56' },
  collector: { C: '#6b2f7a', c: '#a35bb3', H: '#2b2140', h: '#e0344c', R: '#d8b98a', r: '#a8845a', P: '#2b2140' }
};

/* ---------- People: 16 pixels wide and 20 high ----------
   A head, a body and legs, each seen from the front, from the back and from the side (looking to the right). */

const HEADS = {
  // Grey hair, and the knot and the ends of the scarf
  hero: {
    front: ['.....KKKKKK.....', '....KHHHHHHK....', '...KHHHHHHHHK...', '...KHhHHHHhHK...', '...KhSSSSSShK...', '...KSESSSSESK...', '...KSESSSSESK...', '....KSSssSSK....'],
    back: ['.....KKKKKK.....', '....KHHHHHHK....', '...KHHHHHHHHK...', '...KHHHHHHHHK...', '...KHHhHHhHHK...', '...KHHHHHHHHK...', '...KhHhHHhHhK...', '....KhhhhhhK....'],
    side: ['.....KKKKKK.....', '....KHHHHHHK....', '...KHHHHHHHHK...', '...KHHHHHHhSK...', '...KHHHhSSSSK...', '...KHHhSSSESK...', '...KhhSSSSESK...', '....KhSSSSSK....']
  },
  // A hood
  runner: {
    front: ['......KKKK......', '....KKCccCKK....', '...KCCccccCCK...', '...KCKKKKKKCK...', '..KCCKSSSSKCCK..', '..KCKSESSESKCK..', '..KCKSESSESKCK..', '...KCKSssSKCK...'],
    back: ['......KKKK......', '....KKCCCCKK....', '...KCCCCCCCCK...', '...KCCCccCCCK...', '..KCCCCccCCCCK..', '..KCCCCccCCCCK..', '..KCCChCChCCCK..', '...KChhhhhhCK...'],
    side: ['.....KKKK.......', '...KKCccCKK.....', '..KCCCccccCKK...', '..KCCCCCCKKSK...', '.KCCCCCCKSSSK...', '.KCCCCCCKSESK...', '..KCCCCCKSESK...', '..KKhhhCKSSK....']
  },
  // A hat with a wide brim
  gunman: {
    front: ['.....KKKKKK.....', '....KHHHHHHK....', '....KHHHHHHK....', '..KKKccccccKKK..', '.KHHHHHHHHHHHHK.', '..KKKhhhhhhKKK..', '...KSESSSSESK...', '....KSSssSSK....'],
    back: ['.....KKKKKK.....', '....KHHHHHHK....', '....KHHHHHHK....', '..KKKccccccKKK..', '.KHHHHHHHHHHHHK.', '..KKKhhhhhhKKK..', '...KhhhhhhhhK...', '....KSSSSSSK....'],
    side: ['.....KKKKK......', '....KHHHHHK.....', '....KHHHHHHK....', '..KKKccccccKKK..', '.KHHHHHHHHHHHHK.', '..KKKhhhSSSKKK..', '...KhhSSSSESK...', '....KsSSSSSK....']
  }
};
const BODIES = {
  hero: {
    front: ['...KRRRRRRRRK...', '..KCKRRrrRRKCK..', '.KCCCKWRRWKCCCK.', '.KCCccWRRWccCCK.', '.KCKCccWWccCKCK.', '.KSKCCcccrCCKSK.', '..KKCCCCCCCCKK..'],
    back: ['...KRRRRRRRRK...', '..KCRrRRRRrRCK..', '.KCCCKRKKRKCCCK.', '.KCCCKRKKRrKCCK.', '.KCKCKrKCKRKKCK.', '.KSKCCKCCCKCKSK.', '..KKCCCCCCCCKK..'],
    side: ['.KKKRRRRRRRK....', 'KRRRRRRRRRK.....', '.KKrKCCCCCcK....', '..KKCCCCCCcK....', '....KCCKCCcK....', '....KCCKSSCK....', '....KCCCCCCK....']
  },
  other: {
    front: ['....KRRRRRRK....', '..KKCCRrrRCCKK..', '.KCCCCCccCCCCCK.', '.KCCKCCccCCKCCK.', '.KCKKCCccCCKKCK.', '.KSKKCCccCCKKSK.', '..K.KCCCCCCK.K..'],
    back: ['....KRRRRRRK....', '..KKCCCCCCCCKK..', '.KCCCCCCCCCCCCK.', '.KCCKCCCCCCKCCK.', '.KCKKCCCCCCKKCK.', '.KSKKCCCCCCKKSK.', '..K.KCCCCCCK.K..'],
    side: ['....KRRRRRK.....', '....KCCCCCCK....', '....KCCCCCcK....', '....KCCKCCcK....', '....KCCKCCcK....', '....KCCKSSCK....', '....KCCCCCCK....']
  }
};
// The Collector, 24 pixels wide and 25 high. From the front and the back he is the same on both sides, so there are
// only the left halves here.
const COLLECTOR = {
  front: ['........KKKK', '.......KHHHH', '.......KHhhh', '.......KHHHH', '.....KKHHHHH', '.....KKKKKKK', '.......KSSSS', '.......KSESS', '.......KKKKK', '.......KsSSS',
    '....KKKRRRRR', '...KCCRRRRRR', '..KCCCCRRRRR', '.KCCCCCCRWWW', '.KCCKCCCcRWW', '.KCCKCCCCcRR', '.KCCKCCCCCcY', '.KSSKCCCCCCC', '.KSSKCCCCCcY', '..KK.KCCCCCC', '.....KCCCCCC',
    '.....KPPPPKK', '.....KPPPPK.', '....KBBBBBK.', '....KKKKKKK.'],
  back: ['........KKKK', '.......KHHHH', '.......KHhhh', '.......KHHHH', '.....KKHHHHH', '.....KKKKKKK', '.......KSSSS', '.......KSSSS', '.......KsSSS', '.......KKsss',
    '....KKKRRRRR', '...KCCRRRRRR', '..KCCCCRRRRR', '.KCCCCCCCCCC', '.KCCKCCCCCCC', '.KCCKCCCCCCK', '.KCCKCCCCCCK', '.KSSKCCCCCCK', '.KSSKCCCCCCK', '..KK.KCCCCCK', '.....KCCCCCK',
    '.....KPPPPKK', '.....KPPPPK.', '....KBBBBBK.', '....KKKKKKK.'],
  side: ['........KKKKKKK.........', '.......KHHHHHHHK........', '.......KHhhhhhHK........', '.......KHHHHHHHK........', '.....KKHHHHHHHHHKK......', '.....KKKKKKKKKKKKK......', '.......KSSSSSSK.........', '.......KSSSSESK.........', '.......KSSSKKKKK........', '.......KKSSSSK..........',
    '......KRRRRRRRRK........', '.....KRRRRRRRRRRK.......', '....KCCRRRRRRRRCK.......', '....KCCCCCCCCCCcK.......', '...KCCCCKCCCCCCcK.......', '...KCCCKCCCCCCCCK.......', '...KCCCKCCCCCCCCcK......', '...KCCCKSSSCCCCCcK......', '...KCCCCKSSCCCCCCK......', '....KCCCCCCCCCCCCK......', '....KCCCCCCCCCCCK.......',
    '.....KPPPPKPPPK.........', '.....KPPPKKPPPK.........', '.....KBBBBKBBBBK........', '.....KKKKKKKKKKK........']
};

// Standing, and two steps
const LEGS = {
  front: [
    ['....KPPKKPPK....', '....KPPKKPPK....', '....KPPKKPPK....', '....KBBKKBBK....', '....KKKKKKKK....'],
    ['....KPPKKPPK....', '....KPPKKPPK....', '....KBBKKPPK....', '....KKKKKBBK....', '........KKKK....'],
    ['....KPPKKPPK....', '....KPPKKPPK....', '....KPPKKBBK....', '....KBBKKKKK....', '....KKKK........']
  ],
  side: [
    ['....KPPPPPPK....', '.....KPPPPK.....', '.....KPPPPK.....', '.....KBBBBBK....', '.....KKKKKKK....'],
    ['....KPPPPPPK....', '....KPPKKPPK....', '...KPPK..KPPK...', '...KBBK..KBBBK..', '...KKK...KKKKK..'],
    ['....KPPPPPPK....', '.....KPPPPK.....', '....KBKPPK......', '.....KKBBBK.....', '......KKKKK.....']
  ]
};

/* ---------- Small pictures ---------- */

const PICTURES = {
  health: ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  recovery: ['..XXX..', '..XXX..', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '..XXX..', '..XXX..'],
  damage: ['.....XX', '....XXX', '...XXX.', 'X.XXX..', '.XXX...', '.XX....', 'X..X...'],
  speed: ['X..X...', 'XX.XX..', '.XX.XX.', '..XX.XX', '.XX.XX.', 'XX.XX..', 'X..X...'],
  fist: ['...........', '..XX.XX.XX.', '.XX.XX.XX.X', '.XX.XX.XX.X', '.XX.XX.XX.X', '.XXXXXXXXXX', '.X.......XX', '.XXXXXX.XXX', '..XXXXXXXX.', '...XXXXXX..', '...XXXXXX..'],
  palm: ['....X.X....', '..X.X.X.X..', '..X.X.X.X..', '..X.X.X.X..', '..X.X.X.X..', '..XXXXXXX..', 'X.XXXXXXX..', 'XXXXXXXXX..', '.XXXXXXXX..', '..XXXXXX...', '...XXXXX...'],
  foot: ['...XXXX....', '...XXXX....', '...XXXX....', '...........', '...XXXX....', '...XXXXX...', '...XXXXXXX.', '...XXXXXXXX', '...XXXXXXXX', '...........', '...XX.XXXXX'],
  legKick: ['..XX.......', '..XX.......', '.XXXX......', 'X.XX.......', '..XXX....X.', '..XXXXX...X', '..XX..XXX.X', '..XX....XX.', '..XX.....XX', '..XX.......', '.XXX.......'],
  auto: ['...XXXXX...', '..XX...XX.X', '.XX.....XXX', '.X.....XXXX', '...........', '...........', 'XXXX.....X.', 'XXX.....XX.', 'X.XX...XX..', '...XXXXX...', '...........'],
  moon: ['...XXXX....', '..XXX......', '.XXX.....X.', '.XXX....XXX', 'XXX......X.', 'XXX........', 'XXX........', '.XXX.......', '.XXXX...XX.', '..XXXXXXX..', '....XXXX...'],
  metro: ['..XXXXXX..', '.XXXXXXXX.', 'XX......XX', 'XX......XX', 'XX......XX', 'XXXXXXXXXX', 'XX.XXXX.XX', 'XXXXXXXXXX', '.XXXXXXXX.', '..X....X..', '.XX....XX.'],
  knife: ['........XX.', '.......XXX.', '......XXXX.', '.....XXXX..', '....XXXX...', '...XXXX....', '..X.XX.....', '.XXX.......', 'XXX.X......', 'XX.........', '...........'],
  pistol: ['...........', '.X.......X.', 'XXXXXXXXXXX', 'XXXXXXXXXXX', 'XXXXXXXXXXX', 'XXXX.X.....', '.XXX.X.....', '.XXXXX.....', '.XXX.......', '.XXX.......', 'XXXX.......'],
  wire: ['...XXXXX...', '..XX.X.XX..', '.XX..X..XX.', '.X...X...X.', 'XXX..X..XXX', '.X...X...X.', '.....X.....', '.....XX....', '......XX...', '.....XX....', '....XX.....']
};

// Numbers of 3 by 5 pixels, for the damage, and the letters that short() in game.js uses
const DIGITS = { ...['XXXX.XX.XX.XXXX', '.X.XX..X..X.XXX', 'XXX..XXXXX..XXX', 'XXX..XXXX..XXXX', 'X.XX.XXXX..X..X', 'XXXX..XXX..XXXX', 'XXXX..XXXX.XXXX', 'XXX..X..X.X..X.', 'XXXX.XXXXX.XXXX', 'XXXX.XXXX..XXXX'],
  K: 'X.XX.XXX.X.XX.X', M: 'X.XXXXXXXX.XX.X', B: 'XX.X.XXX.X.XXX.', T: 'XXX.X..X..X..X.', e: '....XXXXXX...XX' };

/* ---------- From letters to a picture that can be copied quickly ---------- */

function makeSprite(rows, inks = INKS) {
  const sheet = document.createElement('canvas');
  sheet.width = rows[0].length;
  sheet.height = rows.length;
  const ink = sheet.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter === '.') return;
    ink.fillStyle = inks[letter];
    ink.fillRect(x, y, 1, 1);
  }));
  return sheet;
}

const sprites = {};                // every picture is made only once

// view: front, back or side. frame: 0 stands, 1 and 2 are steps. White is for somebody who gets hit.
function personSprite(kind, view, frame, isWhite) {
  const name = kind + view + frame + isWhite;
  if (sprites[name]) return sprites[name];
  const rows = kind === 'collector' ? COLLECTOR[view].map(row => (view === 'side' ? row : row + [...row].reverse().join('')))
    : [...HEADS[kind][view], ...(BODIES[kind] ?? BODIES.other)[view], ...LEGS[view === 'side' ? 'side' : 'front'][frame]];
  const inks = { ...INKS, ...CLOTHES[kind] };
  if (isWhite) for (const letter of Object.keys(inks)) inks[letter] = letter === 'K' ? INKS.K : '#ffffff';
  return sprites[name] = makeSprite(rows, inks);
}

// The owl of the logo in pixels: seen from behind, with wide ears, arrows in its feathers and a mirror in its wing
const OWL = ['.V.......V.......', '.VVVVVVVVV..VVVV.', '.VVVVVVVVV.VWWLLV', '..VVVVVVV..VWLLLV', '..VVWVWVV..VLLLLV', '.VVVVWVVVV..VVVV.', '.VVVVVVVVV...VV..', '.VVWVWVVVVVVVVV..', '.VVVWVVVVVVVVV...', '.VVVVVVVVV...V...', '..VVVVVVV....V...', '...VV.VV.........'];
const owlSprite = () => sprites.owl ??= makeSprite(OWL, { V: '#43307a', W: '#fff6e0', L: '#7cc7ff' });

const pictureSprite = (name, colour) => sprites[name + colour] ??= makeSprite(PICTURES[name], { X: colour });

// The same pictures as <symbol> in the page, for the buttons and the numbers
function fillSymbols(holder) {
  holder.innerHTML = Object.entries(PICTURES).map(([name, rows]) => {
    const path = rows.flatMap((row, y) => [...row.matchAll(/X+/g)].map(({ 0: run, index }) => `M${index} ${y}h${run.length}v1h-${run.length}z`)).join('');
    return `<symbol id="${name}" viewBox="0 0 ${rows[0].length} ${rows.length}"><path d="${path}"/></symbol>`;
  }).join('');
}
