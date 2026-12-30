/*
  Caravels and Cannons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-fleet.js: the battle against a friend on another phone. Your fleet stays on your own phone, so that phone also
  has to say whether a shot was a hit. The top of board-match-online.js says what these functions are for.

  The lines of a round, in this order:
    seal 3f8a...     both players placed their fleet. This is the seal of it, see online-secrets.js
    b4               a shot. In a broadside all shots at once: "b4 c7 h1"
    mh a4v2          the answer of the other phone: miss, hit, and ship number 2 of the fleet sank. It lies on a4, downwards.
    fleet c4> ...    when a whole fleet sank, both phones show their fleet. Then the other one can check the seal and all answers.

  Compared with a game on one phone, table.ships only has the ships that you may know: all of your own, and those of the
  other player that sank. An online table has besides that:
    sealed   per player the seal of the fleet, or null
    struck   per player the squares in the own sea where a ship was hit
    asked    the squares of a shot that waits for its answer, or null
    said     per player the answers so far: { cells, text }
    ending   true when a whole fleet sank
    shown    per player what they showed at the end: { ships, isHonest }, or null
*/

const onlineSecrets = (() => {
  const { nameOf, cellOf, cellsOf, fits, shipToText, shotsLeft, allowedMoves } = rules;
  const SHIP = /^([a-j](?:[1-9]|10))([>v])(\d)?$/;

  const begin = table => Object.assign(table, {
    sealed: [null, null], struck: [[], []], asked: null, said: [[], []], ending: false, shown: [null, null]
  });

  // Reads "a4v2", or "a4v" with the number apart. Returns null for anything else.
  function readShip({ size, fleet }, text, number) {
    const [, cell, direction, digit = number] = text.match(SHIP) ?? [];
    if (!cell || !fleet[digit]) return null;
    return { at: cellOf(size, cell), down: direction === 'v', length: fleet[digit], number: Number(digit) };
  }

  // Do all ships lie where they may?
  const isAllowed = (table, ships) => ships.every(ship => ship && fits(table, ship, ships.filter(other => other && other !== ship)));

  // Reads "c4> a1v ... letters", see placeFleet(). Returns null when it is not a whole fleet.
  function readFleet(table, secret) {
    const words = secret.split(' '), ships = table.fleet.map((_, i) => readShip(table, words[i] ?? '', i));
    return words.length === table.fleet.length + 1 && isAllowed(table, ships) ? ships : null;
  }

  // What this phone has to say about shots in its sea. `before` are the squares that were fired at earlier.
  function describeShots({ size, fog }, ships, before, cells) {
    const now = [...before, ...cells], squares = ships.map(ship => cellsOf(size, ship));
    const marks = cells.map(cell => (squares.some(ship => ship.includes(cell)) ? 'h' : 'm')).join('');
    const sunk = squares.flatMap((ship, i) => (ship.every(cell => now.includes(cell)) && !ship.every(cell => before.includes(cell)) ? [shipToText({ size }, ships[i]) + i] : []));
    return [marks, ...(fog ? [] : sunk)].join(' ');
  }

  /* ---------- What a line does ---------- */

  function hearSeal(table, player, text) {
    if (table.sealed[player] || !/^seal [0-9a-f]{64}$/.test(text)) return false;
    table.sealed[player] = text.slice(5);
    table.turn = table.sealed[1 - player] ? table.starter : 1 - player;
    return true;
  }

  function hearShot(table, player, text) {
    const names = text.split(' '), allowed = allowedMoves(table);
    if (player !== table.turn || names.length !== shotsLeft(table) || new Set(names).size !== names.length) return false;
    if (!names.every(name => allowed.includes(name))) return false;
    table.asked = names.map(name => cellOf(table.size, name));
    table.turn = 1 - player;
    return true;
  }

  function hearAnswer(table, player, text) {
    const { asked, fleet, fog, struck, ships, shots, said } = table, shooter = 1 - player;
    const [marks, ...words] = text.split(' '), sunk = words.map(word => readShip(table, word));
    if (player !== table.turn || !/^[hm]+$/.test(marks) || marks.length !== asked.length || (fog && sunk.length)) return false;
    const hits = asked.filter((_, i) => marks[i] === 'h'), all = [...struck[player], ...hits], gone = [...ships[player], ...sunk];
    if (!isAllowed(table, gone) || new Set(gone.map(({ number }) => number)).size !== gone.length) return false;
    if (!sunk.every(ship => cellsOf(table.size, ship).every(cell => all.includes(cell)))) return false;

    shots[shooter].push(...asked);
    struck[player] = all;
    ships[player] = gone;
    said[player].push({ cells: asked, text });
    table.last = { player: shooter, cells: asked, hits, sunk: sunk.map(({ number }) => number) };
    table.asked = null;
    table.ending = all.length >= fleet.reduce((sum, length) => sum + length, 0);
    if (!table.ending && table.fireOn && hits.length) table.turn = shooter;
    return true;
  }

  // At the end. Whoever gave a wrong answer, or changed the fleet, loses after all.
  function hearFleet(table, player, text) {
    const { shown, sealed, said, starter } = table;
    if (shown[player] || !text.startsWith('fleet ')) return false;
    const secret = text.slice(6), ships = readFleet(table, secret), before = [];
    const isHonest = Boolean(ships) && sealOf(secret) === sealed[player] && said[player].every(({ cells, text }) => {
      const isRight = describeShots(table, ships, before, cells) === text;
      before.push(...cells);
      return isRight;
    });
    shown[player] = { ships, isHonest };
    table.turn = 1 - player;
    if (!shown[1 - player]) return true;
    // Both seas are open now
    const loser = findSunkFleet(table), winner = 1 - loser, isCaught = !shown[winner].isHonest && shown[loser].isHonest;
    table.ships = shown.map(({ ships }, i) => ships ?? table.ships[i]);
    table.over = { winner: isCaught ? loser : winner, isCaught };
    return true;
  }

  // The last shot was fired by the winner
  const findSunkFleet = ({ last }) => 1 - last.player;

  function hear(table, player, text) {
    const { sealed, ending, asked } = table;
    if (!sealed[0] || !sealed[1]) return hearSeal(table, player, text);
    return (ending ? hearFleet : asked ? hearAnswer : hearShot)(table, player, text);
  }

  /* ---------- What only this phone knows ---------- */

  const ownSecret = ({ sealed }, player) => (sealed[player] ? readSecret(sealed[player]) : null);

  function look(table, player) {
    if (table.over && !table.over.resigned) return;        // both fleets are there already
    if (!table.sealed[player]) table.turn = player;        // you can both place your ships at the same time
    const secret = ownSecret(table, player);
    if (secret) table.ships[player] = readFleet(table, secret);
  }

  function answer(table, player) {
    const { asked, ending, shown, turn, shots } = table, secret = ownSecret(table, player);
    if (!secret) return null;
    if (ending) return shown[player] ? null : `fleet ${secret}`;
    return asked && turn === player ? describeShots(table, readFleet(table, secret), shots[1 - player], asked) : null;
  }

  return { begin, hear, look, answer };
})();

// The line for a fleet that is ready
const placeFleet = ships => 'seal ' + keepSecret(ships.map(ship => rules.shipToText(game.table, ship)).join(' '));

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { onlineSecrets };
