/*
  1560 Games Four in a Row, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.

  It tries a move, then every answer, every answer to that, and so on. The positions at the end
  get a number: how good is this for me? Then it picks the move with the best number, expecting
  that the other player also picks the best answer every time.
*/

/* The levels. The names and descriptions are in texts.js: 'easy' and 'easyAbout'.
     depth:    how many moves it looks ahead
     seconds:  or: look ahead as far as you can in this time
     mistake:  how far it may misjudge a move. A line with two discs is worth 4, with three 24.
     overlook: how often it does not look ahead at a move at all, from 0 to 1 */
const COMPUTER_LEVELS = {
  beginner: { depth: 2, mistake: 30, overlook: .35 },
  easy:     { depth: 2, mistake: 16, overlook: .12 },
  medium:   { depth: 4, mistake: 10, overlook: .03 },
  hard:     { depth: 7, mistake: 4, overlook: 0 },
  expert:   { depth: 99, seconds: 1.2, mistake: 0, overlook: 0 }
};

// Like makeRules(), this function gets copied to the background, so it uses nothing from outside.
function makeComputer(rules) {
  const WIN = 100000;                  // a win now. A win in 5 moves is WIN - 5, so sooner is better.
  const NEAR_WIN = WIN - 1000;         // everything above this is a certain win
  const VALUES = [0, 1, 4, 24, 60];    // what a line is worth with 0, 1, 2... discs of only one player

  let looked, stopAt, stopped;

  /* ---------- Judging a position ---------- */

  // A number for the player who is to move: above 0 is good
  function judge(position) {
    const { shape, yellow, pink, board, heights } = position, { lines, goal, rows } = shape;
    // In a line of five, the fifth disc is the last one, so there we count from one lower
    const shift = 4 - goal;
    let value = 0;
    for (let number = 0; number < lines.length; number++) {
      const y = yellow[number], p = pink[number];
      if (y && p || !y && !p) continue;                    // nobody can complete it, or it is empty
      const count = y || p, player = y ? 1 : -1;
      let worth = VALUES[Math.max(count + shift, 0)];
      if (count === goal - 1 && !shape.takeOut && !shape.avoid) {
        // One disc is missing. If it cannot be dropped yet, the row it is in decides who gets
        // there first when the board fills up: the player who began the odd rows (the bottom one
        // is number one), the other player the even ones.
        const square = lines[number].find(square => !board[square]), row = square % rows;
        const began = position.past.length % 2 ? -position.turn : position.turn;
        if (row > heights[(square - row) / rows]) worth += (row % 2 === 0) === (player === began) ? 30 : 0;
      }
      value += player * worth;
    }
    if (shape.avoid) value = -value;                       // there, almost having a row is a danger
    return value * position.turn;
  }

  // Would a disc of this player on this square complete a row?
  function completes({ shape, yellow, pink }, square, player) {
    const counts = player === 1 ? yellow : pink;
    for (const line of shape.linesAt[square]) if (counts[line] === shape.goal - 1) return true;
    return false;
  }

  // The column where a player can complete a row right now, or -1
  function winningColumn(position, player) {
    const { shape, heights } = position;
    for (const column of shape.middleFirst) {
      if (heights[column] < shape.rows && completes(position, column * shape.rows + heights[column], player)) return column;
    }
    return -1;
  }

  /* ---------- Remembering positions ----------
     Different orders of moves often lead to the same position. We keep what we found in a table,
     so that we look only once. The place in the table comes from a "fingerprint": every disc on
     every square has a random number, and those are combined. `check` is a second fingerprint. */
  const SIZE = 1 << 20;
  const memory = { check: new Int32Array(SIZE), value: new Int32Array(SIZE), depth: new Int8Array(SIZE), kind: new Int8Array(SIZE), move: new Int8Array(SIZE) };
  const EXACT = 1, AT_LEAST = 2, AT_MOST = 3;
  let seed = 1560;
  const dice = () => { seed = Math.imul(seed ^ seed >>> 15, seed | 1); seed ^= seed + Math.imul(seed ^ seed >>> 7, seed | 61); return seed ^ seed >>> 14; };
  const NUMBERS = Int32Array.from({ length: 4 * 128 }, () => { seed += 0x6D2B79F5; const kept = seed, number = dice(); seed = kept; return number; });

  let place, check;
  function fingerprint({ board, turn }) {
    place = check = turn === 1 ? 0x1234567 : 0;
    for (let square = 0; square < board.length; square++) {
      if (!board[square]) continue;
      const number = (square + (board[square] === 1 ? 0 : 64)) * 2;
      place ^= NUMBERS[number];
      check ^= NUMBERS[number + 1];
    }
    place &= SIZE - 1;
  }

  /* ---------- Looking ahead ---------- */

  // The value of a position for the player to move. `alpha` is what we are already sure of, `beta`
  // is what the other player will never let us have. Outside those two there is no need to look on.
  function look(position, depth, alpha, beta, ply) {
    if ((++looked & 1023) === 0 && Date.now() > stopAt) stopped = true;
    if (stopped) return 0;

    const { shape, heights, turn } = position;
    let moves = null;
    if (!shape.avoid) {
      if (winningColumn(position, turn) >= 0) return WIN - ply - 1;
      // The other player threatens to complete a row. When discs only drop, we must drop there.
      if (!shape.takeOut) {
        const danger = winningColumn(position, -turn);
        if (danger >= 0) moves = [danger];
      }
    }
    if (depth <= 0 && !moves) return judge(position);

    fingerprint(position);
    const myPlace = place, myCheck = check;
    let best = -Infinity, bestMove = -1, remembered = -1;
    if (memory.kind[myPlace] && memory.check[myPlace] === myCheck) {
      remembered = memory.move[myPlace];
      if (memory.depth[myPlace] >= depth) {
        // A win is remembered as "so many moves from here"
        let value = memory.value[myPlace];
        if (value > NEAR_WIN) value -= ply; else if (value < -NEAR_WIN) value += ply;
        const kind = memory.kind[myPlace];
        if (kind === EXACT || kind === AT_LEAST && value >= beta || kind === AT_MOST && value <= alpha) return value;
      }
    }

    moves ??= rules.movesNow(position);
    if (!moves.length) return 0;                           // the board is full: a draw
    const at = moves.indexOf(remembered);
    if (at > 0) { moves.splice(at, 1); moves.unshift(remembered); }

    const alphaAtStart = alpha;
    for (const move of moves) {
      let value;
      // In "avoid", a move that makes a row loses at once
      if (shape.avoid && completes(position, move * shape.rows + heights[move], turn)) value = -(WIN - ply - 1);
      else {
        rules.makeMove(position, move);
        const winner = shape.takeOut ? rules.winnerOf(position) : 0;
        value = winner ? (winner === turn ? 1 : -1) * (WIN - ply - 1) : -look(position, depth - 1, -beta, -alpha, ply + 1);
        rules.takeBack(position);
        if (stopped) return 0;
      }
      if (value > best) { best = value; bestMove = move; }
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }

    memory.check[myPlace] = myCheck;
    memory.depth[myPlace] = Math.max(depth, 0);
    memory.move[myPlace] = bestMove;
    memory.kind[myPlace] = best >= beta ? AT_LEAST : best <= alphaAtStart ? AT_MOST : EXACT;
    memory.value[myPlace] = best > NEAR_WIN ? best + ply : best < -NEAR_WIN ? best - ply : best;
    return best;
  }

  // The value of a move, for the player who makes it
  function valueOf(position, move, depth, alpha = -Infinity) {
    const mover = position.turn;
    rules.makeMove(position, move);
    const end = rules.findEnd(position);
    const value = end ? end.winner * mover * (WIN - 1) : -look(position, depth - 1, -Infinity, -alpha, 1);
    rules.takeBack(position);
    return value;
  }

  /* ---------- Choosing ---------- */

  // Looks one move further every time, until the time is up. That is hardly slower than going
  // deep at once: the best move of the last round comes first, and that saves a lot of work.
  function chooseBest(position, depth) {
    let moves = rules.movesNow(position), best = moves[0], bestValue = 0, reached = 0;
    const longest = position.shape.takeOut ? 40 : position.shape.squares - position.past.length;
    for (let now = 1; now <= Math.min(depth, longest); now++) {
      let alpha = -Infinity, choice = moves[0];
      for (const move of moves) {
        const value = valueOf(position, move, now, alpha);
        if (stopped) break;
        if (value > alpha) { alpha = value; choice = move; }
      }
      // Stopped halfway: the first move, the best of last time, was looked at, so `choice` is no worse
      if (stopped && alpha === -Infinity) break;
      best = choice;
      bestValue = alpha;
      reached = now;
      moves = [best, ...moves.filter(move => move !== best)];
      if (stopped || Math.abs(bestValue) > NEAR_WIN) break;    // no more time, or the end is certain
    }
    return { move: best, value: bestValue, depth: reached };
  }

  // Judges every move, but with mistakes. The weaker the level, the bigger they are.
  function chooseLikeAPerson(position, { depth, mistake, overlook }) {
    let best = null, bestValue = -Infinity;
    for (const move of rules.movesNow(position)) {
      let value;
      if (Math.random() < overlook) {                      // did not look what happens after it
        rules.makeMove(position, move);
        value = -judge(position);
        rules.takeBack(position);
      } else value = valueOf(position, move, depth);
      value += (Math.random() - .5) * 2 * mistake;
      if (value > bestValue) { best = move; bestValue = value; }
    }
    return best;
  }

  // Call this before every question. It also forgets what we remembered for the last one.
  function begin(seconds) {
    looked = 0;
    stopped = false;
    stopAt = Date.now() + seconds * 1000;
    memory.kind.fill(0);
  }

  function choose(position, { depth, seconds = 5, mistake, overlook, vary = true }) {
    begin(seconds);
    if (mistake || overlook) return chooseLikeAPerson(position, { depth, mistake, overlook });
    // A little variation in the first moves, so that not every game goes the same
    if (vary && position.past.length < 4) return chooseLikeAPerson(position, { depth: 7, mistake: 3, overlook: 0 });
    return chooseBest(position, depth).move;
  }

  // For the tests: the best move, its value, how far it looked and how many positions that took
  function study(position, seconds) {
    begin(seconds);
    return { ...chooseBest(position, 99), looked };
  }

  return { choose, study };
}

