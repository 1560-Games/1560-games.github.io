/*
  1560 Games Knock-On, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: building and running a machine. Nothing here touches the page.
  The parts are in parts.js, the drawn machines in machines.js, the maker of new ones in maker.js.

  A machine is { things, tray, solution }:
    things     what is there already and stays there. Also `waits: true` for a fan or belt that needs the button.
    tray       what you get: { plank: 2, fan: 1 }
    solution   a way that works: a list of things, for the hints

  The world is:
    course, seed, amount, made, rule   where the machines come from, see makeKnockWorld()
    number     which machine this is, counted from 0
    machine    see above. It is saved with the game, so that a later version of the maker does not change it.
    own        the parts you placed: a list of things
    phase      'build', 'run' or 'done'
    solved, hints, tries, scores    in the whole game. scores: used parts, one for each machine in the mode that counts them
    lives      how many failures you may still have, or null
    over       null or 'finished'
  And while it runs:
    bodies     everything solid, see solid.js. Also: kind, part (its place in partsOf()) and isActive (moved, or touched by something that did)
    active     the parts that joined in: { part: true }
    rung       the bells and baskets that are done, by part
    isOn       was the button pressed?
    time, calm how long it runs, and how long nothing moves
*/

const GRAVITY = 14, FRICTION = .55;
const LONGEST = 25;                        // seconds. Then it is not going to happen any more
const HINT_SECONDS = 30;                   // what a hint costs you

const COURSES = { easy: EASY, medium: MEDIUM, hard: HARD };
const machinesIn = ({ course, amount }) => COURSES[course]?.length ?? amount;

/* ---------- Starting ---------- */

// course: 'easy', 'medium', 'hard', 'new' (made from the seed, in the way of `made`, see maker.js) or a key in FIELDS.
// amount: how many new machines, 0 is without end. counts: 'parts' when the score is the parts that joined in.
function makeKnockWorld({ course, seed, amount = 1, made = null, rule = {}, lives = null, counts = null }) {
  const world = {
    course, seed, amount, made, rule: { pull: GRAVITY, wind: 0, ...rule }, counts, lives,
    number: 0, solved: 0, hints: 0, tries: 0, scores: [], over: null
  };
  openMachine(world);
  return world;
}

function openMachine(world) {
  const { course, seed, number, made, rule } = world;
  world.machine = COURSES[course]?.[number] ?? FIELDS[course] ?? makeMachine(seed + number * 7919, made, rule);
  world.own = (world.machine.own ?? []).map(thing => ({ ...thing }));
  backToBuilding(world);
}

function backToBuilding(world) {
  Object.assign(world, { phase: 'build', bodies: [], active: {}, rung: {}, isOn: false, time: 0, calm: 0 });
}

const partsOf = ({ machine, own }) => [...machine.things, ...own];
const isGoal = ({ kind }) => kind === 'bell' || kind === 'basket';

/* ---------- Building ---------- */

const leftInTray = ({ machine, own }, kind) => (machine.tray[kind] ?? 0) - own.filter(thing => thing.kind === kind).length;

// How far a part reaches, to keep it inside the board
function boxOf(thing) {
  const { wide, high } = sizeOf(thing), angle = angleOf(thing), cos = Math.abs(Math.cos(angle)), sin = Math.abs(Math.sin(angle));
  const up = (wide * sin + high * cos) / 2, down = thing.kind === 'seesaw' ? SEESAW.base + .125 : up;
  return { side: (wide * cos + high * sin) / 2, up, down };
}

// The closest place on the grid where a part is inside the board
function onGrid(thing, x, y) {
  const { side, up, down } = boxOf(thing), snap = (value, least, most) => {
    const place = Math.max(least, Math.min(most, value));
    return Math.min(Math.floor(most / GRID + .001), Math.max(Math.ceil(least / GRID - .001), Math.round(place / GRID))) * GRID;
  };
  return { ...thing, x: snap(x, side, BOARD.width - side), y: snap(y, up, BOARD.height - down) };
}

// Things that never move may cross each other. Something loose may not begin inside something else.
function fits(world, thing, skip = -1) {
  const mine = bodiesOf(thing, 0, 1);
  const others = [...world.machine.things, ...world.own.filter((_, i) => i !== skip)];
  if (thing.kind === 'bell') return true;
  return others.every((other, i) => bodiesOf(other, 0, 10 * (i + 1)).every(theirs =>
    mine.every(body => (body.fixed && theirs.fixed) || !overlap(body, theirs))));
}

