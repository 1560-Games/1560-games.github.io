/*
  Caravels and Cannons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules, and those of all variants.

  Every player has a sea of their own, a square of squares. A square is a number: 0 is a1 at the top left, 1 is b1
  to the right of it, and so on. A move is a short text:
    c4>        put your next ship on c4 and the squares to the right of it
    c4v        the same, but downwards
    redo       take your ships back, because the next one does not fit anywhere
    c4         fire at c4 in the sea of the other player
  First player 0 places a fleet, then player 1, and then the starter of the round fires.
  In a broadside you fire several shots in one turn. They are moves of their own, but land only after the last one.

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  /* fleet:     the lengths of the ships, from long to short
     apart:     ships may not touch, not even with a corner
     fireOn:    a hit gives another shot
     broadside: a shot for every ship you still have
     islands:   how many islands lie in both seas, on the same squares
     fog:       you only hear hit or miss, and not that a ship sinks */
  const VARIANTS = {
    classic:   { size: 10, fleet: [5, 4, 3, 3, 2] },
    bay:       { size: 7, fleet: [4, 3, 2, 2] },
    broadside: { size: 10, fleet: [5, 4, 3, 3, 2], broadside: true },
    islands:   { size: 10, fleet: [5, 4, 3, 3, 2], islands: 4 },
    flotilla:  { size: 10, fleet: [4, 3, 3, 2, 2, 2, 1, 1, 1, 1], apart: true, fireOn: true },
    fog:       { size: 10, fleet: [5, 4, 3, 3, 2], fog: true }
  };

  /* ---------- Squares ---------- */

  const nameOf = (size, cell) => 'abcdefghij'[cell % size] + (Math.floor(cell / size) + 1);
  const cellOf = (size, name) => 'abcdefghij'.indexOf(name[0]) + (parseInt(name.slice(1), 10) - 1) * size;

  // The squares next to this one, or also those at the corners
  function around(size, cell, withCorners = false) {
    const x = cell % size, y = Math.floor(cell / size), cells = [];
    for (let down = -1; down <= 1; down++) for (let right = -1; right <= 1; right++) {
      if (!down && !right || (!withCorners && down && right)) continue;
      if (x + right >= 0 && x + right < size && y + down >= 0 && y + down < size) cells.push(cell + right + down * size);
    }
    return cells;
  }

  // The squares of a ship { at, down, length }, or null when it sticks out of the sea
  function cellsOf(size, { at, down, length }) {
    const start = down ? Math.floor(at / size) : at % size;
    if (at < 0 || start + length > size) return null;
    return Array.from({ length }, (_, i) => at + i * (down ? size : 1));
  }

  /* ---------- Islands ----------
     Each one starts on a random square and grows a few squares. They lie apart, so ships can pass between them. */
  function makeIslands(size, amount, random) {
    const land = [];
    for (let island = 0; island < amount; island++) {
      const free = Array.from({ length: size * size }, (_, cell) => cell)
        .filter(cell => !land.includes(cell) && !around(size, cell, true).some(near => land.includes(near)));
      const mine = [free[Math.floor(random() * free.length)]], wanted = 2 + Math.floor(random() * 3);
      while (mine.length < wanted) {
        const edge = mine.flatMap(cell => around(size, cell)).filter(cell => !mine.includes(cell) && free.includes(cell));
        if (!edge.length) break;
        mine.push(edge[Math.floor(random() * edge.length)]);
      }
      land.push(...mine);
    }
    return land.sort((a, b) => a - b);
  }

  /* ---------- A round ----------
     ships:  per player the ships in their own sea, in the order of the fleet
     shots:  per player the squares where they fired in the other sea, in that order
     aimed:  the shots of a broadside that is not complete yet
     last:   the last shots that landed: { player, cells, hits, sunk }. sunk has the numbers of ships
     Online a phone does not know all ships. Such a table has more in it, see online-fleet.js: sealed, struck... */

  function newRound({ mode, starter, extra = {} }, random) {
    const { size, fleet, islands = 0, apart = false, fireOn = false, broadside = false, fog = false } = VARIANTS[mode];
    return {
      mode, size, fleet, starter, broadside, fog, apart: apart || Boolean(extra.apart), fireOn: fireOn || Boolean(extra.fireOn),
      islands: makeIslands(size, islands, random),
      ships: [[], []], shots: [[], []], aimed: [], turn: 0, last: null, over: null
    };
  }

  const isPlacing = ({ ships, fleet, turn, sealed }) => (sealed ? !sealed[turn] : ships[turn].length < fleet.length);

  // Can this ship lie here, next to the others? It is about one sea, so `others` are ships of one player.
  function fits({ size, islands, apart }, ship, others) {
    const cells = cellsOf(size, ship);
    if (!cells || cells.some(cell => islands.includes(cell))) return false;
    const taken = others.flatMap(other => cellsOf(size, other));
    return !cells.some(cell => taken.includes(cell) || (apart && around(size, cell, true).some(near => taken.includes(near))));
  }

  // Every place for a ship of this length
  function placesFor(table, length, others) {
    const places = [];
    for (let at = 0; at < table.size ** 2; at++) {
      for (const down of length > 1 ? [false, true] : [false]) {
        const ship = { at, down, length };
        if (fits(table, ship, others)) places.push(ship);
      }
    }
    return places;
  }

  // A whole fleet at random
  function randomFleet(table, random) {
    for (;;) {
      const ships = [];
      for (const length of table.fleet) {
        const places = placesFor(table, length, ships);
        if (!places.length) break;                         // no room left, begin again
        ships.push(places[Math.floor(random() * places.length)]);
      }
      if (ships.length === table.fleet.length) return ships;
    }
  }

  const shipToText = ({ size }, { at, down }) => nameOf(size, at) + (down ? 'v' : '>');

  /* ---------- Firing ---------- */

  const isHit = ({ ships, size, struck }, target, cell) => (struck ? struck[target].includes(cell) : ships[target].some(ship => cellsOf(size, ship).includes(cell)));
  const isSunk = ({ shots, size }, target, ship) => cellsOf(size, ship).every(cell => shots[1 - target].includes(cell));
  // Online the ships that you don't know are still afloat
  const afloat = (table, player) => table.ships[player].filter(ship => !isSunk(table, player, ship)).length + (table.sealed ? table.fleet.length - table.ships[player].length : 0);

  // Where can this player still fire?
  const targets = ({ size, islands, shots, aimed, turn }) => Array.from({ length: size ** 2 }, (_, cell) => cell)
    .filter(cell => !islands.includes(cell) && !shots[turn].includes(cell) && !aimed.includes(cell));

  // How many shots does the player whose turn it is still have now?
  const shotsLeft = table => Math.min((table.broadside ? afloat(table, table.turn) : 1) - table.aimed.length, targets(table).length);

  function allowedMoves(table) {
    const { turn, ships, fleet, size } = table;
    if (!isPlacing(table)) return targets(table).map(cell => nameOf(size, cell));
    const places = placesFor(table, fleet[ships[turn].length], ships[turn]);
    return places.length ? places.map(ship => shipToText(table, ship)) : ['redo'];
  }

  function play(table, move) {
    const { turn, ships, shots, fleet, size, aimed } = table, other = 1 - turn;
    if (move === 'redo') { ships[turn] = []; return; }
    if (isPlacing(table)) {
      ships[turn].push({ at: cellOf(size, move), down: move.endsWith('v'), length: fleet[ships[turn].length] });
      if (!isPlacing(table)) table.turn = turn ? table.starter : 1;
      return;
    }
    const left = shotsLeft(table);
    aimed.push(cellOf(size, move));
    if (left > 1) return;                                  // the broadside is not complete yet

    const before = ships[other].map(ship => isSunk(table, other, ship));
    shots[turn].push(...aimed);
    const hits = aimed.filter(cell => isHit(table, other, cell));
    const sunk = ships[other].flatMap((ship, i) => (!before[i] && isSunk(table, other, ship) ? [i] : []));
    table.last = { player: turn, cells: [...aimed], hits, sunk };
    table.aimed = [];
    if (!afloat(table, other)) table.over = { winner: turn };
    else if (!(table.fireOn && hits.length)) table.turn = other;
  }

  // What a player knows about the sea of the other one. The computer decides with this alone, so it cannot peek.
  //   miss, open: squares that were hit or missed. open are hits on a ship that is not known to have sunk
  //   sunk: the ships that sank, left: the lengths of the others
  function knowledge(table, player) {
    const { size, islands, fleet, apart, fog, aimed, shots } = table, other = 1 - player;
    const sunk = fog ? [] : table.ships[other].filter(ship => isSunk(table, other, ship)), left = [...fleet];
    for (const { length } of sunk) left.splice(left.indexOf(length), 1);
    const gone = sunk.flatMap(ship => cellsOf(size, ship)), hits = shots[player].filter(cell => isHit(table, other, cell));
    return {
      size, islands, apart, fog, left, sunk, aimed: table.turn === player ? aimed : [], shots: shots[player],
      miss: shots[player].filter(cell => !hits.includes(cell)), open: hits.filter(cell => !gone.includes(cell))
    };
  }

  return { VARIANTS, nameOf, cellOf, around, cellsOf, newRound, isPlacing, fits, placesFor, randomFleet, shipToText, isHit, isSunk, afloat, shotsLeft, allowedMoves, play, knowledge };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
