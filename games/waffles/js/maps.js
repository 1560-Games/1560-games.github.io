/*
  1560 Games Waffle Watch, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  maps.js: the twelve markets of the journey, and the makers of new maps for the other ways to play.

  A map is a list of texts, 12 rows of 9 letters. You can change a map by typing other letters:
    .  free ground, you can build here
    #  the road
    S  where the animals come in (there may be two)
    E  the waffle stall
    T  a tree        W  water        H  a house      (you cannot build on these)
  The road may not touch itself from the side, or the animals take the short cut.
*/

const COLUMNS_WIDE = 9, ROWS_HIGH = 12;

// waves: how many you have to survive. towers and kinds: what there is in this market, see rules.js.
// strength: how hard the animals are to scare. growth: how much harder every wave is than the one before.
// look: the colours, see draw-screen.js. seed: decides which animals come, so change it to get other waves.
const MARKETS = {
  bread: {
    waves: 5, coins: 160, strength: .8, growth: 1.05, look: 'village', seed: 11,
    towers: ['water', 'drum'], kinds: ['goose', 'mouse'],
    rows: ['....S....', '.T..#..T.', '....#....', '.####....', '.#.......', '.#....T..', '.#######.', '.......#.', '..T....#.', '....####.', '.T..#....', '....E..T.']
  },
  vegetables: {
    waves: 6, coins: 170, strength: .85, growth: 1.06, look: 'village', seed: 12,
    towers: ['water', 'drum', 'catapult'], kinds: ['goose', 'mouse', 'goat'],
    rows: ['.S.....T.', '.#.T.....', '.#..####.', '.#..#..#.', '.#..#..#.', '.####..#.', '.......#.', 'T..#####.', '...#.....', '...#..T..', '...###...', '.T...E...']
  },
  fish: {
    waves: 7, coins: 180, strength: .9, growth: 1.07, look: 'harbour', seed: 13,
    towers: ['water', 'drum', 'sling'], kinds: ['goose', 'mouse', 'gull'],
    rows: ['WWW....S.', 'WW.....#.', 'W..#####.', 'W..#.....', '...#..T..', '...#.....', '...#####.', 'W......#.', 'WW.....#.', 'WW..####.', 'WWW.#....', 'WWWWE....']
  },
  flowers: {
    waves: 8, coins: 180, strength: .95, growth: 1.075, look: 'village', seed: 14,
    towers: ['water', 'drum', 'catapult', 'syrup'], kinds: ['goose', 'mouse', 'goat', 'hen'],
    rows: ['T...S...T', '....#....', '.####....', '.#.......', '.#.#####.', '.#.#...#.', '.###...#.', '.......#.', '.T..####.', '....#....', '....##...', 'T....E..T']
  },
  butter: {
    waves: 8, coins: 200, strength: 1, growth: 1.08, look: 'town', seed: 15,
    towers: ['water', 'drum', 'catapult', 'syrup', 'sling'], kinds: ['goose', 'mouse', 'goat', 'gull', 'boar'],
    rows: ['HHH.S.HHH', 'H...#...H', '..###....', '..#......', '..#..HH..', '..#..HH..', '..#####..', '......#..', '......#..', '.######..', '.#.......', '.E.....HH']
  },
  horses: {
    waves: 9, coins: 200, strength: 1.1, growth: 1.085, look: 'town', seed: 16,
    towers: ['water', 'drum', 'catapult', 'syrup', 'sling'], kinds: ['goose', 'mouse', 'goat', 'boar', 'hen'],
    rows: ['S.......H', '#.#####.H', '#.#...#..', '###...#..', '......#..', '..HH..#..', '..HH..#..', '......#..', '..#####..', '..#......', '..####...', '.....E..H']
  },
  cheese: {
    waves: 10, coins: 220, strength: 1.1, growth: 1.085, look: 'town', seed: 17,
    towers: ['water', 'drum', 'catapult', 'syrup', 'sling'], kinds: ['goose', 'mouse', 'goat', 'gull', 'hen', 'boar'],
    rows: ['H.......S', '..#####.#', '..#...#.#', '..#...###', '..#......', '..#.WWW..', '..#.WWW..', '..#......', '..######.', '.......#.', 'H..#####.', 'HH.E.....']
  },
  harbour: {
    waves: 10, coins: 260, strength: .95, growth: 1.085, look: 'harbour', seed: 18,
    towers: ['water', 'drum', 'catapult', 'syrup', 'sling'], kinds: ['goose', 'mouse', 'gull', 'goat', 'hen'],
    rows: ['.S..W..S.', '.#..W..#.', '.#.WWW.#.', '.#..W..#.', '.##...##.', '..#...#..', '.##.W.##.', '.#.WWW.#.', '.#..W..#.', '.##...##.', '..#...#..', '..##E##..']
  },
  poultry: {
    waves: 11, coins: 230, strength: 1.05, growth: 1.09, look: 'village', seed: 19,
    towers: ['water', 'drum', 'catapult', 'syrup', 'sling'], kinds: ['goose', 'hen', 'gull', 'mouse'],
    rows: ['....S...T', '.T..#....', '....#.###', '.####.#.#', '.#....#.#', '.#.####.#', '.#.#....#', '.###.####', '.....#...', '.T...#...', '.....##..', 'T.....E..']
  },
  clogs: {
    waves: 12, coins: 240, strength: 1.2, growth: 1.09, look: 'snow', seed: 20,
    towers: ['water', 'drum', 'catapult', 'syrup', 'sling'], kinds: ['goose', 'mouse', 'goat', 'boar', 'gull', 'hen'],
    rows: ['T.S....TT', '..#.....T', '..######.', '.......#.', '.WW....#.', '.WWW.###.', '..WW.#...', '.....#...', '..####...', '..#....T.', '..####...', 'T....E..T']
  },
  cloth: {
    waves: 12, coins: 300, strength: 1.1, growth: 1.09, look: 'snow', seed: 21,
    towers: ['water', 'drum', 'catapult', 'syrup', 'sling'], kinds: ['goose', 'mouse', 'goat', 'boar', 'gull', 'hen'],
    rows: ['S...T...S', '#.......#', '###...###', '..#...#..', '..#.H.#..', '###.H.###', '#...H...#', '#...H...#', '###...###', '..#...#..', '..#...#..', 'T.##E##.T']
  },
  fair: {
    waves: 20, coins: 260, strength: 1.15, growth: 1.09, look: 'night', seed: 22,
    towers: ['water', 'drum', 'catapult', 'syrup', 'sling'], kinds: ['goose', 'mouse', 'goat', 'boar', 'gull', 'hen', 'bear'],
    rows: ['HH..S..HH', 'H...#...H', '.####....', '.#...###.', '.#...#.#.', '.#.###.#.', '.#.#...#.', '.###...#.', '.......#.', '..######.', '..#......', 'H.E....HH']
  }
};

