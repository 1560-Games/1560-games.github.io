/*
  1560 Games Mini golf, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  holes.js: the holes of Mini golf, and the making of new ones. Nothing here touches the page.

  A hole is a small map. Every letter is one square:
    (space)  outside      .  grass       T  where you begin     C  the cup
    s  sand, slows down   w  water: back to where you were, and one stroke extra
    ^ > v <  a slope, or a moving belt: pushes the ball that way
    o  a round post
    7 9 1 3  grass with one corner cut off, as on the number keys: 7 is the top left corner, 3 the bottom right
    i  the way into a tunnel, u the way out. `out` says which way the ball leaves: [right, down]
  Next to the map:
    par      how many strokes a good round takes
    movers   what moves there. Places are in squares, and x = 0, y = 0 is the top left corner of the map.
      { kind: 'gate', x, y, length, travel, time }   a bar that slides left and right around x, `travel` to each side.
                                                     With upright: true it stands up, and slides up and down around y.
      { kind: 'blades', x, y, inner, outer, arms, time }   arms that turn around x, y, from `inner` to `outer` away from it
      time is the number of seconds for once there and back, or once around. Below zero turns the other way.

  To add a hole: draw a map here, and run tests/test-rules.js. That tells you if it can be played, and in how many strokes.
*/

const GARDEN = [
  { par: 2, map: [
    '....',
    '.C..',
    '....',
    '....',
    '.oo.',
    '....',
    '....',
    '....',
    '.T..',
    '....'] },
  { par: 2, map: [
    '7.....9',
    '.....C.',
    '.......',
    '...    ',
    '...    ',
    '...    ',
    '...    ',
    '.T.    ',
    '...    '] },
  { par: 2, map: [
    '7...9',
    '..C..',
    '.....',
    'sss..',
    'sss..',
    '.....',
    '..sss',
    '..sss',
    '.....',
    '..T..',
    '1...3'] },
  { par: 3, map: [
    '7.....9',
    '...C...',
    '.......',
    '..www..',
    '..www..',
    '..www..',
    '.......',
    '.......',
    '...T...',
    '1.....3'] },
  { par: 2, map: [
    '7...9',
    '..C..',
    '.....',
    '.....',
    'vvvvv',
    'vvvvv',
    'vvvvv',
    '.....',
    '.....',
    '..T..',
    '1...3'] },
  { par: 3, map: [
    '7......9',
    '........',
    '........',
    '...  ...',
    '...  ...',
    '...  ...',
    '...  ...',
    '.T.  .C.',
    '...  ...'] },
  { par: 3, out: [0, -1], map: [
    '7.....9',
    '.....C.',
    '.......',
    '.u.....',
    '       ',
    '7.....9',
    '..o.i..',
    '.......',
    '.......',
    '.T.....',
    '1.....3'] },
  { par: 4, map: [
    '7.......',
    '......C.',
    '..      ',
    '..      ',
    '.......9',
    '1.......',
    '      ..',
    '      ..',
    '7.......',
    '.T.....3'] },
  { par: 3, map: [
    '7.......9',
    '.........',
    '..wwwww..',
    '..w.C.w..',
    '..w...w..',
    '..w...w..',
    '.........',
    '....o....',
    '.o.....o.',
    '.........',
    '....T....',
    '1.......3'] }
];