// A domino or a crate that hangs just above something goes down onto it
function settled(world, thing, skip = -1) {
  if (thing.kind !== 'domino' && thing.kind !== 'crate') return thing;
  for (let i = 1; i <= 8; i++) {
    const lower = { ...thing, y: thing.y + i * GRID };
    if (lower.y + sizeOf(thing).high / 2 > BOARD.height + .001 || !fits(world, lower, skip)) return { ...thing, y: thing.y + (i - 1) * GRID };
  }
  return thing;
}

function addPart(world, thing) {
  if (world.phase !== 'build' || leftInTray(world, thing.kind) < 1 || !fits(world, thing)) return [{ type: 'no' }];
  world.own.push(thing);
  return [{ type: 'place' }];
}
function changePart(world, index, thing) {
  if (world.phase !== 'build' || !fits(world, thing, index)) return [{ type: 'no' }];
  world.own[index] = thing;
  return [{ type: 'place' }];
}
function removePart(world, index) {
  if (world.phase !== 'build') return [];
  world.own.splice(index, 1);
  return [{ type: 'remove' }];
}

// Turns to the next way that fits
function turnedPart(world, index, steps) {
  const thing = world.own[index], { turns } = PARTS[thing.kind];
  for (let i = 1; i < turns; i++) {
    const turn = (((thing.turn ?? 0) + steps * i) % turns + turns) % turns, next = onGrid({ ...thing, turn }, thing.x, thing.y);
    if (fits(world, next, index)) return next;
  }
  return null;
}

const isSame = (one, two) => one.kind === two.kind && one.x === two.x && one.y === two.y && (one.turn ?? 0) === (two.turn ?? 0);

// Puts one part where it belongs, and moves away what stands there
function giveHint(world) {
  const { machine, own } = world;
  const wanted = (machine.solution ?? []).find(thing => !own.some(mine => isSame(mine, thing)));
  if (world.phase !== 'build' || !wanted) return [];
  const isRight = mine => machine.solution.some(thing => isSame(mine, thing));
  const loose = own.findIndex(mine => mine.kind === wanted.kind && !isRight(mine));
  if (loose >= 0) own.splice(loose, 1);
  world.own = own.filter(mine => isRight(mine) || fits({ machine: { things: [] }, own: [mine] }, wanted));
  world.own.push({ ...wanted });
  world.hints++;
  return [{ type: 'hint' }];
}

/* ---------- Running ---------- */

function startRun(world) {
  if (world.phase !== 'build') return [];
  setUp(world);
  Object.assign(world, { phase: 'run' });
  world.tries++;
  return [{ type: 'start' }];
}

// Makes the solid bodies. The maker uses this too.
function setUp(world) {
  const { width, height } = BOARD, side = (id, w, h, x, y) => ({ ...makeBody(id, boxShape(w, h), x, y, { fixed: true }), kind: 'frame' });
  world.bodies = [side(1, 40, 4, width / 2, height + 2), side(2, 4, 60, -2, 0), side(3, 4, 60, width + 2, 0), side(4, 40, 4, width / 2, -2)];
  partsOf(world).forEach((thing, part) => world.bodies.push(...bodiesOf(thing, part, 10 + part * 4)));
  Object.assign(world, { active: {}, rung: {}, isOn: false, time: 0, calm: 0 });
  measureFans(world);
  lastPushes = new Map();                  // solid.js remembers the pushes of the run before
}

// A fan blows until the first thing that stands fixed
function measureFans(world) {
  const fixed = world.bodies.filter(body => body.fixed && body.kind !== 'frame' && body.kind !== 'button');
  world.fans = partsOf(world).flatMap((thing, part) => {
    if (thing.kind !== 'fan') return [];
    const right = Math.cos(angleOf(thing)), down = Math.sin(angleOf(thing));
    let reach = .5;
    while (reach < FAN.reach && !fixed.some(body => body.part !== part && isInside(body, thing.x + right * reach, thing.y + down * reach))) reach += .1;
    return [{ part, x: thing.x, y: thing.y, right, down, reach, waits: Boolean(thing.waits) }];
  });
}

function blow(world, seconds) {
  for (const { part, x, y, right, down, reach, waits } of world.fans) {
    if (waits && !world.isOn) continue;
    for (const body of world.bodies) {
      if (body.fixed || body.pinned) continue;
      const far = (body.x - x) * right + (body.y - y) * down, aside = Math.abs((body.y - y) * right - (body.x - x) * down);
      if (far < 0 || far > reach || aside > FAN.wide) continue;
      const gain = FAN.power * (1 - far / (FAN.reach * 1.3)) * (body.round ? 1 : .45) * seconds;
      body.right += right * gain;
      body.down += down * gain;
      if (body.isActive) world.active[part] = true;
    }
  }
}

