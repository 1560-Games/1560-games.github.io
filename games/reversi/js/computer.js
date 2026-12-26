/*
  1560 Games Reversi, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player.
  It tries its moves, the answers to them, the answers to those and so on, and gives the boards at
  the end a number: high is good for the side to move. It then picks the move that stays best even
  when the other side answers as well as it can. This is called "alpha-beta search".
*/

// The levels, from weak to strong:
//   depth:    how many moves it looks ahead
//   seconds:  it stops thinking after this time, with the best move so far
//   mistake:  how far its judgement of a move can be off, so that it makes mistakes
//   overlook: the chance that it does not notice a move at all
//   missCorner: the chance that it does not notice that it can take a corner. Not when the fewest discs win
//   greedy:   only counts discs, as most people do in their first games
//   vary:     not always the same first moves
const COMPUTER_LEVELS = {
  beginner: { depth: 1, seconds: 1, mistake: 2, overlook: .2, greedy: true, missCorner: .85 },
  easy:     { depth: 1, seconds: 1, mistake: 35, overlook: .12 },
  medium:   { depth: 2, seconds: 1, mistake: 32, overlook: .05 },
  hard:     { depth: 3, seconds: 1.5, mistake: 12, overlook: 0 },
  expert:   { depth: 100, seconds: 1.5, mistake: 0, overlook: 0, vary: true }
};

