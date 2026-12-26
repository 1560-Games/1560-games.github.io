/*
  1560 Games Eel Pond, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: how the computer's eels choose where to swim. They see the same pond as you and follow the
  same rules: they are not faster and get nothing extra.

  Some times per second an eel thinks. It looks in eleven directions, and gives each of them points:
  minus points when there is another eel close by, plus points towards food or towards an eel it wants to stop.

  A skill is:
    every    it thinks once in this many steps, there are 120 steps in a second
    sight    how far it sees other eels
    sleepy   the chance that it does not look out at all, this time
    hunts    the chance per thought that it starts to cut off somebody smaller. 0: it never does
*/

const FOOD_SIGHT = 13;
const DIRECTIONS = [0, .3, -.3, .6, -.6, 1, -1, 1.5, -1.5, 2.2, -2.2];

function think(world, eel) {
  const { skill } = world, isSleepy = throwDice(world) < skill.sleepy;
  const target = huntOf(world, eel) ?? bestFood(world, eel);
  const wish = target ? Math.atan2(target.y - eel.y, target.x - eel.x) : eel.angle;
  const near = isSleepy ? [] : obstacles(world, eel, skill.sight);
  const free = Math.min(skill.sight, 3.2 + thickOf(eel) * 2);                  // so much room it wants in front

  let best = -Infinity;
  for (const turn of DIRECTIONS) {
    const angle = eel.angle + turn, right = Math.cos(angle), down = Math.sin(angle);
    let room = free;
    for (const { x, y, wide } of near) {
      const ahead = x * right + y * down;
      if (ahead > -wide * .5 && ahead < room && Math.abs(x * down - y * right) < wide) room = Math.max(0, ahead);
    }
    // Towards the bank there is less to do, and you get stuck there
    const toBank = Math.hypot(eel.x + right * 2.5, eel.y + down * 2.5) > world.radius - 1 ? 1.2 : 0;
    const points = Math.cos(turnTo(angle, wish)) * 1.5 - (1 - room / free) * 9 - Math.abs(turn) * .12 - toBank;
    if (points > best) { best = points; eel.aim = angle; }
  }
  eel.wants = Boolean(target?.isPrey) && eel.mass > 30 && best > 0;
}

// Everything it could bump into, seen from its head
function obstacles(world, eel, sight) {
  const list = [], own = thickOf(eel) + .3;
  for (const other of world.eels) {
    if (other === eel || !isIn(other)) continue;
    const wide = own + thickOf(other), { points } = other;
    if (Math.hypot(other.x - eel.x, other.y - eel.y) > lengthOf(other) + sight) continue;
    for (let i = 0; i < points.length; i += 4) {             // every second point is enough
      const x = points[i] - eel.x, y = points[i + 1] - eel.y;
      if (Math.abs(x) < sight && Math.abs(y) < sight) list.push({ x, y, wide });
    }
    // Where the other head will be in a moment
    for (const ahead of [0, .8, 1.6, 2.4]) list.push({ x: other.x + Math.cos(other.angle) * ahead - eel.x, y: other.y + Math.sin(other.angle) * ahead - eel.y, wide });
  }
  return list;
}

// Much and near is best. What lies behind it has to be worth the turn.
function bestFood(world, eel) {
  let best = null, most = 0;
  for (const shrimp of world.food) {
    const x = shrimp.x - eel.x, y = shrimp.y - eel.y;
    if (Math.abs(x) > FOOD_SIGHT || Math.abs(y) > FOOD_SIGHT) continue;
    const far = Math.hypot(x, y), front = (x * Math.cos(eel.angle) + y * Math.sin(eel.angle)) / (far || 1);
    const points = shrimp.worth / (far + 1.5) * (1.6 + front);
    if (points > most) { most = points; best = shrimp; }
  }
  return best;
}

// A place just in front of somebody smaller. Swimming there makes them bump into you.
// It keeps going after the same one for a while.
function huntOf(world, eel) {
  const { hunts } = world.skill;
  if (!hunts || eel.mass < 25) return null;
  let prey = eel.prey === undefined ? null : world.eels[eel.prey];
  if (prey && (!isIn(prey) || prey.safe || Math.hypot(prey.x - eel.x, prey.y - eel.y) > 11 || throwDice(world) < .06)) { prey = null; delete eel.prey; }
  if (!prey && throwDice(world) < hunts) {
    const at = world.eels.findIndex(other => other !== eel && isIn(other) && !other.safe && other.mass < eel.mass * 1.2 && Math.hypot(other.x - eel.x, other.y - eel.y) < 8);
    if (at !== -1) { eel.prey = at; prey = world.eels[at]; }
  }
  return prey && { x: prey.x + Math.cos(prey.angle) * 3.6, y: prey.y + Math.sin(prey.angle) * 3.6, isPrey: true };
}
