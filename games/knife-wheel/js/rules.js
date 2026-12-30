/*
  1560 Games Knife Wheel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of Knife Wheel: a wheel that turns, and knives that must not hit each other. The field is
  100 wide and 160 high, with the wheel in the middle. Times are in seconds, angles in radians (a full turn is
  2 pi, about 6.28). Nothing here touches the page.

  The world is:
    rule       'turns', where the players throw one by one. Or one of the variants: 'apples', 'gentle' and 'wild',
               also in turns, and 'race', at the same time. Or 'alone': one player.
    level      a key of COMPUTERS or ALONE, or null with two players
    score      [bottom, top]: the rounds each player has won. With 'alone': [points, 0]
    round      counts the rounds, from 1. With 'alone' these are the wheels
    dice       { seed, step }: see roll()
    wheel      angle, speed (now), wanted (the speed it is going to) and left: seconds until it wants another one
    stuck      the knives in the wheel: { angle, player }. The angle turns along with the wheel, so it never changes.
               player is null for a knife that was there from the start
    apples     the angles of the apples on the rim
    toys       the toys on the rim, which you must not hit: { angle, kind }, see TOYS
    players    [bottom, top], each with left (knives, only in 'race' and 'alone'), flying (how far the tip still is from the middle of the
               wheel, or null) and wait (seconds until the next throw). With 'alone' there is only one
    turn       in turns: who may throw. shift: 1 when the other player begins. isUntimed: without a clock.
               waited, goal: only online, see game.js. throws: how many knives in this turn. owed: how many extra ones the other
               player gets in the next turn. clock: how many seconds are left to throw
    chances    only with 'gentle': [bottom, top], how many clashes are still forgiven in this round
    rest       after a round: seconds until the next one. winner: who won it, or null
    clashes    [bottom, top]: how often each player hit another knife or a toy
    plan       what the computer player is up to, see moveComputer()
    over       null, or who won: 0 or 1. With 'alone' it is 0.
*/

const FIELD = { width: 100, height: 160 };
const WHEEL = 24;                  // its radius
const GOAL = 5;                    // rounds to win
const KNIVES = 6;                  // for each player, in each round of a race
const HURDLES = 5;                 // knives that are there from the start of a race. Without them, tapping blindly would win
const GAP = .17;                   // knives closer together than this touch each other
const APPLE = .2;                  // a knife this close to an apple cuts it
const APPLES = 4;
const TOYS = ['bear', 'duck'];     // the first one comes on the second wheel, both from the fifth on
const TOY = .26;                   // a knife this close to a toy hits it
const START = 56, KNIFE_SPEED = 330;    // where the tip starts, away from the middle, and how fast it flies
const RELOAD = .12;                // seconds between your throws
const TURN = 6;                    // seconds to throw, when you take turns
const REST = 1.8;

// How the wheel turns: between the speeds slow and fast, another speed after `short` to `long` seconds,
// and `back` is the chance that it then turns the other way.
const SPINS = {
  plain: { slow: 1.3, fast: 2.6, short: 2, long: 4, back: .25 },
  wild:  { slow: .3, fast: 4.2, short: .6, long: 1.7, back: .5 }
};
// Alone: how fast the wheel is, compared with the plain one
const ALONE = { easy: .8, medium: 1, hard: 1.3 };

// tempo: about how long it waits before every throw. error: how far it can be wrong about where the knife lands.
const COMPUTERS = {
  easy:   { tempo: 1.4, error: .28 },
  medium: { tempo: .95, error: .155 },
  hard:   { tempo: .8, error: .125 },
  expert: { tempo: .7, error: .095 }
};

const FULL = 2 * Math.PI;
const inTurns = ({ rule }) => rule !== 'race' && rule !== 'alone';

// How far two angles are apart, the short way round: from 0 to pi
function apart(a, b) {
  const away = Math.abs(a - b) % FULL;
  return Math.min(away, FULL - away);
}
// `?? []` is for games that were saved before 26 December 2026, when there were no toys yet
const toyAt = (world, angle, room = TOY) => (world.toys ?? []).find(toy => apart(toy.angle, angle) < room);
const isFree = (world, angle, room = GAP) =>
  world.stuck.every(knife => apart(knife.angle, angle) >= room) && !toyAt(world, angle, TOY + room - GAP);

