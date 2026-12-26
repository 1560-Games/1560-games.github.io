/*
  1560 Games Chess, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player. It works without internet, on the phone itself.

  How it finds a move, in short:
  1. It tries its own moves, then every answer, then every answer to that, and so on.
  2. At the end of such a series it gives the position a number: evaluate().
     Pieces count most, and good squares count a little.
  3. It picks the move with the best number, assuming that the other side plays well too.
  The rest of the code is there to skip moves that cannot matter, because the number of
  possibilities explodes. The names of those tricks are in the comments, so you can look them
  up on chessprogramming.org.

  Weaker levels look less far, misjudge positions and sometimes overlook a move, like a person.
*/

// depth:    how many moves (of both sides together) it looks ahead
// seconds:  it stops thinking after this time, even when it did not reach the depth
// mistake:  how far off its judgement usually is; 100 is worth one pawn
// overlook: the chance that it does not notice a move at all
// rating:   its rough strength, for the estimated rating in statistics.js. Measured with test matches,
//           see the README. Measure again after changing one of the numbers above.
// vary:     do not always start the game in the same way
const COMPUTER_LEVELS = {
  beginner: { depth: 1, seconds: 1, mistake: 110, overlook: .2, rating: 425 },
  easy:     { depth: 2, seconds: 1, mistake: 80, overlook: .08, rating: 900 },
  medium:   { depth: 2, seconds: 1, mistake: 30, overlook: .015, rating: 1350 },
  hard:     { depth: 4, seconds: 1.5, mistake: 12, overlook: 0, rating: 1900 },
  expert:   { depth: 30, seconds: 2, mistake: 0, overlook: 0, vary: true, rating: 2250 }
};

