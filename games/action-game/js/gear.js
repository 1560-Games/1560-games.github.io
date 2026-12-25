/*
  Loose Ends, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  gear.js: the moves and weapons the hero owns, which of them are in use, and their upgrades.
  gear is saved with the game: { levels: { fist: 1, ... }, places: ['fist', ...] }
  levels has everything the hero owns, and places has the ones in use.
*/

const newGear = (ids = MOVES) => ({ levels: Object.fromEntries(ids.map(id => [id, 1])), places: ids.slice(0, PLACES) });
const owns = (gear, id) => Object.hasOwn(gear.levels, id);

// For giveWeapons() in rules.js
const weaponsOf = gear => gear.places.map(id => ({ id, level: gear.levels[id] }));

// Puts something you own in a place, instead of what was there
function useInstead(gear, id, old) {
  const place = gear.places.indexOf(old);
  if (owns(gear, id) && !gear.places.includes(id) && place !== -1) gear.places[place] = id;
}

// What is in a chest, or what a boss leaves: something new the first time, and after that an upgrade part. A part works
// by itself: it makes the lowest of the four you use a level better, without an end.
// Returns { id, isNew }: the new weapon, or the one that got better.
function takeReward(gear, gives) {
  const isNew = Boolean(gives) && !owns(gear, gives);
  if (isNew) gear.levels[gives] = 1;
  return { id: isNew ? gives : improve(gear), isNew };
}

function improve(gear) {
  const lowest = gear.places.reduce((best, id) => (gear.levels[id] < gear.levels[best] ? id : best));
  gear.levels[lowest]++;
  return lowest;
}

// Is a saved gear complete?
const isGear = gear => Boolean(gear?.levels) && Array.isArray(gear.places) && gear.places.length > 0 &&
  Object.entries(gear.levels).every(([id, level]) => Object.hasOwn(WEAPONS, id) && Number.isInteger(level)) && gear.places.every(id => owns(gear, id));

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') Object.assign(module.exports, { newGear, weaponsOf, takeReward, useInstead, improve });