function makeComputer(rules) {
  const { EMPTY, HOLE, movesFor, canTake, place, takeBack } = rules;
  const INFINITE = 1000000, WIN = 100000;                  // a win is WIN plus the difference in discs
  let position, empty, stopAt, looked, stopped, greedy;

  /* ---------- What is special about this board ----------
     A disc can only be turned along a line when it has a neighbour on both sides of it. In a corner that
     is impossible in all four directions, so a disc there stays forever. A square next to a hole can be a
     "corner" too. So we do not write down the corners, but work them out for every board. */

  let corners;             // squares that can never be turned
  let nearCorner;          // [square, corner, penalty]: playing here often gives the corner away
  let edges;               // squares that can only be turned along one line
  let worth;               // a rough value for each square, only to try the best moves first

  function studyBoard() {
    const { cells, squares, steps } = position;
    // steps holds pairs of opposite directions: 0 and 1, 2 and 3, and so on
    const safeLines = square => [0, 2, 4, 6].filter(i => cells[square + steps[i]] === HOLE || cells[square + steps[i + 1]] === HOLE).length;
    corners = squares.filter(square => safeLines(square) === 4);
    edges = squares.filter(square => safeLines(square) === 3);
    nearCorner = [];
    for (const corner of corners) {
      steps.forEach((step, i) => {
        const square = corner + step;
        if (cells[square] !== HOLE && !corners.includes(square)) nearCorner.push([square, corner, i < 4 ? 12 : 35]);
      });
    }
    worth = new Int16Array(cells.length);
    for (const square of edges) worth[square] = 10;
    for (const [square, , penalty] of nearCorner) worth[square] = -penalty;
    for (const square of corners) worth[square] = 100;
    if (position.aim < 0) for (const square of squares) worth[square] *= -1;
  }

  /* ---------- Judging a board ---------- */

  // The discs that nothing can turn any more. It starts in the corners and grows from there: along every line,
  // a disc needs a hole or a safe disc of its own colour on one side.
  const safe = new Int8Array(144);
  function countSafe() {
    const { cells, squares, steps } = position;
    if (corners.every(square => cells[square] === EMPTY)) return 0;
    safe.fill(0);
    let sum = 0, isGrowing = true;
    while (isGrowing) {
      isGrowing = false;
      for (const square of squares) {
        const side = cells[square];
        if (side === EMPTY || safe[square]) continue;
        let isSafe = true;
        for (let i = 0; i < 8 && isSafe; i += 2) {
          const one = square + steps[i], two = square + steps[i + 1];
          isSafe = cells[one] === HOLE || cells[two] === HOLE || safe[one] === side || safe[two] === side;
        }
        if (isSafe) { safe[square] = side; sum += side; isGrowing = true; }
      }
    }
    return sum;
  }

  // How good is the board for `side`, while the game is still going on?
  function evaluate(side) {
    const { cells, squares, steps, aim, ahead } = position;
    if (greedy) return ahead * side * aim;

    // What lasts: safe discs, corners, edges, and not giving corners away. Seen from black.
    let lasting = 14 * countSafe();
    for (const square of corners) lasting += 60 * cells[square];
    for (const square of edges) lasting += 4 * cells[square];
    for (const [square, corner, penalty] of nearCorner) if (cells[corner] === EMPTY) lasting -= penalty * cells[square];

    // Freedom: whoever has few moves is soon forced to make a bad one. Discs next to empty squares give
    // the other side moves, so it is better to have few of those.
    let moves = 0, open = 0;
    for (const square of squares) {
      if (cells[square] !== EMPTY) continue;
      let hasBlack = false, hasWhite = false;
      for (const step of steps) {
        const disc = cells[square + step];
        if (disc === 1) { hasBlack = true; open++; } else if (disc === -1) { hasWhite = true; open--; }
      }
      if (hasWhite && canTake(position, square, 1)) moves++;
      if (hasBlack && canTake(position, square, -1)) moves--;
    }
    // When the fewest discs win, everything that lasts is bad. Freedom stays good. We found the numbers 9, 2
    // and 6 by letting the computer play a few thousand games against itself with other numbers.
    return side * (aim * lasting + 9 * moves - (aim > 0 ? 2 : 6) * open);
  }

  // The value of a finished game for `side`
  function finalScore(side) {
    const score = position.ahead * side * position.aim;
    return score + WIN * Math.sign(score);
  }

  /* ---------- Looking ahead ---------- */

  // Puts the moves that are probably good first. Then many of the others can be skipped sooner.
  function sortMoves(moves, side) {
    if (moves.length < 2) return moves;
    if (empty > 14 || empty < 5) return moves.sort((a, b) => worth[b] - worth[a]);
    // Near the end: first the moves that leave the other side the fewest answers
    const answers = new Map(moves.map(square => {
      const wasPlacing = position.placing, turned = place(position, square, side);
      const count = movesFor(position, -side).length * 10 - worth[square] / 5;
      takeBack(position, square, side, turned, wasPlacing);
      return [square, count];
    }));
    return moves.sort((a, b) => answers.get(a) - answers.get(b));
  }

  // Plays one move, looks further, and takes it back. The result is seen from `side`.
  function tryMove(square, side, depth, low, high) {
    const wasPlacing = position.placing, turned = place(position, square, side);
    empty--;
    const score = -search(-side, depth - 1, -high, -low);
    empty++;
    takeBack(position, square, side, turned, wasPlacing);
    return score;
  }

  // The value of the board for `side`, which has to move. We only need to know it exactly between low and
  // high: above high the other side would not let it come this far, below low we already have something better.
  function search(side, depth, low, high) {
    if ((++looked & 1023) === 0 && Date.now() > stopAt) stopped = true;
    if (stopped) return 0;
    if (depth <= 0 && empty > 0) return evaluate(side);

    const moves = movesFor(position, side);
    if (!moves.length) {
      // No move: skip a turn. When the other side cannot move either, the game is over.
      return movesFor(position, -side).length ? -search(-side, depth, -high, -low) : finalScore(side);
    }
    if (depth > 1) sortMoves(moves, side);
    let best = -INFINITE;
    for (const square of moves) {
      // First only ask "is this better than what we have?", which is faster. If so, look again properly.
      let score = best === -INFINITE ? tryMove(square, side, depth, low, high) : tryMove(square, side, depth, low, low + 1);
      if (best !== -INFINITE && score > low && score < high) score = tryMove(square, side, depth, low, high);
      if (score > best) best = score;
      if (best > low) low = best;
      if (low >= high) break;
    }
    return best;
  }

  /* ---------- Choosing a move ---------- */

  // A random number around 0, usually between -1 and 1, sometimes further away
  const around = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  // For the weaker levels: judge every move, but make mistakes on purpose.
  function chooseLikeAPerson(moves, { depth, mistake, overlook, missCorner = 0 }) {
    const chanceToMiss = square => (position.aim > 0 && corners.includes(square) ? Math.max(overlook, missCorner) : overlook);
    const noticed = moves.filter(square => Math.random() >= chanceToMiss(square));
    let best = -Infinity, bestMove = moves[0];
    for (const square of noticed.length ? noticed : moves) {
      let score = tryMove(square, position.turn, depth, -INFINITE, INFINITE);
      if (stopped) break;
      if (Math.abs(score) < WIN) score += around() * mistake;
      if (score > best) { best = score; bestMove = square; }
    }
    return bestMove;
  }

  // For the best level: first look 1 move ahead, then 2, then 3, until the time is up or the end of the
  // game is reached. The best move of one round is tried first in the next, which makes that much faster.
  function chooseBest(moves, { depth: furthest }) {
    sortMoves(moves, position.turn);
    for (let depth = 1; depth <= Math.min(furthest, empty); depth++) {
      let low = -INFINITE, bestMove = moves[0];
      for (const square of moves) {
        let score = low === -INFINITE ? INFINITE : tryMove(square, position.turn, depth, low, low + 1);
        if (score > low) score = tryMove(square, position.turn, depth, low, INFINITE);
        if (stopped) break;
        if (score > low) { low = score; bestMove = square; }
      }
      // When the time ran out in the middle of a round, what we found so far is still an improvement:
      // the best move of the round before was the first one we looked at.
      moves = [bestMove, ...moves.filter(square => square !== bestMove)];
      if (stopped) break;
    }
    return moves[0];
  }

  // Returns the square to play. It leaves the position as it was.
  function choose(current, settings) {
    position = current;
    empty = position.squares.filter(square => position.cells[square] === EMPTY).length;
    greedy = Boolean(settings.greedy);
    stopAt = Date.now() + settings.seconds * 1000;
    looked = 0;
    stopped = false;
    studyBoard();
    const moves = movesFor(position, position.turn);
    if (moves.length === 1) return moves[0];
    // A little variation in the first moves, so that not every game starts the same
    if (settings.vary && position.squares.length - empty < 12) return chooseLikeAPerson(moves, { depth: 4, mistake: 5, overlook: 0 });
    return settings.mistake ? chooseLikeAPerson(moves, settings) : chooseBest(moves, settings);
  }

  return { choose, positionsLooked: () => looked };
}

/* ---------- Thinking in the background ----------
   Thinking can take a second or two. On the page itself, everything would freeze meanwhile. A Worker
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

// Replays the game to get the board, and chooses a move.
function answer(rules, computer, { variant, moves, settings }) {
  const position = rules.makePosition(variant);
  for (const name of moves) rules.makeMove(position, rules.nameToSquare(position, name));
  return rules.squareName(position, computer.choose(position, settings));
}

// Asks for a move. `moves` is the game so far, as a list like ['d3', 'c5'].
// Use it with await: the answer is a square like 'f6'.
function askComputer(variant, moves, settings) {
  const question = { variant, moves, settings };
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