// One small step of everything that moves. Gives the events.
function stepMachine(world, seconds) {
  const { rule, bodies } = world, parts = partsOf(world), events = [];
  world.time += seconds;
  blow(world, seconds);
  for (const body of bodies) if (body.kind === 'belt') body.belt = parts[body.part].waits && !world.isOn ? 0 : (parts[body.part].turn ?? 0) < 12 ? BELT_SPEED : -BELT_SPEED;
  for (const body of bodies) if (!body.fixed) body.downBefore = body.down;
  const touches = stepSolids(bodies, seconds, { pull: { right: rule.wind, down: rule.pull }, friction: FRICTION });

  for (const { one, two, push } of touches) {
    for (const [body, other] of [[one, two], [two, one]]) {
      if (!body.isActive || other.kind === 'frame') continue;
      if (!other.isActive && !other.fixed && push > 0) other.isActive = true;
      if (world.active[other.part]) continue;
      world.active[other.part] = true;
      if (other.kind !== 'button') events.push({ type: 'knock', kind: other.kind, x: other.x, y: other.y });
    }
    if ((one.kind === 'button' && !two.fixed) || (two.kind === 'button' && !one.fixed)) {
      if (!world.isOn) events.push({ type: 'click' });
      world.isOn = true;
    }
    if ((one.spring || two.spring) && push > 0) {
      const body = one.spring ? two : one;
      if (body.down < body.downBefore - 4) events.push({ type: 'boing', part: (one.spring ? one : two).part });
    }
  }
  for (const body of bodies) if (!body.fixed && Math.hypot(body.right, body.down) > .8) {
    body.isActive = true;
    world.active[body.part] = true;
  }
  parts.forEach((thing, part) => {
    if (!isGoal(thing) || world.rung[part] === true) return;
    if (thing.kind === 'bell') {
      if (bodies.some(body => body.isActive && !body.fixed && !body.pinned && touchesPlace(body, thing.x, thing.y, .5))) ringNow(part);
      return;
    }
    // Something round must lie in the basket for a moment
    const isIn = bodies.some(body => body.round && body.isActive && Math.abs(body.x - thing.x) < .75 && Math.abs(body.y - thing.y) < .7);
    world.rung[part] = isIn ? (world.rung[part] || 0) + seconds : 0;
    if (world.rung[part] > .3) ringNow(part);
  });
  function ringNow(part) {
    world.rung[part] = world.active[part] = true;
    events.push({ type: 'ring', kind: parts[part].kind, x: parts[part].x, y: parts[part].y });
  }
  return events;
}

function touchesPlace(body, x, y, far) {
  if (body.round) return Math.hypot(body.x - x, body.y - y) < body.round + far;
  if (Math.hypot(body.x - x, body.y - y) > 1.6) return false;
  const [right, down] = [body.shape[1][0], body.shape[2][1]], cos = Math.cos(body.angle), sin = Math.sin(body.angle);
  const along = (x - body.x) * cos + (y - body.y) * sin, aside = (y - body.y) * cos - (x - body.x) * sin;
  return Math.hypot(Math.max(0, Math.abs(along) - right), Math.max(0, Math.abs(aside) - down)) < far;
}

const hasRung = world => partsOf(world).every((thing, part) => !isGoal(thing) || world.rung[part] === true) && partsOf(world).some(isGoal);
const goalsLeft = world => partsOf(world).filter((thing, part) => isGoal(thing) && world.rung[part] !== true).length;
// How many of your own parts joined in
const usedParts = ({ machine, own, active }) => own.filter((thing, i) => active[machine.things.length + i]).length;

function playKnock(world, seconds) {
  if (world.phase !== 'run') return [];
  const events = stepMachine(world, seconds);
  if (hasRung(world)) {
    world.phase = 'done';
    events.push({ type: 'solved', parts: usedParts(world) });
    return events;
  }
  const isStill = world.bodies.every(({ fixed, right, down, spin }) => fixed || (Math.hypot(right, down) < .15 && Math.abs(spin) < .2));
  world.calm = isStill ? world.calm + seconds : 0;
  if (world.calm > .8 || world.time > LONGEST) events.push(...stopRun(world));
  return events;
}

// It did not work, or you stopped it yourself
function stopRun(world) {
  if (world.phase !== 'run') return [];
  backToBuilding(world);
  if (world.lives !== null && --world.lives <= 0) { world.over = 'finished'; return [{ type: 'over' }]; }
  return [{ type: 'stopped' }];
}

// Goes on after a machine that works
function acceptMachine(world) {
  if (world.phase !== 'done') return [];
  world.solved++;
  world.scores.push(usedParts(world));
  if (machinesIn(world) && world.number + 1 >= machinesIn(world)) {
    world.over = 'finished';
    return [{ type: 'over' }];
  }
  world.number++;
  openMachine(world);
  return [{ type: 'next' }];
}
