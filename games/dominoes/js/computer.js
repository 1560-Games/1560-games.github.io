/*
  Dominoes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It never looks at the tiles of the others or in the pile, although they are in the table it gets. The hard level
  first shuffles everything it cannot see, just like you could imagine how the tiles may lie. It plays the round to
  the end from there, many times, and picks the move that turned out best on average.
*/

function makeComputer(rules) {
  const POOR = .6;                                         // how often the easy level lays the tile it had better kept
  const GAMES = 200;                                       // how many times the hard level plays on for each move
  const SECONDS = .7;                                      // and the longest time for that

  // How good does a move look, only from your own tiles?
  function judge(table, move) {
    const { hands, turn, mode, line } = table, tile = move.slice(0, 2), { multiple } = rules.VARIANTS[mode];
    const left = hands[turn].filter(other => other !== tile);
    let points = rules.pips(tile) + (rules.isDouble(tile) ? 5 : 0);        // heavy tiles and doubles first
    // Keep tiles with many different numbers
    points += new Set(left.join('')).size * 2;
    // The end you make should fit what you still have
    let end = null;
    if (line.length) {
      const ends = rules.endsOf(table), at = ends[move[2] === 'L' ? 0 : 1];
      end = Number(tile[0]) === at ? tile[1] : tile[0];
      points += left.filter(other => other.includes(end)).length * 1.5;
    }
    if (multiple) {
      const after = { ...table, hands: hands.map(hand => [...hand]), line: line.map(numbers => [...numbers]), scores: [...table.scores], lacks: table.lacks.map(list => [...list]) };
      rules.play(after, move);
      points += after.made * 3;
    }
    return points;
  }

  // With `worst` it picks the move that looks worst instead of best
  function chooseByEye(table, moves, worst = false) {
    let best = moves[0], top = -Infinity;
    for (const move of moves) {
      const points = judge(table, move) * (worst ? -1 : 1);
      if (points > top) { top = points; best = move; }
    }
    return best;
  }

  const copyOf = table => ({
    ...table, hands: table.hands.map(hand => [...hand]), stock: [...table.stock], line: [...table.line],
    lacks: table.lacks.map(list => [...list]), scores: [...table.scores]
  });

  // A copy of the table in which everything that this player cannot see is shuffled.
  // Players who drew or passed do not get numbers that they surely do not have, if that is possible.
  function imagine(table, player, random) {
    const copy = copyOf(table), { hands, lacks } = copy;
    const unseen = [...copy.stock, ...hands.flatMap((hand, other) => (other === player ? [] : hand))];
    for (let i = unseen.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [unseen[i], unseen[j]] = [unseen[j], unseen[i]];
    }
    const others = hands.map((_, other) => other).filter(other => other !== player).sort((a, b) => lacks[b].length - lacks[a].length);
    for (const other of others) {
      hands[other] = hands[other].map(() => {
        const fits = unseen.findIndex(tile => !lacks[other].some(number => tile.includes(number)));
        return unseen.splice(Math.max(fits, 0), 1)[0];
      });
    }
    copy.stock = unseen;
    return copy;
  }

  // Plays on quickly to the end of the round, and gives the points this player is ahead
  function playOn(table, player, random) {
    while (!table.over) {
      const moves = rules.allowedMoves(table);
      let best = moves[0], top = -1;
      if (moves.length > 1) {
        for (const move of moves) {
          const points = rules.pips(move) + (rules.isDouble(move) ? 5 : 0) + random() * 6;
          if (points > top) { top = points; best = move; }
        }
      }
      rules.play(table, best);
    }
    const { points, winner } = table.over, own = points[player];
    const others = Math.max(...points.filter((_, other) => !rules.areTogether(table, player, other)));
    return own - others + (winner < 0 ? 0 : rules.areTogether(table, winner, player) ? 15 : -15);
  }

  function chooseByPlaying(table, moves, random) {
    const player = table.turn, sums = moves.map(() => 0), stopAt = Date.now() + SECONDS * 1000;
    for (let game = 0; game < GAMES && Date.now() < stopAt; game++) {
      const imagined = imagine(table, player, random);     // the same tiles for every move, that is a fairer comparison
      moves.forEach((move, i) => {
        const copy = copyOf(imagined);
        rules.play(copy, move);
        sums[i] += playOn(copy, player, random);
      });
    }
    return moves[sums.indexOf(Math.max(...sums))];
  }

  function choose(table, level, random) {
    const moves = rules.allowedMoves(table);
    if (moves.length === 1) return moves[0];
    if (level === 'easy') return random() < POOR ? chooseByEye(table, moves, true) : moves[Math.floor(random() * moves.length)];
    return level === 'hard' ? chooseByPlaying(table, moves, random) : chooseByEye(table, moves);
  }

  return { choose };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
