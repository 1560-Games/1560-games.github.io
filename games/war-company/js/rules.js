/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the battle. It plays in steps of a tenth of a second and never touches the page.
  There are no dice here: the same plan on the same map always gives the same battle. That also makes it easy to
  look at a moment again: play the battle from the start up to there.

  A battle has squads, and a squad has machines. A squad follows its path with one point, `way`, and its machines
  keep their own place around that point. The enemy's groups are squads too and follow the same rules.
*/

const STEP = .1;
const LONGEST = 180;               // seconds: then the battle stops
const QUIET = 9;                   // so long without a shot, and with nobody on the way: also over
const TAKING = 5;                  // seconds for one robot to take a target; with more it goes faster
const MAX_VILLAGE_HITS = 3;        // more heavy shots than this in the village, and that target is lost

// Orders of a squad: 'attack', 'hold', 'escort', 'careful' (pull back at half strength) and 'reserve'
const ORDERS = ['attack', 'hold', 'escort', 'careful', 'reserve'];
const startOf = i => ({ x: (i + .5) * WIDE / SQUADS, y: START_ROW + 1 });

// Where each machine drives, seen from the middle of its squad: across the path and behind the middle
const FORMATION = [[0, 0], [-1, .3], [1, .3], [-.6, 1.2], [.6, 1.2]];

const pathBody = machines => (machines.some(id => kindOf(id).body === 'wheels') ? 'wheels' : machines.some(id => kindOf(id).body === 'robot') ? 'robot' : 'air');

/* ---------- The start ---------- */

// plan: a list of { machines: ['tank', ...], route: [{ x, y }, ...], order, leader } for each of your squads
function makeBattle(map, plan) {
  const battle = {
    map, time: 0, steps: 0, over: false, quiet: 0, squads: [], units: [], events: [], hits: [], shots: [],
    targets: map.targets.map(target => ({ ...target, progress: 0, state: 'open' })), villageHits: 0, waves: 0
  };
  plan.forEach((squad, i) => {
    if (!squad.machines.length) return;
    addSquad(battle, { side: 0, number: i, machines: squad.machines, order: squad.order, leader: squad.leader, start: startOf(i), stops: squad.order === 'escort' || squad.order === 'reserve' ? [] : squad.route });
  });
  map.groups.forEach((group, i) => addSquad(battle, { side: 1, number: i, machines: group.machines, order: group.order, start: group, stops: group.to ? [group.to] : [], group: i }));
  for (const target of battle.targets) if (target.how === 'destroy') target.unit = addUnit(battle, { side: 1, squad: null, id: target.kind, x: target.x, y: target.y, slot: 0 });
  look(battle);
  return battle;
}

function addSquad(battle, { side, number, machines, order, leader, start, stops, group }) {
  const { map } = battle, body = pathBody(machines), from = middleOf(nearestSquare(map, body, start));
  const squad = {
    side, number, order, leader, body, group, path: makePath(map, body, from, stops), way: 0, at: from, home: from,
    isFighting: false, isChasing: false, isMoving: false, still: 0, clock: 0, units: []
  };
  squad.end = squad.path.points.at(-1);
  machines.forEach((id, slot) => squad.units.push(addUnit(battle, { side, squad, id, slot, ...from })));
  for (const unit of squad.units) Object.assign(unit, placeInSquad(battle, unit));
  squad.full = strengthOf(squad);
  battle.squads.push(squad);
  return squad;
}

function addUnit(battle, { side, squad, id, slot, x, y }) {
  const kind = side ? enemyKind(id, battle.map.level) : kindOf(id);
  const unit = { key: battle.units.length, side, squad, id, kind, slot, x, y, health: kind.health, reload: 0, target: null, isSeen: false, wasSeen: false, isMoving: false, dx: 0, dy: side ? 1 : -1, dealt: 0, isGone: false, dug: kind.digs && side ? 1 : 0 };
  battle.units.push(unit);
  return unit;
}

const isAlive = unit => unit.health > 0 && !unit.isGone;
const living = squad => squad.units.filter(isAlive);
const strengthOf = squad => squad.units.reduce((sum, unit) => sum + (isAlive(unit) ? unit.health / unit.kind.health * unit.kind.price : 0), 0);
const squadOf = (battle, number) => battle.squads.find(squad => squad.side === 0 && squad.number === number);

/* ---------- One step ---------- */

function playStep(battle) {
  if (battle.over) return;
  battle.steps++;
  battle.time = battle.steps * STEP;
  battle.shots = [];
  if (battle.steps % 3 === 0) look(battle);
  runFactory(battle);
  for (const squad of battle.squads) if (living(squad).length) commandSquad(battle, squad);
  for (const squad of battle.squads) moveSquad(battle, squad);
  fight(battle);
  watchTargets(battle);
  checkEnd(battle);
}

/* ---------- Seeing ---------- */

const HIDES = { f: 2.6, b: 3.5, h: 3.5 };       // in here you are only seen from this close by

// Is there a free line between two points? Buildings and rocks are in the way, but not for whoever flies.
function isFreeLine(map, a, b) {
  const steps = Math.ceil(distance(a, b) * 2), from = cellOf(a), to = cellOf(b);
  for (let i = 1; i < steps; i++) {
    const x = a.x + (b.x - a.x) * i / steps, y = a.y + (b.y - a.y) * i / steps, cell = Math.floor(y) * WIDE + Math.floor(x);
    if (cell !== from && cell !== to && 'bhr'.includes(map.ground[cell])) return false;
  }
  return true;
}
const isFlying = unit => unit.kind.body === 'air';

function canSee({ map }, unit, other) {
  const far = distance(unit, other), hides = isFlying(other) ? null : HIDES[groundAt(map, other.x, other.y)];
  const sight = other.kind.body === 'building' ? unit.kind.sight : Math.min(unit.kind.sight, hides ?? Infinity);
  return far <= sight && (isFlying(unit) || isFlying(other) || other.kind.body === 'building' || isFreeLine(map, unit, other));
}

// Everybody of one side sees what one of them sees
function look(battle) {
  for (const unit of battle.units) {
    if (!isAlive(unit)) continue;
    unit.isSeen = battle.units.some(other => other.side !== unit.side && isAlive(other) && canSee(battle, other, unit));
    if (unit.isSeen && !unit.wasSeen) {
      unit.wasSeen = true;
      if (unit.side === 1 && unit.squad?.group !== undefined && !unit.squad.isFound) unit.squad.isFound = true;
    }
  }
}

/* ---------- What a squad does ---------- */

const canHurt = (unit, other) => Boolean(unit.kind.weapon) && HURTS[unit.kind.weapon][other.kind.armour] > 0;

// A siege gun digs in as soon as it stands still, and shoots much further after that. Before it drives on it packs up.
//   unit.dug   0 is on its wheels, 1 is dug in
const DIGGING = 3, PACKING = 1.5;      // seconds
const rangeOf = ({ kind, dug }) => (dug >= 1 ? kind.digs : kind.range);
const reachOf = kind => kind.digs ?? kind.range ?? 0;
// For this enemy it is worth stopping, also when the gun still has to dig in. Who drives on anyway does not count on that.
const aimRange = unit => (unit.squad.drivesOn && unit.squad.isMoving ? rangeOf(unit) : reachOf(unit.kind));

function canShoot({ map }, unit, other, range = aimRange(unit)) {
  if (!isAlive(other) || other.side === unit.side || !other.isSeen || !canHurt(unit, other)) return false;
  const far = distance(unit, other), { needs = 0, weapon } = unit.kind;
  return far <= range && far >= needs && (weapon === 'shell' || isFlying(unit) || isFlying(other) || other.kind.body === 'building' || isFreeLine(map, unit, other));
}

function goTo(battle, squad, stops) {
  squad.path = makePath(battle.map, squad.body, squad.at, stops);
  squad.way = 0;
}
const isThere = squad => squad.way >= squad.path.length - .01;

