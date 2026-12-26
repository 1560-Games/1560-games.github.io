/*
  1560 Games Eel Pond, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: how the eels swim, eat, grow and bump. Plays the game in small steps, and never touches the page.
  What the computer's eels want is in computer.js.

  The pond is a circle around 0, 0. Places are x (to the right) and y (down), an angle of 0 looks to the right.
  An eel is:
    x, y, angle   its head, and where it looks
    points        the way it came, from tail to head: x, y, x, y, ... with one point every GAP
    since         how far the head is past the last point
    mass          how much it has eaten. Length and thickness follow from that
    isFast        is it sprinting? That costs mass
    aim, wants    where it wants to go, and whether it wants to sprint
    safe          seconds in which nothing can happen to it, after it came into the pond
    back          for who is out of the pond: seconds until it comes back. null: still in the pond
  eels[0] is you.
*/

const GAP = .3;
const SPEED = 5.4, FAST = 9.6;     // per second
const TURN = 5;                    // radians per second, for a small eel. Large ones turn slower
const FAST_COST = 5, FAST_LEAST = 14;      // mass per second, and how much you need to sprint
const START_MASS = 10;
const SAFE = 2.5;                  // seconds
const BACK_RIVAL = 3, BACK_YOU = 1.5;
const EVERY = 4;                   // eating and bumping are looked at every so many steps
const LEFT_BEHIND = .7;            // the part of an eel that turns into food

const thickOf = eel => .3 * (1 + eel.mass / 60) ** .36;            // half its width
const lengthOf = eel => 2 + 1.55 * Math.sqrt(eel.mass);
const centimetres = mass => Math.round(mass + 20);
const isIn = eel => eel.back === null;
const twoDigits = number => Math.round(number * 100) / 100;       // keeps the saved game small
// The shortest turn from one angle to another, between minus and plus half a turn
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

// rule: 'endless', 'clock' (it ends after `seconds`, and you may come back) or 'last' (nobody comes back,
// and the pond gets smaller). sizes: the smallest and largest mass that rivals start with. skill: see computer.js
function makePondWorld({ rule, rivals, sizes, skill, radius, shrimps, seconds = null, smallest = null, seed }) {
  const world = {
    rule, sizes, skill, radius, first: radius, smallest, shrimps, seconds, seed, dice: 0, time: 0, tick: 0,
    eels: [], food: [], caught: 0, eaten: 0, most: START_MASS, place: null, over: null
  };
  for (let i = 0; i <= rivals; i++) {
    world.eels.push({ colour: i, back: 0 });
    comeIn(world, i);
  }
  while (world.food.length < shrimps) addShrimp(world);
  return world;
}

const throwDice = world => seededRandom(world.seed, world.dice++);

// A place in the pond, not too near the bank. The square root spreads them evenly over a circle.
function somewhere(world, part) {
  const far = Math.sqrt(throwDice(world)) * world.radius * part, angle = throwDice(world) * 2 * Math.PI;
  return [twoDigits(Math.cos(angle) * far), twoDigits(Math.sin(angle) * far)];
}

function addShrimp(world) {
  const [x, y] = somewhere(world, .96);
  world.food.push({ x, y, worth: throwDice(world) < .12 ? 3 : 1 });
}

// Puts an eel in the pond: of a few places the one that is furthest from all others
function comeIn(world, i) {
  let best = null;
  for (let tries = 0; tries < 8; tries++) {
    const [x, y] = somewhere(world, .85);
    const room = Math.min(99, ...world.eels.filter((eel, at) => at !== i && isIn(eel)).map(eel => Math.hypot(eel.x - x, eel.y - y) * (eel === world.eels[0] ? .7 : 1)));
    if (!best || room > best.room) best = { x, y, room };
  }
  const { x, y } = best, angle = Math.atan2(-y, -x), [least, most] = world.sizes;
  const mass = i ? least + throwDice(world) ** 2 * (most - least) : START_MASS;
  const eel = Object.assign(world.eels[i], { x, y, angle, aim: angle, wants: false, isFast: false, since: 0, mass, safe: SAFE, back: null, points: [] });
  // It comes in with its whole body behind it
  for (let far = Math.floor(lengthOf(eel) / GAP); far >= 0; far--) eel.points.push(twoDigits(x - Math.cos(angle) * far * GAP), twoDigits(y - Math.sin(angle) * far * GAP));
}

/* ---------- One step ---------- */

// input: { aim: an angle or null, fast }
// Returns what happened, as a list: { type, x, y, ... }
function playPond(world, seconds, input) {
  if (world.over) return [];
  const events = [], [you] = world.eels;
  world.time += seconds;
  world.tick++;
  if (world.smallest) world.radius = Math.max(world.smallest, world.first - world.time * .16);
  if (input.aim !== null) you.aim = input.aim;
  you.wants = input.fast;

  world.eels.forEach((eel, i) => {
    if (!isIn(eel)) {
      if (world.rule === 'last') return;
      eel.back -= seconds;
      if (eel.back <= 0) comeIn(world, i);
      return;
    }
    if (i && (world.tick + i * 5) % world.skill.every === 0) think(world, eel);         // in computer.js
    swim(world, eel, seconds);
  });
  if (world.tick % EVERY === 0) {
    for (const eel of world.eels) if (isIn(eel)) eat(world, eel, events);
    bump(world, events);
    while (world.food.length < world.shrimps * (world.radius / world.first) ** 2) addShrimp(world);
  }
  world.most = Math.max(world.most, you.mass);
  if (world.seconds && world.time >= world.seconds && !world.over) {
    world.over = 'time';
    events.push({ type: 'gong' }, { type: 'over' });
  }
  return events;
}

