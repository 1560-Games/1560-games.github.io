/*
  Drums at Dawn, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  For every group of soldiers it looks at every square they can walk to, and at every enemy they can hit from there. It gives
  each of these a number: what the hit does, which town they can take, how close they come to a goal, and how much danger there
  is. It does the best one, and starts again. When nothing is worth doing any more, it buys soldiers and markets.
  The best level also plays its best ideas on until its next turn. It knows nothing that you cannot see.
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   mistake: how far its judgement can be off. asleep: how often it just ends its turn
  //   care: how much it minds danger. markets: does it build them? ideas: how many of its best ideas it plays on
  const LEVELS = {
    easy:   { mistake: 9, asleep: .3, care: 0, markets: false, ideas: 0 },
    medium: { mistake: 3, asleep: .06, care: .4, markets: true, ideas: 0 },
    hard:   { mistake: 0, asleep: 0, care: 1, markets: true, ideas: 0 },
    expert: { mistake: 0, asleep: 0, care: 1, markets: true, ideas: 5 }
  };
  const SECONDS = .5;                                      // the longest time to play ideas on, for every move
  const { VARIANTS, KINDS, HEALTH, MARKET, WATER } = rules;
  const FAR = 99;

  /* ---------- Distances ---------- */

  // How many squares it is on foot from a square to all others. The same for the whole game, so it is only counted once
  const known = new WeakMap();
  function stepsFrom(table, at) {
    const map = rules.mapOf(table);
    if (!known.has(map)) known.set(map, []);
    const all = known.get(map);
    if (all[at]) return all[at];
    const steps = Array(map.land.length).fill(FAR), line = [at], ice = VARIANTS[table.mode].ice;
    steps[at] = 0;
    for (const one of line) for (const to of map.next[one]) if (steps[to] === FAR && (ice || map.land[to] !== WATER)) { steps[to] = steps[one] + 1; line.push(to); }
    return (all[at] = steps);
  }

  const valueOf = (unit, health = unit.health) => (KINDS[unit.kind].price + 1) * (.35 + .65 * health / HEALTH);

  /* ---------- What there is to know before a move ---------- */

  function lookAround(table, player) {
    const map = rules.mapOf(table), own = [], enemies = [], { castle: isCastle, soldiers } = VARIANTS[table.mode];
    for (const unit of table.units) if (rules.areTogether(table, player, unit.owner)) { if (unit.owner === player) own.push(unit); } else enemies.push(unit);
    // The places worth going to: { at, value, offset }. offset: how much further it feels
    const goals = [];
    table.towns.forEach((town, i) => {
      if (rules.areTogether(table, player, town.owner)) return;
      const isCapital = town.owner === i;
      goals.push({ at: map.towns[i], value: (isCapital ? 34 : 15) + (town.market ? 5 : 0), offset: isCapital ? 3 : town.owner >= 0 ? 1 : 0 });
    });
    if (isCastle) goals.push({ at: map.castle, value: 20, offset: 0 });
    if (soldiers) enemies.forEach(({ at }) => goals.push({ at, value: 0, offset: 0 }));
    // Enemies close to our own towns
    table.towns.forEach((town, i) => { if (town.owner === player) for (const enemy of enemies) if (stepsFrom(table, map.towns[i])[enemy.at] <= 3) goals.push({ at: enemy.at, value: 0, offset: town.owner === i ? -2 : 0 }); });
    const homes = map.towns.filter((_, i) => table.towns[i].owner === player);
    return { map, own, enemies, goals, homes };
  }

  // How much health enemies could take away on a square in their next turn
  function dangerAt(table, unit, at, { enemies, map }, beaten) {
    const cover = rules.coverAt(table, at) + KINDS[unit.kind].armour;
    let sum = 0;
    for (const enemy of enemies) {
      const { steps, far, power } = KINDS[enemy.kind];
      if (enemy === beaten || !power || map.far(enemy.at, at) > (enemy.kind === 'cannon' ? far : steps + far)) continue;
      sum += Math.max(1, power * (.5 + enemy.health / HEALTH / 2) * (enemy.kind === 'pike' && unit.kind === 'horse' ? 1.5 : 1) - cover);
    }
    return sum;
  }

  // What it is worth to stand on a square
  function placeValue(table, player, unit, at, seen, care, beaten) {
    const { map, own, goals, homes, enemies } = seen, town = map.towns.indexOf(at), danger = dangerAt(table, unit, at, seen, beaten), isLost = danger >= unit.health;
    let value = 0;
    const goal = goals.find(one => one.at === at && one.value);
    if (goal && !(town >= 0 && table.towns[town].owner === player)) value += goal.value * (isLost && care ? .45 : 1);
    if (at === map.castle) value += 4;
    if (town >= 0 && table.towns[town].owner === player) {
      const isClose = enemies.some(enemy => map.far(enemy.at, at) <= KINDS[enemy.kind].steps);
      value += isClose ? (town === player ? 26 : 8) : -1.5;
    }
    // The wounded go home, the others to the goal that is nearest and not taken by a friend
    if (unit.health <= 4 && homes.length && care) value -= Math.min(...homes.map(home => stepsFrom(table, home)[at])) * 1.2;
    else if (unit.kind === 'drummer') {
      const near = own.filter(other => other !== unit && other.kind !== 'drummer' && map.far(other.at, at) === 1).length;
      value += Math.min(3, near) * 1.6;
      const others = own.filter(other => other !== unit && other.kind !== 'drummer');
      if (others.length) value -= Math.min(...others.map(other => map.far(other.at, at) + Math.min(...goals.map(({ at: to }) => stepsFrom(table, to)[other.at]), 20) * .3)) * .8;
    } else if (goals.length) {
      let best = FAR;
      for (const { at: to, offset, value: worth } of goals) {
        const steps = stepsFrom(table, to), taken = worth && own.some(other => other !== unit && other.kind !== 'drummer' && steps[other.at] < steps[unit.at]);
        best = Math.min(best, steps[at] + offset + (taken ? 2.5 : 0));
      }
      // Who shoots from afar does not need to come close
      value -= Math.max(best, KINDS[unit.kind].near === 2 ? 2 : 0) * 1.7;
    }
    if (care) value -= care * Math.min(1.15, danger / unit.health) * valueOf(unit) * (isLost ? 1 : .55);
    return value + rules.coverAt(table, at) * .3;
  }

  function hitValue(table, player, unit, other, at, { map }) {
    const { hit, back } = rules.resultOf(table, unit, other, at), kills = hit >= other.health, town = map.towns.indexOf(other.at);
    let value = (valueOf(other) - valueOf(other, other.health - hit)) * 1.35 + (kills ? 3 + KINDS[other.kind].price * .4 : 0) - (valueOf(unit) - valueOf(unit, unit.health - back)) - (back >= unit.health ? 3 : 0);
    const isOurs = town >= 0 && rules.areTogether(table, player, table.towns[town].owner);
    if (isOurs || other.at === map.castle) value += (kills ? 14 : 5) * (town === player ? 2 : 1);
    return { value, kills };
  }

  /* ---------- What to do ---------- */

  // Every group of soldiers with its best idea: { move, gain }, the best one first
  function soldierIdeas(table, { mistake, care, random }, all = false) {
    const player = table.turn, seen = lookAround(table, player), ideas = [];
    for (const unit of seen.own) {
      if (unit.done) continue;
      const now = placeValue(table, player, unit, unit.at, seen, care), wrong = () => (mistake ? (random() - .5) * mistake : 0), list = [];
      for (const at of unit.walked ? [unit.at] : [unit.at, ...rules.walksOf(table, unit)]) {
        const place = placeValue(table, player, unit, at, seen, care);
        if (at !== unit.at) list.push({ move: `go.${unit.at}.${at}`, gain: place - now + wrong() });
        for (const other of rules.targetsOf(table, unit, at)) {
          const { value, kills } = hitValue(table, player, unit, other, at, seen);
          const after = kills && care ? placeValue(table, player, unit, at, seen, care, other) : place;
          list.push({ move: at === unit.at ? `hit.${at}.${other.at}` : `go.${unit.at}.${at}`, gain: value + after - now + wrong() });
        }
      }
      if (!list.length) continue;
      if (all) ideas.push(...list); else ideas.push(list.reduce((a, b) => (b.gain > a.gain ? b : a)));
    }
    return ideas.filter(({ gain }) => gain > .05).sort((a, b) => b.gain - a.gain);
  }

  // Soldiers or a market, or null
  function shopping(table, { markets, mistake, random }) {
    const moves = rules.allowedMoves(table), player = table.turn, trains = moves.filter(move => move.startsWith('train')), builds = moves.filter(move => move.startsWith('market'));
    if (!trains.length && !builds.length) return null;
    const { map, own, enemies, goals } = lookAround(table, player), left = VARIANTS[table.mode].rounds - table.round;
    const closest = at => Math.min(FAR, ...enemies.map(enemy => stepsFrom(table, at)[enemy.at]));
    if (markets && builds.length && left > 4 && own.length > 1) {
      const safe = builds.map(move => ({ move, away: closest(Number(move.split('.')[1])) })).sort((a, b) => b.away - a.away)[0];
      if (safe.away > 3 && (own.length > 2 || !trains.length)) return safe.move;
    }
    if (!trains.length || (left < 1 && goals.length)) return null;
    const count = kind => own.filter(unit => unit.kind === kind).length, horses = enemies.filter(({ kind }) => kind === 'horse').length;
    const way = at => Math.min(12, ...goals.map(goal => stepsFrom(table, goal.at)[at]));
    const worth = move => {
      const [, place, kind] = move.split('.'), at = Number(place), far = way(at), isUrgent = closest(at) < 4;
      const value = { pike: 5 + horses * 1.3 - count('pike') * .5 + (isUrgent ? 2 : 0), archer: 4.6 + count('pike') * .5 - count('archer'), horse: 4.4 + far * .45 - count('horse') * .9, cannon: own.length > 2 ? 6 - count('cannon') * 2.5 + (isUrgent ? -2 : 0) : 0, drummer: own.length > 3 ? 6 - count('drummer') * 6 : 0 }[kind];
      return value - far * .35 + (isUrgent ? 3 : 0) + (map.towns.indexOf(at) === player && isUrgent ? 4 : 0) + (mistake ? (random() - .5) * mistake : 0);
    };
    const best = trains.map(move => ({ move, value: worth(move) })).reduce((a, b) => (b.value > a.value ? b : a));
    return best.value > 0 ? best.move : null;
  }

  function think(table, options) {
    if (options.asleep && options.random() < options.asleep) return 'end';
    return soldierIdeas(table, options)[0]?.move ?? shopping(table, options) ?? 'end';
  }

  /* ---------- Looking ahead ---------- */

  // How good is the table for a player?
  function judge(table, player) {
    const { over } = table, { castle } = VARIANTS[table.mode];
    if (over) return over.winner < 0 ? 0 : rules.areTogether(table, player, over.winner) ? 1000 : -1000;
    const worth = table.score.map(() => 0);
    table.units.forEach(unit => { worth[unit.owner] += valueOf(unit); });
    table.towns.forEach(({ owner, market }) => { if (owner >= 0) worth[owner] += 11 + (market ? 4 : 0); });
    const map = rules.mapOf(table);
    for (const unit of table.units) { const town = table.towns[map.towns.indexOf(unit.at)]; if (town && !rules.areTogether(table, unit.owner, town.owner)) worth[unit.owner] += 5; if (unit.at === map.castle) worth[unit.owner] += 6; }
    table.score.forEach((n, one) => { worth[one] += (table.out[one] ? 0 : 15 + table.gold[one] * .7) + (castle ? n * 9 : 0); });
    let mine = 0, others = 0, most = 0;
    worth.forEach((n, one) => { if (rules.areTogether(table, player, one)) mine += n; else { others += n; most = Math.max(most, n); } });
    return mine - others * .5 - most * .5;
  }

  const copy = table => ({ ...table, towns: table.towns.map(town => ({ ...town })), units: table.units.map(unit => ({ ...unit })), gold: [...table.gold], out: [...table.out], beaten: [...table.beaten], score: [...table.score] });

  function choose(table, level, random) {
    const { ideas: most, ...rest } = LEVELS[level], options = { ...rest, random };
    if (!most) return think(table, options);
    const first = think(table, options), moves = new Set([first]);
    for (const { move } of soldierIdeas(table, options, true)) if (moves.size < most) moves.add(move);
    const shop = shopping(table, options);
    if (shop) moves.add(shop);
    if (moves.size < 2) return first;
    const player = table.turn, ideas = [...moves].map(move => ({ move, sum: 0 })), stopAt = Date.now() + SECONDS * 1000;
    for (let round = 0; round < 6 && (round < 1 || Date.now() < stopAt); round++) {
      for (const idea of ideas) {
        const next = copy(table);
        rules.play(next, idea.move);
        // On to the start of your own next turn. The first time without mistakes, then with small ones
        const how = { ...options, mistake: round ? 1.5 : 0 };
        let isAway = next.turn !== player;
        for (let steps = 0; !next.over && steps < 120; steps++) {
          rules.play(next, think(next, how));
          if (next.turn !== player) isAway = true;
          else if (isAway) break;
        }
        idea.sum += judge(next, player) + (idea.move === first ? .5 : 0);
      }
    }
    return ideas.reduce((best, idea) => (idea.sum > best.sum ? idea : best)).move;
  }

  return { choose, judge };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
