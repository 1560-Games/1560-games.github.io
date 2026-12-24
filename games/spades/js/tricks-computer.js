/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tricks-computer.js: the computer players in all trick-taking games.
  This file is the same in every trick-taking game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". It needs cards.js and tricks-rules.js.

  How the computer plays
  - Every game has quickAction() in its js/computer.js: rules of thumb that pick a card or a bid at once.
    The level medium plays like that. Easy does too, but now and then it just plays any card.
  - From the level hard on, the computer thinks ahead. It cannot see the other hands, so it imagines them:
    it deals the cards it has not seen to the others, in a way that fits what happened so far. Then it tries
    everything it could do, and plays the rest of the deal with the rules of thumb. After many of such imagined
    deals, it chooses what went best on average.
  The computer never looks at your cards: imagine() below only uses what that player can know.

  What a game must have for this
    quickAction(table)      in js/computer.js, see above
    RULES.deck(table)       all cards in the game, also those that are out of play
    RULES.worth(table, seat)    how good a finished deal is for a seat. More is better
    RULES.choices(table)    only if needed: the actions worth trying, when there are too many
    RULES.forget(table, seat)   only if needed: takes away what this seat cannot know
    RULES.doubt(table, seat)    only if needed: how badly the imagined hands of the others fit with their bids. 0 is fine
*/

const COMPUTER_LEVELS = {
  easy:   { mistakes: .4 },
  medium: {},
  hard:   { deals: 12 },
  expert: { deals: 60 }
};
const HINT_LEVEL = { deals: 80 };

const pick = (list, random = Math.random) => list[Math.floor(random() * list.length)];

/* ---------- Imagining the cards of the others ---------- */

// Returns a copy of the table, in which the hands of the others are a guess of this seat.
function imagine(table, seat, random = Math.random) {
  const copy = copyTable(table), others = copy.hands.map((_, i) => i).filter(i => i !== seat);
  RULES.forget?.(copy, seat);
  let unseen = [...RULES.deck(table)].filter(card => !table.hands[seat].includes(card) && !table.played.includes(card));

  // Some cards we do know, for example the ones we passed to somebody
  const sure = copy.hands.map(() => '');
  for (const { cards, seat: holder, by } of table.known) {
    if (by !== -1 && by !== seat) continue;
    for (const card of cards) {
      if (!unseen.includes(card)) continue;
      if (holder >= 0 && sure[holder].length >= copy.hands[holder].length) continue;
      unseen = unseen.filter(other => other !== card);
      if (holder >= 0) sure[holder] += card;
    }
  }

  // Deal the rest, at random over the places that are left. Cards that nobody has go to an extra "seat" at the end.
  // Nobody gets a suit that they have shown not to have.
  const hands = [...sure, ''], room = copy.hands.map((hand, i) => (i === seat ? 0 : hand.length - sure[i].length));
  room.push(unseen.length - room.reduce((sum, count) => sum + count, 0));
  const seats = room.map((_, i) => i), dealt = hands.map(() => '');
  const mayHave = (i, card) => i === copy.hands.length || !(table.lacks[i] >> suitIn(table, card) & 1);
  const give = (i, card) => { dealt[i] += card; room[i]--; };
  // First the cards that only a few seats can have
  const order = [...shuffled(unseen.join(''), random)]
    .map(card => [card, others.reduce((sum, i) => sum + mayHave(i, card), 0)]).sort((a, b) => a[1] - b[1]);
  for (const [card] of order) {
    const fits = seats.filter(i => room[i] > 0 && mayHave(i, card));
    let roll = random() * fits.reduce((sum, i) => sum + room[i], 0);
    const holder = fits.find(i => (roll -= room[i]) < 0);
    if (holder !== undefined) { give(holder, card); continue; }
    // No place left for this card. Somebody who can have it gives another card to a seat with room.
    const swap = () => {
      for (const from of seats) {
        if (!mayHave(from, card)) continue;
        for (const other of dealt[from]) {
          const to = seats.find(i => room[i] > 0 && mayHave(i, other));
          if (to === undefined) continue;
          dealt[from] = without(dealt[from], other) + card;
          give(to, other);
          return true;
        }
      }
      return false;
    };
    // Very rarely that does not work either. Then somebody gets a card they cannot really have.
    if (!swap()) give(seats.find(i => room[i] > 0), card);
  }
  copy.hands = copy.hands.map((hand, i) => (i === seat ? hand : sure[i] + dealt[i]));
  return copy;
}

/* ---------- Thinking ahead ---------- */

// Plays the deal to the end with the rules of thumb
function playOut(table) {
  while (table.phase !== 'done') doAction(table, quickAction(table));
  return table;
}

// Imagines a few tables, and takes the one that fits best with what everybody has said and done, such as their bids
function imagineWell(table, seat, random) {
  if (!RULES.doubt) return imagine(table, seat, random);
  let best, least = Infinity;
  for (let i = 0; i < 5 && least > 0; i++) {
    const attempt = imagine(table, seat, random), doubt = RULES.doubt(attempt, seat);
    if (doubt < least) { best = attempt; least = doubt; }
  }
  return best;
}

// Tries everything in `deals` imagined deals, and returns the best action. It is a generator: it stops at every
// "yield", after each imagined deal. So whoever uses it can let the screen draw in between.
function* thinkAhead(table, deals, random = Math.random) {
  const seat = table.turn, habit = quickAction(table), choices = RULES.choices?.(table) ?? legalActions(table);
  if (!choices.includes(habit)) choices.push(habit);
  if (choices.length === 1) return habit;
  // How much better is each choice than the rule of thumb? We add up the differences, and their squares.
  const sums = choices.map(() => 0), squares = choices.map(() => 0), mine = choices.indexOf(habit);
  for (let i = 0; i < deals; i++) {
    const imagined = imagineWell(table, seat, random);
    const results = choices.map(action => {
      const attempt = copyTable(imagined);
      doAction(attempt, action);
      return RULES.worth(playOut(attempt), seat);
    });
    results.forEach((result, j) => {
      sums[j] += result - results[mine];
      squares[j] += (result - results[mine]) ** 2;
    });
    yield;
  }
  // A difference can be luck, so we subtract how uncertain it is. The rule of thumb itself scores exactly 0.
  const scores = choices.map((_, j) => {
    const mean = sums[j] / deals;
    return mean - Math.sqrt(Math.max(0, squares[j] / deals - mean * mean) / deals);
  });
  return scores[mine] < Math.max(...scores) ? choices[scores.indexOf(Math.max(...scores))] : habit;
}

function quickChoice(table, { mistakes = 0 }) {
  return table.phase === 'play' && Math.random() < mistakes ? pick(legalCards(table)) : quickAction(table);
}

// For the page: thinks in slices of a few milliseconds, so that the screen keeps moving.
// `isOutdated` tells that nobody is waiting for the answer any more. Then the answer is null.
async function askComputer(table, level, isOutdated = () => false) {
  if (!level.deals) return quickChoice(table, level);
  const thoughts = thinkAhead(table, level.deals);
  for (let until = performance.now() + 8; ;) {
    const { done, value } = thoughts.next();
    if (done) return value;
    if (performance.now() < until) continue;
    await new Promise(resolve => setTimeout(resolve));
    if (isOutdated()) return null;
    until = performance.now() + 8;
  }
}

// For the tests: the same, in one go
function computerAction(table, level) {
  if (!level.deals) return quickChoice(table, level);
  const thoughts = thinkAhead(table, level.deals);
  for (;;) {
    const { done, value } = thoughts.next();
    if (done) return value;
  }
}

/* ---------- Rules of thumb for games in which you want tricks (Spades, Euchre) ---------- */

// Low cards are cheap, trumps are expensive
const costOf = (table, card) => powerIn(table, card) + (suitIn(table, card) === RULES.trump(table) ? 30 : 0);
const cheapest = (table, cards) => cards.reduce((best, card) => (costOf(table, card) < costOf(table, best) ? card : best));
const dearest = (table, cards) => cards.reduce((best, card) => (costOf(table, card) > costOf(table, best) ? card : best));

// Would this card win the trick, as it lies there now?
function wouldWin(table, card) {
  if (!table.trick) return true;
  return winningPlace(table, table.trick + card) === table.trick.length;
}

// Is there no higher card of its suit that somebody else can still have?
function isBoss(table, card, hand = table.hands[table.turn]) {
  const suit = suitIn(table, card), power = powerIn(table, card);
  for (const other of RULES.deck(table)) {
    if (suitIn(table, other) === suit && powerIn(table, other) > power && !hand.includes(other) && !table.played.includes(other)) return false;
  }
  return true;
}

// Follows to a trick, trying to win it as cheaply as possible.
// `isPartner(seat)` tells who plays with us.
function followToWin(table, isPartner) {
  const cards = legalCards(table), winners = cards.filter(card => wouldWin(table, card));
  if (cards.length === 1 || !winners.length) return cheapest(table, cards);
  const isLast = table.trick.length === trickSize(table) - 1;
  const place = winningPlace(table), best = table.trick[place], trump = RULES.trump(table);
  if (isPartner(seatOf(table, place))) {
    // The partner is winning. Only take over if that card will probably be beaten.
    if (isLast || suitIn(table, best) === trump || isBoss(table, best)) return cheapest(table, cards);
    const top = dearest(table, winners);
    return suitIn(table, top) !== trump && isBoss(table, top) && powerIn(table, best) < 11 ? top : cheapest(table, cards);
  }
  if (isLast || suitIn(table, winners[0]) !== suitIn(table, table.trick[0])) return cheapest(table, winners);
  // Others still come after us, so only a high card has a chance. The third of four players does play high.
  const top = dearest(table, winners);
  return isBoss(table, top) || table.trick.length === trickSize(table) - 2 ? top : cheapest(table, cards);
}

// Follows to a trick without wanting it: gets rid of the highest card that does not win.
function followToLose(table) {
  const cards = legalCards(table), losers = cards.filter(card => !wouldWin(table, card));
  if (losers.length) return dearest(table, losers);
  return table.trick.length === trickSize(table) - 1 ? dearest(table, cards) : cheapest(table, cards);
}