function commandSquad(battle, squad) {
  const units = living(squad);
  if (battle.steps % 3 === squad.number % 3) {
    for (const unit of units) chooseTarget(battle, unit);
    const fighters = units.filter(unit => unit.kind.weapon);
    // A squad stops when half of it can shoot. With a siege gun it stops as soon as that has a target: the others stand guard.
    squad.isFighting = fighters.some(unit => unit.kind.digs && unit.target) || (fighters.length > 0 && fighters.filter(unit => unit.target).length * 2 >= fighters.length);
  }
  squad.clock -= STEP;
  if (squad.order === 'careful' && !squad.isLeaving && strengthOf(squad) < squad.full / 2) {
    squad.isLeaving = true;
    goTo(battle, squad, [squad.home]);
    battle.events.push({ time: battle.time, type: 'pullBack', squad: squad.number, ...squad.at });
  }
  if (squad.isLeaving) {
    if (isThere(squad)) for (const unit of units) unit.isGone = true;
    return;
  }
  if (squad.order === 'reserve') return callReserve(battle, squad);
  if (squad.order === 'escort') return followLeader(battle, squad);
  if (squad.order === 'hunt') return hunt(battle, squad);
  if (squad.order === 'patrol' && isThere(squad)) { goTo(battle, squad, [squad.home]); [squad.home, squad.end] = [squad.end, squad.home]; }
  if (squad.order !== 'patrol' && (isThere(squad) || squad.isChasing)) lookAround(battle, squad);
}

// At the end of its route a squad goes to what it can see from there: an enemy, or a target it can do something about.
// When there is nothing left it goes back to its place. A squad with the order Hold stays where it is, except for targets.
const CHASE = 6;
function lookAround(battle, squad) {
  if (squad.clock > 0) return;
  squad.clock = 1;
  const { at, end } = squad, units = living(squad), hasRobot = units.some(unit => unit.kind.body === 'robot');
  let goal = null, least = CHASE;
  const consider = (point, extra = 0) => { const far = distance(point, end) + extra; if (far < least) { least = far; goal = point; } };
  if (squad.order !== 'hold') {
    for (const other of battle.units) {
      if (other.side !== squad.side && isAlive(other) && other.isSeen && other.squad && units.some(unit => canHurt(unit, other))) consider(other);
    }
  }
  if (!goal && squad.side === 0) {
    for (const target of battle.targets) {
      if (target.state !== 'open') continue;
      if (target.how === 'take' ? hasRobot : target.how === 'free' || units.some(unit => unit.kind.weapon)) consider(target, .5);
    }
  }
  if (goal) {
    squad.isChasing = true;
    // Is everybody close enough already? Then stay
    if (squad.isFighting || distance(goal, at) < .8) return;
    goTo(battle, squad, [goal]);
  } else if (squad.isChasing) {
    squad.isChasing = false;
    if (distance(at, end) > 1) goTo(battle, squad, [end]);
  }
}

// The reserve waits until another squad has less than half of its strength left. It goes there, and then on along that route.
function callReserve(battle, squad) {
  const other = battle.squads.find(each => each.side === 0 && each !== squad && each.order !== 'escort' && strengthOf(each) < each.full / 2);
  if (!other) return;
  squad.order = 'attack';
  goTo(battle, squad, [other.at, other.end]);
  squad.end = other.end;
  battle.events.push({ time: battle.time, type: 'reserve', squad: squad.number, other: other.number, ...squad.at });
}

function followLeader(battle, squad) {
  if (squad.clock > 0) return;
  squad.clock = 1;
  const leader = squadOf(battle, squad.leader);
  if (!leader || !living(leader).length) {                       // nobody to follow any more: do the leader's work
    squad.order = 'attack';
    if (leader && !leader.isLeaving) squad.end = leader.end;
    return goTo(battle, squad, [squad.end]);
  }
  if (distance(squad.at, leader.at) > 1.8) goTo(battle, squad, [leader.at]);
  else squad.path = { points: [squad.at], lengths: [0], length: 0 }, squad.way = 0;
}

