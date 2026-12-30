/*
  1560 Games Pike and Powder, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the pieces and what they cost, the maps, and the rules of a battle.

  A battle is a "position". Its squares are numbered 0, 1, 2... from the top left, row by row.
  Player 0 starts at the bottom, player 1 at the top. Every piece also has a number, and lists such as
  position.type and position.cell tell something about each piece. That is faster than objects, and the
  computer player needs that.

  Everything is inside makeRules(), so that computer.js can also run it beside the page, in a worker.
*/

function makeRules() {

  /* ---------- The pieces ----------
     Every kind has a letter, which is also used in saved games and army codes. Never change a letter.
       rank:  the strength in a fight. Kegs and flags have none.
       cost:  points in the army
       most:  how many you may bring, in a quick and in a full battle
       fixed: cannot move */
  const PIECES = {
    C: { name: 'commander',  rank: 10, cost: 10, most: { quick: 1, full: 1 } },
    G: { name: 'general',    rank: 9,  cost: 9,  most: { quick: 1, full: 2 } },
    O: { name: 'colonel',    rank: 8,  cost: 8,  most: { quick: 2, full: 3 } },
    M: { name: 'major',      rank: 7,  cost: 7,  most: { quick: 2, full: 4 } },
    P: { name: 'captain',    rank: 6,  cost: 6,  most: { quick: 2, full: 6 } },
    L: { name: 'lieutenant', rank: 5,  cost: 5,  most: { quick: 3, full: 6 } },
    S: { name: 'sergeant',   rank: 4,  cost: 4,  most: { quick: 3, full: 6 } },
    E: { name: 'sapper',     rank: 3,  cost: 4,  most: { quick: 3, full: 6 } },
    T: { name: 'scout',      rank: 2,  cost: 2,  most: { quick: 4, full: 10 } },
    Y: { name: 'spy',        rank: 1,  cost: 3,  most: { quick: 1, full: 2 } },
    K: { name: 'keg',        rank: 0,  cost: 4,  most: { quick: 3, full: 6 }, fixed: true },
    F: { name: 'flag',       rank: 0,  cost: 0,  most: { quick: 1, full: 1 }, fixed: true },
    N: { name: 'cannon',     rank: 3,  cost: 7,  most: { quick: 1, full: 1 }, special: true },
    U: { name: 'surgeon',    rank: 2,  cost: 5,  most: { quick: 1, full: 1 }, special: true },
    W: { name: 'lookout',    rank: 1,  cost: 4,  most: { quick: 1, full: 1 }, special: true },
    D: { name: 'drummer',    rank: 2,  cost: 5,  most: { quick: 1, full: 1 }, special: true },
    B: { name: 'bridger',    rank: 4,  cost: 6,  most: { quick: 1, full: 1 }, special: true },
    X: { name: 'falseFlag',  rank: 0,  cost: 1,  most: { quick: 1, full: 1 }, special: true, fixed: true }
  };
  const LETTERS = Object.keys(PIECES);
  const CANNON_STRENGTH = 6;       // beats this rank and everything below it
  const SURGEON_LIMIT = 6;         // brings back pieces up to this rank

  /* ---------- The two sizes ----------
     moving: an army needs at least this many pieces that can move
     rows:   the rows where each army sets up */
  const SIZES = {
    quick: { points: 50, pieces: 12, moving: 4, specials: 2, rows: 2, columns: 8 },
    full:  { points: 160, pieces: 36, moving: 12, specials: 4, rows: 4, columns: 9 }
  };

  /* ---------- The maps ----------
     Only the rows between the armies, because an army never sets up on water, wood or a hill.
       .  open     ~  water: nobody can enter, except the bridge builder
       t  wood: a scout must stop here     ^  hill: whoever is attacked here has one rank more
     Turned upside down a map must look the same, otherwise it is not fair. The tests check that.
     hex: true makes the squares hexagons. Then every second row is half a square to the right. */
  const MAPS = {
    ponds:     { quick: ['........', '.~.~~.~.', '.~.~~.~.', '........'], full: ['.~..~..~.', '.~..~..~.'] },
    field:     { quick: ['........', '........', '........', '........'], full: ['.........', '.........'] },
    pass:      { quick: ['........', '~~....~~', '~~....~~', '........'], full: ['~~~...~~~', '~~~...~~~'] },
    stream:    { quick: ['........', '.~~~..~.', '.~..~~~.', '........'], full: ['..~~...~.', '.~...~~..'] },
    wood:      { quick: ['........', '..tttt..', '..tttt..', '........'], full: ['...ttt...', '...ttt...'] },
    hills:     { quick: ['........', '..^..^..', '..^..^..', '........'], full: ['..^...^..', '..^...^..'] },
    river:     { quick: ['........', '~.~~~~.~', '~.~~~~.~', '........'], full: ['.........', '~.~~.~~.~', '~.~~.~~.~', '.........'] },
    lake:      { quick: ['........', '..~~~~..', '..~~~~..', '........'], full: ['.........', '..~~~~~..', '..~~~~~..', '.........'] },
    crossroads:{ quick: ['tt....tt', '~~....~~', '~~....~~', 'tt....tt'], full: ['tt.....tt', '~~.t.t.~~', '~~.t.t.~~', 'tt.....tt'] },
    stronghold:{ quick: ['........', '~..^^..~', '~..^^..~', '........'], full: ['.........', '.~.^^^.~.', '.~.^^^.~.', '.........'] },
    hexField:  { hex: true, quick: ['........', '..t.....', '.....t..', '........'], full: ['.........', '..t...t..', '..t...t..', '.........'] },
    hexLakes:  { hex: true, quick: ['........', '.~~..^~.', '.~^..~~.', '........'], full: ['.........', '.~~.^.~~.', '.~~.^.~~.', '.........'] }
  };

  /* ---------- The choices for a battle ----------
     no:    kinds that nobody may bring: 'kegs', 'sappers', 'specials'
     see:   what you know about the enemy: 'pieces' (which ones, not where), 'secret' or 'open'
     armies: 'own', 'same' (both the same pieces), 'random' or 'draft' (pick one of three) */
  const NORMAL = { size: 'quick', map: 'ponds', no: [], see: 'pieces', armies: 'own' };
  const FORBIDS = { kegs: letter => letter === 'K', sappers: letter => letter === 'E', specials: letter => Boolean(PIECES[letter].special) };
  const SIGHTS = ['pieces', 'secret', 'open'], ARMIES = ['own', 'same', 'random', 'draft'];

  const isAllowed = (letter, { no }) => !no.some(kind => FORBIDS[kind](letter));

  /* ---------- Armies ----------
     An army is a text with one letter per piece, such as 'CGPEETTTYKKF'. The order does not matter. */

  const count = (army, letter) => army.split(letter).length - 1;
  const costOf = army => [...army].reduce((sum, letter) => sum + PIECES[letter].cost, 0);
  const sortArmy = army => [...army].sort((a, b) => LETTERS.indexOf(a) - LETTERS.indexOf(b)).join('');

  // How many pieces of a kind you may still add. Points are not counted here.
  function roomFor(letter, army, battle) {
    if (!isAllowed(letter, battle)) return 0;
    const size = SIZES[battle.size], { most, special } = PIECES[letter];
    const specials = [...army].filter(each => PIECES[each].special).length;
    return Math.max(0, Math.min(most[battle.size] - count(army, letter), size.pieces - army.length, special ? size.specials - specials : 99));
  }

  // What is wrong with an army? null when it may fight, otherwise the key of a text.
  function problemWith(army, battle) {
    const size = SIZES[battle.size];
    if ([...army].some(letter => !PIECES[letter])) return 'problemUnknown';
    if (count(army, 'F') !== 1) return 'problemFlag';
    if (army.length > size.pieces) return 'problemPieces';
    if (costOf(army) > size.points) return 'problemPoints';
    if ([...army].filter(letter => PIECES[letter].special).length > size.specials) return 'problemSpecials';
    if (LETTERS.some(letter => count(army, letter) > PIECES[letter].most[battle.size])) return 'problemMost';
    if ([...army].filter(letter => !PIECES[letter].fixed).length < size.moving) return 'problemMoving';
    if ([...army].some(letter => !isAllowed(letter, battle))) return 'problemForbidden';
    return null;
  }

  // Adds pieces until the points are spent. `random` gives numbers from 0 to 1, as Math.random does.
  function fillArmy(army, battle, random) {
    const { points, pieces, moving } = SIZES[battle.size];
    while (army.length < pieces) {
      const left = points - costOf(army), places = pieces - army.length;
      const movers = [...army].filter(letter => !PIECES[letter].fixed).length;
      const choice = LETTERS.filter(letter => letter !== 'F' && roomFor(letter, army, battle) && PIECES[letter].cost <= left &&
        (movers >= moving || !PIECES[letter].fixed) &&
        // Keep enough points for the pieces that can move and that we still need
        left - PIECES[letter].cost >= 2 * Math.max(0, moving - movers - 1));
      if (!choice.length) break;
      // Near the average that is left to spend, but with some variety
      const average = left / places;
      const off = letter => Math.abs(PIECES[letter].cost - average) * .7 + random() * 5 + (PIECES[letter].special ? 1.5 : 0);
      const marks = new Map(choice.map(letter => [letter, off(letter)]));
      army += choice.reduce((best, letter) => (marks.get(letter) < marks.get(best) ? letter : best));
    }
    return sortArmy(army);
  }

  const randomArmy = (battle, random) => fillArmy('F', battle, random);

  // Makes an army fit the choices of this battle: takes out what is forbidden and spends those points again.
  function fitArmy(army, battle, random) {
    if (!problemWith(army, battle)) return sortArmy(army);
    const kept = 'F' + [...army].filter(letter => letter !== 'F' && isAllowed(letter, battle)).join('');
    return fillArmy(problemWith(kept, battle) ? 'F' : kept, battle, random);
  }

  /* ---------- Boards ---------- */

  const boards = {};

  // Everything about a map that never changes during a battle.
  function boardOf({ size, map }) {
    const name = size + map;
    if (boards[name]) return boards[name];
    const { hex = false } = MAPS[map], middle = MAPS[map][size], { rows: home, columns } = SIZES[size];
    const rows = middle.length + 2 * home, cells = rows * columns;
    const ground = ('.'.repeat(home * columns) + middle.join('') + '.'.repeat(home * columns)).split('');
    // The steps to the squares next to it. In a hexagonal map they depend on the row.
    const steps = row => (!hex ? [[-1, 0], [0, 1], [1, 0], [0, -1]]
      : row % 2 ? [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [0, -1]]
        : [[-1, -1], [-1, 0], [0, 1], [1, 0], [1, -1], [0, -1]]);
    const directions = hex ? 6 : 4;
    // rays[cell][direction] is the list of squares in that direction, up to the edge
    const rays = Array.from({ length: cells }, (_, cell) => Array.from({ length: directions }, (_, direction) => {
      const line = [];
      let row = Math.floor(cell / columns), column = cell % columns;
      for (;;) {
        const [down, right] = steps(row)[direction];
        row += down; column += right;
        if (row < 0 || row >= rows || column < 0 || column >= columns) return line;
        line.push(row * columns + column);
      }
    }));
    const next = rays.map(lines => lines.filter(line => line.length).map(line => line[0]));
    const far = Array.from({ length: cells }, (_, from) => Array.from({ length: cells }, (_, to) => distance(from, to)));
    function distance(from, to) {
      const [r1, r2] = [Math.floor(from / columns), Math.floor(to / columns)], [c1, c2] = [from % columns, to % columns];
      if (!hex) return Math.abs(r1 - r2) + Math.abs(c1 - c2);
      const slanted = (row, column) => column - (row - (row & 1)) / 2;
      const [q, r] = [slanted(r1, c1) - slanted(r2, c2), r1 - r2];
      return (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
    }
    return boards[name] = { size, map, hex, rows, columns, home, cells, ground, rays, next, far, water: ground.map(kind => kind === '~') };
  }

  // The squares where a player sets up, seen from that player: the first is the back row, on the left.
  function homeCells(board, player) {
    const { rows, columns, home, cells } = board, list = [];
    for (let row = 0; row < home; row++) {
      for (let column = 0; column < columns; column++) {
        const cell = (rows - 1 - row) * columns + column;
        list.push(player ? cells - 1 - cell : cell);
      }
    }
    return list;
  }

  /* ---------- A position ----------
     A setup is a text with one letter for every square in homeCells(), and a dot for an empty one.

       at[cell]      the number of the piece on a square, or -1
       type, owner, cell   per piece. cell is -1 when the piece is lost.
       known         1 when the enemy knows this piece, because it fought or did something only it can do
       spied         1 when the enemy's lookout saw it: only the enemy knows that it knows
       moved         1 when it moved, so it is no keg and no flag
       brave         the highest rank it walked up to, see note()
       last          the last three moves of each player, for the rule against going back and forth
       quiet         turns since something happened
       healed        did this player's surgeon already do its work? */
  function startPosition(battle, setups, first = 0) {
    const board = boardOf(battle), type = [], owner = [], cell = [], at = new Int16Array(board.cells).fill(-1);
    setups.forEach((setup, player) => homeCells(board, player).forEach((place, i) => {
      const letter = setup[i];
      if (!letter || letter === '.') return;
      at[place] = type.length;
      type.push(letter); owner.push(player); cell.push(place);
    }));
    const zeros = () => new Uint8Array(type.length);
    return {
      board, at, type, owner, cell, known: zeros(), spied: zeros(), moved: zeros(), brave: zeros(),
      weakKegs: battle.no.includes('sappers'),
      turn: first, quiet: 0, plies: 0, last: [[], []], healed: [false, false], winner: null, reason: null, past: []
    };
  }

  /* ---------- Moves ----------
     A move is an object: { kind, from, to }. The kinds are
       'go'    to an empty square, or onto an enemy: then there is a fight
       'shoot' the cannon, at a piece two squares away
       'look'  the lookout, at a piece next to it
       'heal'  the surgeon: `letter` comes back on `to` */
  const SIGNS = { go: '-', shoot: '*', look: '?', heal: '+' };
  const moveToText = ({ kind, from, to, letter = '' }) => from + SIGNS[kind] + to + letter;
  function textToMove(position, text) {
    return legalMoves(position).find(move => moveToText(move) === text) ?? null;
  }

  // `onlyFights` is for the computer, when it only wants to see how fights end.
  function legalMoves(position, onlyFights = false) {
    const { at, type, owner, cell, turn, board: { rays, next, water, ground }, last } = position, moves = [];
    if (position.winner !== null) return moves;
    const [blockedFrom, blockedTo] = backAndForth(last[turn]);
    for (let piece = 0; piece < type.length; piece++) {
      const from = cell[piece], letter = type[piece];
      if (from < 0 || owner[piece] !== turn || PIECES[letter].fixed) continue;
      if (letter === 'T') {
        for (const line of rays[from]) {
          for (const to of line) {
            const other = at[to];
            if (other >= 0) { if (owner[other] !== turn) moves.push({ kind: 'go', from, to }); break; }
            if (water[to]) break;
            if (!onlyFights) moves.push({ kind: 'go', from, to });
            if (ground[to] === 't') break;
          }
        }
      } else {
        for (const to of next[from]) {
          const other = at[to];
          if (other >= 0) {
            if (owner[other] === turn) continue;
            moves.push({ kind: 'go', from, to });
            if (letter === 'W' && !onlyFights && !position.known[other] && !position.spied[other]) moves.push({ kind: 'look', from, to });
          } else if (!onlyFights && (!water[to] || letter === 'B')) moves.push({ kind: 'go', from, to });
        }
      }
      if (letter === 'N') {
        for (const line of rays[from]) {
          const other = line.length > 1 ? at[line[1]] : -1;
          // Shooting at a flag that you already saw does nothing
          if (other >= 0 && owner[other] !== turn && !(type[other] === 'F' && position.known[other])) moves.push({ kind: 'shoot', from, to: line[1] });
        }
      }
      if (letter === 'U' && !onlyFights && !position.healed[turn]) {
        const letters = lostPieces(position, turn).filter(canHeal);
        if (letters.length) {
          for (const to of homeCells(position.board, turn).slice(0, position.board.columns)) {
            if (at[to] < 0) for (const lost of new Set(letters)) moves.push({ kind: 'heal', from, to, letter: lost });
          }
        }
      }
    }
    if (blockedFrom === undefined) return moves;
    const allowed = moves.filter(({ kind, from, to }) => kind !== 'go' || from !== blockedFrom || to !== blockedTo || at[to] >= 0);
    return allowed.length || onlyFights ? allowed : moves;
  }

  const canHeal = letter => !PIECES[letter].fixed && PIECES[letter].rank <= SURGEON_LIMIT && letter !== 'U';

  // Three times between the same two squares is enough. Returns the step that is not allowed now.
  function backAndForth(list) {
    if (list.length < 3) return [];
    const [a, b, c] = list;
    return a.from === b.to && a.to === b.from && c.from === a.from && c.to === a.to ? [c.to, c.from] : [];
  }

  // The kinds of pieces a player lost
  function lostPieces({ type, owner, cell }, player) {
    return type.filter((_, piece) => owner[piece] === player && cell[piece] < 0);
  }

  // Who wins when `piece` attacks `other`? 1 = the attacker, -1 = the defender, 0 = both are lost.
  function fight(position, piece, other, drum = drumBonus(position, piece)) {
    const attacker = position.type[piece], defender = position.type[other];
    if (defender === 'F' || defender === 'X') return 1;
    if (defender === 'K') return attacker === 'E' ? 1 : -1;
    if (attacker === 'Y' && defender === 'C') return 1;
    const difference = PIECES[attacker].rank + drum - PIECES[defender].rank - hillBonus(position, other);
    return Math.sign(difference);
  }

  const hillBonus = ({ board, cell }, piece) => (board.ground[cell[piece]] === '^' ? 1 : 0);

  // A drummer next to the attacker gives one rank more
  function drumBonus({ board, at, type, owner, cell }, piece) {
    for (const place of board.next[cell[piece]]) {
      const friend = at[place];
      if (friend >= 0 && type[friend] === 'D' && owner[friend] === owner[piece]) return 1;
    }
    return 0;
  }

  // Changes the position. takeBack() undoes it. Returns what happened, for the screen:
  // { kind, piece, other, result, drum, hill, shown } with the letters of the pieces.
  // Online a phone may not know the drummer of the other player, so then the move says it: move.drum is 1 or 0.
  function makeMove(position, move) {
    const { at, type, owner, cell, known, moved, turn, last } = position, { kind, from, to } = move;
    const piece = at[from], other = at[to];
    // What we need for taking it back
    const before = {
      move, piece, other, quiet: position.quiet, winner: position.winner, reason: position.reason, last: last[turn], healed: position.healed[turn],
      state: [known[piece], moved[piece], other >= 0 ? known[other] : 0, other >= 0 ? position.spied[other] : 0], added: false
    };
    position.past.push(before);
    position.quiet++;
    position.plies++;
    const event = { kind, player: turn, from, to, piece, other, letter: type[piece], otherLetter: other >= 0 ? type[other] : null, result: null };

    // Everybody sees it now. That also counts as "something happened".
    const show = number => { if (!known[number]) { known[number] = 1; position.quiet = 0; } };
    const lose = number => { at[cell[number]] = -1; cell[number] = -1; position.quiet = 0; };
    const walk = () => { at[from] = -1; at[to] = piece; cell[piece] = to; };

    if (kind === 'go') {
      moved[piece] = 1;
      if (other < 0) {
        walk();
        // Only a scout runs, and only a bridge builder crosses water
        if (position.board.far[from][to] > 1 || position.board.water[to]) show(piece);
      } else {
        event.drum = move.drum ?? drumBonus(position, piece);
        event.hill = hillBonus(position, other);
        const result = event.result = fight(position, piece, other, event.drum);
        show(piece); show(other);
        if (result >= 0) lose(other);
        if (result <= 0) lose(piece);
        // Without sappers a keg works only once, otherwise nobody could ever reach a flag behind kegs
        if (result < 0 && type[other] === 'K' && position.weakKegs) { lose(other); event.keg = true; }
        // Whoever attacks from the bank at a piece in the water stays on the bank
        if (result > 0 && (!position.board.water[to] || type[piece] === 'B')) walk();
        if (event.otherLetter === 'F') { position.winner = turn; position.reason = 'flag'; }
      }
    } else if (kind === 'shoot') {
      const strength = PIECES[type[other]].rank + hillBonus(position, other);
      event.hill = hillBonus(position, other);
      event.result = type[other] !== 'F' && strength <= CANNON_STRENGTH ? 1 : -1;
      show(piece); show(other);
      if (event.result > 0) lose(other);
    } else if (kind === 'look') {
      position.spied[other] = 1;
      position.quiet = 0;
    } else {
      // The surgeon: one of the lost pieces of this kind comes back, unknown again
      const back = type.findIndex((letter, number) => letter === move.letter && owner[number] === turn && cell[number] < 0);
      before.back = back;
      before.backState = [known[back], position.spied[back], moved[back], position.brave[back]];
      at[to] = back; cell[back] = to;
      known[back] = position.spied[back] = moved[back] = position.brave[back] = 0;
      position.healed[turn] = true;
      position.quiet = 0;
      show(piece);
      event.back = back; event.otherLetter = move.letter;
    }

    last[turn] = kind === 'go' && other < 0 ? [...before.last.slice(-2), move] : [];
    position.turn = 1 - turn;
    if (position.winner === null) {
      if (!canMove(position, 1 - turn)) { position.winner = canMove(position, turn) ? turn : 'nobody'; position.reason = 'stuck'; }
      else if (position.quiet >= QUIET_LIMIT) { position.winner = 'nobody'; position.reason = 'quiet'; }
    }
    return event;
  }

  const QUIET_LIMIT = 100;         // 50 turns each

  // Has this player a piece that can go somewhere? A piece that this phone does not know ("?", only online) may go anywhere.
  function canMove({ board, at, type, owner, cell }, player) {
    for (let piece = 0; piece < type.length; piece++) {
      if (owner[piece] !== player || cell[piece] < 0 || PIECES[type[piece]]?.fixed) continue;
      for (const to of board.next[cell[piece]]) {
        if (at[to] >= 0 ? owner[at[to]] !== player : !board.water[to] || 'B?'.includes(type[piece])) return true;
      }
    }
    return false;
  }

  function takeBack(position) {
    const { at, cell, known, moved, spied } = position;
    const { move: { kind, from, to }, piece, other, quiet, winner, reason, last, healed, state, back, backState } = position.past.pop();
    const turn = position.turn = 1 - position.turn;
    position.plies--;
    Object.assign(position, { quiet, winner, reason });
    position.last[turn] = last;
    position.healed[turn] = healed;
    if (kind === 'heal') {
      at[to] = -1; cell[back] = -1;
      [known[back], spied[back], moved[back], position.brave[back]] = backState;
    } else if (kind === 'go') {
      at[to] = -1;
      at[from] = piece; cell[piece] = from;
    }
    if (other >= 0) {
      at[to] = other; cell[other] = to;
      known[other] = state[2]; spied[other] = state[3];
    }
    known[piece] = state[0]; moved[piece] = state[1];
  }

  // After a real move, not while the computer is thinking: remember if a piece dared to walk up to an
  // enemy that it knew. The computer uses that to guess what it is, as a person would.
  function note(position, { kind, piece, other, to }) {
    const { board, at, owner, known, type, brave, cell } = position;
    if (kind !== 'go' || other >= 0 || cell[piece] !== to) return;
    for (const place of board.next[to]) {
      const enemy = at[place];
      if (enemy >= 0 && owner[enemy] !== owner[piece] && known[enemy] && !PIECES[type[enemy]].fixed) brave[piece] = Math.max(brave[piece], PIECES[type[enemy]].rank);
    }
  }

  /* ---------- What a player can see ----------
     A copy of the position without the secrets of the enemy: type is null for a piece this player does not
     know. `hidden` holds the letters of those pieces, in alphabetical order, or null when armies are secret.
     The computer only ever gets this, so it cannot cheat. */
  function viewFor(position, player, battle) {
    const { type, owner, cell, known, spied, moved, brave, turn, quiet, last, healed, weakKegs } = position;
    const open = battle.see === 'open';
    const sees = piece => owner[piece] === player || open || known[piece] || spied[piece] || cell[piece] < 0;
    const hidden = type.filter((_, piece) => !sees(piece)).sort();
    return {
      battle, player, turn, quiet, weakKegs, owner: [...owner], cell: [...cell], moved: [...moved], brave: [...brave],
      type: type.map((letter, piece) => (sees(piece) ? letter : null)),
      // For your own pieces: does the enemy know them? You are not told what a lookout saw.
      known: type.map((_, piece) => (open || known[piece] ? 1 : 0)),
      last: last.map(list => list.map(({ kind, from, to }) => ({ kind, from, to }))), healed: [...healed],
      hidden: battle.see === 'secret' ? null : hidden
    };
  }

  return {
    viewFor, PIECES, LETTERS, SIZES, MAPS, NORMAL, SIGHTS, ARMIES, FORBIDS, CANNON_STRENGTH, QUIET_LIMIT, isAllowed, count, costOf, sortArmy, roomFor, problemWith, randomArmy, fitArmy, fillArmy,
    boardOf, homeCells, startPosition, legalMoves, makeMove, takeBack, note, fight, drumBonus, lostPieces, canHeal, moveToText, textToMove
  };
}

const rules = makeRules();

// Only for the tests, which run in Node.js instead of a browser
if (typeof module !== 'undefined') module.exports = { makeRules, rules };
