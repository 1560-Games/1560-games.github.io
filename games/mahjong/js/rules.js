/*
  Mahjong, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: which tiles you may take, dealing a board that can be cleared, and the hints.
  logic-own-board.js uses RULES.

  The id of a board is   layout:kind:faces:order   for example  hill:pairs:ABBA...:12.40.3.7...
    kind   pairs   two free tiles with the same face
           hidden  the same, but you only see the faces of free tiles
           ten     two free tiles whose numbers are ten together
           paths   a flat board: two tiles with the same face, if a line with at most two corners can join them
    faces  a letter for every tile, see FACES
    order  one way to clear the board: tile 12 with 40, then 3 with 7. Every board is dealt along such a way.

  A state is { layout, kind, faces, order, gone }, where gone[tile] is true for tiles that are off the board.
  A move is [tile, tile].
*/

/* ---------- The faces ----------
   0 to 26: dots 1 to 9, sticks 1 to 9 and numbers 1 to 9. 27 to 30: arrows. 31 to 33: signs.
   34 to 37: flowers, and 38 to 41: seasons. There is only one of each flower and season, but any two flowers are a
   pair, and so are any two seasons. */

const FACES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnop';
const FLOWERS = 34, SEASONS = 38;
const groupOf = face => (face >= SEASONS ? SEASONS : face >= FLOWERS ? FLOWERS : face);
const numberOf = face => face % 9 + 1;                     // only for faces 0 to 26

const isPair = (kind, one, two) => (kind === 'ten' ? numberOf(one) + numberOf(two) === 10 : groupOf(one) === groupOf(two));

/* ---------- Which tiles can go? ---------- */

// Nothing on top, and nothing against the left or the right side
const isFree = ({ above, left, right }, gone, tile) =>
  above[tile].every(other => gone[other]) && (left[tile].every(other => gone[other]) || right[tile].every(other => gone[other]));

// The line between two tiles of a flat board, as a list of corners [x, y] in tiles, or null. It goes over empty places,
// also around the outside, and turns at most twice.
function pathBetween({ tiles, width, height }, gone, one, two) {
  const [from, to] = [tiles[one], tiles[two]].map(({ x, y }) => [x / 2, y / 2]);
  const isEmpty = (x, y) => x < 0 || y < 0 || x >= width || y >= height || gone[y * width + x] || (x === to[0] && y === to[1]);
  // Is the straight line from a to b open? Not counting the place a itself.
  const isOpen = ([ax, ay], [bx, by]) => {
    const [dx, dy] = [Math.sign(bx - ax), Math.sign(by - ay)];
    for (let [x, y] = [ax, ay]; x !== bx || y !== by;) { x += dx; y += dy; if (!isEmpty(x, y)) return false; }
    return true;
  };
  let best = null;
  const offer = corners => {
    if (!corners.every((corner, i) => i === 0 || isOpen(corners[i - 1], corner))) return;
    const length = corners.reduce((sum, [x, y], i) => sum + (i ? Math.abs(x - corners[i - 1][0]) + Math.abs(y - corners[i - 1][1]) : 0), 0);
    if (!best || length < best.length) best = { length, corners };
  };
  for (let x = -1; x <= width; x++) offer([from, [x, from[1]], [x, to[1]], to]);
  for (let y = -1; y <= height; y++) offer([from, [from[0], y], [to[0], y], to]);
  return best?.corners ?? null;
}

const canGo = ({ layout, kind, gone }, one, two) => (kind === 'paths' ? Boolean(pathBetween(layout, gone, one, two))
  : isFree(layout, gone, one) && isFree(layout, gone, two));

// All moves that are possible now
function movesOf(state) {
  const { layout, kind, faces, gone } = state;
  const here = layout.tiles.flatMap((_, tile) => (!gone[tile] && (kind === 'paths' || isFree(layout, gone, tile)) ? [tile] : []));
  return here.flatMap((one, place) => here.slice(place + 1)
    .filter(two => isPair(kind, faces[one], faces[two]) && (kind !== 'paths' || canGo(state, one, two))).map(two => [one, two]));
}

const takeAway = (state, [one, two]) => ({ ...state, gone: state.gone.with(one, true).with(two, true) });

const RULES = {
  start(id) {
    const [name, kind, letters = '', order = ''] = id.split(':'), layout = readLayout(name);
    const faces = [...letters].map(letter => FACES.indexOf(letter)), count = layout.tiles.length;
    const numbers = order.split('.').map(Number);
    if (faces.length !== count || faces.includes(-1) || new Set(numbers).size !== count) throw Error('This is no board: ' + id);
    const pairs = numbers.flatMap((tile, place) => (place % 2 ? [] : [[tile, numbers[place + 1]]]));
    return { layout, kind, faces, pairs, gone: Array(count).fill(false) };
  },

  apply(state, [one, two]) {
    const { kind, faces, gone } = state, count = faces.length;
    if (one === two || !(one >= 0 && one < count && two >= 0 && two < count) || gone[one] || gone[two]) return null;
    return isPair(kind, faces[one], faces[two]) && canGo(state, one, two) ? takeAway(state, [one, two]) : null;
  },

  isSolved: ({ gone }) => gone.every(Boolean),
  isStuck: state => !movesOf(state).length,
  count: ({ gone }) => gone.filter(isGone => !isGone).length,

  // The first move of a way to clear the board
  hint(state) {
    if (!knownHints.has(state)) {
      const move = findWay(state);
      knownHints.set(state, move ? { move, place: placeOf(state.layout, move[0]) } : null);
    }
    return knownHints.get(state);
  }
};
const knownHints = new WeakMap();      // forgets a state by itself when nobody uses it any more