// A number from 0 to 1. The same seed gives the same wheels, which the Daily game needs. seededRandom() is in arcade-game.js.
const roll = ({ dice }) => seededRandom(dice.seed, dice.step++);

/* ---------- Starting ---------- */

function makeKnifeWorld({ rule, level, seed }) {
  const world = { rule, level, seed, score: [0, 0], clashes: [0, 0], round: 0, over: null };
  newRound(world);
  return world;
}

function newRound(world) {
  const { rule } = world, round = ++world.round, isAlone = rule === 'alone';
  // Every round has its own dice. Otherwise a slow player would get other wheels in the Daily game than a quick one.
  world.dice = { seed: world.seed + round * 7919, step: 0 };
  world.wheel = { angle: roll(world) * FULL, speed: 0, wanted: roll(world) < .5 ? 1 : -1, left: 0 };
  Object.assign(world, { stuck: [], apples: [], toys: [], rest: 0, winner: null, plan: null });
  const there = isAlone ? Math.min(round - 1, 6) : rule === 'race' ? HURDLES : 0;
  for (let i = 0; i < there; i++) world.stuck.push({ angle: freePlace(world, GAP * 2.2), player: null });
  for (let i = 0; i < (isAlone ? 1 : rule === 'apples' ? APPLES : 0); i++) world.apples.push(freePlace(world, GAP * 2.2));
  if (rule !== 'race') addToys(world);
  const left = isAlone ? Math.min(5 + round, 11) : KNIVES;
  world.players = (isAlone ? [0] : [0, 1]).map(() => ({ left, flying: null, wait: 0 }));
  if (rule === 'gentle') world.chances = [1, 1];
  // The first throw is the easiest, so the players take turns with that as well
  if (inTurns(world)) Object.assign(world, { turn: (world.seed + round + (world.shift ?? 0)) % 2, throws: 1, owed: 0, clock: TURN });
}

// Somewhere on the rim, not too close to a knife or an apple
function freePlace(world, room) {
  for (;;) {
    const angle = roll(world) * FULL;
    if (isFree(world, angle, room) && world.apples.every(apple => apart(apple, angle) >= room)) return angle;
  }
}

// The toys have dice of their own, so that the rest of the wheel does not depend on them
function addToys(world) {
  const { seed, round } = world, dice = { seed: seed + round * 7919 + 1000003, step: 0 };
  const amount = round === 1 ? 0 : round < 5 ? 1 : 2;
  while (world.toys.length < amount) {
    const angle = roll({ dice }) * FULL;
    const fits = isFree(world, angle, TOY + .06) && world.apples.every(apple => apart(apple, angle) >= TOY + .14);
    if (fits) world.toys.push({ angle, kind: TOYS[(round + world.toys.length) % TOYS.length] });
  }
}

/* ---------- Throwing ---------- */

function canThrow(world, player) {
  const { flying, wait } = world.players[player];
  return world.over === null && world.rest <= 0 && flying === null && wait <= 0 && (!inTurns(world) || world.turn === player);
}

// Returns whether the knife really went
function throwKnife(world, player) {
  if (!canThrow(world, player)) return false;
  world.players[player].flying = START;
  return true;
}

// Where on the wheel a knife of this player lands, when the wheel is at this angle.
// The canvas counts angles clockwise from the right, so the bottom is a quarter turn.
const landing = (player, wheelAngle) => (player === 0 ? FULL / 4 : -FULL / 4) - wheelAngle;

/* ---------- One step ---------- */

function playKnives(world, seconds) {
  if (world.over !== null) return [];
  const events = [];
  turnWheel(world, seconds);
  if (world.rest > 0) {
    world.rest -= seconds;
    if (world.rest <= 0) { newRound(world); events.push({ type: 'start' }); }
    return events;
  }
  if (world.level && world.rule !== 'alone') moveComputer(world, seconds, events);
  if (inTurns(world) && !world.isUntimed && world.players[world.turn].flying === null) {
    world.clock -= seconds;
    if (world.clock <= 0 && throwKnife(world, world.turn)) events.push({ type: 'throw', player: world.turn });   // too late: it goes by itself
  }
  const lost = [false, false], ready = [false, false];
  for (const [player, state] of world.players.entries()) {
    state.wait = Math.max(0, state.wait - seconds);
    if (state.flying === null) continue;
    state.flying -= KNIFE_SPEED * seconds;
    if (state.flying > WHEEL) continue;
    state.flying = null;
    state.wait = RELOAD;
    if (land(world, player, events)) ready[player] = !inTurns(world) && state.left === 0;
    else if (world.chances?.[player] > 0) { world.chances[player]--; nextTurn(world); }     // forgiven once
    else lost[player] = true;
  }
  if (world.rule === 'alone') {
    if (lost[0]) { world.over = 0; events.push({ type: 'over' }); }
    else if (ready[0]) { world.rest = REST; events.push({ type: 'cleared' }); }
  } else {
    const wins = [0, 1].map(player => ready[player] || lost[1 - player]);
    if (wins[0] || wins[1]) endRound(world, wins, events);
  }
  return events;
}

