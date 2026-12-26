/*
  Corner to Corner, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It tries every place for every piece and gives the board after it a number: squares on the board, and above all the
  room that a colour can still reach from its free corners, compared with the others.
  The best level then plays its best ideas on for a few turns, with a good answer from everybody, and looks again.
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   mistake: how far its judgement can be off, in squares
  //   ideas:   how many of its best ideas it plays on, and `turns` how far
  const LEVELS = {
    easy:   { mistake: 15, ideas: 0 },
    medium: { mistake: 3.5, ideas: 0 },
    hard:   { mistake: .5, ideas: 0 },
    expert: { mistake: 0, ideas: 14, turns: 4 }
  };
  const SECONDS = 1.6;                                     // the longest time to play ideas on
  const REACH = 5;                                         // how many steps away from a corner still counts
  const WORTH = { square: 1, corner: .35, room: .22, others: .75 };

  // What a colour can still do on this board
  function roomOf(mode, cells, colour, used) {
    const { size } = rules.VARIANTS[mode], open = rules.openSquares(mode, cells, colour, !used), queue = [], far = new Uint8Array(open.length);
    let corners = 0, room = 0;
    for (let square = 0; square < open.length; square++) if (open[square] === 2) { queue.push(square); far[square] = 1; corners++; }
    for (const square of queue) {
      const steps = far[square], x = square % size;
      room += (REACH + 1 - steps) / REACH;
      if (steps === REACH) continue;
      for (const next of [x > 0 ? square - 1 : -1, x < size - 1 ? square + 1 : -1, square - size, square + size]) {
        if (next >= 0 && next < open.length && open[next] && !far[next]) { far[next] = steps + 1; queue.push(next); }
      }
    }
    return Math.min(corners, 14) * WORTH.corner + room * WORTH.room;
  }

  // The colours on the side of the one that moves, and those of the others
  function sidesOf(table) {
    const mine = [], others = [], player = rules.ownerOf(table, table.colour), isLoose = table.players === 3 && table.colour === 3;
    table.used.forEach((_, colour) => {
      const owner = rules.ownerOf(table, colour), isShared = table.players === 3 && colour === 3;
      if (isShared) return;                                // it counts for nobody
      (owner === player || rules.areTogether(table, owner, player) ? mine : others).push(colour);
    });
    return { mine, others, isLoose };
  }

  const roomLeft = (table, cells, colour, used) => (table.out[colour] ? 0 : roomOf(table.mode, cells, colour, used));

  // All moves with a number, the best first. `most` limits how many are looked at closely: the largest pieces go first
  function judge(table, most = Infinity) {
    const { mode, colour } = table, { size } = rules.VARIANTS[mode], cells = rules.read(table.cells), { mine, others, isLoose } = sidesOf(table), list = [];
    rules.eachPlace(mode, cells, colour, table.used[colour], (piece, form, x, y) => { list.push({ piece, form, at: y * size + x, size: rules.PIECES[piece].size }); });
    list.sort((a, b) => b.size - a.size);
    // Early on, small pieces are kept for later. Only when there are many moves
    const chosen = list.length > most ? list.slice(0, most) : list.length > 150 ? list.filter(move => move.size >= list[0].size - 1) : list;
    const partner = mine.filter(one => one !== colour);
    const before = others.map(other => roomLeft(table, cells, other, table.used[other]));
    const helped = partner.reduce((sum, one) => sum + roomLeft(table, cells, one, table.used[one]), 0);
    for (const move of chosen) {
      const squares = rules.squaresOf(mode, move);
      for (const square of squares) cells[square] = colour + 1;
      const used = table.used[colour] | 1 << move.piece;
      let value = isLoose ? 0 : move.size * WORTH.square + roomLeft(table, cells, colour, used);
      others.forEach((other, i) => { value += (before[i] - roomLeft(table, cells, other, table.used[other])) * WORTH.others / (others.length > 1 ? 1.4 : 1); });
      for (const one of partner) value += roomLeft(table, cells, one, table.used[one]) * .8;
      move.value = value - helped * .8;
      for (const square of squares) cells[square] = 0;
    }
    return chosen.sort((a, b) => b.value - a.value);
  }

  const asText = ({ piece, form, at }) => `${piece}.${form}.${at}`;

  // How good is a board for a side of colours?
  function valueFor(table, { mine, others }) {
    const cells = rules.read(table.cells), bonus = colour => (rules.hasAll(table, colour) ? 15 + (table.single[colour] ? 5 : 0) : 0);
    const one = colour => table.placed[colour] + bonus(colour) + roomLeft(table, cells, colour, table.used[colour]);
    const mean = list => list.reduce((sum, colour) => sum + one(colour), 0) / list.length;
    // Behind the strongest opponent is what counts, but the others matter a little too
    const rivals = others.map(one);
    return mean(mine) - (Math.max(...rivals) * 2 + mean(others)) / 3;
  }

  function choose(table, level, random) {
    const { mistake, ideas, turns } = LEVELS[level], moves = judge(table);
    for (const move of moves) move.value += (random() + random() - 1) * mistake;
    moves.sort((a, b) => b.value - a.value);
    if (!ideas || moves.length < 2) return asText(moves[0]);
    const stopAt = Date.now() + SECONDS * 1000, sides = sidesOf(table), { colours } = rules.VARIANTS[table.mode];
    if (sides.isLoose) return asText(moves[0]);
    // Near the end there are few moves, and then it plays on to the last piece
    const length = moves.length < 60 ? 40 : Math.max(turns, colours), list = moves.slice(0, ideas);
    let best = null;
    for (const move of list) {
      if (best && Date.now() > stopAt) break;
      const next = structuredClone(table);
      rules.play(next, asText(move));
      for (let i = 1; i < length && !next.over; i++) rules.play(next, asText(judge(next, 70)[0]));
      const value = valueFor(next, sides) + (move.value - list[0].value) * .3;
      if (!best || value > best.value) best = { move, value };
    }
    return asText(best.move);
  }

  return { choose };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
