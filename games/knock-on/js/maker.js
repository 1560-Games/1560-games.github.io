/*
  1560 Games Knock-On, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  maker.js: makes new machines that can always be solved.

  It lets a ball fall and looks where it is going. In that place it puts a part, and it looks again. After a few
  parts it hangs the bell somewhere on the way. Then it takes some of the parts away: those are for you.
  So the maker never has to search for a solution: it began with one.

  made: { links: how many parts in a row, missing: how many you get, extra: parts you do not need }
  Changing anything here also changes the Daily machines.
*/

const LOOK = 1 / 120;

function makeMachine(seed, { links, missing, extra = 0 }, rule) {
  let step = 0;
  const dice = () => seededRandom(seed, step++), pick = list => list[Math.floor(dice() * list.length)];
  for (let i = 0; i < 400; i++) {
    // After many failures: a shorter machine
    const machine = tryMachine({ links: Math.max(1, links - Math.floor(i / 40)), missing: Math.max(1, missing - Math.floor(i / 80)), extra }, rule, dice, pick);
    if (machine) return machine;
  }
  return EASY[0];
}

const quarter = value => Math.round(value / GRID) * GRID;

function tryMachine({ links, missing, extra }, rule, dice, pick) {
  const startX = quarter(2 + dice() * 8), way = startX < BOARD.width / 2 ? 1 : -1;
  const world = { rule, machine: { things: [{ kind: 'ball', x: startX, y: 1.25 }] }, own: [] };
  setUp(world);
  let leader = 0, wayNow = way;            // the part everything depends on now, and where it goes
  const placed = [], path = [];            // path: where the balls have been
  const { things } = world.machine;
  const leaderBody = () => world.bodies.find(({ part }) => part === leader);

  for (let link = 0; link < links; link++) {
    const kinds = ['plank', 'plank', 'trampoline', 'belt', 'fan', 'dominoes'].filter(kind => kind !== 'dominoes' || link > 0);
    let isDone = false;
    if (link > 0 && dice() < .35) kinds.splice(0, 9, 'dominoes');
    for (let turn = 0; turn < 5 && !isDone; turn++) {
      const before = snapshot(world), ahead = lookAhead(world, leader, 1.3).filter(({ x, y, time }) => time > .25 && y > 2.5 && y < 12 && x > 1.2 && x < 10.8);
      restore(world, before);
      if (!ahead.length) return null;
      const spot = pick(ahead), news = newParts(turn > 2 ? 'plank' : pick(kinds), spot, wayNow, dice);
      if (!news || !news.every(thing => isFree(world, thing, path))) continue;
      const first = things.length;
      things.push(...news);
      news.forEach((thing, i) => world.bodies.push(...bodiesOf(thing, first + i, 10 + (first + i) * 4)));
      measureFans(world);
      const isRow = news.length > 1, next = isRow ? first + news.length - 1 : leader;
      if (follow(world, first, next, path)) {
        leader = next;
        if (Math.abs(leaderBody().right) > .4) wayNow = Math.sign(leaderBody().right);
        placed.push(...(isRow ? [first + 1, first + 2] : [first]));
        isDone = true;
      } else {
        things.length = first;
        restore(world, before);
        measureFans(world);
      }
    }
    if (!isDone) return null;
  }

  // The bell hangs where the ball comes later on, and not where anything has been
  const spots = lookAhead(world, leader, 2.6).filter(({ x, y, time }) => time > .4 && x > .8 && x < 11.2 && y > 1 && y < 13.25)
    .map(({ x, y }) => ({ kind: 'bell', x: quarter(x), y: quarter(y) }))
    .filter(bell => path.every(({ x, y }) => Math.hypot(x - bell.x, y - bell.y) > 1.35) &&
      things.every(thing => bodiesOf(thing, 0, 1).every(body => !touchesPlace(body, bell.x, bell.y, .55))));
  if (!spots.length) return null;
  things.push(spots[Math.floor((.4 + dice() * .6) * spots.length * .999)]);

  // Take away some parts, but only parts that are really needed
  const gone = new Set();
  while (gone.size < missing) {
    const rest = placed.filter(part => !gone.has(part));
    if (!rest.length) return null;
    gone.add(pick(rest));
  }
  const solution = things.filter((_, part) => gone.has(part)), stay = things.filter((_, part) => !gone.has(part));
  if (!rings(stay, solution, rule) || rings(stay, [], rule)) return null;
  for (const thing of solution) if (rings(stay, solution.filter(other => other !== thing), rule)) return null;
  // Placed a little to the side it must still work, or it would be a matter of luck
  for (const thing of solution) {
    const near = [[-GRID, 0], [GRID, 0], [0, -GRID], [0, GRID]].filter(([right, down]) => {
      const moved = { ...thing, x: thing.x + right, y: thing.y + down };
      return rings(stay, solution.map(other => (other === thing ? moved : other)), rule);
    });
    if (near.length < 2) return null;
  }
  const tray = {};
  for (const { kind } of solution) tray[kind] = (tray[kind] ?? 0) + 1;
  for (let i = 0; i < extra; i++) { const kind = pick(['plank', 'trampoline', 'belt', 'fan']); tray[kind] = (tray[kind] ?? 0) + 1; }
  return { things: stay, tray, solution };
}

/* ---------- Placing ---------- */

// Parts for this spot: { x, y } is where the middle of the ball will be
function newParts(kind, { x, y, right }, way, dice) {
  const steps = 1 + Math.floor(dice() * 3), shift = dice() - .5;
  // The middle of a part, when the ball touches its top there
  const under = (turn, thick) => ({ x: x - Math.sin(turn * TURN) * (.5 + thick) + shift * Math.cos(turn * TURN), y: y + Math.cos(turn * TURN) * (.5 + thick) + shift * Math.sin(turn * TURN) });
  const put = (thing, place) => onGrid(thing, place.x, place.y);
  if (kind === 'plank') { const turn = steps * way; return [put({ kind, turn: (turn + 12) % 12 }, under(turn, .25))]; }
  if (kind === 'trampoline') { const turn = (Math.floor(dice() * 3)) * way; return [put({ kind, turn: (turn + 24) % 24 }, under(turn, .25))]; }
  if (kind === 'belt') return [put({ kind, turn: way > 0 ? 0 : 12 }, under(0, .25))];
  if (kind === 'fan') { const turn = way > 0 ? pick3([0, 22, 23], dice) : pick3([12, 13, 14], dice); return [put({ kind, turn }, { x: x - Math.cos(turn * TURN) * 2, y: y - Math.sin(turn * TURN) * 2 })]; }
  // A shelf with two dominoes and a second ball. The ball must come in from the side.
  if (Math.abs(right) < 1.2) return null;
  const go = Math.sign(right), left = quarter(x), floor = quarter(y + .5), end = left + go * 3.5;
  if (end < .75 || end > 11.25 || floor > 12.5) return null;
  return [
    { kind: 'wall', wide: 5, high: .5, x: left + go * 1.5, y: floor + .25 },
    { kind: 'domino', x: left + go * 1.5, y: floor - .75 },
    { kind: 'domino', x: left + go * 2.5, y: floor - .75 },
    { kind: 'ball', x: end, y: floor - .5 }
  ];
}
const pick3 = (list, dice) => list[Math.floor(dice() * list.length)];

// Not on the way of what already happened, and not inside something else
function isFree(world, thing, path) {
  const { side, up, down } = boxOf(thing);
  if (thing.x - side < -.01 || thing.x + side > BOARD.width + .01 || thing.y - up < -.01 || thing.y + down > BOARD.height + .01) return false;
  const news = bodiesOf(thing, 0, 5000);
  if (path.some((place, i) => i % 4 === 0 && news.some(body => overlap(body, { ...makeRound(6000, .55, place.x, place.y) })))) return false;
  return world.machine.things.every((other, part) => bodiesOf(other, 0, 7000).every(theirs => news.every(body => !overlap(body, theirs)))) &&
    world.bodies.every(theirs => theirs.fixed || news.every(body => !overlap(body, theirs)));
}

/* ---------- Looking ahead ---------- */

const snapshot = ({ bodies, active, rung, isOn, time }) => ({ bodies: bodies.map(body => ({ ...body })), active: { ...active }, rung: { ...rung }, isOn, time, pushes: lastPushes });
function restore(world, { bodies, active, rung, isOn, time, pushes }) {
  Object.assign(world, { bodies: bodies.map(body => ({ ...body })), active: { ...active }, rung: { ...rung }, isOn, time });
  lastPushes = pushes;
}

// Where the leader goes in the next seconds, if nothing changes
function lookAhead(world, leader, seconds) {
  const places = [], body = world.bodies.find(({ part }) => part === leader);
  for (let time = 0; time < seconds; time += LOOK) {
    stepMachine(world, LOOK);
    places.push({ x: body.x, y: body.y, right: body.right, time });
    if (body.y > 13.4) break;
  }
  return places;
}

// Lets it run until the leader has touched the new part, or until the next leader rolls. Did that work?
function follow(world, part, next, path) {
  const body = world.bodies.find(other => other.part === next), balls = world.bodies.filter(({ round }) => round), places = [];
  let after = 0;
  for (let time = 0; time < 3.5 && after < .12; time += LOOK) {
    stepMachine(world, LOOK);
    for (const { x, y, isActive } of balls) if (isActive) places.push({ x, y });
    if (body.y > 13) return false;
    if (world.active[part] && Math.hypot(body.right, body.down) > .8) after += LOOK;
  }
  if (after < .12) return false;
  path.push(...places);
  return true;
}

function rings(things, own, rule) {
  const world = { rule, machine: { things }, own };
  setUp(world);
  for (let time = 0; time < 10; time += LOOK) {
    stepMachine(world, LOOK);
    if (hasRung(world)) return true;
    if (time > .3 && world.bodies.every(({ fixed, right, down }) => fixed || Math.hypot(right, down) < .1)) return false;
  }
  return false;
}