const MACHINES = [
  { par: 2, movers: [{ kind: 'gate', x: 2.5, y: 4.5, length: 2, travel: 1.5, time: 3.6 }], map: [
    '7...9',
    '..C..',
    '.....',
    '.....',
    '.....',
    '.....',
    '.....',
    '.....',
    '..T..',
    '1...3'] },
  { par: 3, movers: [{ kind: 'blades', x: 3.5, y: 5, inner: 0, outer: 2.4, arms: 2, time: 5 }], map: [
    '7.....9',
    '...C...',
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '...T...',
    '1.....3'] },
  { par: 3, movers: [{ kind: 'gate', x: 2, y: 2.9, length: 1.5, travel: 1.2, time: 3 }], map: [
    '7..9',
    '.C..',
    '....',
    'w..w',
    'w..w',
    'w..w',
    'w..w',
    '....',
    '....',
    '..T.',
    '1..3'] },
  { par: 3, map: [
    '7....9',
    '....C.',
    '......',
    '>>>>>>',
    '>>>>>>',
    '......',
    '<<<<<<',
    '<<<<<<',
    '......',
    '..T...',
    '1....3'] },
  { par: 3, movers: [{ kind: 'gate', x: 1.5, y: 5.5, length: 1.5, travel: .75, time: 2.6 },
    { kind: 'gate', x: 5.5, y: 1.5, length: 1.5, travel: .75, time: 3.4, upright: true }], map: [
    '7.......9',
    '.......C.',
    '.........',
    '...      ',
    '...      ',
    '...      ',
    '...      ',
    '...      ',
    '.T.      ',
    '...      '] },
  { par: 3, out: [0, -1], movers: [{ kind: 'blades', x: 3.5, y: 6.5, inner: .9, outer: 1.9, arms: 3, time: 6 }], map: [
    '7.....9',
    '.C.....',
    '.......',
    '.....u.',
    '       ',
    '7.....9',
    '...i...',
    '.......',
    '.......',
    '.......',
    '...T...',
    '1.....3'] },
  { par: 3, movers: [{ kind: 'blades', x: 2, y: 6, inner: 0, outer: 1.35, arms: 2, time: 4 }, { kind: 'blades', x: 6, y: 6, inner: 0, outer: 1.35, arms: 2, time: -4 }], map: [
    '7......9',
    '........',
    '........',
    '1......3',
    ' ..  .. ',
    '7..  ..9',
    '...  ...',
    '...  ...',
    '...  ...',
    '.T.  .C.',
    '1.3  1.3'] },
  { par: 4, movers: [{ kind: 'gate', x: 5, y: 1, length: 1, travel: .5, time: 2.4, upright: true },
    { kind: 'gate', x: 4, y: 5, length: 1, travel: .5, time: 3, upright: true }], map: [
    '7.......',
    '......C.',
    '..      ',
    '..      ',
    '.......9',
    '1.......',
    '      ..',
    '      ..',
    '7.......',
    '.T.....3'] },
  { par: 3, movers: [{ kind: 'blades', x: 4.5, y: 4, inner: 1.3, outer: 2.6, arms: 3, time: 7 }], map: [
    '7.......9',
    '.........',
    '.........',
    '.........',
    '....C....',
    '.........',
    '.........',
    '..s...s..',
    '.........',
    '.o.....o.',
    '....T....',
    '1.......3'] }
];

/* ---------- Making a new hole ----------
   The hole is a way through blocks of 2 by 2 squares, with a square in between: 3 blocks wide and 4 high.
   Every bend and every straight piece can get something in the way, but one side always stays free. */

const BLOCKS_WIDE = 3, BLOCKS_HIGH = 4;

