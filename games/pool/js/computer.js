/*
  1560 Games Pool, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player. Nothing here touches the page.

  1. makePlans() looks at every ball it may hit and at every pocket: where must the cue ball touch that ball,
     so that it rolls into that pocket? Is the way free, and is the angle not too thin?
  2. tryPlan() plays the best plans on a copy of the table, and gives the result a number.
  3. The best one is played, but not exactly: a weaker level aims a bit more beside it.
  All that takes some time, so thinkStep() does a little at a time and the page keeps moving.
*/

// error: how far it aims beside, in radians (.01 is just over half a degree). plans: how many it tries.
const COMPUTERS = {
  easy:   { error: .045, plans: 4 },
  medium: { error: .016, plans: 8 },
  hard:   { error: .005, plans: 18 }
};

const angleTo = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);

// Every way to pot a ball straight, from this place of the cue ball. The easiest ones first.
function makePlans(world, cue = cueBall(world)) {
  const plans = [], { pockets } = partsOf(world), centre = { x: WIDE / 2, y: HIGH / 2 };
  for (const ball of world.balls) {
    if (!ball.number || !isTarget(world, ball.number)) continue;
    for (const pocket of pockets) {
      // Aim a bit inside the pocket, where the opening is
      const inside = Math.hypot(pocket.x - centre.x, pocket.y - centre.y);
      const mouth = { x: pocket.x + (centre.x - pocket.x) / inside * .3, y: pocket.y + (centre.y - pocket.y) / inside * .3 };
      const way = angleTo(ball, mouth), far = Math.hypot(mouth.x - ball.x, mouth.y - ball.y);
      const ghost = { x: ball.x - Math.cos(way) * 2 * BALL, y: ball.y - Math.sin(way) * 2 * BALL };
      const angle = angleTo(cue, ghost), toGhost = Math.hypot(ghost.x - cue.x, ghost.y - cue.y);
      const straight = Math.cos(angle - way);                  // 1 is straight on, 0 is only just touching
      if (straight < .17 || !isWayFree(world, cue, ghost, ball.number) || !isWayFree(world, ball, mouth, ball.number)) continue;
      const speed = Math.sqrt(2 * ROLLING * far * 1.5 + 6) / straight + toGhost * .35;
      plans.push({ angle, power: Math.min(1, Math.max(.12, (speed / TOP_SPEED) ** (1 / 1.5) * 1.12)), easy: straight * 3 - far * .1 - toGhost * .05, number: ball.number });
    }
  }
  return plans.sort((a, b) => b.easy - a.easy);
}

// Can a ball roll from one place to the other without touching another one?
function isWayFree(world, from, to, number) {
  const wall = { x1: from.x, y1: from.y, x2: to.x, y2: to.y };
  return world.balls.every(ball => {
    if (!ball.number || ball.number === number) return true;
    const { x, y } = closestOnWall(wall, ball.x, ball.y);
    return Math.hypot(ball.x - x, ball.y - y) > 2 * BALL + .01;
  });
}

const copyOf = world => ({ ...world, balls: world.balls.map(ball => ({ ...ball })), owns: [...world.owns], potted: [...world.potted] });

// Plays a plan on a copy and says how good that is for whoever shoots
function tryPlan(world, { angle, power, spin }) {
  const copy = copyOf(world), { player } = world, events = [];
  shoot(copy, angle, power, spin);
  for (let i = 0; i < 2400 && (copy.isRolling || copy.wait); i++) events.push(...playPool(copy, 1 / 60));
  if (copy.over !== null) return copy.over === player || copy.over === 'cleared' ? 100 : -100;
  if (events.some(({ type }) => type === 'foul')) return -20;
  const own = copy.shot.potted.filter(number => !world.owns[player] || kindOf(number) === world.owns[player]).length;
  if (copy.player !== player) return -Math.min(3, makePlans(copy).length * .5);    // the other one gets these chances
  // It stays its turn. Is there something easy next?
  return 10 + own + Math.max(-2, makePlans(copy)[0]?.easy ?? -2);
}

// `thought` is { plans, tried, best } and lives as long as the turn. Gives the shot when it is ready, before that null.
function thinkStep(world, thought) {
  const { error, plans } = COMPUTERS[world.computer];
  if (!thought.plans) {
    if (world.inHand) placeForComputer(world);
    thought.plans = world.isBreak ? [breakShot(world)] : listPlans(world, plans);
    thought.tried = 0;
    return null;
  }
  if (thought.tried < thought.plans.length) {
    const plan = thought.plans[thought.tried++], value = world.isBreak ? 0 : tryPlan(world, plan) + Math.random() * .1;
    if (!thought.best || value > thought.best.value) thought.best = { ...plan, value };
    return null;
  }
  const { angle, power, spin } = thought.best;
  // Two dice make small mistakes more likely than large ones
  return { angle: angle + (Math.random() + Math.random() - 1) * error, power: power * (1 + (Math.random() - .5) * error * 4), spin };
}

const breakShot = world => ({ angle: angleTo(cueBall(world), { x: FOOT.x + .1, y: FOOT.y }), power: .97, spin: .2 });

function listPlans(world, amount) {
  const straight = makePlans(world), list = [];
  for (const plan of straight.slice(0, amount)) {
    list.push({ ...plan, spin: 0 });
    // Only the strongest player also looks at where the cue ball ends
    if (world.computer === 'hard') list.push({ ...plan, spin: 1 }, { ...plan, spin: -.8 }, { ...plan, power: Math.min(1, plan.power * 1.35), spin: 0 });
  }
  if (list.length > 1) return list;
  // Nothing to pot: look all around, so that it at least hits the right ball, also by way of a cushion
  const cue = cueBall(world), around = [];
  for (let i = 0; i < 120; i++) {
    const angle = i / 120 * 2 * Math.PI, { ball } = firstTouch(world, cue, angle);
    if (ball && isTarget(world, ball.number)) around.push({ angle, power: .35, spin: 0 }, { angle, power: .6, spin: 0 });
    else if (!ball) around.push({ angle, power: .5, spin: 0 });
  }
  const direct = around.filter(({ angle }) => firstTouch(world, cue, angle).ball), rest = around.filter(plan => !direct.includes(plan));
  const pick = (all, most) => all.filter((_, i) => i % Math.ceil(all.length / most) === 0);
  return [...list, ...pick(direct, amount * 2), ...pick(rest, direct.length ? amount : amount * 5), { angle: 0, power: .5, spin: 0 }];
}

// With the ball in hand: the place with the easiest shot
function placeForComputer(world) {
  let best = { easy: -Infinity };
  for (let i = 0; i < 90; i++) {
    const x = .6 + (i % 9) / 8 * (WIDE - 1.2), y = .8 + Math.floor(i / 9) / 9 * (HIGH - 1.6);
    if (!isFreePlace(world, x, y)) continue;
    // Nothing to pot from here? Then at least a place from where it can hit the right ball
    const seen = world.balls.filter(ball => isTarget(world, ball.number) && ball.number && isWayFree(world, { x, y }, ball, ball.number));
    const easy = makePlans(world, { x, y })[0]?.easy ?? (seen.length ? -5 - Math.min(...seen.map(ball => Math.hypot(ball.x - x, ball.y - y))) * .1 : -9);
    if (easy > best.easy) best = { x, y, easy };
  }
  if (best.x !== undefined) placeCue(world, best.x, best.y);
}
