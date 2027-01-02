/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  designs.js: the machines you design yourself in a campaign.
  A design is { frame, armour, engine, computer, name }. The frame is a body with its weapon. For every frame this file
  knows the numbers of the plain machine, and each part makes those numbers better or worse, and the machine dearer or
  cheaper. With only standard parts, the first eight frames are exactly the ready-made machines of machines.js.
*/

// Bodies with a weapon that no ready-made machine has. `needs` is the research level in weapons.
const FRAMES = {
  ...MACHINES,
  gunTank:     { price: 14, body: 'wheels', armour: 'heavy', health: 200, speed: 1.05, sight: 4.5, range: 3.4, weapon: 'gun',    damage: 10, reload: .4 },
  rocketTank:  { price: 18, body: 'wheels', armour: 'heavy', health: 180, speed: .95,  sight: 4.5, range: 4.6, weapon: 'rocket', damage: 36, reload: 2.4, research: 1 },
  cannonCar:   { price: 11, body: 'wheels', armour: 'light', health: 65,  speed: 1.8,  sight: 5.5, range: 4,   weapon: 'cannon', damage: 24, reload: 1.7, research: 1 },
  cannonRobot: { price: 9,  body: 'robot',  armour: 'robot', health: 65,  speed: .95,  sight: 4.5, range: 3.6, weapon: 'cannon', damage: 20, reload: 1.8, research: 3 },
  rocketDrone: { price: 14, body: 'air',    armour: 'air',   health: 75,  speed: 1.8,  sight: 5.5, range: 3.6, weapon: 'rocket', damage: 26, reload: 2.6, research: 3 },
  bigRepair:   { price: 14, body: 'wheels', armour: 'light', health: 130, speed: 1.1,  sight: 4,   range: 3,   repairs: 13, research: 3 }
};

// The five bodies, each with the frames that it can be
const BODIES = {
  car:    ['scout', 'hunter', 'cannonCar'],
  tank:   ['tank', 'gunTank', 'siege', 'rocketTank'],
  robot:  ['rifle', 'rocket', 'cannonRobot'],
  drone:  ['drone', 'rocketDrone'],
  truck:  ['repair', 'bigRepair']
};
const bodyOf = frame => Object.keys(BODIES).find(body => BODIES[body].includes(frame));

// Parts: every number is multiplied by what stands here. `research` is the level you need in the field of that part.
const PARTS_FOR = {
  armour: {
    field: 'armour',
    choices: { thin: { price: .85, health: .75, speed: 1.1 }, plain: {}, thick: { price: 1.2, health: 1.35, speed: .9, research: 1 }, composite: { price: 1.35, health: 1.45, research: 3 } }
  },
  engine: {
    field: 'vehicles',
    choices: { small: { price: .9, speed: .8 }, plain: {}, strong: { price: 1.08, speed: 1.2, research: 1 }, turbo: { price: 1.18, speed: 1.45, research: 3 } }
  },
  computer: {
    field: 'computers',
    choices: { simple: { price: .88, sight: .85, reload: 1.12 }, plain: {}, aiming: { price: 1.12, sight: 1.1, reload: .87, research: 1 }, thinking: { price: 1.3, sight: 1.25, reload: .75, research: 3 } }
  }
};
const DESIGNS = 8;
const PLAIN_PARTS = { armour: 'plain', engine: 'plain', computer: 'plain' };
const readyMade = () => Object.keys(MACHINES).map(frame => ({ frame, ...PLAIN_PARTS, name: '' }));
const isPlain = design => Object.keys(PLAIN_PARTS).every(part => design[part] === 'plain');

// Gives the numbers of a design, in the form that rules.js and the screen use.
//   bonus   what your research adds to every machine, see bonusOf() in company.js
function kindOfDesign({ frame, armour, engine, computer }, bonus = {}) {
  const kind = { ...FRAMES[frame], frame, parts: { armour, engine, computer } };
  const times = (name, factor) => { if (kind[name]) kind[name] *= factor; };
  for (const [part, choice] of Object.entries(kind.parts)) {
    const { research, ...factors } = PARTS_FOR[part].choices[choice];
    for (const [name, factor] of Object.entries(factors)) times(name, factor);
  }
  for (const [name, factor] of Object.entries(bonus)) times(name, factor);
  // A truck does not shoot: a better computer makes it repair faster
  if (kind.repairs) kind.repairs /= { ...PARTS_FOR.computer.choices[computer] }.reload ?? 1;
  if (bonus.range) times('digs', bonus.range);
  kind.price = Math.max(2, Math.round(kind.price));
  return kind;
}

// A design in the plan is called design0 to design7
const designId = i => 'design' + i;
const armyOf = ({ designs }, bonus) => Object.fromEntries(designs.map((design, i) => [designId(i), kindOfDesign(design, bonus)]));

const isDesign = design => Boolean(design) && Object.hasOwn(FRAMES, design.frame) && typeof design.name === 'string' &&
  Object.keys(PARTS_FOR).every(part => Object.hasOwn(PARTS_FOR[part].choices, design[part]));