function turnWheel(world, seconds) {
  const { wheel, rule, level, round } = world;
  wheel.left -= seconds;
  if (wheel.left <= 0) {
    const { slow, fast, short, long, back } = SPINS[rule === 'wild' ? 'wild' : 'plain'];
    // Alone, every next wheel is a little faster
    const times = rule === 'alone' ? ALONE[level] * Math.min(1.5, 1 + (round - 1) * .05) : 1;
    const way = Math.sign(wheel.wanted) * (roll(world) < back ? -1 : 1);
    wheel.wanted = way * times * (slow + roll(world) * (fast - slow));
    wheel.left = short + roll(world) * (long - short);
  }
  wheel.speed += (wheel.wanted - wheel.speed) * Math.min(1, seconds * 5);     // heavy: it takes a moment to speed up
  wheel.angle = (wheel.angle + wheel.speed * seconds) % FULL;
}

// The other player's turn. A cut apple gives them an extra knife to throw.
function nextTurn(world) {
  Object.assign(world, { turn: 1 - world.turn, throws: 1 + world.owed, owed: 0, clock: TURN });
}

// A knife arrives at the wheel. Returns false when it hits another knife or a toy.
function land(world, player, events) {
  const angle = landing(player, world.wheel.angle), state = world.players[player];
  if (!isFree(world, angle)) {
    world.clashes[player]++;
    const toy = toyAt(world, angle);
    events.push(toy ? { type: 'squeak', player, kind: toy.kind } : { type: 'clash', player });
    return false;
  }
  world.stuck.push({ angle, player });
  if (world.rule === 'alone') world.score[0]++;
  const apple = world.apples.findIndex(place => apart(place, angle) < APPLE);
  if (apple === -1) events.push({ type: 'stick', player });
  else {
    world.apples.splice(apple, 1);
    if (world.rule === 'alone') world.score[0] += 2;
    else world.owed++;
    events.push({ type: 'apple', player });
  }
  if (!inTurns(world)) state.left--;
  else if (--world.throws === 0) nextTurn(world);
  else world.clock = TURN;
  return true;
}

function endRound(world, wins, events) {
  world.rest = REST;
  for (const state of world.players) state.flying = null;
  // Both at exactly the same moment: nobody gets the point, and the round is played again
  if (wins[0] && wins[1]) { events.push({ type: 'tie' }); return; }
  world.winner = wins[0] ? 0 : 1;
  world.score[world.winner]++;
  events.push({ type: world.winner === 1 && world.level ? 'lost' : 'point', player: world.winner });
  if (world.score[world.winner] === GOAL) { world.over = world.winner; events.push({ type: 'over' }); }
}

/* ---------- The computer player ----------
   For every knife it waits a moment, and then throws as soon as it thinks there is room. But it is a bit wrong about
   where the knife will land, like a person. The mistake is chosen once per knife, so waiting does not help it. */

function moveComputer(world, seconds, events) {
  const { tempo, error } = COMPUTERS[world.level];
  if (!canThrow(world, 1)) return;
  world.plan ??= { wait: tempo * (.6 + .8 * Math.random()), mistake: (Math.random() + Math.random() - 1) * error };
  const { plan } = world;
  plan.wait -= seconds;
  if (plan.wait > 0) return;
  const { angle, speed } = world.wheel, flight = (START - WHEEL) / KNIFE_SPEED;
  // It likes some extra room, but the longer it waits the less it asks for
  const room = GAP * Math.max(1, 1.5 + plan.wait * .25);
  if (!isFree(world, landing(1, angle + speed * flight) + plan.mistake, room)) return;
  world.plan = null;
  throwKnife(world, 1);
  events.push({ type: 'throw', player: 1 });
}
