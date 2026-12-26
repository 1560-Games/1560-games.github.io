/*
  1560 Games Gable Cat, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  makers.js: makes pieces of street by itself, and puts them together to whole streets.

  A maker is a building block with a few numbers to turn, such as "two gaps, with a roof in between". Every choice of
  numbers gives another piece. The name of such a piece tells everything about it: gaps-3-2-4 is the maker `gaps` with a
  gap of 3, a roof of 2 and a gap of 4. So a saved game only has to remember the name.

  Every piece begins and ends on a flat roof at the same height, so any row of pieces fits together. And because
  tests/test-rules.js finds a way through every piece on its own, there is always a way through the whole street.
*/

/* ---------- Tools to build with ----------
   A piece is a list of columns from left to right. The number is how high the house is there: 0 is the usual roof, 1 is one
   square higher, -1 one lower, and null is a gap. On top of that come things: [letter, column, how high]. Something
   that stands on the usual roof has height 1. The letters are explained in pieces.js. */

const roof = (wide, high = 0) => Array(wide).fill(high);
const gap = wide => Array(wide).fill(null);
const row = (letter, from, wide, high) => Array.from({ length: wide }, (_, i) => [letter, from + i, high]);
const repeat = (times, make) => Array.from({ length: times }, (_, i) => make(i)).flat();
const EDGE = 4;                    // how much flat roof there is at both ends of most pieces

/* ---------- The makers ----------
   options   the values that every number can have
   rank      how hard it is, from 1 to 5
   when      leaves out combinations that do not work or look the same
   noRun     true, or for which numbers: not for a cat that cannot stop. The test checks all others in On the run too
   make      gives [columns, things] */