function makeComputer(rules) {
  const { isCapture, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, rowOf, colOf, listOf, fromOf, toOf, becomesOf,
    roughMoves, legalMoves, makeMove, takeBack, skipTurn, isAttacked, isCheck, countRepeats, tooFewPieces } = rules;

  /* ---------- What is a position worth? ---------- */

  const VALUE = [0, 100, 320, 330, 500, 950, 0];         // in the order of the piece numbers; a pawn is 100

  // A small bonus or penalty for each kind of piece on each square, seen from white.
  // `early` is for the start of the game and `late` for when most pieces are gone.
  const early = [], late = [];
  for (let kind = 0; kind <= KING; kind++) {
    early.push(new Int16Array(64));
    late.push(new Int16Array(64));
    for (let square = 0; square < 64; square++) {
      const steps = 7 - rowOf(square);                                       // 0 on white's own first row
      const col = Math.min(colOf(square), 7 - colOf(square));                // 0 at the edge, 3 in the middle
      const middle = col + Math.min(steps, 7 - steps);                       // 0 in a corner, 6 in the centre
      let start = 0, end = 0;
      if (kind === PAWN) {
        start = [0, 0, 0, 8, 14, 24, 45, 0][steps] + (col === 3 ? [0, -18, 4, 22, 24, 10, 0, 0][steps] : 0) + (col === 2 ? steps * 2 : 0);
        end = [0, 0, 4, 12, 28, 55, 95, 0][steps];
      }
      if (kind === KNIGHT) { start = middle * 9 - 34 + (steps === 0 ? -8 : 0); end = middle * 8 - 28; }
      if (kind === BISHOP) { start = middle * 4 - 8 + (steps === 0 ? -14 : 0); end = middle * 3 - 9; }
      if (kind === ROOK) { start = (steps === 6 ? 18 : 0) + (steps === 0 ? col * 4 : 0); end = steps === 6 ? 12 : 0; }
      if (kind === QUEEN) { start = middle - 3 - (steps > 1 && steps < 5 ? 4 : 0); end = middle * 5 - 14; }
      if (kind === KING) {
        start = steps === 0 ? [22, 34, 6, -6][col] : -14 - steps * 14 - col * 6;    // hide behind the pawns
        end = middle * 11 - 38;                                                   // and come out later
      }
      early[kind][square] = VALUE[kind] + start;
      late[kind][square] = VALUE[kind] + end + (kind === PAWN ? 15 : kind === ROOK ? 20 : 0);
    }
  }
  const WEIGHT = [0, 0, 1, 1, 2, 4, 0];                  // to see how far the game is; 24 when all pieces are there
  const PASSED = [0, 5, 10, 22, 45, 80, 130, 0];         // for a pawn that no other pawn can stop, by its steps

  // For each column and side: the row of the pawn that is least and most advanced. Used again and again.
  const rearmost = [new Int8Array(10), new Int8Array(10)], foremost = [new Int8Array(10), new Int8Array(10)];

  // Positive when the side to move is better.
  function evaluate({ board, turn, kings }) {
    let start = 0, end = 0, weight = 0;
    const bishops = [0, 0], pawns = [0, 0], pieces = [0, 0];
    for (const side of [0, 1]) { rearmost[side].fill(9); foremost[side].fill(-1); }

    for (let square = 0; square < 64; square++) {
      const piece = board[square];
      if (!piece) continue;
      const side = piece > 0 ? 1 : -1, kind = piece * side, own = listOf(side);
      const seen = side > 0 ? square : square ^ 56;      // black's squares, mirrored to white's side
      start += early[kind][seen] * side;
      end += late[kind][seen] * side;
      weight += WEIGHT[kind];
      if (kind === PAWN) {
        const steps = 7 - rowOf(seen), col = colOf(square) + 1;    // + 1, so col - 1 and col + 1 always exist
        pawns[own]++;
        if (foremost[own][col] >= 0) { start -= 12 * side; end -= 22 * side; }     // two pawns behind each other
        rearmost[own][col] = Math.min(rearmost[own][col], steps);
        foremost[own][col] = Math.max(foremost[own][col], steps);
      } else if (kind !== KING) {
        pieces[own] += VALUE[kind];
        if (kind === BISHOP) bishops[own]++;
      }
    }

    // A second look at pawns and rooks, now that we know where all pawns are
    for (let square = 0; square < 64; square++) {
      const piece = board[square], side = piece > 0 ? 1 : -1, kind = piece * side;
      if (kind !== PAWN && kind !== ROOK) continue;
      const own = listOf(side), other = 1 - own, col = colOf(square) + 1;
      if (kind === ROOK) {                               // rooks like columns without pawns
        if (foremost[own][col] < 0) start += (foremost[other][col] < 0 ? 24 : 12) * side;
        continue;
      }
      const steps = side > 0 ? 7 - rowOf(square) : rowOf(square);
      if (foremost[own][col - 1] < 0 && foremost[own][col + 1] < 0) { start -= 12 * side; end -= 16 * side; }   // alone
      // An enemy pawn that is `r` steps on its way stands on our step 7 - r
      const blockedBy = Math.min(rearmost[other][col - 1], rearmost[other][col], rearmost[other][col + 1]);
      if (7 - blockedBy <= steps) { start += PASSED[steps] / 2 * side; end += PASSED[steps] * side; }
    }

    for (const side of [1, -1]) {
      const own = listOf(side), king = kings[own], ahead = king - 8 * side;
      if (bishops[own] >= 2) { start += 30 * side; end += 45 * side; }
      // Pawns in front of the king keep it safe
      for (const square of [ahead - 1, ahead, ahead + 1]) {
        if (board[square] === PAWN * side && Math.abs(colOf(square) - colOf(king)) <= 1) start += 11 * side;
      }
    }

    const part = Math.min(weight, 24) / 24;
    let score = start * part + end * (1 - part);

    // With an extra rook or so and no pawns to queen: drive the king to the edge
    const ahead = score > 0 ? 0 : 1, behind = 1 - ahead;
    if (!pawns[ahead]) {
      if (pieces[ahead] - pieces[behind] < 400) score /= 8;                    // too little to win with
      else if (!pawns[behind]) {
        const lost = kings[behind], own = kings[ahead];
        const fromMiddle = Math.abs(rowOf(lost) - 3.5) + Math.abs(colOf(lost) - 3.5);
        const apart = Math.abs(rowOf(lost) - rowOf(own)) + Math.abs(colOf(lost) - colOf(own));
        score += (fromMiddle * 14 - apart * 8) * (ahead ? -1 : 1);
      }
    }
    return Math.round(score * turn) + 8;                 // it is nice to be the one to move
  }

  /* ---------- Thinking ahead ---------- */

  const MATE = 30000, INFINITE = 32000;
  let stopAt = 0, looked = 0, stopped = false;

  // Remembers positions it has seen before ("transposition table"), because the same position
  // often comes back by another order of moves. Older ones are overwritten.
  const SIZE = 1 << 18;
  const memory = {
    code: new Int32Array(SIZE), move: new Int32Array(SIZE), score: new Int16Array(SIZE),
    depth: new Int8Array(SIZE), kind: new Int8Array(SIZE)
  };
  const EXACT = 1, AT_LEAST = 2, AT_MOST = 3;

  // Quiet moves that worked well elsewhere are tried first ("history" and "killer moves")
  const history = new Int32Array(2 * 64 * 64);
  const killers = new Int32Array(128);
  const historyIndex = (turn, move) => listOf(turn) * 4096 + (move & 4095);

  // Puts the most promising moves first. The sooner a good move is found, the more can be skipped.
  function sortMoves({ board, turn }, moves, first, killer) {
    const promise = moves.map(move => {
      if (move === first) return 1e9;
      const captured = Math.abs(board[toOf(move)]), own = Math.abs(board[fromOf(move)]);
      if (captured || becomesOf(move)) return 1e8 + VALUE[captured] * 10 + VALUE[becomesOf(move)] * 10 - own;
      return move === killer ? 9e7 : history[historyIndex(turn, move)];
    });
    // Sort both lists together (insertion sort, quick for short lists)
    for (let i = 1; i < moves.length; i++) {
      const move = moves[i], value = promise[i];
      let j = i - 1;
      for (; j >= 0 && promise[j] < value; j--) { moves[j + 1] = moves[j]; promise[j + 1] = promise[j]; }
      moves[j + 1] = move;
      promise[j + 1] = value;
    }
    return moves;
  }

  // Makes the move, unless it leaves the own king in check
  function tryMove(position, move) {
    makeMove(position, move);
    if (!isAttacked(position.board, position.kings[listOf(-position.turn)], position.turn)) return true;
    takeBack(position);
    return false;
  }

  function checkTime() {
    if ((++looked & 1023) === 0 && Date.now() > stopAt) stopped = true;
    return stopped;
  }

  // Finishes all captures before judging ("quiescence search"). Otherwise it would be happy
  // to take a pawn with the queen and not see that the queen is lost.
  function finishCaptures(position, low, high) {
    if (checkTime()) return 0;
    const now = evaluate(position);
    if (now >= high) return now;
    let best = now;
    low = Math.max(low, now);
    for (const move of sortMoves(position, roughMoves(position, true), 0, 0)) {
      // Even with this piece extra it would not be enough
      if (now + VALUE[Math.abs(position.board[toOf(move)])] + VALUE[becomesOf(move)] + 200 < low) continue;
      if (!tryMove(position, move)) continue;
      const score = -finishCaptures(position, -high, -low);
      takeBack(position);
      if (score > best) best = score;
      if (score >= high) break;
      if (score > low) low = score;
    }
    return best;
  }

  // The heart of it. Returns the value of the position for the side to move, looking `depth` moves ahead.
  // `low` and `high`: we already know that a result outside these limits does not matter,
  // so we stop as soon as we get there ("alpha-beta"). `level` counts from the real position.
  function search(position, depth, low, high, level, maySkip = true) {
    if (checkTime()) return 0;
    if (position.quiet >= 100 || countRepeats(position) || tooFewPieces(position.board)) return 0;
    const check = isCheck(position);
    if (check) depth++;                                  // never stop in the middle of a check
    if (depth <= 0 || level > 60) return finishCaptures(position, low, high);

    // Seen before?
    const place = position.codeA & (SIZE - 1);
    let first = 0;
    if (memory.code[place] === position.codeB && memory.kind[place]) {
      first = memory.move[place];
      let score = memory.score[place];
      if (score > MATE - 200) score -= level;            // checkmate in 3 from here is further away from the start
      if (score < -MATE + 200) score += level;
      const kind = memory.kind[place];
      if (memory.depth[place] >= depth && high - low === 1 &&
        (kind === EXACT || (kind === AT_LEAST && score >= high) || (kind === AT_MOST && score <= low))) return score;
    }

    // Still too good after skipping a turn? Then a real move is certainly good enough ("null move").
    const { turn, board } = position;
    if (maySkip && !check && depth >= 3 && high - low === 1 && Math.abs(high) < MATE - 200 &&
      board.some(piece => piece * turn > PAWN && piece * turn < KING) && evaluate(position) >= high) {
      skipTurn(position);
      const score = -search(position, depth - 3, -high, -high + 1, level + 1, false);
      takeBack(position);
      if (stopped) return 0;
      if (score >= high) return score > MATE - 200 ? high : score;
    }

    let best = -INFINITE, bestMove = 0, count = 0, kind = AT_MOST;
    for (const move of sortMoves(position, roughMoves(position), first, killers[level])) {
      const quiet = !board[toOf(move)] && !becomesOf(move);
      if (!tryMove(position, move)) continue;
      count++;
      let score;
      if (count === 1) {
        score = -search(position, depth - 1, -high, -low, level + 1);
      } else {
        // The first move is usually the best. For the others, first check quickly that they are not better,
        // and look less far at quiet moves at the end of the list ("late move reductions").
        const less = depth >= 3 && count > 4 && quiet && !check ? (count > 12 && depth > 4 ? 2 : 1) : 0;
        score = -search(position, depth - 1 - less, -low - 1, -low, level + 1);
        if (score > low && (less || score < high)) score = -search(position, depth - 1, -high, -low, level + 1);
      }
      takeBack(position);
      if (stopped) return 0;
      if (score > best) { best = score; bestMove = move; }
      if (score > low) { low = score; kind = EXACT; }
      if (low >= high) {
        kind = AT_LEAST;
        if (quiet) {
          killers[level] = move;
          history[historyIndex(turn, move)] += depth * depth;
        }
        break;
      }
    }
    if (!count) return check ? -MATE + level : 0;        // checkmate (sooner is worse) or stalemate

    memory.code[place] = position.codeB;
    memory.move[place] = bestMove;
    memory.score[place] = best > MATE - 200 ? best + level : best < -MATE + 200 ? best - level : best;
    memory.depth[place] = depth;
    memory.kind[place] = kind;
    return best;
  }

  /* ---------- Antichess ----------
     Here you want to get rid of your pieces, so nothing above is of any use. This is a simpler search. */

  const BURDEN = [0, 100, 140, 170, 190, 210, 130];      // how much it hurts to still have a piece, by piece number

  // Positive when the side to move has fewer pieces left
  function evaluateLosing({ board, turn }) {
    let score = 0;
    for (let square = 0; square < 64; square++) {
      const piece = board[square] * turn;
      if (piece > 0) score -= BURDEN[piece];
      else if (piece < 0) score += BURDEN[-piece];
    }
    return score;
  }

  // Works like search() above, but whoever cannot move wins, and it never stops in the middle of a series of captures.
  function searchLosing(position, depth, low, high, level) {
    if (checkTime()) return 0;
    if (position.quiet >= 100 || countRepeats(position)) return 0;
    const moves = legalMoves(position);
    if (!moves.length) return MATE - level;
    const mustCapture = isCapture(position, moves[0]);
    if (level > 60 || (depth <= 0 && (!mustCapture || depth < -6))) return evaluateLosing(position);
    // With only one move there is nothing to choose, so that one does not count
    const next = moves.length === 1 && level < 30 ? depth : depth - 1;
    let best = -INFINITE;
    for (const move of sortMoves(position, moves, 0, killers[level])) {
      makeMove(position, move);
      const score = -searchLosing(position, next, -high, -low, level + 1);
      takeBack(position);
      if (stopped) return 0;
      if (score > best) best = score;
      if (score > low) low = score;
      if (low >= high) {
        killers[level] = move;
        if (!mustCapture) history[historyIndex(position.turn, move)] += 1;
        break;
      }
    }
    return best;
  }

  // Looks ahead with the search that belongs to these rules
  const lookAhead = (position, depth, low, high, level) =>
    (position.losing ? searchLosing : search)(position, depth, low, high, level);

  /* ---------- Choosing a move ---------- */

  // A random number around 0, usually between -1 and 1, sometimes further away
  const around = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  // For the weaker levels: judge every move, but make mistakes on purpose.
  function chooseLikeAPerson(position, { depth, mistake, overlook }) {
    const moves = legalMoves(position);
    const noticed = moves.filter(() => Math.random() >= overlook);
    let best = -Infinity, bestMove = moves[0];
    for (const move of noticed.length ? noticed : moves) {
      makeMove(position, move);
      let score = -lookAhead(position, depth - 1, -INFINITE, INFINITE, 1);
      takeBack(position);
      if (score < MATE - 200) score += around() * mistake;        // but take the shortest way to checkmate
      if (stopped) break;
      if (score > best) { best = score; bestMove = move; }
    }
    return bestMove;
  }

  // For the best level: first look 1 move ahead, then 2, then 3, until the time is up. What it learns
  // from a short look makes the next one much faster ("iterative deepening").
  function chooseBest(position, { depth: furthest }) {
    const moves = legalMoves(position);
    let bestMove = moves[0];
    if (moves.length === 1) return bestMove;
    for (let depth = 1; depth <= furthest; depth++) {
      let low = -INFINITE;
      sortMoves(position, moves, bestMove, 0);
      for (const move of moves) {
        makeMove(position, move);
        let score = low === -INFINITE ? low : -lookAhead(position, depth - 1, -low - 1, -low, 1);
        if (low === -INFINITE || score > low) score = -lookAhead(position, depth - 1, -INFINITE, -low, 1);
        takeBack(position);
        if (stopped) return bestMove;
        if (score > low) { low = score; bestMove = move; }
      }
      if (Math.abs(low) > MATE - 200) break;             // found checkmate, no need to look further
    }
    return bestMove;
  }

  // Returns the chosen move. `position` must have its history, so that it sees repeated positions.
  function choose(position, settings) {
    stopAt = Date.now() + settings.seconds * 1000;
    looked = 0;
    stopped = false;
    killers.fill(0);
    history.fill(0);
    // A little variation in the first moves, so that not every game starts the same
    if (settings.vary && position.past.length < 8) {
      return chooseLikeAPerson(position, { depth: 4, mistake: 10, overlook: 0 });
    }
    return settings.mistake ? chooseLikeAPerson(position, settings) : chooseBest(position, settings);
  }

  return { choose, evaluate, positionsLooked: () => looked };
}

/* ---------- Thinking in the background ----------
   Thinking takes a second or two. On the page itself, everything would freeze meanwhile. A Worker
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

// Replays the game, so that the computer knows the position and its history, and chooses a move.
function answer(rules, computer, { start, losing, moves, settings }) {
  const position = rules.readPosition(start, losing);
  for (const text of moves) rules.makeMove(position, rules.textToMove(position, text));
  return rules.moveToText(computer.choose(position, settings));
}

// Asks for a move. The game so far is { start, losing, moves }: the start position (see readPosition()
// in rules.js, normally undefined), true for antichess, and the moves as a list like ['e2e4', 'e7e5'].
// Use it with await: the answer is a move like 'g1f3'.
function askComputer({ start, losing, moves }, settings) {
  const question = { start, losing, moves, settings };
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
