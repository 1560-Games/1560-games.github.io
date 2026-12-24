/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  solitaire-rules.js: the rules of all solitaire games in one place. It knows nothing about the screen.
  This file is the same in every solitaire game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".

  Klondike, Spider and FreeCell differ less than you would think. In all of them you build columns
  downwards and clear the table. So a game only has to say which choices it makes, in its js/games.js:

    deal     for each column [face down, face up], for example [[0, 1], [1, 1], [2, 1]]
    decks    how many decks of 52 cards (1)
    suits    how many different suits (4). Spider can be played with 1 or 2.
    build    what may lie on what in a column, always one lower:
             'colour' red on black and black on red, 'suit' the same suit, 'any' every suit
    lift     which cards you may pick up together:
             'build' cards that lie as in `build`, 'suit' cards in order and of one suit,
             'all' any face-up card with everything on top of it
    empty    what may go in an empty column: 'king' or 'any'
    goal     'up'   from ace to king on the piles at the top
             'runs' from king to ace in a column. A finished run leaves the table by itself.
    stock    null, or { draw: 1, turns: 2 }: the draw pile goes to a second pile, `draw` cards at a time.
                    `turns` is how often you may turn it over again (as often as you like).
             or { rows: true }: tapping the draw pile puts one card on every column.
             With { rows: true, always: true } you may do that while a column is empty.
    cells    how many free cells, each for one card (0)
    filled   how many of the cells have a card at the start (0)
    limited  true if you really move one card at a time. Then the free cells and empty columns
             decide how many cards can go together.
    pcDeal   true to deal like the FreeCell on old computers, so that the famous numbers work

  The table is a list of piles, see cards.js for how a pile is written. Which pile is what is in
  rules.table: columns, cells, goals (lists of pile numbers), stock, waste and turns.
  The pile `turns` holds no cards, but one mark for every time the draw pile was turned over.

  A move is { from, count, to }: pile numbers, and how many cards. Tapping the draw pile is { from: stock }.
*/

// Fills in what a game did not say, and gives every pile its number.
function makeRules(choices) {
  const rules = { decks: 1, suits: SUITS, build: 'colour', lift: 'build', empty: 'any', goal: 'up', stock: null, cells: 0, filled: 0, limited: false, pcDeal: false, ...choices };
  let next = 0;
  const some = amount => Array.from({ length: amount }, () => next++);
  rules.table = {
    columns: some(rules.deal.length),
    cells: some(rules.cells),
    goals: some(rules.decks * SUITS),
    stock: rules.stock ? next++ : -1,
    waste: rules.stock?.draw ? next++ : -1,
    turns: rules.stock?.draw ? next++ : -1
  };
  rules.table.amount = next;
  return rules;
}

// Every variant is a way to play of its own, with one level that has the same name.
const variantModes = variants => Object.fromEntries(Object.entries(variants).map(([name, rules]) =>
  [name, { variant: true, about: rules.about, levels: { [name]: rules } }]));

/* ---------- Dealing ---------- */

// The same number always gives the same cards.
function dealCards(rules, number) {
  const { columns, cells, amount, stock } = rules.table;
  const piles = Array(amount).fill('');
  if (rules.pcDeal) {
    // Row by row, like the old computer game
    [...pcShuffle(number)].forEach((card, i) => { piles[columns[i % columns.length]] += card; });
    return piles;
  }
  const cards = shuffled(makeDeck(rules.decks, rules.suits), makeSeededRandom(number));
  let used = 0;
  const take = count => cards.slice(used, used += count);
  rules.deal.forEach(([down, up], i) => { piles[columns[i]] = faceDown(take(down)) + take(up); });
  for (let i = 0; i < rules.filled; i++) piles[cells[i]] = take(1);
  if (stock >= 0) piles[stock] = faceDown(take(cards.length));
  return piles;
}

