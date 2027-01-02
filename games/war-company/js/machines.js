/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  machines.js: the eight ready-made machines, what their weapons do, and the levels.
  All numbers of the fighting are in this file, so this is the place to make a machine stronger or weaker.
  After a change, run tests/pick-maps.js: it looks again for maps that can be won.
*/

// Distances are in squares of the map (30 wide, 35 high), times in seconds.
//   body    what it drives or walks on: 'wheels', 'robot' or 'air'
//   armour  see HURTS below
//   sight   how far it sees; it can also shoot at what another machine of your side sees
//   needs   closer than this it cannot shoot
//   digs    its range once it has dug in, see rules.js
const MACHINES = {
  scout:   { price: 7,  body: 'wheels', armour: 'light', health: 65,  speed: 2.1,  sight: 7.5, range: 3.6, weapon: 'gun',    damage: 6,  reload: .4 },
  hunter:  { price: 10, body: 'wheels', armour: 'light', health: 60,  speed: 1.8,  sight: 5,   range: 4.8, weapon: 'rocket', damage: 32, reload: 2.4 },
  tank:    { price: 16, body: 'wheels', armour: 'heavy', health: 200, speed: 1,    sight: 4.5, range: 4,   weapon: 'cannon', damage: 30, reload: 1.5 },
  siege:   { price: 30, body: 'wheels', armour: 'heavy', health: 110, speed: .8,   sight: 4,   range: 10,  weapon: 'shell',  damage: 55, reload: 4, needs: 4, digs: 17 },
  rifle:   { price: 5,  body: 'robot',  armour: 'robot', health: 60,  speed: 1.15, sight: 5,   range: 3.2, weapon: 'gun',    damage: 5,  reload: .4 },
  rocket:  { price: 8,  body: 'robot',  armour: 'robot', health: 55,  speed: 1.05, sight: 4.5, range: 3.8, weapon: 'rocket', damage: 30, reload: 2.2 },
  drone:   { price: 10, body: 'air',    armour: 'air',   health: 80,  speed: 2,    sight: 6,   range: 3,   weapon: 'gun',    damage: 9,  reload: .4 },
  repair:  { price: 9,  body: 'wheels', armour: 'light', health: 110, speed: 1.2,  sight: 4,   range: 2.5, repairs: 8 }
};

// The two enemy buildings you can shoot at. They do not move and do not shoot.
const BUILDINGS = {
  workshop: { price: 0, body: 'building', armour: 'building', health: 420, speed: 0, sight: 5, range: 0 },
  radar:    { price: 0, body: 'building', armour: 'building', health: 260, speed: 0, sight: 9, range: 0 }
};
const KINDS = { ...MACHINES, ...BUILDINGS };

// The machines you can send now: the ready-made ones, or in a campaign your own designs, see designs.js
let army = MACHINES;
const useArmy = machines => { army = machines; };
const kindOf = id => army[id] ?? KINDS[id];

// How well each weapon works against each armour: 1 is normal, 0 cannot hit at all
const HURTS = {
  gun:    { robot: 1.2, light: 1,   heavy: .25, air: 1.1, building: .35 },
  cannon: { robot: .6,  light: 1,   heavy: 1.1, air: 0,   building: 1 },
  shell:  { robot: 1,   light: 1,   heavy: .8,  air: 0,   building: 1.5 },
  rocket: { robot: .4,  light: 1,   heavy: 1.9, air: 1.5, building: .8 }
};
const SPLASH = 1;                  // a shell also hits machines this close to its target, for half
const isHeavyWeapon = weapon => weapon !== 'gun';     // these damage a village

// fee      what the client pays, in thousands of credits
// budget   what your machines may cost together
// enemy    what the enemy's machines cost together, before pick-maps.js makes it more or less
// scouted  which part of the enemy groups you see before the battle
// pause    seconds between two new groups from the workshop
// better   how much more health and damage the enemy's machines have than the ready-made ones
// The last two levels are only in the campaign: by then you have done research.
const LEVELS = {
  easy:   { fee: 200, budget: 130, enemy: 80,  scouted: .8, pause: 26, about: 'aboutEasy' },
  medium: { fee: 300, budget: 145, enemy: 110, scouted: .6, pause: 22, about: 'aboutMedium' },
  hard:   { fee: 450, budget: 160, enemy: 145, scouted: .4, pause: 18, about: 'aboutHard' },
  severe: { fee: 700, budget: 170, enemy: 150, scouted: .4, pause: 18, better: 1.2 },
  extreme: { fee: 1000, budget: 180, enemy: 155, scouted: .3, pause: 17, better: 1.4 }
};
const SINGLE_LEVELS = Object.fromEntries(['easy', 'medium', 'hard'].map(level => [level, LEVELS[level]]));

// The same machine in the hands of the enemy
const enemyKinds = {};
function enemyKind(id, level) {
  const { better = 1 } = LEVELS[level], kind = KINDS[id];
  if (better === 1) return kind;
  return enemyKinds[level + id] ??= { ...kind, health: kind.health * better, ...(kind.damage && { damage: kind.damage * better }), ...(kind.repairs && { repairs: kind.repairs * better }) };
}
const SQUADS = 4, PER_SQUAD = 5;
