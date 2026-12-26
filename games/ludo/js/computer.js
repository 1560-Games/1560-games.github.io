/*
  Ludo, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It gives every piece it can move a number of points, and moves the piece with the most. It cannot see
  what the die will do next, it only knows the chances.
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   random:   the chance that it just picks a piece
  //   gentle:   does not hit anybody when it can also do something else
  //   careful:  how much it minds that a piece can be hit
  const LEVELS = {
    easy:   { random: 1, careful: 0, gentle: true },
    medium: { random: .15, careful: 0 },
    hard:   { random: 0, careful: 1 }
  };

  // The chance that a piece on this place is hit before the player's next turn, roughly
  function danger(table, player, far) {
    const { mode, tokens } = table, square = rules.squareOf(table, player, far), { round, peaceful, blocks, leaveWith } = rules.VARIANTS[mode];
    if (square < 0 || peaceful || rules.isSafe(mode, square)) return 0;
    if (blocks && tokens[player].filter(other => other === far).length > 1) return 0;
    let chance = 0;
    tokens.forEach((list, other) => {
      if (rules.areTogether(table, player, other)) return;
      const start = rules.squareOf(table, other, 0);
      list.forEach(place => {
        if (place < 0) { if (start === square) chance += leaveWith.length / 6 / list.length; return; }
        const from = rules.squareOf(table, other, place), distance = from < 0 ? 0 : (square - from + round) % round;
        // The other piece must not have turned into its own lane before it gets here
        if (distance && place + distance <= rules.VARIANTS[mode].last) chance += distance <= 6 ? 1 / 6 : distance <= 12 ? 1 / 24 : 0;
      });
    });
    return Math.min(chance, .9);
  }

  // How good is it to move this piece?
  function judge(table, piece, careful) {
    const player = rules.moverOf(table), own = table.tokens[player], from = own[piece], to = rules.goalOf(table, player, from, table.die);
    const { last, finish, european } = rules.VARIANTS[table.mode];
    let points = to * .05;                                 // bring the piece in front home first
    for (const [other, victim] of rules.hitsAt(table, player, to)) points += 12 + table.tokens[other][victim];
    if (from < 0) points += 14;
    if (to === finish && !european) points += 10;
    else if (to > last && from <= last) points += 12;      // safe in your own lane
    if (from > last) points -= 8;                          // it was safe already
    if (!careful) return points;
    const after = { ...table, tokens: table.tokens.map((list, other) => (other === player ? list.map((far, i) => (i === piece ? to : far)) : list)) };
    const risk = state => state.tokens[player].reduce((sum, far) => sum + danger(state, player, far) * (far + 8), 0);
    return points + (risk(table) - risk(after)) * 1.1 * careful;
  }

  function doesHit(table, piece) {
    const player = rules.moverOf(table), to = rules.goalOf(table, player, table.tokens[player][piece], table.die);
    return rules.hitsAt(table, player, to).length > 0;
  }

  function choose(table, level, random) {
    let moves = rules.allowedMoves(table);
    const { random: chance, careful, gentle } = LEVELS[level];
    if (gentle) {
      const friendly = moves.filter(move => !doesHit(table, Number(move)));
      if (friendly.length) moves = friendly;
    }
    if (moves.length === 1) return moves[0];
    if (random() < chance) return moves[Math.floor(random() * moves.length)];
    let best = moves[0], top = -Infinity;
    for (const move of moves) {
      const points = judge(table, Number(move), careful);
      if (points > top) { top = points; best = move; }
    }
    return best;
  }

  return { choose };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeComputer };
