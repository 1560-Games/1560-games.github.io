/*
  Roads and Ramparts, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It tries every place for its tile, with and without a flag, and gives each a number: the points now, and what the
  unfinished towns, roads and mills are worth to each player, seeing how likely they are to be finished.
  The best level then plays its best ideas on for a few turns, with tiles by chance from those that are left.
  It counts which tiles are left, as a person can, but it never looks at the order of the pile.
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   mistake: how far its judgement can be off, in points
  //   counts:  does it see that no tile is left for a hole?
  //   ideas:   how many of its best ideas it plays on
  const LEVELS = {
    easy:   { mistake: 10, counts: false, ideas: 0 },
    medium: { mistake: 2.5, counts: false, ideas: 0 },
    hard:   { mistake: 0, counts: true, ideas: 0 },
    expert: { mistake: 0, counts: true, ideas: 9 }
  };
  const SECONDS = 1.5;                                     // the longest time to play ideas on
  const { VARIANTS, AROUND, placeKey } = rules;

  // What a free flag is worth. The last ones are worth most, and nothing at all when the game is nearly over
  const FLAG_WORTH = [0, 4, 6.5, 8.3, 9.6, 10.4, 11];

  // How much time is left? 1 at the start, 0 at the end
  const tilesLeft = table => table.pile.length + (table.hands ? table.hands.flat().length : table.hand.length);

  // The points that a thing will probably bring
  function worthOf(table, thing, count, left) {
    const { kind, open } = thing;
    if (kind === 'field') {
      // The towns are not all finished yet
      const { thingOf } = rules.look(table);
      return [...thing.towns].reduce((sum, id) => { const town = thingOf(id); return sum + (!town ? 1 : town.open === 0 ? 3 : Math.max(0, 2 - town.open * .5) * Math.min(1, left / 12)); }, 0);
    }
    const now = rules.pointsFor(kind, count, thing, false);
    if (kind === 'mill') return now + open * Math.min(.85, left / 45);
    const done = rules.pointsFor(kind, count + open * .6, { ...thing, open: 0 }), turns = left / table.players;
    // Every open side needs a tile that fits, and your own turn to lay it
    let chance = Math.min(1, turns / (2.5 * open)) * (kind === 'road' ? .92 : .85) ** open;
    if (thing.isStuck) chance = 0;
    return now * (1 - chance) + done * chance;
  }

  // The side of the player who moves, compared with the best of the others
  function compare(table, points, player) {
    const mine = points[player];
    let best = -Infinity, sum = 0, others = 0;
    points.forEach((value, other) => { if (!rules.areTogether(table, player, other)) { best = Math.max(best, value); sum += value; others++; } });
    return mine - (best * 2 + sum / others) / 3;
  }

  // How many of the tiles that are left fit on an empty place with these needs?
  function fitting(needs, kinds) {
    let sum = 0;
    kinds.forEach((n, kind) => { if (n && rules.turnsAt({ needs }, kind).length) sum += n; });
    return sum;
  }

  function kindsLeft(table) {
    const kinds = rules.TILES.map(() => 0);
    for (const kind of [...table.pile, ...(table.hands ? table.hands.flat() : table.hand)]) kinds[kind]++;
    return kinds;
  }

  // All moves with a number, the best first
  function judge(table, { counts = false } = {}, random = null) {
    const { turn: player, players, map, mode } = table, left = tilesLeft(table) - 1, { at, isLand, thingAt } = rules.look(table), list = [];
    const { goal, meadows } = VARIANTS[mode], kinds = counts ? kindsLeft(table) : null, memory = new Map();
    const canStillFit = needs => {
      const key = needs.join();
      if (!memory.has(key)) memory.set(key, fitting(needs, kinds));
      return memory.get(key);
    };
    const flagWorth = n => FLAG_WORTH[Math.min(n, 6)] * Math.min(1, left / players / 6);
    const worths = new Map(), worthBefore = thing => {
      if (!worths.has(thing)) worths.set(thing, worthOf(table, thing, thing.tiles.size, left));
      return worths.get(thing);
    };

    rules.eachPlace(table, (place, parts) => {
      const { slot, kind, x, y, turn } = place, points = Array(players).fill(0), back = Array(players).fill(0), different = [...new Set(parts)];
      const add = (flags, value, isDone) => {
        for (const owner of rules.ownersOf(table, flags)) points[owner] += value;
        if (isDone) flags.forEach((n, owner) => { back[owner] += n; });
      };
      // Does the new tile make a hole that nothing fits in?
      let stuck = null;
      if (counts) {
        for (let side = 0; side < 4; side++) {
          const [dx, dy] = rules.STEPS[side], nx = x + dx, ny = y + dy;
          if (at.has(placeKey(nx, ny)) || !isLand(nx, ny)) continue;
          const needs = rules.needsOf(table, nx, ny);
          needs[(side + 2) % 4] = rules.sideOf(kind, turn, side);
          if (needs.filter(Boolean).length > 1 && canStillFit(needs) < 1) {
            stuck ??= new Set();
            const own = rules.TILES[kind].partAt[(side - turn + 4) % 4];
            if (own >= 0) stuck.add(parts[own]);
            // The neighbours of that hole are stuck too
            for (let other = 0; other < 4; other++) {
              const [ox, oy] = rules.STEPS[other], number = at.get(placeKey(nx + ox, ny + oy));
              if (number === undefined) continue;
              const next = map[number], part = rules.TILES[next.kind].partAt[(other + 2 - next.turn + 4) % 4];
              if (part >= 0) stuck.add(thingAt(number, part));
            }
          }
        }
      }
      for (const thing of different) {
        for (const old of thing.joins) if (old.flags.some(Boolean)) add(old.flags, -worthBefore(old), false);
        if (!thing.flags.some(Boolean)) continue;
        const isDone = thing.kind !== 'field' && !thing.open;
        thing.isStuck = stuck?.has(thing);
        if (thing.kind === 'field') thing.towns = new Set([...thing.joins].flatMap(old => [...old.towns]));
        add(thing.flags, isDone ? rules.pointsFor(thing.kind, thing.count, thing) : worthOf(table, thing, thing.count, left), isDone);
      }
      if (stuck) for (const thing of stuck) {
        if (!thing.tiles || !thing.flags.some(Boolean) || different.some(({ joins }) => joins.has(thing))) continue;
        add(thing.flags, worthOf(table, { ...thing, isStuck: true }, thing.tiles.size, left) - worthBefore(thing), false);
      }
      // Mills in the neighbourhood get one more tile
      for (const [dx, dy] of AROUND) {
        const near = at.get(placeKey(x + dx, y + dy));
        if (near === undefined || map[near].flag < 0) continue;
        const thing = thingAt(near, map[near].flag);
        if (thing.kind !== 'mill') continue;
        add(thing.flags, -worthBefore(thing), false);
        add(thing.flags, worthOf(table, { ...thing, open: thing.open - 1 }, 1, left), thing.open === 1);
      }
      const free = table.flags.map((n, owner) => n + back[owner]);
      for (const flag of [-1, ...rules.freeParts(table, parts)]) {
        const after = [...points], flags = [...free];
        if (flag >= 0) {
          const thing = parts[flag], isDone = thing.kind !== 'field' && !thing.open;
          let value;
          if (thing.kind === 'field') {
            const near = new Set([...thing.joins].flatMap(old => [...old.towns]));
            value = worthOf(table, { kind: 'field', towns: near }, 1, left) + new Set(thing.towns).size * Math.min(1, left / 25) * 1.2;
          } else {
            thing.isStuck = stuck?.has(thing);
            value = isDone ? rules.pointsFor(thing.kind, thing.count, thing) : worthOf(table, thing, thing.count, left);
          }
          for (const owner of partnersOf(table, player)) after[owner] += value;
          if (!isDone) flags[player]--;
        }
        for (let owner = 0; owner < players; owner++) for (const mate of partnersOf(table, owner)) after[mate] += flagWorth(flags[owner]) - flagWorth(table.flags[owner]);
        // Every turn that you leave a flag at home early on is a turn without new points
        const value = compare(table, after, player) + (goal && table.score[player] + after[player] >= goal ? 3 : 0) + (random ? random() * .01 : 0);
        list.push({ slot, x, y, turn, flag, value });
      }
      if (meadows) different.forEach(thing => { delete thing.isStuck; });
    });
    return list.sort((a, b) => b.value - a.value);
  }

  const partnersOf = (table, player) => (VARIANTS[table.mode].partners ? [player, (player + 2) % 4] : [player]);

  // How does the table look for a player: points, and what the flags on the map are worth
  function valueOf(table, player) {
    const points = [...table.score];
    if (table.over) return compare(table, points, player) * 1.05;
    const left = tilesLeft(table);
    for (const thing of rules.look(table).things.values()) {
      if (!thing.flags.some(Boolean)) continue;
      const value = worthOf(table, thing, thing.tiles.size, left);
      for (const owner of rules.ownersOf(table, thing.flags)) points[owner] += value;
    }
    table.flags.forEach((n, owner) => { for (const mate of partnersOf(table, owner)) points[mate] += FLAG_WORTH[Math.min(n, 6)] * Math.min(1, left / table.players / 6); });
    return compare(table, points, player);
  }

  function choose(table, level, random) {
    const { mistake, counts, ideas } = LEVELS[level], player = table.turn, moves = judge(table, { counts }, random);
    if (mistake) {
      for (const move of moves) move.value += (random() + random() - 1) * mistake;
      moves.sort((a, b) => b.value - a.value);
    }
    if (!ideas || moves.length < 2) return rules.asText(moves[0]);
    const list = moves.slice(0, ideas).map(move => ({ ...move, sum: 0 })).filter(({ value }) => value > moves[0].value - 6);
    if (list.length < 2) return rules.asText(moves[0]);
    const stopAt = Date.now() + SECONDS * 1000, depth = table.players === 2 ? 4 : table.players + 1;
    let rounds = 0;
    // The same tiles for every idea, so that luck does not decide between them
    while (rounds < 60 && (rounds < 2 || Date.now() < stopAt)) {
      const pile = [...table.pile], others = table.hands?.map((hand, i) => (i === player ? hand : [...hand]));
      rules.shuffle(pile, random);
      for (const move of list) {
        const next = { ...structuredClone(table), pile: [...pile], ...(others && { hands: others.map(hand => [...hand]) }) };
        if (next.hands) next.hand = next.hands[player];
        rules.play(next, rules.asText(move));
        for (let i = 1; i < depth && !next.over; i++) rules.play(next, rules.asText(judge(next)[0]));
        move.sum += valueOf(next, player);
      }
      rounds++;
    }
    list.sort((a, b) => b.sum / rounds + b.value * .5 - (a.sum / rounds + a.value * .5));
    return rules.asText(list[0]);
  }

  return { choose, judge, valueOf };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
