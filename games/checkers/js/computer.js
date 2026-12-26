/*
  1560 Games Checkers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player. It works without internet, on the phone itself.

  How it finds a move, in short:
  1. It tries its own moves, then every answer, then every answer to that, and so on.
  2. At the end of such a series it gives the position a number: evaluate().
     Pieces count most, and good squares count a little.
  3. It picks the move with the best number, assuming that the other side plays well too.
  It uses rules.js for the moves, so it plays with the rules of every country without knowing them.

  This is the same method as in Chess, but simpler. The names of the tricks are in the comments,
  so you can look them up on chessprogramming.org.
*/

// depth:    how many moves (of both sides together) it looks ahead
// seconds:  it stops thinking after this time, even when it did not reach the depth
// mistake:  how far off its judgement usually is; 100 is worth one man
// overlook: the chance that it does not notice a move at all
// vary:     do not always start the game in the same way
const COMPUTER_LEVELS = {
  beginner: { depth: 1, seconds: 1, mistake: 120, overlook: .35 },
  easy:     { depth: 2, seconds: 1, mistake: 40, overlook: .06 },
  medium:   { depth: 3, seconds: 1, mistake: 30, overlook: .03 },
  hard:     { depth: 6, seconds: 1.5, mistake: 10, overlook: 0 },
  expert:   { depth: 40, seconds: 2, mistake: 0, overlook: 0, vary: true }
};

