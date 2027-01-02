/*
  1560 Games Tower for Tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  towers.js: builds the towers and the hill between them, from a seed. Nothing here touches the page.

  A tower is a pile of floors. Every floor comes from one of the makers in FLOORS, and a TOP goes on it. So a few small makers give
  thousands of different towers. makeTower() picks floors until all bells have a place.

  A piece is { kind, x, bottom, wide, high }: x is its middle, counted from the middle of the tower, and bottom is how high it starts.
  kind is 'stone', 'wood', 'roof' (a triangle) or 'bell'. A tower is the same seen from both sides, or nearly.
*/

const TOWER_WIDE = 3.6;
const BELL = { wide: .86, high: .9 };
const ROW = .7;                    // how high a row of stones is
const PLANK = .34;

const bell = (x, bottom, size = 1) => ({ kind: 'bell', x, bottom, wide: BELL.wide * size, high: BELL.high * size });
const block = (kind, x, bottom, wide, high) => ({ kind, x, bottom, wide, high });
// Blocks next to each other, from left to right
function row(kind, bottom, high, widths) {
  let left = -widths.reduce((sum, wide) => sum + wide, 0) / 2;
  return widths.map(wide => { left += wide; return block(kind, left - wide / 2, bottom, wide, high); });
}
// Posts at these places, with a beam on top
const posts = (kind, places, wide, high) => [...places.map(x => block(kind, x, 0, wide, high)), block('wood', 0, high, TOWER_WIDE, PLANK)];

const WHOLE = [1.2, 1.2, 1.2], SHIFTED = [.6, 1.2, 1.2, .6];

/* Every maker gets dice() and gives { bells, high, pieces }, with the pieces counted from the bottom of the floor */
const FLOORS = {
  masonry(dice) {
    const rows = dice() < .5 ? 1 : 2, first = dice() < .5;
    return { bells: 0, high: rows * ROW, pieces: Array.from({ length: rows }, (_, i) => row('stone', i * ROW, ROW, (i % 2 === 0) === first ? WHOLE : SHIFTED)).flat() };
  },
  crates(dice) {
    const high = .9 + dice() * .3;
    return { bells: 0, high: high + PLANK, pieces: [...row('wood', 0, high, WHOLE), block('wood', 0, high, TOWER_WIDE, PLANK)] };
  },
  arcade(dice) {
    const high = 1 + dice() * .5;
    return { bells: 0, high: high + PLANK, pieces: posts('stone', [-1.45, 0, 1.45], .6, high) };
  },
  // One bell between two walls
  chamber(dice) {
    const high = 1.25 + dice() * .35, wide = .6 + dice() * .25;
    return { bells: 1, high: high + PLANK, pieces: [...posts(dice() < .6 ? 'stone' : 'wood', [(wide - TOWER_WIDE) / 2, (TOWER_WIDE - wide) / 2], wide, high), bell(0, 0)] };
  },
  // Two bells with a post between them
  double(dice) {
    const high = 1.2 + dice() * .3, kind = dice() < .5 ? 'stone' : 'wood';
    return { bells: 2, high: high + PLANK, pieces: [...posts(kind, [-1.55, 0, 1.55], .5, high), bell(-.775, 0, .88), bell(.775, 0, .88)] };
  }
};
const TOPS = {
  // A bell in the open air, between two battlements
  open: () => ({ bells: 1, high: BELL.high, pieces: [block('stone', -1.45, 0, .7, .7), block('stone', 1.45, 0, .7, .7), bell(0, 0)] }),
  // A bell under a roof
  spire(dice) {
    const high = 1.25, roof = 1.3 + dice() * .7;
    return { bells: 1, high: high + PLANK + roof, pieces: [...posts('wood', [-1.5, 1.5], .5, high), bell(0, 0), block('roof', 0, high + PLANK, TOWER_WIDE * .96, roof)] };
  },
  battlements: () => ({ bells: 0, high: .7, pieces: [-1.45, 0, 1.45].map(x => block('stone', x, 0, .7, .7)) }),
  roof(dice) {
    const high = 1.2 + dice() * .9;
    return { bells: 0, high, pieces: [block('roof', 0, 0, TOWER_WIDE * .96, high)] };
  }
};

const pickFrom = (list, dice) => list[Math.floor(dice() * list.length)];

// high: how tall it may become, more or less. Every second floor without a bell is solid, so a tower is not only bells.
function makeTower(dice, { bells = 4, high = 9 } = {}) {
  const floors = [FLOORS.masonry(dice)], top = pickFrom(['open', 'spire', 'spire', 'battlements', 'roof'], dice);
  const topFloor = TOPS[top](dice);
  let left = bells - topFloor.bells, room = high - floors[0].high - topFloor.high, wasPlain = true;
  while (left > 0) {
    const needed = Math.ceil(left / 2) * 1.8;
    if (!wasPlain && room - needed > .6 && dice() < .75) {
      floors.push(FLOORS[pickFrom(room - needed > 1.5 ? ['masonry', 'crates', 'arcade'] : ['masonry'], dice)](dice));
      wasPlain = true;
    } else {
      // With little room left, two bells share a floor
      const isDouble = left > 1 && (room < left * 2.3 || dice() < .4);
      floors.push(FLOORS[isDouble ? 'double' : 'chamber'](dice));
      left -= floors.at(-1).bells;
      wasPlain = false;
    }
    room -= floors.at(-1).high;
  }
  // Not lower than three quarters of what was asked
  while (room > high * .25) { floors.splice(1, 0, FLOORS.masonry(dice)); room -= floors[1].high; }
  let bottom = 0;
  return [...floors, topFloor].flatMap(floor => {
    const pieces = floor.pieces.map(piece => ({ ...piece, bottom: piece.bottom + bottom }));
    bottom += floor.high;
    return pieces;
  });
}

const heightOf = pieces => Math.max(...pieces.map(({ bottom, high }) => bottom + high));

// The corners of the hill in the middle, or null for a flat field
function makeHill(dice, highest = 5.5) {
  const high = dice() * highest;
  if (high < .6) return null;
  const foot = 1.6 + dice() * .8, top = .25 + dice() * .5, lean = (dice() - .5) * .8;
  return [[lean - top, -high], [lean + top, -high], [foot * .8, -high * .45], [foot, 1], [-foot, 1], [-foot * .8, -high * .45]];
}
