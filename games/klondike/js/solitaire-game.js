/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  solitaire-game.js: the memory of a solitaire game: starting, moving, undo, hints and saving.
  It changes the `game` object and saves it. It never touches the page itself; after a change,
  solitaire-screen.js calls draw() to show the new situation.
  This file is the same in every solitaire game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy".
*/

const SETTINGS_KEY = STORAGE_NAME + '.settings';
const BEST_KEY = STORAGE_NAME + '.best';
const STATISTICS_KEY = STORAGE_NAME + '.statistics';
const saveKey = mode => `${STORAGE_NAME}.game.${mode}`;   // each mode has its own saved game
const isMode = name => Object.hasOwn(MODES, name);

// Everything about the current game. It stays null until a game is loaded or dealt.
let game = null;

const settings = { oneTap: true, autoUp: true, fourColours: false, mirror: false, ...load(SETTINGS_KEY) };

// The rules of the current game, see games.js and solitaire-rules.js
const rulesOf = ({ mode, level }) => MODES[mode].levels[level];

/* ---------- Saving ---------- */

// save() and load() are in basics.js.
// A finished game goes into the statistics, see countGame() in statistics-page.js.
function saveGame() {
  if (!game) return;
  if (game.finished) countGame(game, { won: true, seconds: game.seconds, help: game.hints > 0 });
  save(saveKey(game.mode), game);
}

// The table as one text, for the list of earlier tables. A comma is never a card.
const packed = piles => piles.join();
const unpacked = text => text.split(',');

// Returns the saved game of a mode, or null if there is none or it is damaged.
function readSavedGame(mode) {
  const saved = load(saveKey(mode));
  const { levels, daily } = MODES[mode];
  if (saved?.mode !== mode || !Object.hasOwn(levels, saved.level ?? '')) return null;
  if (!Array.isArray(saved.piles) || !Array.isArray(saved.history)) return null;
  // Exactly the cards of a full deck must be there
  const rules = levels[saved.level], { amount, turns } = rules.table;
  const inOrder = piles => [...faceUp(piles.filter((_, i) => i !== turns).join(''))].sort().join('');
  if (saved.piles.length !== amount || inOrder(saved.piles) !== inOrder([makeDeck(rules.decks, rules.suits)])) return null;
  if (daily && saved.date !== today()) return null;       // yesterday's deal is gone
  return saved;
}

/* ---------- Starting ---------- */

// Picks a deal that can be won, from the list in deals.js. With a date everyone gets the same one.
function pickDeal(level, date) {
  const random = date ? makeSeededRandom(date) : Math.random;
  return DEALS[level][Math.floor(random() * DEALS[level].length)];
}

// `date` is only there for the Daily game.
function startGame(mode, level, number, date) {
  // A deal that you drop after a move counts as not won. Every deal can be won, so that says something.
  const dropped = readSavedGame(mode);
  if (dropped && !dropped.finished && dropped.history.length) {
    countGame(dropped, { won: false, seconds: dropped.seconds, help: dropped.hints > 0 });
  }
  game = {
    mode, level, number, date,
    piles: dealCards(MODES[mode].levels[level], number),    // see solitaire-rules.js
    history: [],                        // the table before every move, for undo
    hints: 0,
    seconds: 0,
    finished: false
  };
  saveGame();
}

/* ---------- Moves ---------- */

const canMove = move => !game.finished && isAllowed(rulesOf(game), game.piles, move);

// Does a move, and sends up the cards that have no other use. Returns false if it is not allowed.
function doMove(move) {
  if (!canMove(move)) return false;
  const rules = rulesOf(game);
  game.history.push(packed(game.piles));
  game.piles = play(rules, game.piles, move);
  // Not right after taking a card down from the goal: it would jump straight back
  if (settings.autoUp && !isGoal(rules, move.from)) game.piles = sendUp(rules, game.piles);
  game.finished = isWon(rules, game.piles);
  saveGame();
  return true;
}