// Machines from the workshop. With the radar they know where you are. Without it they only go where somebody sees you.
function hunt(battle, squad) {
  if (squad.clock > 0) return;
  squad.clock = 2;
  const hasRadar = battle.targets.some(({ kind, state }) => kind === 'radar' && state === 'open');
  let goal = null, least = Infinity;
  for (const unit of battle.units) {
    if (unit.side || !isAlive(unit) || unit.y > START_ROW || !(hasRadar || unit.isSeen)) continue;
    const far = distance(unit, squad.at);
    if (far < least) { least = far; goal = unit; }
  }
  goal ??= battle.targets[0];
  if (distance(goal, squad.at) > 1.5) goTo(battle, squad, [goal]);
}

/* ---------- Moving ---------- */

function placeInSquad({ map }, unit) {
  const { squad, slot } = unit, [aside, behind] = FORMATION[slot], spot = pointAt(squad.path, squad.way - behind);
  if (squad.path.points.length === 1) { spot.dy = squad.side ? 1 : -1; spot.y -= behind * spot.dy; }
  for (const part of [1, .5]) {
    const x = spot.x - spot.dy * aside * part, y = spot.y + spot.dx * aside * part;
    if (paceAt(map, unit.kind.body, x, y)) return { x, y };
  }
  return paceAt(map, unit.kind.body, spot.x, spot.y) ? { x: spot.x, y: spot.y } : { ...squad.at };
}

function moveSquad(battle, squad) {
  const units = living(squad);
  if (!units.length) return;
  const { map } = battle, paceOf = unit => unit.kind.speed * (paceAt(map, unit.kind.body, unit.x, unit.y) || .5);
  // Attackers stop to shoot. Who holds, follows or leaves shoots while driving.
  const drivesOn = squad.isLeaving || squad.order === 'escort' || (squad.order === 'hold' && !squad.isChasing);
  squad.drivesOn = drivesOn;
  const waits = units.some(unit => unit.lag > 2 || (unit.dug > 0 && !squad.isFighting && !isThere(squad)));
  squad.isMoving = !isThere(squad) && (drivesOn || !squad.isFighting);
  if (squad.isMoving && !waits) {
    squad.way = Math.min(squad.path.length, squad.way + Math.min(...units.map(paceOf)) * STEP);
    const { x, y } = pointAt(squad.path, squad.way);
    squad.at = { x, y };
  }
  squad.still = squad.isMoving ? 0 : squad.still + STEP;
  for (const unit of units) {
    const spot = placeInSquad(battle, unit), far = distance(unit, spot), step = paceOf(unit) * 1.35 * STEP;
    unit.lag = far;
    unit.isMoving = far > .15 && (squad.isMoving || far > .6 || !unit.target);
    if (unit.kind.digs) {
      if (unit.isMoving || (squad.isMoving && !isThere(squad))) {
        unit.dug = Math.max(0, unit.dug - STEP / PACKING);
        if (unit.dug > 0) unit.isMoving = false;
      } else if (unit.dug < 1) {
        unit.dug = Math.min(1, unit.dug + STEP / DIGGING);
        if (unit.dug === 1 && !unit.side) battle.events.push({ time: battle.time, type: 'dug', squad: squad.number, ...squad.at });
      }
    }
    if (!unit.isMoving) continue;
    // Straight to its place, and if a wall is in the way: around it
    const isOpen = far < 1 || isOpenLine(map, unit.kind.body, unit, spot, .01);
    if (!isOpen || !stepTo(map, unit, spot, step)) stepTo(map, unit, wayAround(map, unit, spot), step);
  }
}

function stepTo(map, unit, spot, step) {
  const far = distance(unit, spot);
  if (far < .001) return false;
  const dx = (spot.x - unit.x) / far, dy = (spot.y - unit.y) / far, x = unit.x + dx * Math.min(step, far), y = unit.y + dy * Math.min(step, far);
  if (!paceAt(map, unit.kind.body, x, y)) return false;
  Object.assign(unit, { x, y, dx, dy });
  return true;
}