function swim(world, eel, seconds) {
  const most = TURN / (1 + eel.mass / 260) * seconds;
  eel.angle += Math.max(-most, Math.min(most, turnTo(eel.angle, eel.aim)));
  eel.isFast = eel.wants && eel.mass > FAST_LEAST;
  if (eel.isFast) {
    const before = Math.floor(eel.mass / 2);
    eel.mass -= FAST_COST * seconds;
    // Now and then something stays behind at the tail
    if (Math.floor(eel.mass / 2) !== before) world.food.push({ x: eel.points[0], y: eel.points[1], worth: 1 });
  }
  const distance = (eel.isFast ? FAST : SPEED) * seconds;
  eel.x += Math.cos(eel.angle) * distance;
  eel.y += Math.sin(eel.angle) * distance;
  eel.safe = Math.max(0, eel.safe - seconds);

  // The bank does no harm: you slide along it
  const far = Math.hypot(eel.x, eel.y), room = world.radius - thickOf(eel);
  if (far > room) { eel.x *= room / far; eel.y *= room / far; }

  eel.since += distance;
  if (eel.since >= GAP) {
    eel.since -= GAP;
    eel.points.push(twoDigits(eel.x), twoDigits(eel.y));
    const tooMany = eel.points.length / 2 - Math.floor(lengthOf(eel) / GAP) - 1;
    if (tooMany > 0) eel.points.splice(0, Math.min(tooMany, 2) * 2);          // shrinking goes little by little
  }
}

function eat(world, eel, events) {
  const reach = thickOf(eel) + .55, isYou = eel === world.eels[0];
  // The mouth is a bit in front of the middle of the head
  const x = eel.x + Math.cos(eel.angle) * .25, y = eel.y + Math.sin(eel.angle) * .25;
  world.food = world.food.filter(shrimp => {
    if (Math.abs(shrimp.x - x) > reach || Math.abs(shrimp.y - y) > reach || Math.hypot(shrimp.x - x, shrimp.y - y) > reach) return true;
    eel.mass += shrimp.worth;
    if (isYou) { world.eaten++; events.push({ type: 'eat', x: shrimp.x, y: shrimp.y }); }
    return false;
  });
}

// Which eel does this head bump into? Your own body is no problem, you can swim over it.
function bumpsInto(world, eel) {
  for (const other of world.eels) {
    if (other === eel || !isIn(other) || other.safe) continue;
    const near = thickOf(other) + thickOf(eel) * .55, { points } = other;
    if (Math.hypot(other.x - eel.x, other.y - eel.y) > lengthOf(other) + 2) continue;
    if (Math.hypot(other.x - eel.x, other.y - eel.y) < near) return other;
    for (let i = 0; i < points.length; i += 2) {
      const right = points[i] - eel.x, down = points[i + 1] - eel.y;
      if (right * right + down * down < near * near) return other;
    }
  }
  return null;
}

function bump(world, events) {
  const [you] = world.eels, hits = [];
  // First look at everybody, and only then take them out. So head against head is fair.
  for (const eel of world.eels) if (isIn(eel) && !eel.safe) { const other = bumpsInto(world, eel); if (other) hits.push([eel, other]); }
  if (!hits.length) return;
  const inPond = world.eels.filter(isIn).length;
  for (const [eel, other] of hits) {
    leave(world, eel);
    if (eel === you) events.push({ type: 'caught', x: eel.x, y: eel.y, eel });
    else {
      if (other === you) world.caught++;
      events.push({ type: other === you ? 'catch' : 'gone', x: eel.x, y: eel.y, eel });
    }
  }
  if (!isIn(you) && world.rule !== 'clock') {
    world.place = inPond - hits.length + 1;
    world.over = world.rule === 'last' && world.place === 1 ? 'won' : 'caught';
    events.push({ type: 'over' });
  } else if (world.rule === 'last' && isIn(you) && inPond - hits.length === 1) {
    world.place = 1;
    world.over = 'won';
    events.push({ type: 'win', x: you.x, y: you.y }, { type: 'over' });
  }
}

// The eel dives away, and what it had eaten floats where it was
function leave(world, eel) {
  const { points } = eel, amount = Math.max(4, Math.min(45, Math.round(eel.mass * LEFT_BEHIND / 2)));
  const worth = Math.max(1, Math.round(eel.mass * LEFT_BEHIND / amount));
  for (let i = 0; i < amount; i++) {
    const at = Math.floor(i / amount * points.length / 2) * 2;
    let x = points[at] + (throwDice(world) - .5) * .9, y = points[at + 1] + (throwDice(world) - .5) * .9;
    const far = Math.hypot(x, y), room = world.radius * .97;
    if (far > room) { x *= room / far; y *= room / far; }
    world.food.push({ x: twoDigits(x), y: twoDigits(y), worth });
  }
  eel.back = eel === world.eels[0] ? BACK_YOU : BACK_RIVAL;
  eel.points = [];
}

// Your place among everybody in the pond: 1 is the largest
const placeOf = world => 1 + world.eels.filter((eel, i) => i && isIn(eel) && eel.mass > world.eels[0].mass).length;
