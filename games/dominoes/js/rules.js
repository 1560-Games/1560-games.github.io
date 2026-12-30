/*
  Dominoes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules, and those of all variants.

  A tile is a text with its two numbers, the lowest first, such as "36". On the table a tile is a list of two
  numbers in the order in which they lie, such as [6, 3]. A move is one of these:
    36L, 36R   lay this tile at the left or the right end
    draw       take a tile from the pile
    pass       nothing fits and there is nothing to draw

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // highest:  the highest number on the tiles
  // deal:     how many tiles each player gets, for 2, 3 and 4 players
  // keeps:    how many tiles always stay in the pile. Without it, nobody draws at all
  // multiple: open ends that add up to a multiple of this number give points
  const VARIANTS = {
    classic:  { highest: 6, deal: [7, 7, 6], keeps: 2 },
    block:    { highest: 6, deal: [7, 7, 7] },
    fives:    { highest: 6, deal: [7, 5, 5], keeps: 0, multiple: 5 },
    threes:   { highest: 6, deal: [7, 5, 5], keeps: 0, multiple: 3 },
    nines:    { highest: 9, deal: [9, 9, 9], keeps: 2 },
    partners: { highest: 6, deal: [7, 7, 7], partners: true }
  };

  const pips = tile => Number(tile[0]) + Number(tile[1]);
  const isDouble = tile => tile[0] === tile[1];
  const handPips = hand => hand.reduce((sum, tile) => sum + pips(tile), 0);

  function allTiles(highest) {
    const tiles = [];
    for (let a = 0; a <= highest; a++) for (let b = a; b <= highest; b++) tiles.push(`${a}${b}`);
    return tiles;
  }

  /* ---------- A round ----------
     round:   which round of the game this is, from 0
     hands:   the tiles of every player
     stock:   the tiles in the pile
     line:    the tiles on the table, from left to right
     first:   the place in the line of the tile that was laid first. The line grows from there
     opening: the tile that must be laid first, or null
     lacks:   for every player the numbers that they surely do not have, because they drew or passed.
              Everybody at the table can know this
     scores:  the points made during the round, only with a multiple */

  function newRound({ mode, players, round, starter }, random) {
    const { highest, deal } = VARIANTS[mode], tiles = allTiles(highest);
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    const hands = Array.from({ length: players }, () => tiles.splice(0, deal[players - 2]).sort());
    let turn = starter, opening = null;
    if (!round) {
      // The first round starts with the highest double, or the heaviest tile when nobody has a double
      const weight = tile => (isDouble(tile) ? 100 : 0) + pips(tile) + Number(tile[1]) / 10;
      opening = hands.flat().reduce((best, tile) => (weight(tile) > weight(best) ? tile : best));
      turn = hands.findIndex(hand => hand.includes(opening));
    }
    return {
      mode, round, hands, stock: tiles, line: [], first: 0, opening, turn,
      lacks: hands.map(() => []), scores: hands.map(() => 0), made: 0, last: null, over: null
    };
  }

  const areTogether = ({ mode }, one, other) => one === other || Boolean(VARIANTS[mode].partners) && (one + other) % 2 === 0;
  const endsOf = ({ line }) => [line[0][0], line.at(-1)[1]];

  // The sum of the open ends. A double lies across, so both its halves count.
  function openSum({ line }) {
    if (line.length === 1) return line[0][0] + line[0][1];
    const [left, right] = [line[0], line.at(-1)];
    return left[0] * (left[0] === left[1] ? 2 : 1) + right[1] * (right[0] === right[1] ? 2 : 1);
  }

  /* ---------- Moves ---------- */

  // What a player can lay down
  function fitting(table, player) {
    const { hands, line, opening, mode } = table;
    if (!line.length) return (opening ? [opening] : hands[player]).map(tile => tile + 'R');
    const [left, right] = endsOf(table), moves = [];
    // When both ends are the same it does not matter where a tile goes, except when the ends give points
    const isSame = left === right && (line.length === 1 || !VARIANTS[mode].multiple);
    for (const tile of hands[player]) {
      const [a, b] = [Number(tile[0]), Number(tile[1])];
      if (a === right || b === right) moves.push(tile + 'R');
      if (!isSame && (a === left || b === left)) moves.push(tile + 'L');
    }
    return moves;
  }

  const canDraw = ({ mode, stock }) => VARIANTS[mode].keeps !== undefined && stock.length > VARIANTS[mode].keeps;

  function allowedMoves(table) {
    const moves = fitting(table, table.turn);
    return moves.length ? moves : [canDraw(table) ? 'draw' : 'pass'];
  }

  function play(table, move) {
    const { mode, hands, stock, line, turn, lacks } = table, { multiple } = VARIANTS[mode];
    table.last = { player: turn, move };
    table.made = 0;
    if (move === 'draw') {
      hands[turn].push(stock.pop());
      lacks[turn] = [...new Set(endsOf(table))];           // the new tile can have any other number
      return;
    }
    if (move === 'pass') lacks[turn] = [...new Set([...lacks[turn], ...endsOf(table)])];
    else {
      const tile = move.slice(0, 2), isLeft = move[2] === 'L', numbers = [Number(tile[0]), Number(tile[1])];
      hands[turn].splice(hands[turn].indexOf(tile), 1);
      table.opening = null;
      if (line.length) {
        const end = endsOf(table)[isLeft ? 0 : 1];
        // The matching half goes against the line
        if ((numbers[isLeft ? 1 : 0]) !== end) numbers.reverse();
      }
      if (isLeft) { line.unshift(numbers); table.first++; } else line.push(numbers);
      if (multiple && openSum(table) && openSum(table) % multiple === 0) {
        table.made = openSum(table);
        table.scores[turn] += table.made;
      }
      if (!hands[turn].length) return finish(table, turn, 'out');
    }
    table.turn = (turn + 1) % hands.length;
    if (!canDraw(table) && hands.every((_, player) => !fitting(table, player).length)) finish(table, null, 'blocked');
  }

  // The end of a round. `out` is the player who laid the last tile, or null when the line is blocked.
  function finish(table, out, reason) {
    const { mode, hands, scores } = table, { multiple } = VARIANTS[mode];
    const sideSum = player => hands.reduce((sum, hand, other) => sum + (areTogether(table, player, other) ? handPips(hand) : 0), 0);
    const sums = hands.map((_, player) => sideSum(player)), lowest = Math.min(...sums), all = handPips(hands.flat());
    let winner = out ?? sums.indexOf(lowest);
    // With a blocked line the lowest hand wins, but only if it is the only one that low
    if (out === null && sums.some((sum, player) => sum === lowest && !areTogether(table, winner, player))) winner = -1;
    // The winner gets what the others still have, minus what is left in the own hand or that of the partner
    let gain = winner < 0 ? 0 : Math.max(0, all - 2 * sums[winner]);
    if (out !== null) gain = all - sums[out];
    if (multiple) gain = Math.round(gain / multiple) * multiple;
    table.over = { winner, reason, gain, points: scores.map((score, player) => score + (winner >= 0 && areTogether(table, winner, player) ? gain : 0)) };
  }

  return { VARIANTS, newRound, allowedMoves, play, areTogether, allTiles, pips, isDouble, handPips, endsOf, openSum, canDraw };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
