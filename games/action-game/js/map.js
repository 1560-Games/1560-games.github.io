/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  map.js: Old town. What stands where, and who is waiting there.
  All places and sizes are in metres. x goes from left to right, y from the top of the street (0)
  to the bottom, where the hero starts. A new map is a new object like OLD_TOWN.
*/

const OLD_TOWN = {
  // Raise this when groups are added or moved: saved games remember the beaten ones by number, see game.js
  version: 3,
  width: 30,
  height: 82,

  // The hero starts here, and comes back here after losing. Enemies never come below `safeFrom`.
  start: { x: 15, y: 79.5 },
  safeFrom: 76.7,

  // Buildings. Nothing goes through them: no person, no bullet and no wire.
  walls: [
    { x: 0, y: 76, w: 12.8, h: 1 }, { x: 17.2, y: 76, w: 12.8, h: 1 },          // the gate of the safe house
    { x: 8, y: 64, w: 4.5, h: 2.6 },
    { x: 17, y: 56.4, w: 5, h: 2.8 },
    { x: 8, y: 48.6, w: 5.2, h: 2.6 },
    { x: 12.8, y: 40.4, w: 4.4, h: 2.4 },                                     // a newspaper stand in the middle
    { x: 8, y: 31, w: 4.6, h: 2.2 }, { x: 17.4, y: 31, w: 4.6, h: 2.2 },      // the way into the last yard
    { x: 0, y: 17, w: 13, h: 2 }, { x: 17, y: 17, w: 13, h: 2 },             // the gate of the square
    // The houses of the side streets
    { x: 0, y: 70.5, w: 4.5, h: 2.6 }, { x: 26, y: 64, w: 4, h: 2.6 },
    { x: 0, y: 53.5, w: 3.6, h: 2.6 }, { x: 25, y: 50.2, w: 5, h: 2.6 }, { x: 26, y: 41.4, w: 4, h: 2.4 },
    { x: 2.6, y: 35.2, w: 4, h: 2.6 }, { x: 24, y: 36, w: 3.6, h: 2.6 }, { x: 0, y: 27, w: 4, h: 2.6 }, { x: 26, y: 25.5, w: 4, h: 2.6 }
  ],

  // Low things. They stop people and bullets, but the wire goes over them.
  // Every gunman with `cover` gets a crate as well, see addCrates().
  low: [
    { x: 9.9, y: 69.6, w: 1.9, h: 4.1, kind: 'car', colour: 0 },
    { x: 18.6, y: 51.2, w: 1.9, h: 4.1, kind: 'car', colour: 1 },
    { x: 9.8, y: 35, w: 1.9, h: 4.1, kind: 'car', colour: 2 },
    { x: 19.3, y: 67.6, w: 1.3, h: 1.3, kind: 'tree' },
    { x: 9.5, y: 56.8, w: 1.3, h: 1.3, kind: 'tree' },
    { x: 19.3, y: 43.4, w: 1.3, h: 1.3, kind: 'tree' },
    { x: 5.4, y: 62.4, w: 1.3, h: 1.3, kind: 'tree' }, { x: 26.2, y: 70.4, w: 1.9, h: 4.1, kind: 'car', colour: 1 },
    { x: 4.6, y: 43.2, w: 1.9, h: 4.1, kind: 'car', colour: 2 }, { x: 23.4, y: 56, w: 1.3, h: 1.3, kind: 'tree' },
    { x: 1.4, y: 22, w: 1.3, h: 1.3, kind: 'tree' }, { x: 27.6, y: 20.6, w: 1.3, h: 1.3, kind: 'tree' },
    { x: 3, y: 8, w: 1.3, h: 1.3, kind: 'tree' }, { x: 25.7, y: 8, w: 1.3, h: 1.3, kind: 'tree' },
    // Next to the borders between the streets, see `streets`
    { x: 0, y: 57.3, w: .9, h: 1, kind: 'pillar' }, { x: 29.1, y: 57.3, w: .9, h: 1, kind: 'pillar' },
    { x: 0, y: 39.3, w: .9, h: 1, kind: 'pillar' }, { x: 29.1, y: 39.3, w: .9, h: 1, kind: 'pillar' },
    { x: 14.35, y: 27.4, w: 1.3, h: 1.3, kind: 'tree' },
    { x: 10.6, y: 4.4, w: 1.3, h: 1.3, kind: 'tree' }, { x: 18.1, y: 4.4, w: 1.3, h: 1.3, kind: 'tree' },
    { x: 10.6, y: 11.4, w: 1.3, h: 1.3, kind: 'tree' }, { x: 18.1, y: 11.4, w: 1.3, h: 1.3, kind: 'tree' }
  ],

  // Water. It stops people, but bullets and the wire go over it. The chest in the middle can only be
  // reached with the wire: it grabs the post on the other side and takes the hero across.
  water: [
    { x: 17.6, y: 69.6, w: 4.4, h: 1.2 }, { x: 17.6, y: 70.8, w: 1.4, h: 2.6 }, { x: 17.6, y: 73.4, w: 4.4, h: 1.2 },
    { x: 22, y: 69.6, w: 1.4, h: 5 }
  ],
  island: { x: 19, y: 70.8, w: 3, h: 2.6 },
  posts: [{ x: 19.6, y: 72.7 }, { x: 16.9, y: 72.7 }],

  // Every chest opens once a night. `gives` is what is in it the first time, after that it is an upgrade part.
  chests: [
    { id: 'wall', x: 9.6, y: 62.4, w: 1.2, h: .8, gives: 'knife' },
    { id: 'island', x: 20, y: 71.2, w: 1.2, h: .8 },
    { id: 'market', x: .8, y: 51.8, w: 1.2, h: .8 },
    { id: 'church', x: 28.2, y: 37, w: 1.2, h: .8 }
  ],

  // Only to look at
  drains: [[15, 73], [15, 65.6], [15, 51], [15, 39.6], [15, 29], [15, 9]],
  puddles: [[12.6, 72, 18], [18, 63.4, 13], [14.4, 50, 20], [19, 41, 15], [12.2, 28.6, 19], [17.6, 20.4, 14], [13, 13.6, 17],
    [5, 66, 15], [24.4, 67.6, 18], [2, 47.4, 16], [27, 54.6, 14], [6, 29, 17], [23, 28.6, 15], [22, 12, 18]],

  // The streets, from the safe house up. Each one goes from `top` down to the next. `needs` is how strong you
  // should be there in the first night, see strengthOf() in rules.js. The last one is the square of the boss.
  streets: [
    { name: 'gateStreet', top: 57.8, needs: 10 },
    { name: 'marketStreet', top: 39.8, needs: 20 },
    { name: 'churchStreet', top: 18, needs: 42 },
    { name: 'towerSquare', top: 0, needs: 75 }
  ],

  // Who waits where, from the safe house up. `strength` is a row in STRENGTHS in rules.js.
  // page:   what the hero learns from this enemy: health, damage, recovery or speed
  // cover:  stands behind a crate and steps aside to shoot; -1 is to the left, 1 to the right
  // from:   only there from this level on
  // street: a number from the list above
  // once:   does not come back until the next night
  // perch:  stands on a balcony of the wall with this number. Only the wire gets them down.
  // The last group is the boss.
  groups: [
    { street: 0, strength: 0, enemies: [
      { kind: 'runner', x: 13.6, y: 69, page: 'health' },
      { kind: 'runner', x: 16.6, y: 68.4, page: 'speed' },
      { kind: 'runner', x: 15, y: 67.4, page: 'recovery', from: 'hard' }
    ] },
    { street: 0, strength: 0, enemies: [
      { kind: 'gunman', x: 18.4, y: 61.2, cover: -1, page: 'damage' },
      { kind: 'runner', x: 14.4, y: 61.6, page: 'recovery' }
    ] },
    { street: 1, strength: 1, enemies: [
      { kind: 'runner', x: 11.4, y: 54.4, page: 'health' },
      { kind: 'runner', x: 14, y: 53.2, page: 'speed' },
      { kind: 'runner', x: 16.4, y: 54.2, page: 'damage', from: 'medium' }
    ] },
    { street: 1, strength: 1, enemies: [
      { kind: 'gunman', x: 16.6, y: 46.4, cover: 1, page: 'damage' },
      { kind: 'gunman', x: 10.6, y: 44.6, cover: 1, page: 'damage' },
      { kind: 'runner', x: 14, y: 45.4, page: 'recovery' }
    ] },
    { street: 2, strength: 2, enemies: [
      { kind: 'gunman', x: 18.6, y: 37.4, cover: -1, page: 'damage' },
      { kind: 'gunman', x: 13.6, y: 35.6, cover: 1, page: 'damage', from: 'medium' },
      { kind: 'runner', x: 16, y: 38.4, page: 'health' },
      { kind: 'runner', x: 15.4, y: 35, page: 'speed' }
    ] },
    { street: 2, strength: 3, enemies: [
      { kind: 'gunman', x: 11, y: 23.4, cover: 1, page: 'damage' },
      { kind: 'gunman', x: 19, y: 23.4, cover: -1, page: 'damage' },
      { kind: 'gunman', x: 15, y: 21.6, cover: 1, page: 'damage', from: 'medium' },
      { kind: 'runner', x: 13.2, y: 26, page: 'health' },
      { kind: 'runner', x: 16.8, y: 26, page: 'recovery' },
      { kind: 'runner', x: 15, y: 25, page: 'speed', from: 'hard' }
    ] },
    // The side streets
    { street: 0, strength: 0, enemies: [
      { kind: 'runner', x: 3, y: 68.4, page: 'damage' },
      { kind: 'runner', x: 5.4, y: 67.4, page: 'health' }
    ] },
    { street: 0, strength: 0, enemies: [
      { kind: 'gunman', x: 27, y: 61.2, cover: -1, page: 'damage' },
      { kind: 'runner', x: 25, y: 62.6, page: 'recovery' }
    ] },
    { street: 1, strength: 1, enemies: [
      { kind: 'runner', x: 2.6, y: 49.4, page: 'recovery' },
      { kind: 'runner', x: 5, y: 48.8, page: 'damage' },
      { kind: 'runner', x: 3.8, y: 48, page: 'health', from: 'hard' }
    ] },
    { street: 1, strength: 1, enemies: [
      { kind: 'gunman', x: 26, y: 46.8, cover: -1, page: 'damage' },
      { kind: 'runner', x: 23.6, y: 47.6, page: 'health' },
      { kind: 'runner', x: 24, y: 45.6, page: 'recovery', from: 'medium' }
    ] },
    { street: 2, strength: 2, enemies: [
      { kind: 'gunman', x: 5.4, y: 24, cover: 1, page: 'damage' },
      { kind: 'runner', x: 3, y: 32.6, page: 'health' },
      { kind: 'runner', x: 5.4, y: 31.4, page: 'recovery' }
    ] },
    { street: 2, strength: 3, enemies: [
      { kind: 'gunman', x: 24.4, y: 23.4, cover: -1, page: 'damage' },
      { kind: 'runner', x: 26.6, y: 31.8, page: 'recovery' },
      { kind: 'runner', x: 24.6, y: 30.4, page: 'health' },
      { kind: 'runner', x: 25.6, y: 33, page: 'damage', from: 'hard' }
    ] },
    { street: 1, strength: 1, once: true, enemies: [{ kind: 'gunman', x: 10.6, y: 50.5, perch: 4, page: 'damage' }] },
    { street: 2, strength: 2, once: true, enemies: [{ kind: 'gunman', x: 19.7, y: 32.5, perch: 7, page: 'damage' }] },
    // Things that stand still, see ENEMIES in rules.js. Each barrel stands where a group comes past.
    { street: 0, strength: 0, enemies: [{ kind: 'stash', x: 1.4, y: 74.6, page: 'health' }] },
    { street: 0, strength: 0, enemies: [{ kind: 'barrel', x: 15.4, y: 63.4 }, { kind: 'barrel', x: 24.4, y: 60.4 }] },
    { street: 0, strength: 0, enemies: [{ kind: 'stash', x: 28.6, y: 59.2, page: 'recovery' }] },
    { street: 1, strength: 1, enemies: [{ kind: 'turret', x: 2, y: 41.6, page: 'damage' }, { kind: 'stash', x: .8, y: 44, page: 'health' }] },
    { street: 1, strength: 1, enemies: [{ kind: 'barrel', x: 14.4, y: 47.4 }, { kind: 'barrel', x: 13, y: 54.6 }, { kind: 'barrel', x: 22.4, y: 46.4 }] },
    { street: 1, strength: 1, enemies: [{ kind: 'stash', x: 28.8, y: 48.6, page: 'damage' }] },
    { street: 2, strength: 2, enemies: [{ kind: 'turret', x: 22, y: 21, page: 'damage' }, { kind: 'barrel', x: 20.8, y: 26.4 }] },
    { street: 2, strength: 2, enemies: [{ kind: 'barrel', x: 15.4, y: 32.4 }, { kind: 'barrel', x: 4, y: 30 }] },
    { street: 2, strength: 2, enemies: [{ kind: 'stash', x: 1.2, y: 33.8, page: 'recovery' }, { kind: 'stash', x: 28.8, y: 28.8, page: 'health' }] },
    { street: 3, strength: 3, enemies: [{ kind: 'barrel', x: 8, y: 9 }, { kind: 'barrel', x: 22, y: 9 }] },
    { street: 3, strength: 3, once: true, enemies: [{ kind: 'collector', x: 15, y: 6.6, page: 'health' }] }
  ]
};