function makeComputer(rules) {
  const { MAN, listOf, legalMoves, makeMove, takeBack, countRepeats, findSlowDraw, hasFirstKing } = rules;

  /* ---------- What is a position worth? ---------- */

  // Positive when the side to move is better. A man is worth 100.
  function evaluate(position) {
    const { board, place, turn, men, kings, rule, goal } = position, { cells, rows, cols, size } = place;

    // Giveaway: every piece is a burden. A king is easier to give away than a man that is stuck.
    if (goal === 'giveaway') {
      const own = listOf(turn), other = 1 - own;
      return (men[other] - men[own]) * 100 + (kings[other] - kings[own]) * 80;
    }

    let score = 0, side = 0;                       // `side` is how much further left than right the pieces stand
    const half = (size - 1) / 2;
    for (let number = 1; number < cells.length; number++) {
      const cell = cells[number], piece = board[cell];
      if (!piece) continue;
      const color = piece > 0 ? 1 : -1, row = rows[cell], col = cols[cell];
      const middle = half - Math.abs(col - half);  // 0 at the edge, 3 or 4 in the middle
      if (piece * color === MAN) {
        const steps = color > 0 ? size - 1 - row : row;                      // 0 on its own first row
        const left = size - 1 - steps;                                       // steps to go
        score += color * (middle * 3 + steps * 2 + (steps === 0 ? 10 : 0));  // men at home keep the other side from a king
        if (left <= 3) score += color * [0, 40, 22, 10][left];
        if (goal === 'firstKing') score += color * [0, 160, 60, 25, 8, 0, 0, 0, 0, 0][left];
        side += color * (col < half ? -1 : 1);
      } else {
        score += color * middle * (rule.flying ? 4 : 6);
      }
    }
    score -= Math.sign(score) * Math.min(Math.abs(side), 4);

    const king = rule.flying ? 300 : 145;
    const pieces = (men[0] - men[1]) * 100 + (kings[0] - kings[1]) * king;
    score += pieces;
    // Whoever is ahead likes to exchange pieces, whoever is behind does not
    const total = men[0] + men[1] + kings[0] + kings[1];
    score += Math.round(pieces * 3 / total);
    // One flying king is enough to hold a draw against a few others
    if (rule.flying && (pieces > 0 ? kings[1] && !men[1] && men[0] + kings[0] <= 3 : kings[0] && !men[0] && men[1] + kings[1] <= 3)) score = Math.round(score / 4);
    return score * turn + 3;                       // it is nice to be the one to move
  }

  /* ---------- Thinking ahead ---------- */

  const WON = 30000, INFINITE = 32000;
  let stopAt = 0, looked = 0, stopped = false;

  // Remembers positions it has seen before ("transposition table"), because the same position
  // often comes back by another order of moves. Older ones are overwritten.
  const SIZE = 1 << 18;
  const memory = {
    code: new Int32Array(SIZE), from: new Uint8Array(SIZE), to: new Uint8Array(SIZE), score: new Int16Array(SIZE),
    depth: new Int8Array(SIZE), kind: new Int8Array(SIZE)
  };
  const EXACT = 1, AT_LEAST = 2, AT_MOST = 3;

  // Moves that worked well elsewhere are tried first ("history")
  const history = new Int32Array(2 * 256 * 256);
  const historyIndex = (turn, { from, to }) => listOf(turn) << 16 | from << 8 | to;

  // Puts the most promising moves first. The sooner a good move is found, the more can be skipped.
  function sortMoves(turn, moves, from, to) {
    if (moves.length < 2) return;
    const promise = moves.map(move => {
      if (move.from === from && move.to === to) return 2e9;
      return move.captured.length * 1e7 + (move.crowns ? 5e8 : 0) + history[historyIndex(turn, move)];
    });
    // Sort both lists together (insertion sort, quick for short lists)
    for (let i = 1; i < moves.length; i++) {
      const move = moves[i], value = promise[i];
      let j = i - 1;
      for (; j >= 0 && promise[j] < value; j--) { moves[j + 1] = moves[j]; promise[j + 1] = promise[j]; }
      moves[j + 1] = move;
      promise[j + 1] = value;
    }
  }

  // The heart of it. Returns the value of the position for the side to move, looking `depth` moves ahead.
  // `low` and `high`: we already know that a result outside these limits does not matter,
  // so we stop as soon as we get there ("alpha-beta"). `level` counts from the real position.
  function search(position, depth, low, high, level) {
    if ((++looked & 511) === 0 && Date.now() > stopAt) stopped = true;
    if (stopped) return 0;
    if (hasFirstKing(position)) return -WON + level;
    const { turn } = position;
    const moves = legalMoves(position);
    if (!moves.length) return position.goal === 'giveaway' ? WON - level : -WON + level;   // sooner is better, or worse
    if (countRepeats(position) || (position.still > 3 && findSlowDraw(position))) return 0;

    // Never stop in the middle of an exchange, so finish all captures before judging ("quiescence search").
    // And when there is only one move, looking further costs next to nothing.
    const isCapture = moves[0].captured.length > 0;
    if ((depth <= 0 && !isCapture) || level > 90) return evaluate(position);

    // Seen before?
    const index = position.codeA & (SIZE - 1);
    let from = 0, to = 0;
    if (memory.code[index] === position.codeB && memory.kind[index]) {
      from = memory.from[index];
      to = memory.to[index];
      let score = memory.score[index];
      if (score > WON - 200) score -= level;       // won in 3 from here is further away from the start
      if (score < -WON + 200) score += level;
      const kind = memory.kind[index];
      if (memory.depth[index] >= depth && high - low === 1 &&
        (kind === EXACT || (kind === AT_LEAST && score >= high) || (kind === AT_MOST && score <= low))) return score;
    }

    const next = moves.length === 1 && level < 40 ? depth : depth - 1;
    sortMoves(turn, moves, from, to);
    let best = -INFINITE, bestMove = moves[0], kind = AT_MOST;
    for (let i = 0; i < moves.length; i++) {
      const move = moves[i];
      let score;
      makeMove(position, move);
      if (i === 0) {
        score = -search(position, next, -high, -low, level + 1);
      } else {
        // The first move is usually the best. For the others, first check quickly that they are not better,
        // and look less far at moves at the end of the list ("late move reductions").
        const less = depth >= 3 && i > 3 && !isCapture && !move.crowns ? 1 : 0;
        score = -search(position, next - less, -low - 1, -low, level + 1);
        if (score > low && (less || score < high)) score = -search(position, next, -high, -low, level + 1);
      }
      takeBack(position);
      if (stopped) return 0;
      if (score > best) { best = score; bestMove = move; }
      if (score > low) { low = score; kind = EXACT; }
      if (low >= high) {
        kind = AT_LEAST;
        if (!isCapture && depth > 0) history[historyIndex(turn, move)] += depth * depth;
        break;
      }
    }

    memory.code[index] = position.codeB;
    memory.from[index] = bestMove.from;
    memory.to[index] = bestMove.to;
    memory.score[index] = best > WON - 200 ? best + level : best < -WON + 200 ? best - level : best;
    memory.depth[index] = depth;
    memory.kind[index] = kind;
    return best;
  }

  /* ---------- Choosing a move ---------- */

  // A random number around 0, usually between -1 and 1, sometimes further away
  const around = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  // For the weaker levels: judge every move, but make mistakes on purpose.
  function chooseLikeAPerson(position, moves, { depth, mistake, overlook }) {
    const noticed = moves.filter(() => Math.random() >= overlook);
    let best = -Infinity, bestMove = moves[0];
    for (const move of noticed.length ? noticed : moves) {
      makeMove(position, move);
      let score = -search(position, depth - 1, -INFINITE, INFINITE, 1);
      takeBack(position);
      if (stopped) break;
      if (score < WON - 200) score += around() * mistake;         // but take the shortest way to win
      if (score > best) { best = score; bestMove = move; }
    }
    return bestMove;
  }

  // For the best level: first look 1 move ahead, then 2, then 3, until the time is up. What it learns
  // from a short look makes the next one much faster ("iterative deepening").
  function chooseBest(position, moves, { depth: furthest }) {
    let bestMove = moves[0];
    for (let depth = 1; depth <= furthest; depth++) {
      let low = -INFINITE;
      sortMoves(position.turn, moves, bestMove.from, bestMove.to);
      for (const move of moves) {
        makeMove(position, move);
        let score = low === -INFINITE ? low : -search(position, depth - 1, -low - 1, -low, 1);
        if (low === -INFINITE || score > low) score = -search(position, depth - 1, -INFINITE, -low, 1);
        takeBack(position);
        if (stopped) return bestMove;
        if (score > low) { low = score; bestMove = move; }
      }
      if (Math.abs(low) > WON - 200) break;        // sure to win or lose, no need to look further
    }
    return bestMove;
  }

  // Returns the chosen move. `position` must have its history, so that it sees repeated positions.
  function choose(position, settings) {
    stopAt = Date.now() + settings.seconds * 1000;
    looked = 0;
    stopped = false;
    history.fill(0);
    memory.kind.fill(0);                           // the next question can be about other rules
    const moves = legalMoves(position);
    if (moves.length === 1) return moves[0];
    // A little variation in the first moves, so that not every game starts the same
    if (settings.vary && position.past.length < 6) {
      return chooseLikeAPerson(position, moves, { depth: 6, mistake: 5, overlook: 0 });
    }
    return settings.mistake ? chooseLikeAPerson(position, moves, settings) : chooseBest(position, moves, settings);
  }

  return { choose, evaluate, positionsLooked: () => looked };
}

/* ---------- Thinking in the background ----------
   Thinking takes a second or two. On the page itself, everything would freeze meanwhile. A Worker
   runs beside the page. Normally you give it the address of a file, but browsers refuse that when
   index.html is opened by double-click. So we make its code from the functions we already have:
   writing a function between ${ } gives its source text. */

let worker = null;

function makeWorker() {
  const code = `
    const rules = (${makeRules})();
    const computer = (${makeComputer})(rules);
    onmessage = ({ data }) => postMessage((${answer})(rules, computer, data));`;
  return new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
}

// Replays the game, so that the computer knows the position and its history, and chooses a move.
function answer(rules, computer, { game, settings }) {
  const position = rules.readPosition(game.rules, game.goal);
  for (const text of game.moves) rules.makeMove(position, rules.textToMove(position, text));
  return rules.moveToText(position, computer.choose(position, settings));
}

// Asks for a move. `game` holds the rules, the goal and the moves so far, see game.js.
// Use it with await: the answer is a move like '32-28'.
function askComputer({ rules: name, goal, moves }, settings) {
  const question = { game: { rules: name, goal, moves }, settings };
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