function makeHole(seed) {
  let step = 0;
  const dice = () => seededRandom(seed, step++), pick = list => list[Math.floor(dice() * list.length)];
  const way = makeWay(dice, pick), wide = BLOCKS_WIDE * 3 - 1, high = BLOCKS_HIGH * 3 - 1;
  const map = Array.from({ length: high }, () => Array(wide).fill(' '));
  const put = (x, y, letter) => { map[y][x] = letter; };

  // The blocks, and the squares between one block and the next
  way.forEach(([x, y], i) => {
    for (const right of [0, 1]) for (const down of [0, 1]) put(x * 3 + right, y * 3 + down, '.');
    const next = way[i + 1];
    if (!next) return;
    const [right, down] = [next[0] - x, next[1] - y];
    for (const side of [0, 1]) {
      if (right) put(Math.min(x, next[0]) * 3 + 2, y * 3 + side, '.');
      else put(x * 3 + side, Math.min(y, next[1]) * 3 + 2, '.');
    }
  });

  // In a bend the far corner is cut off, so that a ball can go round
  let bends = 0;
  for (let i = 1; i < way.length - 1; i++) {
    const [x, y] = way[i], ways = [way[i - 1], way[i + 1]].map(([x2, y2]) => [x2 - x, y2 - y]);
    if (ways[0][0] === -ways[1][0] && ways[0][1] === -ways[1][1]) continue;
    bends++;
    const goesRight = ways.some(([right]) => right === 1), goesDown = ways.some(([, down]) => down === 1);
    put(x * 3 + (goesRight ? 0 : 1), y * 3 + (goesDown ? 0 : 1), goesRight ? (goesDown ? '7' : '1') : (goesDown ? '9' : '3'));
  }

  // Something in the way, between the blocks
  const movers = [], things = ['nothing', 'sand', 'water', 'post', 'slope', 'gate', 'blades'];
  let extra = 0;
  for (let i = 0; i < way.length - 1; i++) {
    const thing = things.splice(Math.floor(dice() * things.length), 1)[0], [x, y] = way[i], [x2, y2] = way[i + 1], isLevel = y === y2;
    const left = isLevel ? Math.min(x, x2) * 3 + 2 : x * 3, top = isLevel ? y * 3 : Math.min(y, y2) * 3 + 2, side = dice() < .5 ? 0 : 1;
    const there = [[left, top], isLevel ? [left, top + 1] : [left + 1, top]];
    if (thing === 'sand') for (const [column, row] of there) put(column, row, 's');
    if (thing === 'water') { put(...there[side], 'w'); extra += .5; }
    if (thing === 'post') put(...there[side], 'o');
    // Sometimes against you, sometimes along with you
    if (thing === 'slope') { const isUp = dice() < .6 ? -1 : 1; for (const [column, row] of there) put(column, row, slopeTo((x2 - x) * isUp, (y2 - y) * isUp)); }
    if (thing === 'gate') { movers.push({ kind: 'gate', x: left + (isLevel ? .5 : 1), y: top + (isLevel ? 1 : .5), length: 1, travel: .5, time: 2.4 + dice() * 1.6, upright: isLevel }); extra += .5; }
    if (thing === 'blades') { movers.push({ kind: 'blades', x: left + (isLevel ? .5 : 1), y: top + (isLevel ? 1 : .5), inner: 0, outer: .62, arms: 2, time: (3 + dice() * 2) * (side ? 1 : -1) }); extra += .5; }
  }
  const [[startX, startY], [endX, endY]] = [way[0], way.at(-1)];
  put(startX * 3 + Math.floor(dice() * 2), startY * 3 + Math.floor(dice() * 2), 'T');
  put(endX * 3 + Math.floor(dice() * 2), endY * 3 + Math.floor(dice() * 2), 'C');
  // Without the empty rows and columns around it, the hole can be drawn larger
  const rows = map.map(row => row.join('')).filter(row => row.trim()), first = Math.min(...rows.map(row => row.search(/\S/)));
  const cutTop = map.findIndex(row => row.some(letter => letter !== ' '));
  for (const mover of movers) { mover.x -= first; mover.y -= cutTop; }
  return { par: Math.min(5, Math.max(2, Math.round(1 + bends * .75 + extra * .7 + way.length * .1))), movers, map: rows.map(row => row.slice(first).trimEnd()) };
}

const slopeTo = (right, down) => (right ? (right > 0 ? '>' : '<') : down > 0 ? 'v' : '^');

// A way through 4 to 7 blocks that never touches itself twice: [[x, y], ...]
function makeWay(dice, pick) {
  const length = 4 + Math.floor(dice() * 4);
  for (;;) {
    const way = [[Math.floor(dice() * BLOCKS_WIDE), BLOCKS_HIGH - 1]];
    while (way.length < length) {
      const [x, y] = way.at(-1);
      const next = [[x, y - 1], [x + 1, y], [x - 1, y], [x, y + 1]].filter(([x2, y2]) =>
        x2 >= 0 && x2 < BLOCKS_WIDE && y2 >= 0 && y2 < BLOCKS_HIGH && !way.some(([x3, y3]) => x3 === x2 && y3 === y2));
      if (!next.length) break;
      way.push(pick(next));
    }
    const bends = way.slice(2).filter(([x, y], i) => x - way[i][0] && y - way[i][1]).length;
    if (way.length === length && bends) return way;          // only straight ahead would be boring
  }
}
