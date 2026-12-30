/*
  Go, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules, and those of all variants.

  The points of the board are numbered from left to right and from top to bottom, from 0.
  A move is a short text:
    "40"        a stone on point 40
    "pass"      no stone. After two passes the players count
    "agree"     while counting: this is right, the game is over. Online both players have to agree
    "resume"    while counting: play on
    "turn-40"   while counting: the stones around point 40 are taken for dead, or alive again

  We count like in China: your stones that are alive plus the points that only they surround.

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // komi:    points for white, because black starts. The half makes a draw impossible
  // first:   whoever takes the first stone wins
  // ahead:   stones that black already has at the start. White moves first
  // pairs:   pairs of stones that chance puts down at the start, the same for both sides
  // hidden:  both players use stones of one colour
  // endless: the board goes on at the other side
  const VARIANTS = {
    nine:      { size: 9, komi: 7.5 },
    thirteen:  { size: 13, komi: 7.5 },
    nineteen:  { size: 19, komi: 7.5 },
    capture:   { size: 9, komi: 0, first: true },
    headStart: { size: 9, komi: .5, ahead: [60, 20, 56] },
    surprise:  { size: 9, komi: 7.5, pairs: 3 },
    oneColour: { size: 9, komi: 7.5, hidden: true },
    endless:   { size: 9, komi: 7.5, endless: true }
  };
  const EMPTY = 0, BLACK = 1, WHITE = 2;

  /* ---------- The points and their neighbours ---------- */

  const gridsMade = {};

  // next[p] is the list of points beside p, and corners[p] the list of points diagonally from p
  function gridOf({ size, endless }) {
    const name = size + (endless ? 'endless' : '');
    if (gridsMade[name]) return gridsMade[name];
    const around = (point, places) => places.map(([right, down]) => {
      let x = point % size + right, y = Math.floor(point / size) + down;
      if (endless) { x = (x + size) % size; y = (y + size) % size; }
      return x >= 0 && y >= 0 && x < size && y < size ? y * size + x : -1;
    }).filter(other => other >= 0);
    const all = Array.from({ length: size * size }, (_, point) => point);
    return gridsMade[name] = {
      size, count: size * size,
      next: all.map(point => around(point, [[0, -1], [-1, 0], [1, 0], [0, 1]])),
      corners: all.map(point => around(point, [[-1, -1], [1, -1], [-1, 1], [1, 1]]))
    };
  }
  const gridFor = mode => gridOf(VARIANTS[mode]);

  /* ---------- A round ----------
     cells:   the board as text, one digit per point: 0 empty, 1 black, 2 white. Text is short to save
     black:   the player with the black stones
     phase:   'play' or 'count'
     taken:   how many stones each player has taken
     passes:  how many players passed just now
     seen:    the last boards as short numbers, because a board may not come back
     ko:      the point that may not be played right now because of that, for the computer. -1 when there is none
     placed:  the number of stones that were put down
     dead:    while counting: the points of stones that are taken for dead
     owners:  while counting: who has each point, as text like cells
     score:   while counting: the points of each player
     online:  the players are not together, so they check the count one after the other
     agreed:  while counting online: did the other player agree with this count? */

  function newRound({ mode, starter, online = false }, random) {
    const { size, ahead, pairs } = VARIANTS[mode], cells = Array(size * size).fill(EMPTY);
    for (const point of ahead ?? []) cells[point] = BLACK;
    // Never close together, and never on the edge. The stone across the middle gets the other colour
    for (let left = pairs ?? 0; left > 0;) {
      const x = 1 + Math.floor(random() * (size - 2)), y = 1 + Math.floor(random() * (size - 2)), point = y * size + x, across = size * size - 1 - point;
      const isFree = place => [0, 1, -1, size, -size, size + 1, size - 1, 1 - size, -size - 1].every(step => !cells[place + step]);
      if (Math.abs(x * 2 + 1 - size) + Math.abs(y * 2 + 1 - size) < 6 || !isFree(point) || !isFree(across)) continue;
      cells[point] = BLACK;
      cells[across] = WHITE;
      left--;
    }
    const black = ahead && !online ? 0 : starter;          // the head start is for you, but friends online take turns
    return {
      mode, cells: cells.join(''), black, turn: ahead ? 1 - black : black, phase: 'play', taken: [0, 0], passes: 0,
      seen: [], ko: -1, placed: 0, last: null, dead: [], owners: null, score: null, online, agreed: false, over: null
    };
  }

  const colorOf = (table, player) => (player === table.black ? BLACK : WHITE);
  const read = cells => Uint8Array.from(cells, Number);

  // The stones that are connected with this one, and the empty points beside them
  function groupAt({ next }, cells, point) {
    const color = cells[point], stones = [point], free = new Set(), known = new Set(stones);
    for (const stone of stones) {
      for (const other of next[stone]) {
        if (cells[other] === EMPTY) free.add(other);
        else if (cells[other] === color && !known.has(other)) {
          known.add(other);
          stones.push(other);
        }
      }
    }
    return { stones, free };
  }

  // Puts a stone down on a copy of the board, and takes away what it surrounds. null when that would be suicide.
  function putStone(grid, cells, point, color) {
    const after = cells.slice(), taken = [];
    after[point] = color;
    for (const other of grid.next[point]) {
      if (after[other] !== 3 - color) continue;
      const { stones, free } = groupAt(grid, after, other);
      if (free.size) continue;
      for (const stone of stones) after[stone] = EMPTY;
      taken.push(...stones);
    }
    if (!taken.length && !groupAt(grid, after, point).free.size) return null;
    return { after, taken };
  }

  // A number for a board. Two different boards practically never get the same one
  function markOfBoard(cells) {
    let mark = 7;
    for (const cell of cells) mark = (Math.imul(mark, 16777619) ^ (Number(cell) + 1)) >>> 0;
    return mark;
  }

  function canPlace(grid, table, cells, point, color) {
    if (cells[point] !== EMPTY) return false;
    // With an empty point beside it and nothing to take, a stone is always allowed
    const near = grid.next[point];
    if (near.some(other => cells[other] === EMPTY) && !near.some(other => cells[other] === 3 - color)) return true;
    const result = putStone(grid, cells, point, color);
    return Boolean(result) && (!result.taken.length || !table.seen.includes(markOfBoard(result.after)));
  }

  // The list is asked for a few times per turn, so we remember the last one
  let remembered = { key: null };
  function allowedMoves(table) {
    const { mode, turn, phase } = table, key = [mode, table.cells, turn, phase, table.seen.join()].join('/');
    if (remembered.key === key) return remembered.moves;
    const grid = gridFor(mode), cells = read(table.cells), color = colorOf(table, turn);
    let moves;
    if (phase === 'count') moves = ['agree', 'resume', ...[...cells.keys()].filter(point => cells[point]).map(point => 'turn-' + point)];
    else {
      moves = [...cells.keys()].filter(point => canPlace(grid, table, cells, point, color)).map(String);
      // Without a second meaning, passing would let you wait for ever in "first capture"
      if (!VARIANTS[mode].first || !moves.length) moves.push('pass');
    }
    remembered = { key, moves };
    return moves;
  }

  const LONGEST = 3;         // so many stones per point, and then the players count anyway

  function play(table, move) {
    const { mode, turn } = table, { first } = VARIANTS[mode], grid = gridFor(mode);
    if (table.phase === 'count') return playCount(table, move);
    table.ko = -1;
    if (move === 'pass') {
      table.last = null;
      table.turn = 1 - turn;
      if (first) table.over = { winner: 1 - turn, reason: 'stuck' };
      else if (++table.passes === 2) startCount(table);
      return;
    }
    const point = Number(move), color = colorOf(table, turn), cells = read(table.cells), { after, taken } = putStone(grid, cells, point, color);
    table.seen.push(markOfBoard(cells));
    if (table.seen.length > 16) table.seen.shift();
    table.cells = after.join('');
    table.taken[turn] += taken.length;
    table.passes = 0;
    table.placed++;
    table.last = point;
    table.turn = 1 - turn;
    if (taken.length === 1 && !canPlace(grid, table, after, taken[0], 3 - color)) table.ko = taken[0];
    if (first && taken.length) table.over = { winner: turn, reason: 'taken' };
    else if (table.placed >= LONGEST * grid.count) startCount(table);
  }

  /* ---------- Counting ---------- */

  // The first player checks the count: that is you when you play against the computer. Online it goes on in turns.
  function startCount(table) {
    table.next = table.turn;                               // for when the players want to go on
    table.phase = 'count';
    if (!table.online) table.turn = 0;
    table.dead = findDead(table);
    count(table);
  }

  function count(table) {
    const { mode, black } = table, { komi } = VARIANTS[mode], grid = gridFor(mode), cells = read(table.cells);
    for (const point of table.dead) cells[point] = EMPTY;
    const owners = cells.slice(), seen = new Set();
    for (let point = 0; point < grid.count; point++) {
      if (cells[point] || seen.has(point)) continue;
      // An empty area belongs to the colour around it, if there is only one
      const area = [point], around = new Set();
      seen.add(point);
      for (const place of area) {
        for (const other of grid.next[place]) {
          if (cells[other]) around.add(cells[other]);
          else if (!seen.has(other)) { seen.add(other); area.push(other); }
        }
      }
      if (around.size === 1) for (const place of area) owners[place] = [...around][0];
    }
    const sum = color => owners.reduce((all, owner) => all + (owner === color), 0);
    table.owners = owners.join('');
    table.score = [];
    table.score[black] = sum(BLACK);
    table.score[1 - black] = sum(WHITE) + komi;
  }

  function playCount(table, move) {
    if (move === 'agree' && table.online && !table.agreed) {
      table.agreed = true;
      table.turn = 1 - table.turn;
      return;
    }
    if (move === 'agree') {
      const [one, two] = table.score;
      table.over = { winner: one > two ? 0 : one < two ? 1 : -1, reason: 'counted' };
      return;
    }
    table.agreed = false;
    if (move === 'resume') {
      Object.assign(table, { phase: 'play', turn: table.next, passes: 0, dead: [], owners: null, score: null });
    } else {
      // Whole areas change together: stones with only empty points between them share their fate
      const start = Number(move.slice(5)), cells = read(table.cells), color = cells[start], area = [start], seen = new Set(area), wasDead = table.dead.includes(start);
      for (const place of area) {
        for (const other of gridFor(table.mode).next[place]) if (cells[other] !== 3 - color && !seen.has(other)) { seen.add(other); area.push(other); }
      }
      const stones = area.filter(point => cells[point] === color);
      table.dead = wasDead ? table.dead.filter(point => !stones.includes(point)) : [...new Set([...table.dead, ...stones])];
      count(table);
    }
  }

  /* ---------- Playing on at random ----------
     Which stones are dead? We play the board to the end many times with random moves. Stones that are nearly always
     gone at the end are dead. The computer player also uses this field to try its ideas. It must be fast: groups are
     linked lists, and each remembers how often it touches an empty point (`free`), and the sums of those points and of
     their squares. When these show that all touched points are the same one, the group can be taken there. */

  function makeField(grid) {
    const { count: total, next, corners } = grid;
    const color = new Uint8Array(total), head = new Int16Array(total), link = new Int16Array(total), size = new Int16Array(total);
    const free = new Int16Array(total), sum = new Int32Array(total), squares = new Int32Array(total);
    const empty = new Int16Array(total), at = new Int16Array(total);
    const field = { color, empties: 0, ko: -1, captured: 0, empty };

    const touch = (group, point, times) => { free[group] += times; sum[group] += times * point; squares[group] += times * point * point; };
    const leave = point => { at[point] = field.empties; empty[field.empties++] = point; };
    const occupy = point => { const last = empty[--field.empties], place = at[point]; empty[place] = last; at[last] = place; };
    // The only point where this group can still breathe, or -1 if there are more
    const lastFree = group => (sum[group] * sum[group] === free[group] * squares[group] ? sum[group] / free[group] : -1);
    field.lastFree = point => lastFree(head[point]);
    field.sizeAt = point => size[head[point]];

    field.load = cells => {
      field.empties = 0;
      field.ko = -1;
      color.fill(0);
      for (let point = 0; point < total; point++) leave(point);
      for (let point = 0; point < total; point++) if (cells[point]) field.put(point, cells[point]);
      field.ko = -1;
    };
    field.copy = other => {
      color.set(other.color);
      other.copyTo(head, link, size, free, sum, squares, empty, at);
      field.empties = other.empties;
      field.ko = other.ko;
    };
    field.copyTo = (...lists) => [head, link, size, free, sum, squares, empty, at].forEach((list, i) => lists[i].set(list));

    field.isAllowed = (point, mine) => {
      if (point === field.ko) return false;
      for (const other of next[point]) {
        if (!color[other]) return true;
        const only = lastFree(head[other]);
        if (color[other] === mine ? only !== point : only === point) return true;
      }
      return false;
    };

    // An own eye: filling it would be foolish
    field.isEye = (point, mine) => {
      for (const other of next[point]) if (color[other] !== mine) return false;
      let others = 0;
      for (const other of corners[point]) if (color[other] === 3 - mine) others++;
      return others < (corners[point].length === 4 ? 2 : 1);
    };

    // Puts a stone that is allowed. field.captured says how many stones that took.
    field.put = (point, mine) => {
      occupy(point);
      color[point] = mine;
      head[point] = point;
      link[point] = point;
      size[point] = 1;
      free[point] = sum[point] = squares[point] = 0;
      field.captured = 0;
      let single = -1;
      for (const other of next[point]) {
        if (!color[other]) touch(point, other, 1);
        else touch(head[other], point, -1);
      }
      for (const other of next[point]) {
        if (color[other] === mine) join(head[point], head[other]);
        else if (color[other] && !free[head[other]]) {
          if (size[head[other]] === 1) single = other;
          field.captured += remove(head[other]);
        }
      }
      field.ko = field.captured === 1 && size[head[point]] === 1 && free[head[point]] === 1 ? single : -1;
    };

    function join(one, two) {
      if (one === two) return;
      if (size[one] < size[two]) [one, two] = [two, one];
      let stone = two;
      do { head[stone] = one; stone = link[stone]; } while (stone !== two);
      [link[one], link[two]] = [link[two], link[one]];
      size[one] += size[two];
      free[one] += free[two];
      sum[one] += sum[two];
      squares[one] += squares[two];
    }

    function remove(group) {
      const stones = size[group];
      let stone = group;
      do { color[stone] = 0; leave(stone); stone = link[stone]; } while (stone !== group);
      do {
        for (const other of next[stone]) if (color[other]) touch(head[other], stone, 1);
        stone = link[stone];
      } while (stone !== group);
      return stones;
    }

    // A move that takes stones or saves own stones near the last move, or -1
    field.urgent = (last, mine, random) => {
      if (last < 0) return -1;
      const own = color[last] && lastFree(head[last]);
      if (color[last] && own >= 0 && field.isAllowed(own, mine)) return own;                 // take what was just played
      for (const other of next[last]) {
        if (color[other] !== mine) continue;
        const only = lastFree(head[other]);
        if (only < 0) continue;
        // Take one of the attackers, or run away if that gives air
        for (const near of next[other]) if (color[near] === 3 - mine) { const target = lastFree(head[near]); if (target >= 0 && field.isAllowed(target, mine)) return target; }
        if (field.isAllowed(only, mine)) {
          let air = 0;
          for (const near of next[only]) air += !color[near] ? 1 : color[near] === mine && head[near] !== head[other] ? 1 : 0;
          if (air > 1 || (air && random() < .5)) return only;
        }
      }
      return -1;
    };

    field.anyMove = (mine, random) => {
      const { empties } = field;
      let place = Math.floor(random() * empties);
      for (let i = 0; i < empties; i++) {
        const point = empty[place];
        if (!field.isEye(point, mine) && field.isAllowed(point, mine)) return point;
        if (++place === empties) place = 0;
      }
      return -1;
    };

    // Plays to the end. With untilTaken it stops when a stone is taken, and gives the colour that did.
    // `played`, if there, gets 1 + the colour that was first on each point.
    field.finish = (mine, last, random, untilTaken, played) => {
      let passes = 0;
      for (let left = total * 3; left > 0 && passes < 2; left--) {
        let point = random() < .85 ? field.urgent(last, mine, random) : -1;
        if (point < 0) point = field.anyMove(mine, random);
        if (point < 0) passes++;
        else {
          passes = 0;
          field.put(point, mine);
          if (played && !played[point]) played[point] = mine;
          if (untilTaken && field.captured) return mine;
        }
        last = point;
        mine = 3 - mine;
      }
      return 0;
    };

    // At the end every empty point is an eye of somebody
    field.ownerOf = point => {
      if (color[point]) return color[point];
      let owner = 0;
      for (const other of next[point]) {
        if (!color[other]) continue;
        if (owner && owner !== color[other]) return 0;
        owner = color[other];
      }
      return owner;
    };
    return field;
  }

  // The points of all stones that seem dead
  function findDead(table) {
    const grid = gridFor(table.mode), cells = read(table.cells), base = makeField(grid), field = makeField(grid);
    const forBlack = new Int16Array(grid.count), times = grid.size > 13 ? 120 : 300;
    // The same board always gives the same answer
    let seed = markOfBoard(cells);
    const random = () => { seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x6D2B79F5 | 0; return ((seed ^ (seed >>> 14)) >>> 0) / 2 ** 32; };
    base.load(cells);
    for (let i = 0; i < times; i++) {
      field.copy(base);
      field.finish(1 + i % 2, -1, random);
      for (let point = 0; point < grid.count; point++) forBlack[point] += field.ownerOf(point) === BLACK ? 1 : field.ownerOf(point) === WHITE ? -1 : 0;
    }
    const dead = [], seen = new Set();
    for (let point = 0; point < grid.count; point++) {
      if (!cells[point] || seen.has(point)) continue;
      const { stones } = groupAt(grid, cells, point);
      const mean = stones.reduce((sum, stone) => { seen.add(stone); return sum + forBlack[stone]; }, 0) / stones.length / times;
      if ((cells[point] === BLACK ? -mean : mean) > .2) dead.push(...stones);
    }
    return dead;
  }

  return { VARIANTS, EMPTY, BLACK, WHITE, gridFor, newRound, allowedMoves, play, colorOf, read, groupAt, putStone, makeField, findDead };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
