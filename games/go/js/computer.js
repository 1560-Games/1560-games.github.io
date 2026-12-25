/*
  Go, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer players. There are two.
  1. GNU Go, a well-known free Go program, plays all games on a normal board. gnu-go.js holds that program,
     and ../go-engine tells how it was made. The easier levels do not always pick its best move.
  2. GNU Go does not know "first capture" and the endless board. For those we wrote a player that tries a move by
     playing on at random many times, and that looks longest at the moves that win most. This is called
     "Monte Carlo tree search".
*/

function makeComputer(rules) {
  // The levels, from weak to strong:
  //   strength: how hard GNU Go thinks. On a big board it thinks less, or you would wait too long
  //   mistake:  how far the judgement of a move can be off, in points
  //   careless: the chance that it just puts a stone somewhere near the others
  //   games:    how many random games our own player tries, and `seconds` is the longest time for them
  const LEVELS = {
    easy:   { strength: 1, mistake: 20, careless: .45, games: 60, seconds: 1 },
    medium: { strength: 1, mistake: 9, careless: .15, games: 500, seconds: 1 },
    hard:   { strength: 1, mistake: 0, careless: 0, games: 3000, seconds: 1.2 },
    expert: { strength: 8, mistake: 0, careless: 0, games: 40000, seconds: 2.2 }
  };
  const strengthOn = (size, strength) => Math.min(strength, size > 13 ? 5 : 10);

  /* ---------- GNU Go ---------- */

  let program = null;        // the promise of a running program

  // The program is saved as text and packed like a zip file, because then a page can also be opened without internet
  async function startProgram() {
    const packed = Uint8Array.from(atob(GNU_GO), letter => letter.charCodeAt(0));
    const bytes = await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    let memory = null;
    // What a program normally asks from the computer it runs on. It only gets the time.
    const system = {
      clock_time_get: (clock, precision, place) => { new DataView(memory.buffer).setBigUint64(place, BigInt(Date.now()) * 1000000n, true); return 0; },
      fd_write: (file, parts, count, place) => {
        const view = new DataView(memory.buffer);
        let length = 0;
        for (let i = 0; i < count; i++) length += view.getUint32(parts + i * 8 + 4, true);
        view.setUint32(place, length, true);
        return 0;
      },
      proc_exit: () => { throw Error('GNU Go stopped'); }
    };
    const module = await WebAssembly.compile(bytes), imports = {};
    for (const { module: from, name } of WebAssembly.Module.imports(module)) (imports[from] ??= {})[name] = system[name] ?? (() => 0);
    const { exports } = await WebAssembly.instantiate(module, imports);
    memory = exports.memory;
    exports._initialize();
    return exports;
  }

  // Asks GNU Go. The answer: the best move (-1 to pass), and up to ten good moves with their value in points
  async function askProgram(table, strength, seed) {
    const { mode, cells, ko, turn } = table, { size, komi } = rules.VARIANTS[mode];
    program ??= startProgram();
    const { memory, pointsPlace, movesPlace, valuesPlace, think } = await program;
    new Uint8Array(memory.buffer, pointsPlace(), 361).fill(0).set(rules.read(cells));
    const best = think(size, rules.colorOf(table, turn) === rules.BLACK ? 1 : 0, ko, komi, strengthOn(size, strength), seed);
    const moves = new Int32Array(memory.buffer, movesPlace(), 10), values = new Float32Array(memory.buffer, valuesPlace(), 10), list = [];
    for (let i = 0; i < 10; i++) if (moves[i] >= 0) list.push({ point: moves[i], value: values[i] });
    return { best, list };
  }

  /* ---------- Our own player ----------
     A tree of moves. Every node knows how often it was tried and how often it won. A move is also judged by the games
     in which it was played later (`later`, called RAVE), which says something long before the move itself was tried. */

  function search(table, level, random) {
    const { games, seconds } = LEVELS[level], { mode, turn, last } = table, { komi = 0, first } = rules.VARIANTS[mode];
    const grid = rules.gridFor(mode), total = grid.count, base = rules.makeField(grid), field = rules.makeField(grid), me = rules.colorOf(table, turn);
    base.load(rules.read(table.cells));
    base.ko = table.ko;
    const allowed = new Set(rules.allowedMoves(table)), stopAt = Date.now() + seconds * 1000;

    // The moves of a node: all points that are allowed and not an own eye, the best looking ones first
    const makeNode = (mine, from, before) => {
      const list = [];
      for (let i = 0; i < from.empties; i++) {
        const point = from.empty[i];
        if (from.isEye(point, mine) || !from.isAllowed(point, mine)) continue;
        // A small head start: near the last move, near other stones, and not on the edge too early
        let hope = 5;
        for (const other of grid.next[point]) {
          if (!from.color[other]) continue;
          hope += 1;
          if (from.lastFree(other) >= 0) hope += from.color[other] === mine ? 2 : 4;
        }
        if (before >= 0 && (grid.next[point].includes(before) || grid.corners[point].includes(before))) hope += 1.5;
        if (grid.next[point].length < 4 && from.empties > total * .6) hope -= 3;
        list.push({ point, tried: 0, won: 0, later: 10, laterWon: hope, node: null });
      }
      return { mine, moves: list, tried: 0 };
    };
    const root = makeNode(me, base, last ?? -1);
    root.moves = root.moves.filter(({ point }) => allowed.has(String(point)));
    if (!root.moves.length) return -1;

    const played = new Uint8Array(total);
    for (let game = 0; game < games; game++) {
      if ((game & 31) === 31 && Date.now() > stopAt) break;
      field.copy(base);
      played.fill(0);
      let node = root, mine = me, before = last ?? -1, winner = 0;
      const path = [];
      while (true) {
        if (!node.moves.length) break;
        let best = null, top = -Infinity;
        const wonder = Math.sqrt(Math.log(node.tried + 1));
        for (const move of node.moves) {
          const trust = Math.sqrt(400 / (3 * move.tried + 400));
          const value = (move.tried ? (1 - trust) * move.won / move.tried : 0) + trust * move.laterWon / move.later + .12 * wonder / Math.sqrt(move.tried + 1) + random() * .001;
          if (value > top) { top = value; best = move; }
        }
        if (!field.isAllowed(best.point, mine)) break;
        field.put(best.point, mine);
        if (!played[best.point]) played[best.point] = mine;
        path.push([node, best]);
        before = best.point;
        mine = 3 - mine;
        if (first && field.captured) { winner = 3 - mine; break; }
        if (!best.node) {
          if (best.tried >= 2) best.node = makeNode(mine, field, before);
          break;
        }
        node = best.node;
      }
      if (!winner) winner = field.finish(mine, before, random, first, played);
      if (!winner) {
        let ahead = -komi;
        for (let point = 0; point < total; point++) { const owner = field.ownerOf(point); ahead += owner === rules.BLACK ? 1 : owner ? -1 : 0; }
        winner = ahead > 0 ? rules.BLACK : rules.WHITE;
      }
      for (const [parent, move] of path) {
        const isWon = winner === parent.mine ? 1 : 0;
        parent.tried++;
        move.tried++;
        move.won += isWon;
        for (const other of parent.moves) if (played[other.point] === parent.mine) { other.later++; other.laterWon += isWon; }
      }
    }
    const best = root.moves.reduce((a, b) => (b.tried > a.tried ? b : a)), chance = best.tried ? best.won / best.tried : .5;
    // Passing is right when the other player just passed and you win the count, or when nothing is left to win
    if (!first && table.passes && isAhead(table, turn)) return -1;
    if (!first && best.tried > 20 && chance < .04 && field.empties < total / 2 && table.passes) return -1;
    return best.point;
  }

  // Who wins if both pass now?
  function isAhead(table, player) {
    const after = structuredClone(table);
    after.passes = 1;
    rules.play(after, 'pass');
    return after.score[player] > after.score[1 - player];
  }

  /* ---------- Choosing ---------- */

  async function choose(table, level, random) {
    if (table.phase === 'count') return 'agree';
    const allowed = new Set(rules.allowedMoves(table)), { careless, mistake, strength } = LEVELS[level], { first, endless } = rules.VARIANTS[table.mode];
    const seed = Math.floor(random() * 2 ** 31), asMove = point => (point < 0 && allowed.has('pass') ? 'pass' : allowed.has(String(point)) ? String(point) : null);
    if (first || endless) {
      if (random() < careless) { const move = somewhere(table, allowed, random); if (move) return move; }
      return asMove(search(table, level, random)) ?? [...allowed][0];
    }
    let answer;
    try { answer = await askProgram(table, strength, seed); } catch { return asMove(search(table, level, random)) ?? 'pass'; }
    const { best, list } = answer;
    if (best < 0) return 'pass';
    // Late in the game, when moves are worth little, a careless move would only be silly
    const isSmall = (list[0]?.value ?? 0) < 4;
    if (!isSmall && random() < careless) { const move = somewhere(table, allowed, random); if (move) return move; }
    if (mistake && !isSmall && list.length) {
      for (const move of list) move.value += (random() + random() - 1) * mistake;
      list.sort((a, b) => b.value - a.value);
      const move = list.map(({ point }) => asMove(point)).find(Boolean);
      if (move) return move;
    }
    // GNU Go does not remember all earlier boards, so its best move can be one that is not allowed
    return asMove(best) ?? list.map(({ point }) => asMove(point)).find(Boolean) ?? 'pass';
  }

  // A point close to other stones, that is not an own eye
  function somewhere(table, allowed, random) {
    const grid = rules.gridFor(table.mode), field = rules.makeField(grid), mine = rules.colorOf(table, table.turn);
    field.load(rules.read(table.cells));
    const places = [...allowed].filter(move => move !== 'pass').map(Number).filter(point => !field.isEye(point, mine) &&
      grid.next[point].some(other => field.color[other] || grid.next[other].some(far => far !== point && field.color[far])));
    return places.length ? String(places[Math.floor(random() * places.length)]) : null;
  }

  return { choose, askProgram };
}

// What the worker needs besides the functions, see makeWorker() in board-match.js
const workerParts = () => `const GNU_GO = ${JSON.stringify(GNU_GO)};`;

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') {
  globalThis.GNU_GO = require('./gnu-go.js').GNU_GO;
  module.exports = { makeComputer };
}
