/*
  1560 Games Pike and Powder, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer player. It works without internet, on the phone itself.

  It plays fair: it only gets what a player in its place can see, see viewFor() in rules.js.
  How it finds a move, in short:
  1. It guesses. It gives every unknown piece a kind that fits: a piece that moved is no keg, a piece in the
     back row may be the flag, a piece that walked up to your captain is probably stronger than that.
  2. With that guess it plays a few turns ahead in its head, as in Chess and Checkers, and gives every
     move a number.
  3. It does this again with many other guesses. The move that is best on average wins.
*/

// guesses: how many times it guesses at most    seconds: it stops guessing after this time
// depth:   how many turns it looks ahead        forget:  the chance per turn that it does not remember a piece
// mistake: how far off its judgement can be; a captain is worth 32
// overlook: the chance that it does not notice a move at all
const COMPUTER_LEVELS = {
  beginner: { guesses: 1, depth: 1, seconds: 1, forget: .5, mistake: 100, overlook: .5 },
  easy:     { guesses: 3, depth: 1, seconds: 1, forget: .25, mistake: 12, overlook: .08 },
  medium:   { guesses: 8, depth: 1, seconds: 1, forget: .05, mistake: 3, overlook: 0 },
  hard:     { guesses: 14, depth: 2, seconds: 1.2, forget: 0, mistake: 1, overlook: 0 },
  expert:   { guesses: 40, depth: 3, seconds: 2, forget: 0, mistake: 0, overlook: 0 }
};