// Moves cards to the goal as long as that is safe: no card that is still in play could need them.
// The pile next to the draw pile is left alone, because the order in there matters.
function sendUp(rules, piles) {
  if (rules.goal !== 'up') return piles;
  const { columns, cells, goals } = rules.table;
  for (let again = true; again;) {
    again = false;
    for (const from of [...columns, ...cells]) {
      if (!piles[from]) continue;
      const card = piles[from].at(-1), to = goals.find(goal => canDrop(rules, piles, { from, count: 1, to: goal }));
      if (to === undefined || !isSafe(rules, piles, card)) continue;
      piles = play(rules, piles, { from, count: 1, to });
      again = true;
    }
  }
  return piles;
}

// In a column, a red 6 can only be of use to a black 5. If all black fives are up already, or can go up
// themselves, nobody needs the red 6. When you build by suit, the 5 has always gone up before the 6.
function isSafe(rules, piles, card) {
  if (rules.build === 'suit' || rankOf(card) <= 2) return true;
  const others = rules.table.goals.filter(goal => piles[goal] && isRed(piles[goal]) !== isRed(card));
  return others.length === rules.decks * 2 && others.every(goal => piles[goal].length >= rankOf(card) - 1);
}

// Takes back the last move, or the last few. Returns false if there is nothing to take back.
function undo(times = 1) {
  if (game.finished || !game.history.length) return false;
  game.piles = unpacked(game.history.at(-times));
  game.history.length -= times;
  saveGame();
  return true;
}

// Where can these cards go? The best place comes first.
function placesFor(from, count) {
  const rules = rulesOf(game), { piles } = game, { goals, columns, cells } = rules.table;
  if (game.finished || !canLift(rules, piles, from, count)) return [];
  const card = piles[from].at(-count);
  const fits = to => canDrop(rules, piles, { from, count, to });
  const full = columns.filter(to => piles[to] && fits(to));
  const sameSuit = to => suitOf(piles[to].at(-1)) === suitOf(card);
  // A whole column to an empty column changes nothing
  const empty = isColumn(rules, from) && count === piles[from].length ? undefined : columns.find(to => !piles[to] && fits(to));
  return [goals.find(fits), ...full.filter(sameSuit), ...full.filter(to => !sameSuit(to)), empty, cells.find(fits)].filter(to => to !== undefined);
}

// Once nothing is hidden any more, the rest often goes by itself. Returns those moves, or null.
function finishMoves() {
  const rules = rulesOf(game), { columns, goals, stock } = rules.table;
  if (rules.goal !== 'up' || game.finished || columns.some(column => /[\x80-\xff]/.test(game.piles[column]))) return null;
  const moves = [];
  let { piles } = game, taps = 0;
  while (!isWon(rules, piles)) {
    let move = listMoves(rules, piles).find(({ to }) => goals.includes(to));
    if (move) taps = 0;
    else if (stock >= 0 && !rules.stock.rows && canTapStock(rules, piles) && taps++ < 130) move = { from: stock };
    else return null;
    piles = play(rules, piles, move);
    moves.push(move);
  }
  return moves;
}

// True if no move is left, also not further on in the draw pile
const isStuck = () => !game.finished && !nextSteps(rulesOf(game), game.piles).length;

// One second of playing has passed.
function tick() {
  game.seconds++;
  if (game.seconds % 10 === 0) saveGame();
}

/* ---------- Hints ---------- */

let plan = null;     // the way to win that the last hint came from: a Map from a table to the next move
let planRules;       // the rules it was made for: another game can have the same cards

const HINT_TABLES = 12000;     // how many tables a hint may look at, and how many for each step back
const BACK_TABLES = 3000;

// Finds out what the player could do next. Returns one of these:
//   { move, text }        a move on the way to a win
//   { back: 3, text }     first take back this many moves
//   { move, text }        only a sensible move, when the computer sees no way to win
// The search goes in small pieces, so that the screen keeps working. `isOld()` tells it to stop.
async function findHint(isOld) {
  const rules = rulesOf(game), { piles, history } = game;
  const search = async (start, amount) => {
    const looking = makeSearch(rules, start);
    while (looking.tables < amount && !looking.ended && !isOld()) {
      const moves = looking.look(200);
      if (moves) return moves;
      await new Promise(resolve => setTimeout(resolve));
    }
    return null;
  };

  // Follow the way of the last hint if the player is still on it. A new one every time could send the player round in circles.
  if (planRules !== rules || !plan?.has(nameOf(rules, piles))) {
    const moves = await search(piles, HINT_TABLES);
    plan = null;
    planRules = rules;
    if (moves) {
      plan = new Map();
      let now = piles;
      for (const move of moves) {
        // Pile numbers only hold for this order of the columns, so remember the real table too
        plan.set(nameOf(rules, now), { move, piles: now });
        now = play(rules, now, move);
      }
    }
  }
  if (isOld()) return null;
  const step = plan?.get(nameOf(rules, piles));
  if (step) {
    const move = translated(step, piles);
    return { move, text: t(reasonFor(rules, piles, move)) };
  }
  for (const back of [1, 2, 4, 8, 15]) {
    if (back > history.length || isOld()) break;
    if (await search(unpacked(history.at(-back)), BACK_TABLES)) return { back, text: t('hintBack', { n: back }) };
  }
  if (isOld()) return null;
  // No way to win in sight. Then the move that leaves the least work, and leads to a table we have not had yet.
  const had = new Set(history.map(text => nameOf(rules, unpacked(text)))), weights = weightsFor(rules);
  const moves = nextSteps(rules, piles).map(([move]) => ({ move, after: play(rules, piles, move) }))
    .filter(({ after }) => !had.has(nameOf(rules, after)))
    .sort((a, b) => workLeft(rules, a.after, weights) - workLeft(rules, b.after, weights));
  if (moves.length) return { move: moves[0].move, text: t('hintMaybe') };
  return history.length ? { back: 1, text: t('hintDeadEnd') } : { text: t('stuck') };
}

// The same table can have its columns or cells in another order than when the plan was made.
// Finds the piles of the move on the table as it is now.
function translated({ move, piles: planned }, piles) {
  if (move.from === rulesOf(game).table.stock) return move;
  const rules = rulesOf(game);
  const sameKind = (a, b) => isColumn(rules, a) === isColumn(rules, b) && isCell(rules, a) === isCell(rules, b) && isGoal(rules, a) === isGoal(rules, b);
  const find = (pile, not) => piles[pile] === planned[pile] && pile !== not ? pile
    : piles.findIndex((cards, i) => i !== not && cards === planned[pile] && sameKind(i, pile));
  const from = find(move.from);
  return { from, count: move.count, to: find(move.to, from) };
}

// Why is this move useful? Returns the key of a text.
function reasonFor(rules, piles, { from, count, to }) {
  const { stock, waste } = rules.table;
  if (from === stock) return rules.stock.rows ? 'hintRow' : piles[stock] ? 'hintDraw' : 'hintTurn';
  if (isGoal(rules, to)) return 'hintUp';
  if (isCell(rules, to)) return 'hintCell';
  if (from === waste) return 'hintWaste';
  if (isColumn(rules, from)) {
    if (count === piles[from].length) return 'hintEmpties';
    if (isDown(piles[from].at(-count - 1))) return 'hintOpens';
  }
  return piles[to] ? 'hintJoin' : 'hintSpace';
}

/* ---------- Best times ---------- */

// Stores the time if it is the fastest for this level. Games with hints do not count.
// Returns the best time so far in seconds, or undefined.
function updateBest() {
  const best = load(BEST_KEY) || {};
  const key = `${game.mode}-${game.level}`;
  if (!game.hints && !(best[key] <= game.seconds)) {
    best[key] = game.seconds;
    save(BEST_KEY, best);
  }
  return best[key];
}

/* ---------- Statistics ----------
   What the statistics page shows, see statistics-page.js. Clearing it also forgets the best times,
   because they are on that page too. */

const makeStatistics = () => ({
  facts: puzzleFacts({ canLose: true }),
  tables: modeTables({ columnsOf: () => ['played', 'won', 'bestTime', 'averageTime'], bestOf: bestTimeOf })
});

function clearStatistics() {
  save(STATISTICS_KEY, []);
  save(BEST_KEY, {});
}