// The middle of the next square on the way to a place. First the middle of its own square, so that no corner is cut.
function wayAround(map, unit, spot) {
  const { body } = unit.kind, own = cellOf(unit), way = findWay(own, nearestSquare(map, body, spot), cell => { const pace = PACE[body][map.ground[cell]]; return pace && 1 / pace; });
  const next = way?.length ? middleOf(way[0]) : middleOf(own), middle = middleOf(own);
  const isAcross = (next.x - middle.x) * (unit.y - middle.y) - (next.y - middle.y) * (unit.x - middle.x);
  return Math.abs(isAcross) > .15 && distance(unit, middle) > .15 ? middle : next;
}

/* ---------- Shooting ---------- */

// The best enemy to shoot at: whoever loses most by it, and otherwise the closest. A machine does not change its mind easily.
function chooseTarget(battle, unit) {
  if (!unit.kind.weapon) return;
  let best = null, most = 0;
  for (const other of battle.units) {
    if (!canShoot(battle, unit, other)) continue;
    const hurt = Math.min(1, unit.kind.damage * HURTS[unit.kind.weapon][other.kind.armour] / other.health) * (other.kind.price || 6);
    const isRude = unit.side === 0 && isHeavyWeapon(unit.kind.weapon) && isInVillage(battle, other);
    const points = (hurt + 1) / (distance(unit, other) + 3) * (other === unit.target ? 1.4 : 1) * (other.kind.weapon ? 1 : .5) * (isRude ? .3 : 1);
    if (points > most) { most = points; best = other; }
  }
  unit.target = best;
}

const villageOf = battle => battle.targets.find(({ kind }) => kind === 'village');
const isInVillage = (battle, point) => { const village = villageOf(battle); return Boolean(village) && Math.abs(point.x - village.x) <= 2.5 && Math.abs(point.y - village.y) <= 2.5; };

// Which part of the damage comes through: less in a forest or a building, and for a squad that holds its place
const COVER = { f: .7, b: .5, h: .5 };
function coverOf({ map }, unit) {
  if (unit.kind.body === 'building' || isFlying(unit)) return 1;
  return (COVER[groundAt(map, unit.x, unit.y)] ?? 1) * ((unit.squad.order === 'hold' && unit.squad.still > 2) || unit.dug >= 1 ? .65 : 1);
}

function fight(battle) {
  const damage = new Map(), add = (unit, other, amount, part = 1) => {
    amount *= HURTS[unit.kind.weapon][other.kind.armour] * coverOf(battle, other) * part;
    if (!amount) return;
    if (!damage.has(other)) damage.set(other, []);
    damage.get(other).push([unit, amount]);
  };
  for (const unit of battle.units) {
    if (!isAlive(unit)) continue;
    if (unit.kind.repairs) { repair(battle, unit); continue; }
    if (!unit.kind.weapon) continue;
    unit.reload -= STEP * (unit.isMoving ? .5 : 1);              // shooting while driving goes half as fast
    if (unit.target && !canShoot(battle, unit, unit.target)) unit.target = null;
    if (!unit.target || unit.reload > 0 || distance(unit, unit.target) > rangeOf(unit)) continue;
    const { target, kind } = unit;
    unit.reload = kind.reload;
    battle.quiet = 0;
    battle.shots.push({ from: { x: unit.x, y: unit.y }, to: { x: target.x, y: target.y }, weapon: kind.weapon, side: unit.side, unit });
    if (unit.side === 0 && isHeavyWeapon(kind.weapon) && isInVillage(battle, target)) battle.villageHits++;
    add(unit, target, kind.damage);
    if (kind.weapon === 'shell') for (const other of battle.units) if (other !== target && other.side !== unit.side && isAlive(other) && distance(other, target) < SPLASH) add(unit, other, kind.damage, .5);
  }
  // All shots of one step land at the same time, so it does not matter who is first in the list
  for (const [unit, hits] of damage) {
    for (const [by, amount] of hits) {
      const real = Math.min(amount, Math.max(0, unit.health)), far = distance(unit, by);
      by.dealt += real;
      // For the report: what was lost, where, and whether the one that was hit could do anything about it
      battle.hits.push({ time: battle.time, unit, by, x: unit.x, y: unit.y, value: real / unit.kind.health * (unit.kind.price || 8),
        isOutranged: far > Math.max(0, ...(unit.squad ? living(unit.squad) : []).map(({ kind }) => (kind.weapon ? reachOf(kind) : 0))) + .3,
        isUnseen: !by.isSeen, fit: HURTS[by.kind.weapon][unit.kind.armour] });
      unit.health -= amount;
    }
    if (unit.health <= 0) {
      unit.health = 0;
      unit.diedAt = battle.time;
      battle.events.push({ time: battle.time, type: 'lost', unit, x: unit.x, y: unit.y });
    }
  }
}