const PEEK = 1.5;                    // how far a gunman steps aside to shoot

/* ---------- Getting a map ready ----------
   readyMap() adds what is the same in every map, so that nobody has to write it down. */

const readyMap = map => furnish(addCrates(withAreas(map)));

// The rectangle that each street covers. In a map with streets on top of each other, `top` says it all.
function withAreas(map) {
  const bottomOf = number => (number ? map.streets[number - 1].top : map.safeFrom);
  return { ...map, streets: map.streets.map((street, number) =>
    (street.area ? street : { ...street, area: { x: 0, y: street.top, w: map.width, h: bottomOf(number) - street.top } })) };
}

// The number of the street at this place, or -1. On the line between two streets it is the first one.
const streetAt = ({ streets }, { x, y }) => streets.findIndex(({ area }) => x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h);

// The crate stands between the gunman and the hero, who comes from below
function addCrates(map) {
  const crates = map.groups.flatMap(({ enemies }) => enemies).filter(({ cover }) => cover)
    .map(({ x, y }) => ({ x: x - .8, y: y + .7, w: 1.6, h: 1, kind: 'crate' }));
  const chests = map.chests.map(chest => ({ ...chest, kind: 'chest' }));
  return { ...map, low: [...map.low, ...crates, ...chests] };
}