const MAKERS = {
  gaps: {
    options: [[2, 3, 4], [2, 3, 4], [2, 3, 4]],
    rank: (a, middle, b) => Math.max(a, b) - 1 + (middle === 2 && a + b > 6),
    make: (a, middle, b) => [[...roof(EDGE), ...gap(a), ...roof(middle), ...gap(b), ...roof(EDGE)],
      [...row('o', EDGE, a, 3), ...row('o', EDGE + a + middle, b, 3)]]
  },
  stairs: {
    options: [[1, 2], [1, 2, 3], [2, 3]],
    rank: (high, count) => (high === 2 && count > 1 ? 2 : 1),
    make: (high, count, wide) => {
      const up = repeat(count, i => roof(wide, (i + 1) * high));
      return [[...roof(3), ...up, ...roof(1, count * high), ...up.toReversed(), ...roof(3)], row('o', 2 + up.length, 3, count * high + 2)];
    }
  },
  levels: {
    options: [[-2, -1, 1, 2], [-2, -1, 1, 2], [2, 3]],
    rank: (first, second, far) => (far === 3 || Math.abs(first - second) > 2 ? 3 : 2),
    when: (first, second, far) => second - first <= (far === 3 ? 1 : 2) && !(far === 3 && (first > 1 || second < -1)),
    make: (first, second, far) => [[...roof(EDGE), ...gap(far), ...roof(3, first), ...gap(far), ...roof(3, second), ...gap(far), ...roof(EDGE)],
      [...row('o', EDGE + far, 3, first + 2), ...row('o', EDGE + 2 * far + 3, 3, second + 2)]]
  },
  lines: {
    options: [[2, 3], [2, 3, 4], [2, 3], [0, 1, 2]],
    rank: (count, wide, far, high) => 2 + (wide === 2) + (far === 3 && high === 2),
    make: (count, wide, far, high) => [[...roof(EDGE), ...gap(count * (wide + far) + far), ...roof(EDGE)],
      repeat(count, i => { const from = EDGE + far + i * (wide + far), up = i % 2 ? 0 : high; return [...row('=', from, wide, up), ...row('o', from, wide, up + 2)]; })]
  },
  attic: {
    options: [[2, 3], [3, 4], [0, 1, 2]],
    rank: (count, wide, below) => [2, 3, 3][below],
    make: (count, wide, below) => [roof(EDGE * 2 + count * (wide + 2)),
      repeat(count, i => {
        const from = EDGE + 1 + i * (wide + 2);
        return [...row('=', from, wide, 2), ...row('o', from, wide, 4), ...(below !== 1 || !i ? [['pdC'[below], from + wide, 1]] : [])];
      })]
  },
  fence: {
    options: [[1, 2, 3], [2, 3, 5]],
    rank: () => 1,
    when: (count, apart) => count > 1 || apart === 2,
    make: (count, apart) => [roof(EDGE * 2 + 1 + count * (apart + 1)),
      repeat(count, i => [['c', EDGE + 1 + i * (apart + 1), 1], ['o', EDGE + 1 + i * (apart + 1), 3]])]
  },
  steams: {
    options: [[1, 2, 3], [2, 3, 4], [0, 1]],
    rank: (count, apart, holes) => Math.max(2, count + (apart === 2) + holes) + (count > 2 && (apart === 2 || holes)),
    when: (count, apart, holes) => (count > 1 || apart === 3) && !(holes && apart < 4),
    noRun: true,
    make: (count, apart, holes) => {
      const columns = [...roof(EDGE + 1), ...repeat(count, () => [...roof(1), ...(holes ? [0, null, null, 0] : roof(apart))]), ...roof(EDGE)];
      return [columns, repeat(count, i => [['C', EDGE + 1 + i * (apart + 1), 1], ['o', EDGE + 1 + i * (apart + 1), 4]])];
    }
  },
  pigeons: {
    options: [[1, 2, 3], [4, 6], [0, 3]],
    rank: (count, apart, hole) => Math.min(3, count + (hole > 0)),
    when: (count, apart) => count > 1 || apart === 4,
    make: (count, apart, hole) => [[...roof(EDGE), ...gap(hole), ...roof(3 + count * apart)],
      [...row('o', EDGE, hole, 3), ...repeat(count, i => [['p', EDGE + hole + 3 + i * apart, 1], ['o', EDGE + hole + 3 + i * apart, 4]])]]
  },
  gulls: {
    options: [[0, 2, 3], [1, 2], [6, 8]],
    rank: (hole, count) => 1 + count + (hole === 3),
    when: (hole, count, apart) => count > 1 || apart === 6,
    make: (hole, count, apart) => [[...roof(EDGE), ...gap(hole), ...roof(4 + count * apart)],
      [...row('o', EDGE, hole, 3), ...repeat(count, i => [['g', EDGE + hole + 4 + i * apart, 2], ...row('o', EDGE + hole + 3 + i * apart, 3, 4)])]]
  },
  dogs: {
    options: [[12, 15, 18], [0, 1, 2]],
    rank: (long, help) => (help === 1 ? 3 : help === 2 && long === 12 ? 5 : 4),
    make: (long, help) => [roof(long + EDGE),
      [['d', long - 2, 1], ...(help === 1 ? [...row('=', 5, long - 9, 2), ...row('o', 5, long - 9, 4)] : [['o', 6, 3], ['o', long - 4, 3]]), ...(help === 2 ? [['c', 4, 1], ['c', long, 1]] : [])]]
  },
  pits: {
    options: [[1, 2], [5, 7, 9], [0, 1, 2]],
    rank: (deep, wide, inside) => 1 + inside,
    noRun: (deep, wide, inside) => inside === 2,
    make: (deep, wide, inside) => [[...roof(EDGE), ...roof(wide, -deep), ...roof(EDGE)],
      [...row('o', EDGE + 1, wide - 2, inside ? 3 - deep : 1 - deep), ...(inside ? [['.pC'[inside], EDGE + Math.floor(wide / 2), 1 - deep]] : [])]]
  },
  boards: {
    options: [[2, 3, 4], [1, 2, 3], [2, 3]],
    rank: (count, wide, far) => (wide === 1 || (far === 3 && wide === 2) ? 4 : 3) + (wide === 1 && far === 3 && count > 2),
    make: (count, wide, far) => [[...roof(EDGE), ...gap(count * (wide + far) + far), ...roof(EDGE)],
      repeat(count, i => [...row('b', EDGE + far + i * (wide + far), wide, 0), ['o', EDGE + far + i * (wide + far), 3]])]
  },
  posts: {
    options: [[2, 3, 4], [1, 2], [2, 3]],
    rank: (count, wide, far) => (wide === 1 && far === 3 ? 4 : 3) + (wide === 1 && far === 3 && count > 2),
    make: (count, wide, far) => [[...roof(EDGE), ...repeat(count, () => [...gap(far), ...roof(wide)]), ...gap(far), ...roof(EDGE)],
      repeat(count, i => [['o', EDGE + far + i * (wide + far), 3]])]
  },
  awnings: {
    options: [[3, 4, 5], [3, 5], [0, 1]],
    rank: high => (high === 5 ? 3 : 2),
    make: (high, wide, back) => [[...roof(EDGE), ...gap(3 - back), 0, 0, ...roof(wide, high), ...(back ? gap(2) : []), ...roof(EDGE)],
      [['^', EDGE + 3 - back, 0], ['^', EDGE + 4 - back, 0], ...row('o', EDGE + 5 - back, wide, high + 2)]]
  },
  flights: {
    options: [[3, 4, 5], [0, 1, 2, 3]],
    rank: far => (far === 5 ? 4 : 3),
    make: (far, high) => [[...roof(EDGE), ...gap(4 + far), ...roof(3, high), ...roof(EDGE)],
      [['^', EDGE + 2, 0], ['^', EDGE + 3, 0], ...row('o', EDGE + 3, 3, 5), ['o', EDGE + 5 + far, high + 2]]]
  },
  hoists: {
    options: [[1, 2], [9, 10, 11], [3, 5]],
    rank: (count, wide) => 2 + count + (count > 1 && wide > 9),
    when: (count, wide, middle) => (count > 1 ? wide < 11 : middle === 3),
    noRun: true,
    make: (count, wide, middle) => [[...roof(EDGE), ...repeat(count, i => [...(i ? roof(middle) : []), ...gap(wide)]), ...roof(EDGE)],
      repeat(count, i => { const from = EDGE + Math.floor(wide / 2) + i * (wide + middle); return [['M', from, 0], ...row('o', from - 1, 3, 3)]; })]
  },
  lifts: {
    options: [[3, 4, 5], [3, 5], [0, 1]],
    rank: () => 3,
    noRun: true,
    make: (high, wide, bird) => [[...roof(EDGE), ...gap(5), ...roof(wide, high), ...roof(EDGE + 2)],
      [['m', EDGE + 2, 3], ['o', EDGE + 2, 5], ...row('o', EDGE + 5, wide, high + 2), ...(bird ? [['p', EDGE + 8 + wide, 1]] : [])]]
  },
  towers: {
    options: [[4, 6], [3, 5], [0, 1]],
    rank: high => (high === 6 ? 4 : 3),
    noRun: high => high === 6,
    make: (high, wide, inTurn) => [[...roof(EDGE + 6), ...roof(wide, high), ...roof(EDGE + 1)],
      [...repeat(high / 2 - 1, i => { const from = EDGE + ((high / 2 - i) % 2 && inTurn ? 0 : 3); return [...row('=', from, 2, 2 + i * 2), ['o', from, 4 + i * 2]]; }), ...row('o', EDGE + 6, wide, high + 2)]]
  }
};