// A repair truck helps the machine that needs it most. It also picks up wrecks that lie close by: those cost you less.
function repair(battle, unit) {
  let worst = null, least = 1;
  for (const other of battle.units) {
    if (other === unit || other.side !== unit.side || !other.squad || distance(unit, other) > unit.kind.range) continue;
    if (!isAlive(other)) { if (!other.isGone) other.isPickedUp = true; continue; }
    const part = other.health / other.kind.health;
    if (part < least) { least = part; worst = other; }
  }
  unit.target = worst;
  if (worst) worst.health = Math.min(worst.kind.health, worst.health + unit.kind.repairs * STEP);
}

/* ---------- The workshop, the targets and the end ---------- */

function runFactory(battle) {
  const { pause, machines } = battle.map.factory, workshop = battle.targets.find(({ kind }) => kind === 'workshop');
  if (workshop.state !== 'open' || battle.waves >= machines.length || battle.time < pause * (battle.waves + 1)) return;
  const squad = addSquad(battle, { side: 1, number: 10 + battle.waves, machines: machines[battle.waves], order: 'hunt', start: { x: workshop.x, y: workshop.y + 1.5 }, stops: [] });
  battle.waves++;
  battle.events.push({ time: battle.time, type: 'made', ...squad.at });
}

function watchTargets(battle) {
  const near = (point, side, far, test = () => true) => battle.units.filter(unit => unit.side === side && unit.squad && isAlive(unit) && distance(unit, point) < far && test(unit)).length;
  for (const target of battle.targets) {
    if (target.state !== 'open') continue;
    if (target.how === 'destroy') target.progress = 1 - target.unit.health / target.unit.kind.health;
    else if (target.how === 'take') {
      const robots = near(target, 0, 2, unit => unit.kind.body === 'robot');
      if (robots && !near(target, 1, 3)) { target.progress += STEP / TAKING * Math.min(2, .5 + robots / 2); battle.quiet = 0; }
    } else {
      if (battle.villageHits > MAX_VILLAGE_HITS) { target.state = 'failed'; battle.events.push({ time: battle.time, type: 'failed', kind: target.kind, x: target.x, y: target.y }); continue; }
      if (near(target, 0, 3) && !near(target, 1, 3.6)) { target.progress += STEP / TAKING; battle.quiet = 0; }
    }
    if (target.progress > .999) {
      target.progress = 1;
      target.state = 'done';
      battle.events.push({ time: battle.time, type: 'done', kind: target.kind, main: target.main, x: target.x, y: target.y });
    }
  }
}

function checkEnd(battle) {
  const own = battle.units.some(unit => unit.side === 0 && isAlive(unit));
  const isBusy = battle.squads.some(squad => squad.side === 0 && squad.isMoving && living(squad).length);
  battle.quiet = isBusy ? 0 : battle.quiet + STEP;
  battle.over = !own || battle.targets.every(({ state }) => state !== 'open') || battle.time >= LONGEST || battle.quiet > (battle.targets[0].state === 'done' ? 4 : QUIET);
  if (!battle.over) return;
  battle.won = battle.targets[0].state === 'done';
  battle.events.push({ time: battle.time, type: 'over' });
}

// The whole battle at once, for skipping and for the tests
function playAll(map, plan) {
  const battle = makeBattle(map, plan);
  while (!battle.over) playStep(battle);
  return battle;
}
