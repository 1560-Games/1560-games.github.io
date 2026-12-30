/*
  Caravels and Cannons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It only looks at rules.knowledge(): its own shots and what came of them. So it never peeks at your ships.
  Good players ask: in how many ways can the ships that are left still lie, and which square is in most of them?
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   follow:  the chance that it fires next to a ship it has hit, instead of anywhere
  //   skips:   it searches every other square, like the black ones of a chessboard: a ship of two always covers one.
  //            It also knows that no ship lies right next to one that sank, when ships may not touch
  //   counts:  it makes up whole fleets, see countFleets()
  const LEVELS = {
    easy:   { follow: .2 },
    medium: { follow: 1 },
    hard:   { follow: 1, skips: true },
    expert: { counts: true }
  };
  const FLEETS = 1500, SECONDS = .5;                       // how many whole fleets it makes up, and the longest time for it

  const pick = (list, random) => list[Math.floor(random() * list.length)];

  // The squares with the highest score, and one of those by chance
  function best(cells, score, random) {
    const top = Math.max(...cells.map(cell => score[cell]));
    return pick(cells.filter(cell => score[cell] >= top * (1 - 1e-9)), random);
  }

  // Every place where a ship of this length can still lie, as lists of squares
  function possiblePlaces(known, length) {
    const { size, islands, miss, sunk, apart, fog, open } = known, no = new Set([...islands, ...miss]);
    for (const cell of sunk.flatMap(ship => rules.cellsOf(size, ship))) {
      no.add(cell);
      if (apart) for (const near of rules.around(size, cell, true)) no.add(near);
    }
    const places = [];
    for (let at = 0; at < size ** 2; at++) for (const down of length > 1 ? [false, true] : [false]) {
      const cells = rules.cellsOf(size, { at, down, length });
      // A ship of which every square is hit would have sunk. In the fog nobody tells you that.
      if (cells && !cells.some(cell => no.has(cell)) && (fog || !cells.every(cell => open.includes(cell)))) places.push(cells);
    }
    return places;
  }

  // Next to a hit. With two hits in a row, first at the ends of that row.
  function nextToHits({ size, open }, cells) {
    const ends = [], near = [];
    for (const cell of cells) for (const hit of rules.around(size, cell)) {
      if (!open.includes(hit)) continue;
      near.push(cell);
      const beyond = 2 * hit - cell;
      if (open.includes(beyond) && rules.around(size, hit).includes(beyond)) ends.push(cell);
    }
    return ends.length ? ends : near;
  }

  // Counts for every square how many places of ships cover it. A place with a hit in it counts much more.
  // Less exact than countFleets(), and only for when that finds nothing in time.
  function countShips(known) {
    const score = new Array(known.size ** 2).fill(0);
    for (const length of known.left) {
      for (const cells of possiblePlaces(known, length)) {
        const value = 60 ** cells.filter(cell => known.open.includes(cell)).length;
        for (const cell of cells) score[cell] += value;
      }
    }
    return score;
  }

  /* Makes up whole fleets that agree with every shot so far, and counts in how many of them a square has a ship.
     It puts ships on the hits first and the others anywhere. Some fleets come up more often that way than others.
     Multiplying the number of choices at every step makes up for that exactly. Returns null when it finds no fleet. */
  function countFleets(known, random) {
    const { size, left, open, apart } = known, stopAt = Date.now() + SECONDS * 1000;
    const lengths = [...new Set(left)], places = Object.fromEntries(lengths.map(length => [length, possiblePlaces(known, length)]));
    const score = new Array(size ** 2).fill(0), near = score.map((_, cell) => (apart ? rules.around(size, cell, true) : []));
    let found = 0;
    for (let i = 0; i < FLEETS && Date.now() < stopAt; i++) {
      const ship = new Uint8Array(size ** 2), blocked = new Uint8Array(size ** 2), amount = {};
      for (const length of left) amount[length] = (amount[length] ?? 0) + 1;
      let weight = 1;
      const isFree = cells => { for (const cell of cells) if (blocked[cell]) return false; return true; };
      const place = options => {
        weight *= options.length;
        if (!options.length) return;
        const cells = pick(options, random);
        amount[cells.length]--;
        for (const cell of cells) { ship[cell] = blocked[cell] = 1; for (const next of near[cell]) blocked[next] = 1; }
      };
      for (const hit of open) {
        if (ship[hit]) continue;
        place(lengths.flatMap(length => (amount[length] ? places[length].filter(cells => cells.includes(hit) && isFree(cells)) : [])));
        if (!weight) break;
      }
      for (const length of lengths) {
        while (weight && amount[length]) {
          weight /= amount[length];                        // two ships of the same length can change places
          place(places[length].filter(isFree));
        }
      }
      if (!weight) continue;
      found++;
      for (let cell = 0; cell < ship.length; cell++) if (ship[cell]) score[cell] += weight;
    }
    return found ? score : null;
  }

  function choose(table, level, random) {
    const moves = rules.allowedMoves(table);
    if (moves[0] === 'redo' || rules.isPlacing(table)) return pick(moves, random);

    const { follow, skips, counts } = LEVELS[level], known = rules.knowledge(table, table.turn), { size } = table;
    const cells = moves.map(move => rules.cellOf(size, move));
    if (counts) return rules.nameOf(size, best(cells, countFleets(known, random) ?? countShips(known), random));
    const near = random() < follow ? nextToHits(known, cells) : [];
    const beside = new Set(known.apart ? known.sunk.flatMap(ship => rules.cellsOf(size, ship)).flatMap(cell => rules.around(size, cell, true)) : []);
    const likely = skips ? cells.filter(cell => !beside.has(cell)) : [];
    const black = known.left.includes(1) ? [] : likely.filter(cell => (cell % size + Math.floor(cell / size)) % 2);
    return rules.nameOf(size, pick([near, black, likely, cells].find(list => list.length), random));
  }

  return { choose };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