/* ---------- From a name to a piece ---------- */

// All combinations of the options: [[2, 3], [0, 1]] gives [2, 0], [2, 1], [3, 0], [3, 1]
const combine = options => options.reduce((rows, values) => rows.flatMap(before => values.map(value => [...before, value])), [[]]);

// Every piece there is, typed or made: its name -> { kind, rank, noRun, rows }. The rows of a made piece are only built when
// they are needed. The kind is the maker. The typed pieces of one rank are a kind together.
const ALL_PIECES = {};
for (const [name, piece] of Object.entries(PIECES)) ALL_PIECES[name] = { kind: 'typed' + piece.rank, ...piece };
for (const [kind, { options, rank, when, noRun, make }] of Object.entries(MAKERS)) {
  for (const numbers of combine(options)) {
    if (when && !when(...numbers)) continue;
    // A minus sign would look like the line between two numbers, so -2 becomes m2
    const name = [kind, ...numbers].join('-').replaceAll('--', '-m');
    ALL_PIECES[name] = { kind, rank: rank(...numbers), noRun: typeof noRun === 'function' ? noRun(...numbers) : Boolean(noRun), get rows() { return drawRows(...make(...numbers)); } };
  }
}

// Turns columns and things into the lines of letters that rules.js reads
function drawRows(columns, things) {
  const highest = Math.max(1, ...columns, ...things.map(([, , high]) => high)), lowest = Math.min(0, ...columns);
  const rows = Array.from({ length: highest - lowest + 1 }, (_, y) => columns.map(high => (high !== null && high >= highest - y ? '#' : '.')));
  for (const [letter, column, high] of things) rows[highest - high][column] = letter;
  return rows.map(letters => letters.join(''));
}