// The safe house is an apartment on the top floor of a block of flats. You look into it from above, and see the roof on both
// sides of it. The door is at the top, where the hero starts below it. drawHome() in draw-screen.js draws all this.
const ROOM_WIDTH = 11, FRONT = 1, DOOR = 2.6;    // metres. FRONT is how thick the wall with the door is.
// What stands in the room, from its top left corner. `right` counts from the right side, `up` from the bottom.
const FURNITURE = [
  { kind: 'bed', x: 0, y: 1, w: 1.9, h: 2.7 },
  { kind: 'sofa', x: 2.3, up: 0, w: 2.1, h: .9 },
  { kind: 'kitchen', right: 0, y: 0, w: 3.6, h: .7 },
  { kind: 'table', right: .9, y: 1.9, w: 1.4, h: .9 },
  { kind: 'plant', right: 0, up: 0, w: .8, h: .7 }
];

function furnish(map) {
  const { start, safeFrom, width, height } = map, y = safeFrom + FRONT, h = height - y, x = start.x - ROOM_WIDTH / 2, end = x + ROOM_WIDTH, door = start.x - DOOR / 2;
  const walls = [
    { x: 0, y: safeFrom, w: door, h: FRONT }, { x: door + DOOR, y: safeFrom, w: width - door - DOOR, h: FRONT },
    { x: 0, y, w: x, h }, { x: end, y, w: width - end, h }
  ].map(wall => ({ ...wall, isHome: true }));
  const furniture = FURNITURE.map(({ right, up, ...thing }) => ({
    ...thing, isHome: true, x: right === undefined ? x + thing.x : end - right - thing.w, y: up === undefined ? y + thing.y : height - up - thing.h
  }));
  return { ...map, home: { x, y, w: ROOM_WIDTH, h, door }, walls: [...map.walls, ...walls], low: [...map.low, ...furniture] };
}
