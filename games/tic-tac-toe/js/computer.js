/*
  1560 Games Tic-tac-toe, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.

  How it thinks: it tries every move, then every answer, then every answer to that, and so on.
  At the end of each series it gives the position a number: high is good for the player to move.
  Both players choose what is best for them, so what is good for one is bad for the other. That
  is why there is a minus sign in front of search(). This way of searching is called "negamax".
*/

// depth:   how many moves it looks ahead
// miss:    how often it does not think at all and plays just anything (0.5 is half of the time)
// seconds: the longest it may think. It starts with looking 1 move ahead, then 2, then 3...
const COMPUTER_LEVELS = {
  easy:   { depth: 1, miss: .45, seconds: 1 },
  medium: { depth: 2, miss: .1, seconds: 1 },
  hard:   { depth: 30, miss: 0, seconds: .8 }
};

function makeComputer(rules) {
  const WIN = 100000;                  // more than any position is worth
  const ONE = [0, 1, 8, 40, 0];        // the value of a line with only your marks: none, one, two, three

  let deadline = 0, visited = 0, outOfTime = false;
  let known = new Map();               // values of positions we have seen before

  /* ---------- What is a position worth? ----------
     Only for when the search stops before the end of the game. */

  // Counts lines in which only one of the players has marks: those can still be completed.
  function valueOfLines(owners, lines, player) {
    let value = 0;
    for (const line of lines) {
      let mine = 0, theirs = 0;
      for (const square of line) {
        if (owners[square] === player) mine++;
        else if (owners[square] !== 0) theirs++;  // in Ultimate this is also a full board nobody won
      }
      if (!theirs) value += ONE[mine];
      else if (!mine) value -= ONE[theirs];
    }
    return value;
  }

  function evaluate(position) {
    const { shape, owners, small, turn } = position;
    if (shape.size === 3) return 0;    // small boards are searched nearly to the end, so no guess is needed
    if (!small) return valueOfLines(owners, shape.lines, turn);
    // Ultimate: the big board counts most, then what happens in the open small boards
    let value = 0;
    for (let board = 0; board < 9; board++) {
      const weight = board === 4 ? 3 : board % 2 === 0 ? 2.5 : 2;      // centre, corner, side
      if (small[board] === 0) value += weight * valueOfLines(owners, shape.linesOfBoard[board], turn);
      else if (small[board] !== 3) value += (small[board] === turn ? 1 : -1) * weight * 40;
    }
    return value + bigLines(small, shape.smallLines, turn);
  }

  // A line of small boards is dead when both players have one, or when one of them is full
  function bigLines(small, lines, player) {
    let value = 0;
    for (const line of lines) {
      let mine = 0, theirs = 0, full = 0;
      for (const board of line) {
        if (small[board] === 3) full++;
        else if (small[board] === player) mine++;
        else if (small[board]) theirs++;
      }
      if (full || (mine && theirs)) continue;
      value += [0, 40, 260, 0][mine] - [0, 40, 260, 0][theirs];
    }
    return value;
  }

  /* ---------- Looking ahead ---------- */

  // A number that belongs to one position only. Just for 3x3 boards, the others have too many positions.
  function keyOf({ shape, marks, past, turn }) {
    if (shape.size > 3) return null;
    let key = turn;
    if (shape.keep) for (let i = 1; i <= 6; i++) key = key * 10 + (past.length >= i ? past[past.length - i].square + 1 : 0);
    else for (const mark of marks) key = key * 3 + mark;
    return key * 100 + past.length;    // the number of moves too: a win in 2 is better than a win in 6
  }

  // On the big board: when somebody has three of the four in a row, there is only one sensible move:
  // finish your own row, or else stop the other's. Returns that square, or null.
  function urgentSquare({ shape, owners, turn }) {
    let toStop = null;
    for (const line of shape.lines) {
      let mine = 0, theirs = 0, free = -1;
      for (const square of line) {
        if (owners[square] === turn) mine++;
        else if (owners[square] !== 0) theirs++;
        else free = square;
      }
      if (mine === 3 && free >= 0) return free;
      if (theirs === 3 && free >= 0) toStop = free;
    }
    return toStop;
  }

  // Returns the value for the player to move. We stop as soon as a move is better than `beta`,
  // because then the other player would never let it come this far.
  function search(position, depth, alpha, beta) {
    if (position.winner !== null) {
      const { winner, turn, past } = position;
      if (winner === 0) return 0;
      return winner === turn ? WIN - past.length : past.length - WIN;      // win fast, lose slowly
    }
    // Such a move does not count for the depth, so the computer sees a series of threats to its end
    const urgent = position.shape.inARow === 4 ? urgentSquare(position) : null;
    if (urgent !== null) depth++;
    if (depth === 0) return evaluate(position);
    if (++visited % 512 === 0 && performance.now() > deadline) outOfTime = true;
    if (outOfTime) return 0;           // the answer is thrown away, see choose()

    const key = keyOf(position), old = key === null ? undefined : known.get(key);
    if (old && old.depth >= depth) {
      if (old.kind === 'exact') return old.value;
      if (old.kind === 'atLeast' && old.value >= beta) return old.value;
      if (old.kind === 'atMost' && old.value <= alpha) return old.value;
    }

    const start = alpha;
    let best = -Infinity;
    const moves = urgent === null ? rules.legalMoves(position) : [rules.makeMove(urgent, position.turn)];
    for (const move of moves) {
      rules.play(position, move);
      const value = -search(position, depth - 1, -beta, -alpha);
      rules.takeBack(position);
      if (value > best) best = value;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    if (key !== null && !outOfTime) known.set(key, { depth, value: best, kind: best <= start ? 'atMost' : best >= beta ? 'atLeast' : 'exact' });
    return best;
  }

  /* ---------- Choosing ---------- */

  const pick = list => list[Math.floor(Math.random() * list.length)];

  // The best move for a level. When more moves are equally good, one of them at random.
  function choose(position, { depth, miss, seconds }) {
    const moves = rules.legalMoves(position);
    if (Math.random() < miss) return pick(moves);
    deadline = performance.now() + seconds * 1000;
    visited = 0;
    outOfTime = false;
    known = new Map();

    let scores = moves.map(move => ({ move, value: 0 }));
    for (let ahead = 1; ahead <= depth; ahead++) {
      const round = [];
      let best = -Infinity;
      for (const { move } of scores) {
        rules.play(position, move);
        // best - 1: then moves that are just as good as the best one get their real value too
        const value = -search(position, ahead - 1, -Infinity, -(best - 1));
        rules.takeBack(position);
        if (outOfTime) break;
        round.push({ move, value });
        best = Math.max(best, value);
      }
      if (outOfTime) break;            // not all moves were looked at, so we keep the previous round
      scores = round.sort((a, b) => b.value - a.value);
      if (Math.abs(best) > WIN / 2) break;                                  // somebody can force a win
      if (!position.shape.keep && ahead >= position.shape.count - position.filled) break;   // seen everything
    }
    return pick(scores.filter(({ value }) => value === scores[0].value)).move;
  }

  return { choose, valueOf: (position, depth) => { deadline = Infinity; known = new Map(); outOfTime = false; return search(position, depth, -Infinity, Infinity); } };
}

/* ---------- Thinking in the background ----------
   Thinking takes up to a second. On the page itself, everything would freeze meanwhile. A Worker
   runs beside the page. Normally you give it the address of a file, but browsers refuse that when
   index.html is opened by double-click. So we make its code from the functions we already have:
   writing a function between ${ } gives its source text. Chess does the same. */

let worker = null;

function makeWorker() {
  const code = `
    const CROSS = 1, NOUGHT = 2;
    const rules = (${makeRules})(${JSON.stringify(VARIANTS)});
    const computer = (${makeComputer})(rules);
    onmessage = ({ data }) => postMessage((${answer})(rules, computer, data));`;
  return new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
}

// Replays the game, so that the computer knows the position, and chooses a move.
function answer(rules, computer, { variant, first, moves, level }) {
  const position = rules.startPosition(variant, first);
  for (const move of moves) rules.play(position, move);
  return computer.choose(position, level);
}

// Asks for a move. Use it with await. `level` is one of COMPUTER_LEVELS.
function askComputer({ variant, first, moves }, level) {
  const question = { variant, first, moves, level };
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