function makeComputer(rules) {
  const { PIECES, LETTERS } = rules;

  /* ---------- Guessing ---------- */

  // Picks one of a list, with a weight for each
  function pickWeighted(list, weightOf) {
    const weights = list.map(weightOf);
    let left = Math.random() * weights.reduce((sum, weight) => sum + weight, 0);
    for (let i = 0; i < list.length; i++) if ((left -= weights[i]) < 0) return list[i];
    return list.at(-1);
  }

  // When armies are secret, we do not know which kinds are left. Make up some that fit the points.
  function inventLetters(view, amount) {
    const enemy = view.type.filter((letter, piece) => letter && view.owner[piece] !== view.player).join('');
    let army = enemy, invented = '';
    const needsMovers = view.type.filter((letter, piece) => !letter && view.moved[piece]).length;
    const add = letter => { army += letter; invented += letter; };
    if (!army.includes('F')) add('F');
    while (invented.length < amount) {
      const movers = [...invented].filter(letter => !PIECES[letter].fixed).length, left = amount - invented.length;
      const average = Math.max(2, (rules.SIZES[view.battle.size].points - rules.costOf(army)) / left);
      let choice = LETTERS.filter(letter => letter !== 'F' && rules.roomFor(letter, army, view.battle) && (movers + left > needsMovers || !PIECES[letter].fixed));
      if (!choice.length) choice = ['T'];
      add(pickWeighted(choice, letter => 1 / (1 + Math.abs(PIECES[letter].cost - average))));
    }
    return [...invented];
  }

  // Makes a full position from what we see: all unknown pieces get a kind.
  function guess(view, forget) {
    const { battle, player, owner, cell, moved, brave } = view, board = rules.boardOf(battle);
    const type = [...view.type], letters = view.hidden ? [...view.hidden] : inventLetters(view, type.filter(letter => !letter).length);
    const home = rules.homeCells(board, 1 - player), rowOf = new Map(home.map((place, i) => [place, Math.floor(i / board.columns)]));
    // Forgetting a piece: it becomes unknown again, for this turn
    if (forget) {
      type.forEach((letter, piece) => {
        if (letter && owner[piece] !== player && cell[piece] >= 0 && Math.random() < forget) { letters.push(letter); type[piece] = null; }
      });
    }
    let unknown = type.map((letter, piece) => piece).filter(piece => !type[piece]);
    const still = () => unknown.filter(piece => !moved[piece]);
    const give = (piece, letter) => { type[piece] = letter; unknown = unknown.filter(other => other !== piece); letters.splice(letters.indexOf(letter), 1); };

    // First the flags and kegs, because only a piece that never moved can be one
    let flag = -1;
    for (const letter of letters.filter(each => PIECES[each].fixed).sort((a, b) => 'FXK'.indexOf(a) - 'FXK'.indexOf(b))) {
      const candidates = still();
      if (!candidates.length) break;
      const piece = pickWeighted(candidates, candidate => {
        const row = rowOf.get(cell[candidate]) ?? 9;
        if (letter !== 'K') return [12, 2, .4, .1][row] ?? .02;
        return (flag >= 0 && board.far[cell[candidate]][cell[flag]] === 1 ? 5 : 1) * ([1.6, 1.4, 1, .6][row] ?? .1);
      });
      if (letter === 'F') flag = piece;
      give(piece, letter);
    }
    // Then the pieces that walked up to one of ours: probably stronger, or a spy near the commander
    for (const piece of [...unknown].sort((a, b) => brave[b] - brave[a])) {
      if (!letters.length) break;
      const candidates = moved[piece] ? letters.filter(letter => !PIECES[letter].fixed) : letters;
      give(piece, pickWeighted(candidates.length ? candidates : letters, letter =>
        (!brave[piece] || PIECES[letter].rank > brave[piece] || (letter === 'Y' && brave[piece] === 10) ? 1 : .15)));
    }

    const at = new Int16Array(board.cells).fill(-1);
    cell.forEach((place, piece) => { if (place >= 0) at[place] = piece; });
    return {
      board, at, type, owner, cell: [...cell], known: Uint8Array.from(view.known), spied: Uint8Array.from(view.type, (letter, piece) => (letter && owner[piece] !== player ? 1 : 0)),
      moved: Uint8Array.from(moved), brave, weakKegs: view.weakKegs, turn: view.turn, quiet: view.quiet, plies: 0,
      last: [...view.last], healed: [...view.healed], winner: null, reason: null, past: []
    };
  }

  /* ---------- What is a position worth? ---------- */

  const WORTH = { C: 100, G: 80, O: 60, M: 45, P: 32, L: 24, S: 18, E: 24, T: 11, Y: 26, K: 18, F: 0, N: 42, U: 16, W: 14, D: 22, B: 26, X: 3 };
  // A few pieces are worth more or less than usual at this moment, see weigh()
  let worth = [WORTH, WORTH];

  // Looks once at the start of the thinking what matters in this battle.
  function weigh(position) {
    const { type, owner, cell } = position;
    const alive = player => type.filter((_, piece) => owner[piece] === player && cell[piece] >= 0);
    worth = [0, 1].map(player => {
      const own = alive(player), enemy = alive(1 - player), now = { ...WORTH };
      const kegs = enemy.filter(letter => letter === 'K').length, sappers = own.filter(letter => letter === 'E').length;
      if (!kegs) now.E = 14; else if (sappers <= 2) now.E = 34;
      if (!enemy.includes('C')) now.Y = 5;
      if (position.healed[player]) now.U = 8;
      // The strongest piece on the board is worth more when nobody can beat it
      const highest = Math.max(...enemy.map(letter => PIECES[letter].rank));
      for (const letter of 'CGOMP') if (PIECES[letter].rank > highest) now[letter] += 15;
      return now;
    });
  }

  // Positive when the player whose turn it is stands better.
  function evaluate(position) {
    const { board, type, owner, cell, known, spied, turn } = position;
    const flags = [-1, -1];
    for (let piece = 0; piece < type.length; piece++) if (type[piece] === 'F') flags[owner[piece]] = cell[piece];
    let score = 0;
    for (let piece = 0; piece < type.length; piece++) {
      const place = cell[piece];
      if (place < 0) continue;
      const side = owner[piece], letter = type[piece];
      let value = worth[side][letter];
      // A piece that the enemy knows is worth less, most of all a strong one
      if (known[piece] || spied[piece]) value *= .87;
      if (!PIECES[letter].fixed) {
        const target = flags[1 - side], own = flags[side];
        if (target >= 0) value -= board.far[place][target] * (letter === 'C' || letter === 'Y' ? .4 : .9);
        // An enemy close to your flag is dangerous
        if (target >= 0 && board.far[place][target] <= 2) value += 9;
        if (own >= 0 && PIECES[letter].rank >= 5 && board.far[place][own] <= 2) value += 2;
      }
      score += side === turn ? value : -value;
    }
    return score;
  }

  /* ---------- Looking ahead ---------- */

  const WON = 5000;
  let stopAt = 0, looked = 0;
  const outOfTime = () => (++looked & 255) === 0 && performance.now() > stopAt;
  const STOP = { stop: true };     // thrown when the time is up. The guess it was working on is then thrown away

  // Fights first: they decide the most, and a good first move saves a lot of work
  function fightsFirst({ at, type }, moves) {
    const fights = [], others = [];
    for (const move of moves) (at[move.to] >= 0 ? fights : others).push(move);
    if (fights.length > 1) fights.sort((a, b) => WORTH[type[at[b.to]]] - WORTH[type[at[a.to]]]);
    return fights.length ? fights.concat(others) : others;
  }

  function search(position, depth, alpha, beta) {
    if (outOfTime()) throw STOP;
    if (position.winner !== null) return position.winner === 'nobody' ? 0 : position.winner === position.turn ? WON + depth : -WON - depth;
    const onlyFights = depth <= 0;
    if (onlyFights) {
      const now = evaluate(position);
      if (depth <= -2 || now >= beta) return now;
      alpha = Math.max(alpha, now);
    }
    const moves = rules.legalMoves(position, onlyFights);
    if (!moves.length) return onlyFights ? alpha : evaluate(position);
    let best = onlyFights ? alpha : -Infinity;
    for (const move of fightsFirst(position, moves)) {
      rules.makeMove(position, move);
      const value = -search(position, depth - 1, -beta, -Math.max(alpha, best));
      rules.takeBack(position);
      if (value > best) best = value;
      if (best >= beta) break;
    }
    return best;
  }

  /* ---------- Choosing ---------- */

  // `view` comes from viewFor() in rules.js. Returns a move.
  function choose(view, { guesses, depth, seconds, forget, mistake, overlook }) {
    const start = performance.now();
    stopAt = start + seconds * 1000;
    let moves = rules.legalMoves(guess(view, 0));
    // The guess may think that the lookout can still look at a piece we know. The real rules do not allow that.
    moves = moves.filter(({ kind, to }) => kind !== 'look' || view.type[view.cell.indexOf(to)] === null);
    if (overlook) {
      const noticed = moves.filter(() => Math.random() > overlook);
      if (noticed.length) moves = noticed;
    }
    if (moves.length === 1) return moves[0];
    const totals = moves.map(() => 0), order = moves.map((_, i) => i);
    let done = 0;
    while (done < guesses && (done === 0 || performance.now() < stopAt)) {
      const position = guess(view, forget), values = moves.map(() => -400);
      // The moves that were good for earlier guesses first
      order.sort((a, b) => totals[b] - totals[a]);
      weigh(position);
      const now = evaluate(position);
      try {
        // Compared with the situation now, and not too extreme: one lucky guess must not decide everything.
        // For a move that is much worse than the best one, we do not need to know how much worse. That saves time.
        let best = -400;
        for (const i of order) {
          rules.makeMove(position, moves[i]);
          const lowest = Math.max(-400, best - 70);
          const value = -search(position, depth - 1, -(now + 400), -(now + lowest));
          rules.takeBack(position);
          values[i] = Math.max(lowest, Math.min(400, value - now));
          best = Math.max(best, values[i]);
        }
      } catch (reason) {
        if (reason !== STOP) throw reason;
        if (done) break;
        // Not even one guess in time, on a slow phone: use what we have
      }
      values.forEach((value, i) => { totals[i] += value; });
      done++;
    }
    // Walking back to where you came from is rarely useful
    const last = view.last[view.player].at(-1);
    const marks = moves.map((move, i) => totals[i] / done + (Math.random() - .5) * 2 * mistake + Math.random() * .3 -
      (last && move.kind === 'go' && move.from === last.to && move.to === last.from ? 3 : 0));
    return moves[marks.indexOf(Math.max(...marks))];
  }

  return { choose };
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
    onmessage = ({ data: { view, settings } }) => postMessage(rules.moveToText(computer.choose(view, settings)));`;
  return new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
}

// Asks for a move. Use it with await: the answer is a move as text, such as '40-32'.
function askComputer(view, settings) {
  return new Promise(resolve => {
    // Without a worker the game still works, but the page freezes while the computer thinks
    const withoutWorker = () => setTimeout(() => resolve(rules.moveToText(makeComputer(rules).choose(view, settings))), 50);
    try {
      worker ??= makeWorker();
      worker.onmessage = ({ data }) => resolve(data);
      worker.onerror = withoutWorker;
      worker.postMessage({ view, settings });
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
