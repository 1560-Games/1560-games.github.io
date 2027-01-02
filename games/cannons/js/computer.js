/*
  1560 Games Tower for Tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player. Nothing here touches the page.

  1. makePlan() picks things to hit, mostly bells, and works out how hard to shoot for a few angles.
  2. It plays those plans on a copy of the world, and gives each result a number.
  3. It shoots the best one, but never exactly. With every shot it gets a little closer, as people do.
  It knows nothing that you cannot see: the same towers, and the same wind.
  All that takes time, so thinkStep() does a little at a time and the page keeps moving.
*/

// error: how far beside it shoots, as a part of its power. plans: how many it tries first. 1 is just going for it.
const COMPUTERS = {
  easy:   { error: .13, plans: 1 },
  medium: { error: .05, plans: 4 },
  hard:   { error: .02, plans: 10 }
};
const EMERGENCY = { angle: -1.1, power: .75, ball: 'iron' };      // when it finds nothing better
const THINK_TIME = 8;              // milliseconds for each call of thinkStep(), so that slow phones keep moving too
const PLAN_STEP = 1 / 60;          // larger steps than in the real game: half the work, and nearly the same
const LONG_ENOUGH = 1.8;           // seconds of a plan that it looks at, after the first bump

const copyOfWorld = world => JSON.parse(JSON.stringify(world));

// How hard to shoot at this angle to get a ball through (x, y), or null if that is impossible or the hill is in the way
function powerFor(world, angle, ball, x, y) {
  const way = wayOf(world.player), { radius } = BALLS[ball], step = 1 / 60, wind = windNow(world);
  // How far above the target it passes, and whether it gets over the hill
  const fly = power => {
    const place = startOfBall(world, angle, power, ball);
    let isFree = true;
    while ((x - place.x) * way > 0) {
      if (place.y > 2 || Math.abs(place.x) > 12) return { above: -9 };
      if (Math.abs(place.x) < 2.6 && world.hill && -place.y < hillAt(world.hill, place.x) + radius) isFree = false;
      place.right += wind * step; place.down += world.rule.pull * step;
      place.x += place.right * step; place.y += place.down * step;
    }
    return { above: y - place.y, isFree };
  };
  let low = 0, high = 1;
  if (fly(1).above < 0 || fly(0).above > 0) return null;
  for (let i = 0; i < 14; i++) { const middle = (low + high) / 2; if (fly(middle).above < 0) low = middle; else high = middle; }
  return fly(high).isFree ? high : null;
}

// How high the hill is at this place
function hillAt(corners, x) {
  let high = 0;
  corners.forEach(([x1, y1], i) => {
    const [x2, y2] = corners[(i + 1) % corners.length];
    if (x1 !== x2 && (x - x1) * (x - x2) <= 0) high = Math.max(high, -(y1 + (y2 - y1) * (x - x1) / (x2 - x1)));
  });
  return high;
}

// Something to hit, with a ball and an angle, and how hard that must be. null if that shot is impossible.
function makePlan(world, random) {
  const other = world.bodies.filter(({ side }) => side === 1 - world.player), bells = other.filter(({ kind, gone }) => kind === 'bell' && gone === null);
  const specials = Object.keys(world.stocks[world.player]).filter(ball => hasBall(world, ball));
  const { x, y } = random() < .75 && bells.length || !other.length ? pickFrom(bells, random) : pickFrom(other, random);
  const ball = specials.length && random() < .35 ? pickFrom(specials, random) : 'iron';
  const angle = -.25 - random() * 1.05, power = powerFor(world, angle, ball, x, y);
  return power === null ? null : { angle, power, ball };
}

// How good the world is for this player: bells first, and then how much still stands
function valueOf(world, player) {
  const standing = side => world.bodies.reduce((sum, body) => sum + (body.side === side && body.kind !== 'bell' ? 1 - body.damage * .5 : 0), 0);
  const value = side => bellsLeft(world, side) * 10 + standing(side) * .4;
  return value(player) - value(1 - player);
}

// `thought` is an empty object that lives as long as the turn. With thought.isHurried it stops trying and shoots. Gives the shot when it is ready, before that null.
function thinkStep(world, thought, random = Math.random) {
  const { error, plans } = world.computer;
  thought.plans ??= [];
  thought.tried ??= 0;
  thought.looked = (thought.looked ?? 0) + 1;
  if (thought.plans.length < plans && thought.looked < plans * 12) {
    const plan = makePlan(world, random);
    if (plan) thought.plans.push(plan);
    return null;
  }
  if (!thought.plans.length) thought.plans.push(EMERGENCY);
  if (plans > 1 && thought.tried < thought.plans.length && !(thought.isHurried && thought.best)) {
    asideSolids(() => tryPlan(world, thought, random));
    return null;
  }
  const { angle, power, ball } = thought.best ?? thought.plans[0], off = error * Math.max(.45, 1 - .09 * world.shots[world.player]);
  // Two dice make small mistakes more likely than large ones
  const beside = () => (random() + random() - 1) * off;
  return { angle: allowedAngle(angle + beside() * .6), power: Math.max(0, Math.min(1, power + beside())), ball };
}

// Plays a part of a plan on a copy. solid.js remembers pushes, so those of the copy are kept with the thought.
function tryPlan(world, thought, random) {
  const plan = thought.plans[thought.tried];
  if (!thought.copy) {
    thought.copy = copyOfWorld(world);
    shoot(thought.copy, plan.angle, plan.power, plan.ball);
  } else lastPushes = thought.pushes;
  const { copy } = thought;
  const start = performance.now();
  const isBusy = () => copy.flight !== null && !(copy.hitAt !== null && copy.flight - copy.hitAt > LONG_ENOUGH);
  while (isBusy() && performance.now() - start < THINK_TIME) fly(copy, PLAN_STEP, []);
  thought.pushes = lastPushes;
  if (isBusy()) return;
  // A special ball is worth something later too
  const value = valueOf(copy, world.player) - (plan.ball === 'iron' ? 0 : 2) + random() * .1;
  if (!thought.best || value > thought.best.value) thought.best = { ...plan, value };
  thought.tried++;
  thought.copy = null;
}