/* ---------- Picking pieces ---------- */

// The pieces with a rank in between, in groups by kind. First pick a kind and then one of its pieces, or the maker with the
// most combinations would be everywhere.
function kindsBetween(lowest, highest, isRun) {
  const kinds = {};
  for (const [name, { kind, rank, noRun }] of Object.entries(ALL_PIECES)) {
    if (rank && rank >= lowest && rank <= highest && !(isRun && noRun)) (kinds[kind] ??= []).push(name);
  }
  return kinds;
}
const pickFrom = (dice, list) => list[Math.floor(dice() * list.length)];

/* ---------- A street with a number ----------
   The same number always gives the same street, on every phone. So nothing has to be kept but the number.
   Careful: a change to the makers, the ranks or this function changes all these streets. */

const EASIEST = 5;                 // every so many streets the highest rank goes up by one, until it is 5
// The highest rank in a street. After the climb it goes up and down, so there is a calm street now and then.
const rankOfStreet = number => (number <= EASIEST * 4 ? Math.ceil(number / EASIEST) : [5, 3, 4, 5, 4][number % 5]);

function makeStreet(number) {
  let step = 0;
  const dice = () => seededRandom(number, 5000 + step++), highest = rankOfStreet(number);
  const look = pickFrom(dice, ['morning', 'noon', 'evening', 'snow', 'night']);
  // Every street has a few favourites. That gives it a character of its own.
  const all = kindsBetween(Math.max(1, highest - 2), highest), favourites = [];
  while (favourites.length < 4) { const kind = pickFrom(dice, Object.keys(all)); if (!favourites.includes(kind)) favourites.push(kind); }
  const pieces = [], count = Math.min(12, 6 + Math.floor(number / 6));
  while (pieces.length < count) {
    // Calm at the start, and the hardest at three quarters
    const isPeak = pieces.length === Math.floor(count * .75), top = Math.max(1, highest - (pieces.length < 2 ? 2 : isPeak ? 0 : dice() < .5 ? 1 : 0));
    const before = pieces.slice(-2).map(name => ALL_PIECES[name].kind);
    // Not a kind that was just there, and never the same piece twice. If nothing is left, an easier one is fine too.
    for (let lowest = isPeak ? top : Math.max(1, top - 1); ; lowest--) {
      const fits = Object.entries(kindsBetween(lowest, top)).map(([kind, names]) => ({ kind, names: names.filter(name => !pieces.includes(name)) }))
        .filter(({ kind, names }) => names.length && !before.includes(kind));
      if (!fits.length) continue;
      const known = fits.filter(({ kind }) => favourites.includes(kind));
      pieces.push(pickFrom(dice, pickFrom(dice, known.length && dice() < .6 ? known : fits).names));
      break;
    }
  }
  return { look, pieces };
}