// The shuffle of the FreeCell that came with Windows. Its deals 1 to 32000 are famous:
// people still compare them by number. Its dice are a simple sum that every computer can repeat.
function pcShuffle(number) {
  const deck = [];
  for (let rank = ACE; rank <= KING; rank++) for (const suit of [2, 3, 1, 0]) deck.push(cardOf(suit, rank));
  let dice = number, cards = '';
  while (deck.length) {
    dice = (Math.imul(dice, 214013) + 2531011) & 0x7fffffff;
    const i = (dice >> 16) % deck.length;
    cards += deck[i];
    deck[i] = deck.at(-1);
    deck.pop();
  }
  return cards;
}

/* ---------- What is allowed ---------- */

// May `card` lie on `below`, for this way of building?
function follows(build, card, below) {
  const a = card.charCodeAt(0), b = below.charCodeAt(0);
  if ((a & 15) + 1 !== (b & 15) || b > 127) return false;
  return build === 'any' || (build === 'suit' ? (a & 48) === (b & 48) : (a & 16) !== (b & 16));
}

// How many cards at the end of this column can be picked up together?
function liftable(rules, pile) {
  let count = 1;
  if (!pile) return 0;
  if (rules.lift === 'all') {
    while (count < pile.length && !isDown(pile[pile.length - 1 - count])) count++;
    return count;
  }
  const build = rules.lift === 'suit' ? 'suit' : rules.build;
  while (count < pile.length && follows(build, pile[pile.length - count], pile[pile.length - count - 1])) count++;
  return count;
}

// How many cards can go to `to` in one move? Without `limited` that is any number. Otherwise each card
// needs a free cell for a moment, and an empty column doubles what is possible.
function roomFor(rules, piles, to) {
  if (!rules.limited) return Infinity;
  const { cells, columns } = rules.table;
  let room = 1;
  for (const cell of cells) if (!piles[cell]) room++;
  if (rules.empty === 'any') for (const column of columns) if (!piles[column] && column !== to) room *= 2;
  return room;
}

const isGoal = (rules, pile) => pile >= rules.table.goals[0] && pile <= rules.table.goals.at(-1);
const isColumn = (rules, pile) => pile < rules.table.columns.length;
const isCell = (rules, pile) => rules.cells > 0 && pile >= rules.table.cells[0] && pile <= rules.table.cells.at(-1);

// May these cards be picked up?
function canLift(rules, piles, from, count) {
  const pile = piles[from];
  if (count < 1 || count > pile.length) return false;
  if (isColumn(rules, from)) return count <= liftable(rules, pile);
  if (isGoal(rules, from)) return rules.goal === 'up' && !rules.limited && count === 1;
  return count === 1 && (isCell(rules, from) || from === rules.table.waste);
}

// May they be put down there? Expects that they may be picked up.
function canDrop(rules, piles, { from, count, to }) {
  if (from === to) return false;
  const card = piles[from][piles[from].length - count], pile = piles[to];
  if (isColumn(rules, to)) {
    if (pile ? !follows(rules.build, card, pile.at(-1)) : rules.empty === 'king' && rankOf(card) !== KING) return false;
    return count === 1 || count <= roomFor(rules, piles, to);
  }
  if (isCell(rules, to)) return count === 1 && !pile && !isCell(rules, from);
  if (!isGoal(rules, to) || rules.goal !== 'up' || count !== 1 || isGoal(rules, from)) return false;
  return pile ? suitOf(pile[0]) === suitOf(card) && rankOf(card) === pile.length + 1 : rankOf(card) === ACE;
}

// Can the draw pile be tapped? Returns 'draw', 'turn' (turn it over), 'row', or why not: 'empty', 'noTurns', 'emptyColumn'.
function stockState(rules, piles) {
  const { stock, waste, turns, columns } = rules.table;
  if (rules.stock.rows) {
    if (!piles[stock]) return 'empty';
    return rules.stock.always || columns.every(column => piles[column]) ? 'row' : 'emptyColumn';
  }
  if (piles[stock]) return 'draw';
  if (!piles[waste]) return 'empty';
  return piles[turns].length < (rules.stock.turns ?? Infinity) ? 'turn' : 'noTurns';
}
const canTapStock = (rules, piles) => ['draw', 'turn', 'row'].includes(stockState(rules, piles));

