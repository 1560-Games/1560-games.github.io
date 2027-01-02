/*
  Corpobellum, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  report.js: what the battle brought in, and which moment decided it.
  It only looks at the lists that rules.js kept: `hits` and `events`.
*/

/* ---------- Money, in thousands of credits ---------- */

const PARTS = { advance: .2, main: .5, optional: .15, sending: .2, repairs: .3 };

// deal: what your research and the region change: { sending, repairs, pays }, where 1 is normal
function countMoney(battle, { sending = 1, repairs = 1, pays = 1 } = {}) {
  const { fee } = LEVELS[battle.map.level], paid = fee * pays, [main, ...optional] = battle.targets, own = battle.units.filter(({ side }) => !side);
  const sent = own.reduce((sum, { kind }) => sum + kind.price, 0);
  // A lost machine costs its full price, a damaged one or a wreck that was picked up half of what is broken
  const broken = own.reduce((sum, { kind, health, isPickedUp }) => sum + kind.price * (1 - health / kind.health) * (health > 0 || isPickedUp ? .5 : 1), 0);
  const lines = {
    advance: paid * PARTS.advance,
    main: main.state === 'done' ? paid * PARTS.main : 0,
    optional: optional.filter(({ state }) => state === 'done').length * paid * PARTS.optional,
    sending: -fee * PARTS.sending * sending,
    repairs: sent ? -fee * PARTS.repairs * repairs * broken / sent : 0
  };
  for (const name of Object.keys(lines)) lines[name] = Math.round(lines[name]);
  return { lines, profit: Object.values(lines).reduce((sum, amount) => sum + amount, 0) };
}

/* ---------- The deciding moment ---------- */

const WINDOW = 8;                  // seconds that count as one moment

// Gives { time, x, y, place, squad, why, by }:
//   why     a key of texts.js: 'win_...' or 'lose_...'
//   squad   the number of your squad that it is about, or null
//   by      the machine that did most of the damage there, or null
function findMoment(battle) {
  const sign = battle.won ? 1 : -1, { hits, targets, map } = battle, main = targets[0];
  const values = hits.map(({ unit, value }) => (unit.side ? value : -value) * sign);
  // Slide a window over all hits, and keep the one in which the balance moved most
  let best = { sum: 0, from: 0, to: -1 }, sum = 0, from = 0;
  hits.forEach((hit, to) => {
    sum += values[to];
    while (hits[from].time < hit.time - WINDOW) sum -= values[from++];
    if (sum > best.sum) best = { sum, from, to };
  });
  const own = battle.squads.filter(({ side }) => !side), sent = own.reduce((total, { full }) => total + full, 0);
  const left = own.reduce((total, squad) => total + strengthOf(squad), 0);

  if (!battle.won) {
    // Sometimes no fight decided it, but the plan itself
    const spot = { time: Math.max(0, battle.time - WINDOW), x: main.x, y: main.y, place: main.kind, squad: null, by: null };
    const robots = battle.units.filter(({ side, kind }) => !side && kind.body === 'robot');
    if (main.how === 'take' && !robots.length) return { ...spot, why: 'lose_noRobots' };
    if (left > sent * .5) return { ...spot, why: main.how === 'take' && !robots.some(isAlive) ? 'lose_robotsGone' : 'lose_notThere' };
  }
  const done = battle.events.find(({ type, main }) => type === 'done' && main);
  if (best.sum < sent * .06) return { time: Math.max(0, (done?.time ?? battle.time) - WINDOW), x: main.x, y: main.y, place: main.kind, squad: null, by: null, why: battle.won ? 'win_free' : 'lose_notThere' };

  // The hits of that moment by the side that did well, and your squad with the biggest part in them
  const lost = hits.slice(best.from, best.to + 1).filter(({ unit }) => Boolean(unit.side) === battle.won);
  const share = (list, test) => list.reduce((total, hit) => total + (test(hit) ? hit.value : 0), 0) / list.reduce((total, hit) => total + hit.value, 0);
  const biggest = (list, nameOf) => {
    const totals = new Map();
    for (const hit of list) totals.set(nameOf(hit), (totals.get(nameOf(hit)) ?? 0) + hit.value);
    return [...totals].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  };
  const squad = biggest(lost, ({ unit, by }) => (battle.won ? by : unit).squad.number);
  const mine = lost.filter(({ unit, by }) => (battle.won ? by : unit).squad.number === squad);
  const total = mine.reduce((all, { value }) => all + value, 0);
  const middle = { x: mine.reduce((all, { x, value }) => all + x * value, 0) / total, y: mine.reduce((all, { y, value }) => all + y * value, 0) / total };
  const { time } = hits[best.from];
  const nearby = side => new Set(hits.slice(best.from, best.to + 1).flatMap(({ unit, by }) => [unit, by]).filter(unit => unit.side === side && unit.squad)).size;
  const [strong, weak] = battle.won ? [nearby(0), nearby(1)] : [nearby(1), nearby(0)];

  let why = 'even';
  if (share(mine, hit => hit.isOutranged) > .4) why = 'range';
  else if (share(mine, hit => hit.isUnseen) > .4) why = 'unseen';
  else if (share(mine, hit => hit.fit >= 1.1) > .55) why = 'weapon';
  else if (strong >= weak * 1.5) why = 'number';
  return { time, ...middle, place: placeName(map, middle), squad, by: biggest(mine, ({ by }) => by.id), why: (battle.won ? 'win_' : 'lose_') + why };
}

function makeReport(battle, deal) {
  const own = battle.units.filter(({ side }) => !side), enemy = battle.units.filter(({ side, squad }) => side && squad);
  const { lines, profit } = countMoney(battle, deal), best = own.reduce((a, b) => (b.dealt > a.dealt ? b : a));
  return {
    won: battle.won, time: Math.round(battle.time), lines, profit, moment: findMoment(battle),
    targets: battle.targets.map(({ kind, state }) => ({ kind, state })),
    sent: own.length, lost: own.filter(({ health }) => health <= 0).length,
    beaten: enemy.filter(({ health }) => health <= 0).length, star: best.dealt ? best.id : null,
    // The groups that you know of now: they are on the map when you try again
    found: battle.squads.filter(({ side, group, isFound }) => side && isFound && group !== undefined).map(({ group }) => group)
  };
}