/* ---------- Making a new map ---------- */

const NEXT_TO = [[0, 1], [1, 0], [-1, 0], [0, -1]];

// Winds a road from (x, y) to (toX, toY) inside the columns `from` to `to`, by trying: a step at a time in
// a random direction, and back when it gets stuck. dice() gives a number from 0 up to 1.
function windRoad(dice, { x, y, toX, toY, from, to, shortest, longest }) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const road = [[x, y]], isRoad = (a, b) => road.some(([c, d]) => a === c && b === d);
    let way = [0, 1];
    while (road.length <= longest) {
      const [a, b] = road.at(-1);
      if (a === toX && b === toY) { if (road.length >= shortest) return road; break; }
      const ways = NEXT_TO.filter(([right, down]) => {
        const c = a + right, d = b + down;
        if (c < from || c > to || d < 1 || d > toY || (d === toY && c !== toX)) return false;
        // Only the last step may touch the road, or there would be a short cut
        return NEXT_TO.every(([r, w]) => (c + r === a && d + w === b) || !isRoad(c + r, d + w));
      });
      if (!ways.length) break;
      // Usually straight on: that looks better than a zigzag
      const goesOn = ways.find(other => other[0] === way[0] && other[1] === way[1]);
      way = goesOn && dice() < .55 ? goesOn : ways[Math.floor(dice() * ways.length)];
      road.push([a + way[0], b + way[1]]);
    }
  }
  return null;
}

function drawRows(roads, dice, amount) {
  const cells = Array.from({ length: ROWS_HIGH }, () => Array(COLUMNS_WIDE).fill('.'));
  for (const road of roads) road.forEach(([x, y], i) => { cells[y][x] = i === 0 ? 'S' : i === road.length - 1 ? 'E' : '#'; });
  // Some trees and water, where they do not take the best places: not next to the road
  for (let i = 0; i < amount * 4 && amount > 0; i++) {
    const x = Math.floor(dice() * COLUMNS_WIDE), y = Math.floor(dice() * ROWS_HIGH);
    const isBeside = NEXT_TO.some(([a, b]) => '#SE'.includes(cells[y + b]?.[x + a] ?? '.') );
    if (cells[y][x] !== '.' || isBeside) continue;
    cells[y][x] = dice() < .7 ? 'T' : 'W';
    amount--;
  }
  return cells.map(row => row.join(''));
}

// One winding road from the top to the bottom
function makeWindingMap(dice) {
  const x = 1 + Math.floor(dice() * 7), toX = 1 + Math.floor(dice() * 7);
  const road = windRoad(dice, { x, y: 0, toX, toY: 11, from: 0, to: 8, shortest: 30, longest: 42 });
  return road ? drawRows([road], dice, 7) : MARKETS.bread.rows;
}

// Two roads that meet at the stall in the middle
function makeDoubleMap(dice) {
  const left = windRoad(dice, { x: Math.floor(dice() * 3), y: 0, toX: 3, toY: 11, from: 0, to: 3, shortest: 17, longest: 24 });
  const right = windRoad(dice, { x: 6 + Math.floor(dice() * 3), y: 0, toX: 5, toY: 11, from: 5, to: 8, shortest: 17, longest: 24 });
  if (!left || !right) return MARKETS.harbour.rows;
  const rows = drawRows([left, right], dice, 4);
  rows[11] = rows[11].slice(0, 3) + '#E#' + rows[11].slice(6);
  return rows;
}

// No road at all: you build the maze yourself
const makeOpenMap = dice => drawRows([[[4, 0], [4, 11]]], dice, 5);
