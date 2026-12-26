/*
  1560 Games Belfries and Bastions, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  maps.js: makes all maps. Nothing is drawn by hand: a map comes from a number (the seed), and the same number
  always gives the same map. The campaign has a recipe that makes every battle a little harder.
*/

/* ---------- The campaign ---------- */

const BATTLES = 60;

// Per battle two numbers: which map we took, and within how many seconds you win for three stars (twice as long
// is still two stars). The first map from the recipe can be unfair. So tests/pick-battles.js tries maps until
// a computer player in your place wins often enough, and prints this list. Changing it gives other battles.
const PICKED = [
  [5, 65], [5, 75], [7, 70], [0, 85], [0, 65], [0, 90], [0, 65], [0, 90], [1, 115], [0, 100],   // 1 to 10
  [0, 80], [0, 100], [0, 90], [0, 90], [14, 150], [0, 75], [0, 145], [1, 155], [0, 110], [2, 195],   // 11 to 20
  [0, 140], [2, 110], [9, 190], [3, 160], [2, 195], [0, 150], [4, 160], [0, 220], [1, 115], [0, 210],   // 21 to 30
  [1, 165], [3, 160], [0, 240], [1, 195], [4, 160], [0, 210], [1, 180], [1, 170], [1, 215], [12, 145],   // 31 to 40
  [1, 195], [8, 225], [0, 210], [1, 205], [19, 255], [19, 145], [8, 175], [4, 215], [1, 170], [7, 240],   // 41 to 50
  [1, 235], [41, 110], [5, 175], [4, 210], [22, 140], [14, 120], [1, 235], [3, 180], [9, 250], [3, 235]   // 51 to 60
];

// What battle number n is like. Every few battles bring something new.
//   towers   how many there are     kinds    which kinds can be there, from KINDS in rules.js
//   ponds    how many pairs of ponds at most
//   soldiers how many are in your first tower. The enemies always have ten
function battleRecipe(n) {
  const kinds = ['belfry', ...(n >= 4 ? ['mill'] : []), ...(n >= 7 ? ['smithy'] : []), ...(n >= 11 ? ['bowmen'] : [])];
  const colours = n >= 9 && n % 6 === 3 ? 3 : n >= 18 && n % 6 === 0 ? 4 : 2;
  const rule = n < 15 || colours > 2 ? 'plain' : n % 10 === 5 ? 'single' : n % 10 === 0 ? 'apart' : 'plain';
  const towers = colours > 2 ? (n < 30 ? 12 : 16) : Math.min(14, 4 + 2 * Math.floor(n / 4));
  const brain = n <= 4 ? 'sleepy' : n <= 16 || (n < 40 && colours > 2) ? 'easy' : n <= 44 || colours > 2 ? 'medium' : 'hard';
  return { towers, kinds, colours, rule, brain, ponds: n < 3 ? 0 : 3, soldiers: (n <= 12 ? 14 : 10) + 4 * (colours - 2) };
}

function makeBattle(n) {
  const recipe = battleRecipe(n), seed = n * 1000 + (PICKED[n - 1]?.[0] ?? 0);
  let step = 0;
  const map = makeMap(() => seededRandom(seed, 1000000 + step++), recipe);
  map.towers[0].count = recipe.soldiers;
  return { ...map, rule: recipe.rule, seed, brains: [null, ...Array(recipe.colours - 1).fill(recipe.brain)] };
}

const parOf = n => PICKED[n - 1][1];

/* ---------- New maps ----------
   A new map is fair: every colour has the same view. For two players we make half of the map and turn it
   around. For three or four we make a quarter and mirror it both ways. `dice` gives a number from 0 up to 1.
   Changing anything here also changes the Daily game. */

const TWO_WAYS = [({ x, y }) => ({ x, y }), ({ x, y }) => ({ x: WIDE - x, y: HIGH - y })];
const FOUR_WAYS = [...TWO_WAYS, ({ x, y }) => ({ x: WIDE - x, y }), ({ x, y }) => ({ x, y: HIGH - y })];

function makeMap(dice, recipe) {
  for (;;) {
    const map = tryMap(dice, recipe);
    if (map && isGoodMap(map)) return map;
  }
}

// Without a number of towers the map gets 8, 10 or 12, or 12 with more than two colours
function tryMap(dice, { colours = 2, towers: wanted, kinds = Object.keys(KINDS), ponds: mostPonds = 3 } = {}) {
  const ways = colours > 2 ? FOUR_WAYS : TWO_WAYS, towers = [], ponds = [];
  const from = (low, high) => low + dice() * (high - low);
  const hasRoom = (places, room) => places.every((place, i) =>
    [...towers, ...places.slice(0, i)].every(tower => between(place, tower) >= room + (tower.size ?? 0)) && ponds.every(pond => between(place, pond) >= pond.size + 8));

  const add = (place, details) => {
    const places = ways.map(way => way(place));
    if (!hasRoom(places, 19)) return;
    towers.push(...places.map((each, i) => ({ ...each, ...details, owner: details.isStart && i < colours ? i : NOBODY })));
  };
  add(colours > 2 ? { x: from(10, 18), y: from(118, 128) } : { x: from(15, 85), y: from(112, 126) }, { count: 10, kind: 'belfry', isStart: true });
  wanted ??= colours > 2 ? 12 : 8 + 2 * Math.floor(dice() * 3);
  for (let tries = 0; tries < 80 && towers.length < wanted; tries++) {
    const kind = dice() < .55 ? 'belfry' : kinds[Math.floor(dice() * kinds.length)];
    add({ x: from(10, 90), y: from(12, 128) }, { count: Math.floor(from(4, 13)), kind });
  }
  if (towers.length < wanted) return null;
  for (let tries = Math.floor(dice() * (mostPonds + 1)); tries > 0; tries--) {
    const size = from(5, 8), pond = { x: from(8, 92), y: from(15, 125) }, places = ways.map(way => way(pond));
    if (places.every(place => towers.every(tower => between(place, tower) > size + 8))) ponds.push(...places.map(place => ({ ...place, size })));
  }
  return { towers: towers.map(({ isStart, ...tower }) => tower), ponds };
}

// Everybody has something to do close by, and no tower is out of reach
function isGoodMap({ towers, ponds }) {
  const world = makeBelfryWorld({ towers, ponds, brains: [] });
  const close = towers.length < 8 ? 80 : 55;                 // few towers stand further apart
  const near = i => towers.map((_, to) => to).filter(to => to !== i && between(towers[i], towers[to]) < close && !whyNoRoad(world, i, to));
  if (towers.some(({ owner }, i) => owner !== NOBODY && near(i).filter(to => towers[to].owner === NOBODY).length < 2)) return false;
  const found = new Set([0]);
  for (const i of found) near(i).forEach(to => found.add(to));          // a Set also visits what is added on the way
  return found.size === towers.length;
}