/* ---------- Thinking in the background ----------
   Thinking takes a second or so. On the page itself, everything would freeze meanwhile. A Worker
   runs beside the page. Normally you give it the address of a file, but browsers refuse that when
   index.html is opened by double-click. So we make its code from the two functions we already have:
   writing a function between ${ } gives its source text. */

let worker = null;

function makeWorker() {
  const code = `
    const rules = (${makeRules})();
    const computer = (${makeComputer})(rules);
    onmessage = ({ data }) => postMessage((${answer})(rules, computer, data));`;
  return new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
}

// Replays the game, so that the computer knows the position, and chooses a move.
function answer(rules, computer, { variant, first, moves, settings }) {
  const position = rules.startPosition(variant, first);
  for (const text of moves) rules.makeMove(position, rules.textToMove(position, text));
  return rules.moveToText(position, computer.choose(position, settings));
}

// Asks for a move. `game` holds the variant, who began, and the moves so far, see game.js.
// Use it with await: the answer is a move as text, such as '4'.
function askComputer({ variant, first, moves }, settings) {
  const question = { variant, first, moves, settings };
  return new Promise(resolve => {
    // Without a worker the game still works, but the page freezes while the computer thinks
    const withoutWorker = () => setTimeout(() => resolve(answer(rules, makeComputer(rules), question)), 50);
    try {
      worker ??= makeWorker();
      worker.onmessage = ({ data }) => resolve(data);
      worker.onerror = withoutWorker;
      worker.postMessage(question);
    } catch { withoutWorker(); }
  });
}

// Ends the thinking at once. The answer never comes, and the next question starts a new worker.
function stopComputer() {
  worker?.terminate();
  worker = null;
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { COMPUTER_LEVELS, makeComputer };
