/*
  Drums at Dawn, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the map, and the rules of all variants. Nothing here is about the screen.

  A move is a short text:
    go.12.14      the soldiers on square 12 walk to square 14
    hit.14.15     the soldiers on square 14 attack those on square 15
    train.3.horse new soldiers in the town on square 3
    market.3      a market in that town
    end           the end of your turn

  Nothing is hidden and nothing is by chance, except the map. So you always know what a fight will do.
*/

function makeRules() {
  // rounds: after so many rounds the most points win. share: the part of the towns that wins at once
  // soldiers: a battle with only these soldiers (for two players, and for three or four). castle: so many dawns in the castle win
  const VARIANTS = {
    classic:  { rounds: 40, share: .6 },
    short:    { rounds: 10, share: .6 },
    battle:   { rounds: 20, soldiers: [['pike', 'pike', 'pike', 'archer', 'archer', 'horse', 'cannon', 'drummer'], ['pike', 'pike', 'archer', 'horse', 'cannon', 'drummer']] },
    castle:   { rounds: 40, castle: 5 },
    winter:   { rounds: 40, share: .6, ice: true },
    partners: { rounds: 40, share: .65, partners: true },
    large:    { rounds: 60, share: .6, large: true }
  };

  // price: in gold. power: what they do with a hit. steps: how far they walk. near, far: how far they can hit
  // armour: how much less they lose with every hit
  const KINDS = {
    pike:    { price: 3, power: 5, steps: 2, near: 1, far: 1, armour: 1 },
    archer:  { price: 4, power: 4, steps: 2, near: 1, far: 2, armour: 0 },
    horse:   { price: 5, power: 6, steps: 4, near: 1, far: 1, armour: 0 },
    cannon:  { price: 8, power: 8, steps: 1, near: 2, far: 3, armour: 0 },
    drummer: { price: 4, power: 0, steps: 2, near: 0, far: 0, armour: 0 }
  };
  const HEALTH = 10, DRUM_POWER = 2, AGAINST_HORSES = 1.5, STRIKE_BACK = .5;
  const MARKET = { price: 7, gold: 2 }, INCOME = { town: 2, capital: 3 }, START_GOLD = 5;
  const GRASS = 0, WOOD = 1, HILL = 2, WATER = 3;

  /* ---------- The map ---------- */

  // The same number always gives the same map
  const makeRandom = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed); mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix; return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32; };
  const maps = {};

  // land:   what every square is
  // next:   the squares around every square, also at the corners
  // towns:  the squares with a town. The first ones are the capitals of the players
  // castle: the square of the castle, or -1
  function mapOf({ map, mode, players }) {
    const key = `${map}.${mode}.${players}`;
    return maps[key] ??= inventMap(map, mode, players);
  }

  // Both halves of the map are the same (or all four quarters), so that nobody has a better place
  function inventMap(seed, mode, players) {
    const { large, castle, soldiers } = VARIANTS[mode], random = makeRandom(seed);
    const wide = large ? 11 : 9, high = large ? 13 : players === 2 ? 9 : 11, size = wide * high;
    const at = (x, y) => y * wide + x, xOf = i => i % wide, yOf = i => Math.floor(i / wide), far = (a, b) => Math.max(Math.abs(xOf(a) - xOf(b)), Math.abs(yOf(a) - yOf(b)));
    const next = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (__, j) => j).filter(j => far(i, j) === 1));
    // The squares that must be the same as this one
    const twins = i => { const x = xOf(i), y = yOf(i), turned = at(wide - 1 - x, high - 1 - y); return [...new Set(players === 2 ? [i, turned] : [i, turned, at(wide - 1 - x, y), at(x, high - 1 - y)])]; };
    const middle = (size - 1) / 2, corners = players === 2 ? twins(at(1, 1)) : [at(1, 1), at(wide - 2, high - 2), at(wide - 2, 1), at(1, high - 2)];
    const wanted = large ? 14 : 9;

    for (let tries = 0; ; tries++) {
      const land = Array(size).fill(GRASS);
      for (let i = 0; i < size; i++) {
        if (Math.min(...twins(i)) < i) continue;
        const n = random(), kind = n < .14 ? WATER : n < .32 ? WOOD : n < .44 ? HILL : GRASS;
        twins(i).forEach(one => { land[one] = kind; });
      }
      let towns = [...corners];
      if (castle || soldiers) land[middle] = GRASS;
      for (let i = 0; i < 200 && towns.length < wanted; i++) {
        const four = twins(Math.floor(random() * size));
        const isFree = four.every(one => !towns.includes(one) && xOf(one) > 0 && yOf(one) > 0 && xOf(one) < wide - 1 && yOf(one) < high - 1 && !(castle && far(one, middle) < 2) && [...towns, ...four].every(other => other === one || far(one, other) >= (i < 100 ? 3 : 2)));
        if (isFree && towns.length + four.length <= wanted + 1) towns.push(...four);
      }
      if (towns.length < wanted - 1 && tries < 200) continue;
      towns.forEach((one, i) => { land[one] = GRASS; if (i < corners.length) next[one].forEach(near => { if (land[near] === WATER) land[near] = GRASS; }); });
      if (soldiers) towns = [];
      // Every town must be within reach on foot
      const seen = new Set([corners[0]]);
      for (const one of seen) for (const near of next[one]) if (land[near] !== WATER) seen.add(near);
      if (![...towns, ...corners, middle].every(one => seen.has(one) || (one === middle && land[one] === WATER))) continue;
      return { wide, high, land, next, towns, corners, castle: castle ? middle : -1, far };
    }
  }

  /* ---------- A round ----------
     A "round" of board-match.js is a whole game here. In the table:
     map:   the number of the map
     towns: { owner, market } of every town, in the order of the map. owner -1: nobody's
     units: { at, owner, kind, health, walked, done }   walked, done: in this turn
     gold, out, beaten: of every player. beaten: how many soldiers they have defeated
     score: the towns of every player, or the soldiers in a battle, or the dawns in the castle
     last:  what just happened, for the screen. last.dawn is how the next turn began. Not needed for the rules */

  function newRound({ mode, players, starter }, random) {
    const map = 1 + Math.floor(random() * 2 ** 31), { soldiers } = VARIANTS[mode], { towns, corners, land, next } = mapOf({ map, mode, players });
    const table = {
      mode, players, turn: starter, starter, round: 1, map, towns: towns.map((_, i) => ({ owner: i < players ? i : -1, market: false })), units: [],
      gold: Array(players).fill(0), out: Array(players).fill(false), beaten: Array(players).fill(0), score: Array(players).fill(0), last: null, over: null
    };
    for (let player = 0; player < players; player++) {
      const list = soldiers ? soldiers[players === 2 ? 0 : 1] : ['pike'], places = new Set([corners[player]]);
      for (const one of places) if (places.size < 40) next[one].forEach(near => { if (land[near] !== WATER) places.add(near); });
      const free = [...places].filter(at => !table.units.some(unit => unit.at === at));
      list.forEach((kind, i) => { table.units.push({ at: free[i], owner: player, kind, health: HEALTH, walked: false, done: false }); });
      // Whoever comes later has a little more gold
      if (!soldiers) table.gold[player] = START_GOLD + (player - starter + players) % players;
    }
    countPoints(table);
    return table;
  }

  const areTogether = ({ mode }, one, other) => one === other || (Boolean(VARIANTS[mode].partners) && one >= 0 && other >= 0 && one % 2 === other % 2);
  const isIn = (table, player) => !table.out[player];
  const unitAt = (table, at) => table.units.find(unit => unit.at === at);
  const townAt = (table, at) => table.towns[mapOf(table).towns.indexOf(at)];
  const isCapital = (table, i) => i < table.players;       // of the towns
  const townsOf = (table, player) => table.towns.filter(({ owner }) => owner === player).length;
  const incomeOf = (table, player) => table.towns.reduce((sum, { owner, market }, i) => sum + (owner !== player ? 0 : (i === player ? INCOME.capital : INCOME.town) + (market ? MARKET.gold : 0)), 0);
  const mostUnits = (table, player) => 1 + 2 * townsOf(table, player);
  // With two players you need more towns, because there is only one other to stop you
  const goalOf = table => Math.ceil(table.towns.length * (VARIANTS[table.mode].share + (table.players === 2 ? .15 : 0)));

  function countPoints(table) {
    const { soldiers, castle } = VARIANTS[table.mode];
    if (!castle) table.score = table.score.map((_, player) => (soldiers ? table.units.filter(({ owner }) => owner === player).length : townsOf(table, player)));
  }

  /* ---------- Walking and hitting ---------- */

  // The squares these soldiers can walk to. Woods, hills and squares next to an enemy stop them
  function walksOf(table, unit) {
    const { land, next, towns } = mapOf(table), { ice } = VARIANTS[table.mode], who = new Map(table.units.map(one => [one.at, one.owner]));
    const isEnemy = at => who.has(at) && !areTogether(table, unit.owner, who.get(at)), left = new Map([[unit.at, KINDS[unit.kind].steps]]), line = [unit.at], found = [];
    for (const at of line) {
      const steps = left.get(at);
      if (!steps) continue;
      for (const to of next[at]) {
        if (left.has(to) || isEnemy(to) || (land[to] === WATER && !ice)) continue;
        left.set(to, land[to] === WOOD || land[to] === HILL || next[to].some(isEnemy) ? 0 : steps - 1);
        line.push(to);
        const town = towns.indexOf(to);
        if (!who.has(to) && !(town >= 0 && table.towns[town].owner !== unit.owner && areTogether(table, unit.owner, table.towns[town].owner))) found.push(to);
      }
    }
    return found;
  }

  // The enemies they can hit from a square
  function targetsOf(table, unit, at = unit.at) {
    const { far } = mapOf(table), { near, far: most } = KINDS[unit.kind];
    if (!most || (unit.kind === 'cannon' && (unit.walked || at !== unit.at))) return [];
    return table.units.filter(other => { const away = far(at, other.at); return away >= near && away <= most && !areTogether(table, unit.owner, other.owner); });
  }

  // Woods, hills, towns and the castle protect. Ice does the opposite
  function coverAt(table, at) {
    const { land, towns, castle } = mapOf(table);
    return land[at] === WOOD || land[at] === HILL || towns.includes(at) || at === castle ? 1 : land[at] === WATER ? -1 : 0;
  }

  const strengthOf = (unit, other) => KINDS[unit.kind].power * (.5 + unit.health / HEALTH / 2) * (unit.kind === 'pike' && other.kind === 'horse' ? AGAINST_HORSES : 1);
  const hasDrum = (table, unit, at) => table.units.some(other => other.kind === 'drummer' && other !== unit && areTogether(table, other.owner, unit.owner) && mapOf(table).far(other.at, at) === 1);

  // What a hit does: { hit, back }, how much health both lose
  function resultOf(table, unit, other, at = unit.at) {
    const hit = Math.min(other.health, Math.max(1, Math.round(strengthOf(unit, other) + (hasDrum(table, unit, at) ? DRUM_POWER : 0)) - KINDS[other.kind].armour - coverAt(table, other.at)));
    const left = other.health - hit, away = mapOf(table).far(at, other.at), { near, far } = KINDS[other.kind];
    const back = left && far && away >= near && away <= far ? Math.min(unit.health, Math.max(1, Math.round(strengthOf({ ...other, health: left }, unit) * STRIKE_BACK) - KINDS[unit.kind].armour)) : 0;
    return { hit, back };
  }

  /* ---------- What you can do ---------- */

  const isOwnTown = ({ owner }, player) => owner === player;

  function allowedMoves(table) {
    const { turn: player, units, towns, gold } = table, map = mapOf(table), moves = [];
    for (const unit of units) {
      if (unit.owner !== player || unit.done) continue;
      targetsOf(table, unit).forEach(other => moves.push(`hit.${unit.at}.${other.at}`));
      if (!unit.walked) walksOf(table, unit).forEach(to => moves.push(`go.${unit.at}.${to}`));
    }
    const isRoom = units.filter(({ owner }) => owner === player).length < mostUnits(table, player);
    towns.forEach((town, i) => {
      if (!isOwnTown(town, player)) return;
      if (isRoom && !unitAt(table, map.towns[i])) for (const kind of Object.keys(KINDS)) if (KINDS[kind].price <= gold[player]) moves.push(`train.${map.towns[i]}.${kind}`);
      if (!town.market && gold[player] >= MARKET.price) moves.push('market.' + map.towns[i]);
    });
    return [...moves, 'end'];
  }

  /* ---------- Doing it ---------- */

  function finish(table, winner, reason) { table.over = { winner, reason }; }

  // The points of everybody, with those of the partner
  const pointsOf = table => table.score.map((_, player) => table.score.reduce((sum, more, other) => sum + (areTogether(table, player, other) ? more : 0), 0));

  function leaderOf(table) {
    const points = pointsOf(table), best = Math.max(...points), leader = points.indexOf(best);
    return points.some((n, player) => n === best && !areTogether(table, player, leader)) ? -1 : leader;
  }

  // Somebody is out: the soldiers go home, and the towns are nobody's
  function leave(table, player) {
    table.out[player] = true;
    table.units = table.units.filter(({ owner }) => owner !== player);
    table.towns.forEach(town => { if (town.owner === player) town.owner = -1; });
    if (VARIANTS[table.mode].castle) table.score[player] = 0;
    countPoints(table);
    const left = table.out.map((isOut, one) => (isOut ? -1 : one)).filter(one => one >= 0);
    if (left.every(one => areTogether(table, one, left[0]))) finish(table, left[0], 'alone');
  }

  function hit(table, unit, other) {
    const { hit: lost, back } = resultOf(table, unit, other), { last } = table;
    other.health -= lost; unit.health -= back;
    unit.walked = unit.done = true;
    Object.assign(last, { lost, back, kind: unit.kind, target: other.kind, loser: other.owner, fell: !other.health, died: !unit.health });
    for (const [one, winner] of [[other, unit.owner], [unit, other.owner]]) {
      if (one.health) continue;
      table.beaten[winner]++;
      table.units = table.units.filter(each => each !== one);
    }
    countPoints(table);
    // In a battle you are out without soldiers
    if (VARIANTS[table.mode].soldiers) for (const { owner } of [other, unit]) if (!table.over && !table.out[owner] && !table.score[owner]) { last.out = owner; leave(table, owner); }
    if (!table.over && table.out[table.turn]) endTurn(table);
  }

  // The start of a turn: towns with your soldiers in them become yours, soldiers who rested recover, and there is gold
  function dawn(table, player) {
    const map = mapOf(table), { castle, share } = VARIANTS[table.mode], news = { player, towns: [], gold: 0 };
    table.last.dawn = news;
    for (const unit of table.units) {
      if (unit.owner !== player) continue;
      const i = map.towns.indexOf(unit.at), town = table.towns[i];
      if (!unit.walked && !unit.done) unit.health = Math.min(HEALTH, unit.health + (town?.owner === player ? 4 : 2));
      unit.walked = unit.done = false;
      if (town && town.owner !== player && !areTogether(table, player, town.owner)) {
        const loser = town.owner;
        town.owner = player;
        news.towns.push(unit.at);
        if (loser >= 0 && loser === i) { news.out = loser; leave(table, loser); if (table.over) return; }
      }
      if (unit.at === map.castle) { table.score[player]++; news.castle = true; }
    }
    countPoints(table);
    news.gold = incomeOf(table, player);
    table.gold[player] += news.gold;
    if (castle && pointsOf(table)[player] >= castle) return finish(table, player, 'castle');
    if (share && pointsOf(table)[player] >= goalOf(table)) finish(table, player, 'share');
  }

  function endTurn(table) {
    const { players, turn } = table;
    let next = turn;
    do {
      next = (next + 1) % players;
      if (next === table.starter) table.round++;
    } while (table.out[next]);
    if (table.round > VARIANTS[table.mode].rounds) { table.round--; return finish(table, leaderOf(table), 'time'); }
    table.turn = next;
    // The first dawn is the start of the game, with the gold everybody already has
    if (table.round > 1) dawn(table, next);
  }

  function play(table, move) {
    const [what, one, two] = move.split('.'), at = Number(one), { turn: player, gold } = table;
    table.last = { what, player, ...(one !== undefined && { one: at }) };
    if (what === 'go') {
      const unit = unitAt(table, at);
      unit.at = table.last.two = Number(two);
      unit.walked = true;
      if (!targetsOf(table, unit).length) unit.done = true;
      table.last.kind = unit.kind;
    } else if (what === 'hit') {
      table.last.two = Number(two);
      hit(table, unitAt(table, at), unitAt(table, Number(two)));
    } else if (what === 'train') {
      gold[player] -= KINDS[two].price;
      table.units.push({ at, owner: player, kind: two, health: HEALTH, walked: true, done: true });
      table.last.kind = two;
    } else if (what === 'market') {
      gold[player] -= MARKET.price;
      townAt(table, at).market = true;
    } else if (what === 'end') endTurn(table);
  }

  return { newRound, allowedMoves, play, mapOf, unitAt, townAt, isCapital, townsOf, incomeOf, mostUnits, goalOf, pointsOf, walksOf, targetsOf, resultOf, coverAt, areTogether, isIn, VARIANTS, KINDS, MARKET, HEALTH, GRASS, WOOD, HILL, WATER };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