/* ---------- Looking for a way to clear the board ---------- */

const MOST_TRIES = 4000;               // so that a hint never takes long. It then says that it found no way

// Tries moves one after the other, and goes back when it gets stuck. It prefers the order in which the board was dealt,
// so from the start it finds a way at once. Returns the first move, or null.
function findWay(state) {
  const { kind, faces, pairs } = state, turn = [];
  pairs.forEach(([one, two], number) => { turn[one] = turn[two] = number; });
  const deadEnds = new Set();
  let tries = 0;

  // The moves that are worth a try, best first
  const choose = now => {
    const moves = movesOf(now);
    if (kind !== 'ten') {
      // Are all tiles with this face free, and are there two or can they go in any order? Then taking them never hurts.
      const left = {}, free = {};
      faces.forEach((face, tile) => { if (!now.gone[tile]) left[groupOf(face)] = (left[groupOf(face)] ?? 0) + 1; });
      for (const move of moves) free[groupOf(faces[move[0]])] = (free[groupOf(faces[move[0]])] ?? 0) + 1;
      const safe = moves.find(([one]) => {
        const count = left[groupOf(faces[one])];
        return count === 2 || (kind !== 'paths' && free[groupOf(faces[one])] === count * (count - 1) / 2);
      });
      if (safe) return [safe];
    }
    const worth = ([one, two]) => Math.max(turn[one], turn[two]) + (turn[one] === turn[two] ? 0 : .5);
    return moves.sort((a, b) => worth(a) - worth(b));
  };
  const search = now => {
    if (RULES.isSolved(now)) return true;
    const name = now.gone.map(Number).join('');
    if (deadEnds.has(name) || ++tries > MOST_TRIES) return false;
    if (choose(now).some(move => search(takeAway(now, move)))) return true;
    deadEnds.add(name);
    return false;
  };
  return choose(state).find(move => search(takeAway(state, move))) ?? null;
}

/* ---------- Dealing ---------- */

// A list of pairs of faces, `count` of them
function dealFaces(kind, count, random) {
  const shuffle = list => {
    for (let last = list.length - 1; last > 0; last--) {
      const other = random(last + 1);
      [list[last], list[other]] = [list[other], list[last]];
    }
    return list;
  };
  if (kind === 'ten') {
    return Array.from({ length: count }, () => { const number = random(9); return [random(3) * 9 + number, random(3) * 9 + 8 - number]; });
  }
  // A whole set has four of every face up to 33, and the flowers and seasons once. Smaller boards leave out some faces.
  const flowers = shuffle([0, 1, 2, 3]), seasons = shuffle([0, 1, 2, 3]);
  const sets = shuffle([...Array(34).keys()].map(face => [[face, face], [face, face]])
    .concat([[[FLOWERS + flowers[0], FLOWERS + flowers[1]], [FLOWERS + flowers[2], FLOWERS + flowers[3]]]],
      [[[SEASONS + seasons[0], SEASONS + seasons[1]], [SEASONS + seasons[2], SEASONS + seasons[3]]]]));
  return shuffle(sets.flat().slice(0, count));
}

// Clears a board without faces, two free tiles at a time, and gives every two tiles that go together a pair of faces.
// So there is always a way to clear it: the way we did it.
function dealBoard(name, kind, random) {
  const layout = readLayout(name), count = layout.tiles.length;
  for (;;) {
    const pairs = dealFaces(kind, count / 2, random), faces = Array(count).fill(0), order = [];
    let state = { layout, kind, faces, gone: Array(count).fill(false) };
    while (order.length < count) {
      const here = layout.tiles.flatMap((_, tile) => (!state.gone[tile] && (kind === 'paths' || isFree(layout, state.gone, tile)) ? [tile] : []));
      let move = null;
      for (let tries = 0; tries < 200 && here.length > 1 && !move; tries++) {
        const one = here[random(here.length)], two = here[random(here.length)];
        if (one !== two && canGo(state, one, two)) move = [one, two];
      }
      if (!move) break;                                    // for example two tiles on top of each other: deal again
      const pair = pairs[order.length / 2];
      [faces[move[0]], faces[move[1]]] = random(2) ? pair : [pair[1], pair[0]];
      order.push(...move);
      state = takeAway(state, move);
    }
    if (order.length === count) return `${name}:${kind}:${faces.map(face => FACES[face]).join('')}:${order.join('.')}`;
  }
}