const isAllowed = (rules, piles, move) => move.from === rules.table.stock
  ? canTapStock(rules, piles)
  : canLift(rules, piles, move.from, move.count) && canDrop(rules, piles, move);

/* ---------- Moving ---------- */

// Returns the table after a move. The old table does not change, so undo can simply go back to it.
// Expects that the move is allowed.
function play(rules, piles, move) {
  const { stock, waste, turns, columns } = rules.table, next = [...piles];
  if (move.from !== stock) {
    const cut = piles[move.from].length - move.count;
    next[move.to] += piles[move.from].slice(cut);
    next[move.from] = piles[move.from].slice(0, cut);
    if (isColumn(rules, move.to)) tidyColumn(rules, next, move.to);
    if (isColumn(rules, move.from)) tidyColumn(rules, next, move.from);
    return next;
  }
  if (rules.stock.rows) {
    for (const column of columns) {
      if (!next[stock]) break;
      next[column] += faceUp(next[stock].at(-1));
      next[stock] = next[stock].slice(0, -1);
      tidyColumn(rules, next, column);
    }
  } else if (piles[stock]) {
    next[waste] += faceUp(turned(piles[stock].slice(-rules.stock.draw)));
    next[stock] = piles[stock].slice(0, -rules.stock.draw);
  } else {
    next[stock] = faceDown(turned(piles[waste]));
    next[waste] = '';
    if (rules.stock.turns !== undefined) next[turns] += '.';     // only count when it matters
  }
  return next;
}

// Takes a finished run off the table, and turns up the card that is now on top.
function tidyColumn(rules, piles, column) {
  let pile = piles[column];
  if (rules.goal === 'runs' && pile.length >= KING && rankOf(pile.at(-1)) === ACE && runLength(pile) >= KING) {
    piles[rules.table.goals.find(goal => !piles[goal])] = turned(pile.slice(-KING));    // the king comes on top
    pile = pile.slice(0, -KING);
  }
  if (pile && isDown(pile.at(-1))) pile = pile.slice(0, -1) + faceUp(pile.at(-1));
  piles[column] = pile;
}

// How many cards at the end lie in order and are of one suit
function runLength(pile) {
  let count = 1;
  while (count < pile.length && follows('suit', pile[pile.length - count], pile[pile.length - count - 1])) count++;
  return count;
}

const isWon = (rules, piles) => rules.table.goals.every(goal => piles[goal].length === KING);

/* ---------- All moves ---------- */

// Every move that is possible now, without tapping the draw pile and without taking cards back from the goal.
function listMoves(rules, piles) {
  const { columns, cells, goals, waste } = rules.table, moves = [];
  const sources = waste >= 0 ? [...columns, ...cells, waste] : [...columns, ...cells];
  const freeCell = cells.find(cell => !piles[cell]);
  for (const from of sources) {
    const pile = piles[from];
    if (!pile) continue;
    if (rules.goal === 'up') {
      const to = goals.find(goal => canDrop(rules, piles, { from, count: 1, to: goal }));
      if (to !== undefined) moves.push({ from, count: 1, to });
    }
    const most = isColumn(rules, from) ? liftable(rules, pile) : 1;
    let emptyDone = false;                    // all empty columns are the same
    for (const to of columns) {
      if (to === from || (!piles[to] && emptyDone)) continue;
      if (!piles[to]) emptyDone = true;
      for (let count = 1; count <= most; count++) {
        if (!piles[to] && isColumn(rules, from) && count === pile.length) break;    // from one empty column to the other
        if (canDrop(rules, piles, { from, count, to })) moves.push({ from, count, to });
      }
    }
    if (freeCell !== undefined && isColumn(rules, from)) moves.push({ from, count: 1, to: freeCell });
  }
  return moves;
}
