/*
  Corner to Corner, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the pieces and the rules, and those of all variants.

  The squares are numbered from left to right and from top to bottom, from 0. A move is a short text with three
  numbers, such as "20.3.45": piece 20, turned the way of form 3, with the top left of its box on square 45.
  A colour that cannot move any more is skipped, so there is always something to do.

  Everything sits inside one function, because the computer player runs in a separate "worker" that
  needs its own copy, see board-match.js.
*/

function makeRules() {
  // colours: how many sets of pieces there are. With fewer players, a player has more than one colour
  // starts:  the squares where a colour may begin. Without it every square is fine
  // largest: the size of the biggest pieces
  // stones:  pairs of squares that nobody can use, put there by chance
  const VARIANTS = {
    classic:  { size: 20, colours: 4, starts: [[0, 0], [19, 0], [19, 19], [0, 19]] },
    duel:     { size: 14, colours: 2, starts: [[4, 4], [9, 9]] },
    small:    { size: 9, colours: 2, starts: [[2, 2], [6, 6]], largest: 4 },
    stones:   { size: 14, colours: 2, starts: [[4, 4], [9, 9]], stones: 5 },
    anywhere: { size: 14, colours: 2 },
    partners: { size: 20, colours: 4, starts: [[0, 0], [19, 0], [19, 19], [0, 19]], partners: true }
  };
  const STONE = 5;           // in cells: 0 is empty, 1 to 4 are the colours
  const ALL_PLACED = 15, SINGLE_LAST = 5;                 // extra points

  /* ---------- The pieces: all shapes of one to five squares ---------- */

  const DRAWINGS = [
    'X', 'XX', 'XXX', 'XX/X.', 'XXXX', 'XX/XX', 'XXX/X..', 'XXX/.X.', 'XX./.XX',
    'XXXXX', 'XXXX/X...', 'XXXX/.X..', 'XXX/XX.', 'XXX/X.X', 'XXX./..XX', 'XXX/X../X..', 'XXX/.X./.X.', 'XX./.XX/.X.', 'XX./.XX/..X', 'XX./.X./.XX', '.X./XXX/.X.'
  ];

  const boxOf = squares => {
    const left = Math.min(...squares.map(([x]) => x)), top = Math.min(...squares.map(([, y]) => y));
    return squares.map(([x, y]) => [x - left, y - top]).sort(([x1, y1], [x2, y2]) => y1 - y2 || x1 - x2);
  };

  // Every piece with its different forms. Turning a quarter goes from form 0 to 1 to 2 to 3, and 4 to 7 are the mirror images.
  // same[k] is the first form that looks exactly like form k.
  const PIECES = DRAWINGS.map(drawing => {
    let squares = drawing.split('/').flatMap((row, y) => [...row].flatMap((sign, x) => (sign === 'X' ? [[x, y]] : [])));
    const forms = [];
    for (let k = 0; k < 8; k++) {
      if (k === 4) squares = squares.map(([x, y]) => [-x, y]);
      forms.push(boxOf(squares));
      squares = squares.map(([x, y]) => [-y, x]);
    }
    const texts = forms.map(String);
    return { size: forms[0].length, forms, same: texts.map(text => texts.indexOf(text)) };
  });

  const isUsable = (mode, piece) => PIECES[piece].size <= (VARIANTS[mode].largest ?? 5);
  const piecesOf = mode => PIECES.map((_, piece) => piece).filter(piece => isUsable(mode, piece));
  const isUsed = (used, piece) => Boolean(used >> piece & 1);

  /* ---------- A round ----------
     cells:    the board as text, one digit per square
     colour:   the colour whose turn it is, from 0. turn is the player who has it
     used:     used[colour] has a bit for every piece that is on the board
     out:      out[colour] is true when that colour cannot move any more
     placed:   squares on the board per colour, and `single`: was the piece of one square the last one?
     shared:   with three players, the player who may use the fourth colour now
     score:    the points of each player */

  function newRound({ mode, players, starter }, random) {
    const { size, colours, stones = 0 } = VARIANTS[mode], cells = Array(size * size).fill(0);
    const isStart = square => startsOf(mode).includes(square);
    for (let left = stones; left > 0;) {
      const square = Math.floor(random() * cells.length), across = cells.length - 1 - square;
      if (cells[square] || square === across || isStart(square) || isStart(across)) continue;
      cells[square] = cells[across] = STONE;
      left--;
    }
    const list = value => Array(colours).fill(value);
    return {
      mode, players, starter, cells: cells.join(''), turn: starter, colour: 0, used: list(0), out: list(false), placed: list(0), single: list(false),
      shared: starter, score: Array(players).fill(0), last: null, over: null
    };
  }

  const startsOf = mode => (VARIANTS[mode].starts ?? []).map(([x, y]) => y * VARIANTS[mode].size + x);

  function ownerOf({ players, starter, shared }, colour) {
    if (players === 3 && colour === 3) return shared;
    return (colour + starter) % players;
  }
  // The colours that count for a player. With three players the fourth colour counts for nobody
  const coloursOf = (table, player) => table.out.map((_, colour) => colour).filter(colour => !(table.players === 3 && colour === 3) && ownerOf(table, colour) === player);

  const areTogether = ({ mode }, one, other) => Boolean(VARIANTS[mode].partners) && one % 2 === other % 2;

  /* ---------- Where can a colour go? ---------- */

  const read = cells => Uint8Array.from(cells, Number);

  // open[square]: 1 when the colour may lie there, 2 when it also touches a corner of that colour
  function openSquares(mode, cells, colour, isFirst) {
    const { size, starts } = VARIANTS[mode], open = new Uint8Array(cells.length), mine = colour + 1;
    for (let y = 0, square = 0; y < size; y++) {
      for (let x = 0; x < size; x++, square++) {
        if (cells[square]) continue;
        const left = x > 0, right = x < size - 1, up = y > 0, down = y < size - 1;
        if (isFirst) { open[square] = !starts || starts.some(([sx, sy]) => sx === x && sy === y) ? 2 : 1; continue; }
        if ((left && cells[square - 1] === mine) || (right && cells[square + 1] === mine) || (up && cells[square - size] === mine) || (down && cells[square + size] === mine)) continue;
        open[square] = (up && ((left && cells[square - size - 1] === mine) || (right && cells[square - size + 1] === mine))) ||
          (down && ((left && cells[square + size - 1] === mine) || (right && cells[square + size + 1] === mine))) ? 2 : 1;
      }
    }
    return open;
  }

  // Calls found(piece, form, x, y) for every place where a piece of this colour fits. Stops when found gives true.
  function eachPlace(mode, cells, colour, used, found) {
    const { size } = VARIANTS[mode], isFirst = !used, open = openSquares(mode, cells, colour, isFirst), seen = new Set();
    for (let corner = 0; corner < open.length; corner++) {
      if (open[corner] !== 2) continue;
      const cx = corner % size, cy = (corner - cx) / size;
      for (let piece = PIECES.length - 1; piece >= 0; piece--) {
        if (isUsed(used, piece) || !isUsable(mode, piece)) continue;
        const { forms, same } = PIECES[piece];
        for (let form = 0; form < 8; form++) {
          if (same[form] !== form) continue;
          const squares = forms[form];
          // Every square of the piece can be the one that lies on the corner
          for (const [ox, oy] of squares) {
            const left = cx - ox, top = cy - oy;
            if (left < 0 || top < 0) continue;
            let fits = true;
            for (const [x, y] of squares) if (left + x >= size || top + y >= size || !open[(top + y) * size + left + x]) { fits = false; break; }
            if (!fits) continue;
            const key = ((top * size + left) * 21 + piece) * 8 + form;
            if (seen.has(key)) continue;
            seen.add(key);
            if (found(piece, form, left, top)) return;
          }
        }
      }
    }
  }

  function canMove(table, colour) {
    let any = false;
    eachPlace(table.mode, read(table.cells), colour, table.used[colour], () => (any = true));
    return any;
  }

  // The list is long and asked for a few times per turn, so we remember the last one
  let remembered = { key: null };
  function allowedMoves(table) {
    const { mode, cells, colour, used } = table, key = [mode, cells, colour, used[colour]].join('/'), { size } = VARIANTS[mode];
    if (remembered.key === key) return remembered.moves;
    const moves = [];
    eachPlace(mode, read(cells), colour, used[colour], (piece, form, x, y) => { moves.push(`${piece}.${form}.${y * size + x}`); });
    remembered = { key, moves };
    return moves;
  }

  const parse = move => { const [piece, form, at] = move.split('.').map(Number); return { piece, form, at }; };

  function squaresOf(mode, { piece, form, at }) {
    const { size } = VARIANTS[mode];
    return PIECES[piece].forms[form].map(([x, y]) => at + y * size + x);
  }

  /* ---------- Moves ---------- */

  // Only the board and the pieces, not whose turn it is. The computer player uses this too
  function putPiece(table, move) {
    const { mode, colour } = table, parsed = parse(move), cells = [...table.cells], squares = squaresOf(mode, parsed);
    for (const square of squares) cells[square] = colour + 1;
    table.cells = cells.join('');
    table.used[colour] |= 1 << parsed.piece;
    table.placed[colour] += squares.length;
    table.single[colour] = parsed.piece === 0;
    table.last = { colour, squares };
  }

  function play(table, move) {
    putPiece(table, move);
    table.score = table.score.map((_, player) => scoreOf(table, player));
    if (table.players === 3 && table.colour === 3) table.shared = (table.shared + 1) % 3;
    const { colours } = VARIANTS[table.mode];
    for (let step = 1; step <= colours; step++) {
      const colour = (table.colour + step) % colours;
      if (table.out[colour]) continue;
      if (!canMove(table, colour)) { table.out[colour] = true; continue; }
      table.colour = colour;
      table.turn = ownerOf(table, colour);
      return;
    }
    finish(table);
  }

  const hasAll = ({ mode, used }, colour) => piecesOf(mode).every(piece => isUsed(used[colour], piece));

  // A point per square, and extra when all pieces of a colour are on the board
  function scoreOf(table, player) {
    return coloursOf(table, player).reduce((sum, colour) =>
      sum + table.placed[colour] + (hasAll(table, colour) ? ALL_PLACED + (table.single[colour] ? SINGLE_LAST : 0) : 0), 0);
  }

  function finish(table) {
    const { score } = table, sides = score.map((_, player) => score.reduce((sum, points, other) => sum + (other === player || areTogether(table, player, other) ? points : 0), 0));
    const best = Math.max(...sides), leader = sides.indexOf(best);
    const isTie = sides.some((points, player) => points === best && player !== leader && !areTogether(table, player, leader));
    table.over = { winner: isTie ? -1 : leader, reason: 'full' };
  }

  return { VARIANTS, STONE, PIECES, newRound, allowedMoves, play, areTogether, startsOf, ownerOf, coloursOf, openSquares, eachPlace, read, parse, squaresOf, putPiece, piecesOf, isUsed, hasAll, scoreOf };
}

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules };
