/*
  Crazy Eights, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  rules.js: the rules of the game and of all variants. It knows nothing about the screen.
  Cards are letters, see cards.js.

  The table is an object with everything that happens in one round:
    variant, players
    hands     the cards of each player
    stock     the draw pile, the last letter is on top
    pile      the played cards, the last letter is on top
    turn      whose turn it is, from 0
    way       1 or -1, the direction of play
    suit      the suit that was asked for with a wild card, or -1
    due       how many cards the next player must draw, because of draw cards
    drew      true when the player whose turn it is has drawn a card already
    again     true when the player may play one more card, after a 7 in Pesten for example
    passes    how many players in a row could do nothing
    missing   the suit that a player could not follow, or -1. Everybody at the table can see that: they had to draw.
    numbers   only in Countdown: the wild rank of every player, from 8 down
    last      the last move, for the screen: { player, move, drew }. drew is how many cards were taken.
    notes     what every player did last, for the screen: [name of a text, number]
    over      null, or { winner, points }

  A move is a short text:
    'S'       play the card S
    'H2'      play the wild card H and ask for suit 2
    '+'       draw
    '-'       pass
*/
const rules = (() => {

  /* ---------- What the variants have in common, and where they differ ----------
     deal:    how many cards each player gets, with two players and with more
     wild:    the rank that fits on everything. After it you pick a suit.
     draw:    ranks that make the next player draw, and how many cards. You may answer with another draw card.
     skip:    the next player misses a turn     reverse: the direction changes     again: you play one more card
     lowest:  leave out the cards below this rank, except the aces
     jokers:  how many jokers are added. A joker fits on everything, and everything fits on a joker.
     wildOnWild: false if a wild card may not go on another one
     drawOn:  keep drawing until a card fits
     countdown: everybody has a wild rank of their own, see endOfHand() */
  const VARIANTS = {
    classic:   { deal: [7, 5], wild: 8 },
    actions:   { deal: [7, 5], wild: 8, draw: { 2: 2 }, skip: QUEEN, reverse: ACE },
    pesten:    { deal: [7, 7], wild: JACK, draw: { 2: 2, [JOKER]: 5 }, skip: 8, reverse: ACE, again: [7, KING], jokers: 2 },
    maumau:    { deal: [5, 5], wild: JACK, draw: { 7: 2 }, skip: 8, lowest: 7, wildOnWild: false },
    countdown: { deal: [8, 8], countdown: true },
    drawOn:    { deal: [7, 5], wild: 8, drawOn: true }
  };

  const COUNTDOWN_FROM = 8;

  const topOf = table => table.pile.at(-1);
  const nextPlayer = (table, player = table.turn) => (player + table.way + table.players) % table.players;
  const wildRank = (table, player = table.turn) => VARIANTS[table.variant].wild ?? table.numbers[player];

  // The points that a card costs whoever still holds it
  function cardPoints(variant, card) {
    const rank = rankOf(card);
    if (rank === VARIANTS[variant].wild || rank === JOKER) return 50;
    return rank > 10 ? 10 : rank;
  }
  const handPoints = (variant, hand) => [...hand].reduce((sum, card) => sum + cardPoints(variant, card), 0);

  /* ---------- A new round ---------- */

  function makePack({ lowest = 1, jokers = 0 }) {
    let pack = [...makeDeck()].filter(card => rankOf(card) >= lowest || rankOf(card) === ACE).join('');
    for (let i = 0; i < jokers; i++) pack += cardOf(i, JOKER);       // a black one and a red one
    return pack;
  }

  function newRound({ variant, players, starter }, random) {
    const choice = VARIANTS[variant], amount = choice.deal[players === 2 ? 0 : 1];
    let stock = shuffled(makePack(choice), random);
    const hands = Array.from({ length: players }, (_, i) => stock.slice(i * amount, (i + 1) * amount));
    stock = stock.slice(players * amount);

    // The first card must be an ordinary one. Others go to the bottom of the draw pile.
    const special = card => [choice.wild, choice.skip, choice.reverse, JOKER, choice.countdown && COUNTDOWN_FROM, ...(choice.again ?? [])]
      .includes(rankOf(card)) || Boolean(choice.draw?.[rankOf(card)]);
    while (special(stock.at(-1))) stock = stock.at(-1) + stock.slice(0, -1);
    return {
      variant, players, hands, stock: stock.slice(0, -1), pile: stock.at(-1),
      turn: starter, way: 1, suit: -1, due: 0, drew: false, again: false, passes: 0,
      missing: Array(players).fill(-1),
      ...(choice.countdown && { numbers: Array(players).fill(COUNTDOWN_FROM) }),
      last: null, notes: Array(players).fill(null), over: null
    };
  }

  /* ---------- What is allowed ---------- */

  const isWild = (table, card, player) => rankOf(card) === wildRank(table, player);

  // Does this card fit on the pile?
  function fits(table, card) {
    const choice = VARIANTS[table.variant], top = topOf(table), rank = rankOf(card);
    if (table.due) return Boolean(choice.draw[rank]) && (rank === JOKER || rank === rankOf(top) || isJoker(top) || suitOf(card) === suitOf(top));
    if (rank === JOKER) return true;
    if (isWild(table, card)) return choice.wildOnWild !== false || rankOf(top) !== rank;
    if (table.suit >= 0) return suitOf(card) === table.suit;
    return isJoker(top) || suitOf(card) === suitOf(top) || rank === rankOf(top);
  }

  // Can somebody still draw? The played cards become the new draw pile when the old one is empty.
  const canDraw = table => table.stock.length > 0 || table.pile.length > 1;

  function legalMoves(table) {
    if (table.over) return [];
    const moves = [];
    for (const card of table.hands[table.turn]) {
      if (!fits(table, card)) continue;
      if (isWild(table, card)) for (let suit = 0; suit < SUITS; suit++) moves.push(card + suit);
      else moves.push(card);
    }
    if (table.drew || table.again || !canDraw(table)) moves.push('-');
    else moves.push('+');
    return moves;
  }

  const isAllowed = (table, move) => legalMoves(table).includes(move);

  /* ---------- Playing ---------- */

  // Moves cards from the draw pile to a hand. Returns how many there were.
  function drawCards(table, player, amount, random) {
    let drawn = 0;
    while (drawn < amount) {
      if (!table.stock) {
        if (table.pile.length < 2) break;
        table.stock = shuffled(table.pile.slice(0, -1), random);
        table.pile = topOf(table);
      }
      table.hands[player] += table.stock.at(-1);
      table.stock = table.stock.slice(0, -1);
      drawn++;
    }
    return drawn;
  }

  function endTurn(table, steps = 1) {
    table.drew = table.again = false;
    for (let i = 0; i < steps; i++) table.turn = nextPlayer(table);
  }

  function play(table, move, random) {
    const player = table.turn, choice = VARIANTS[table.variant];
    table.last = { player, move, drew: 0 };
    if (move === '-') {
      table.due = 0;
      if (!table.again) table.notes[player] = table.drew ? ['noteDrewPassed', 1] : ['notePassed', 0];
      // Nobody can do anything any more: the round is blocked
      if (!table.drew && !table.again && ++table.passes >= table.players) return block(table);
      return endTurn(table);
    }
    if (move === '+') return draw(table, player, random);

    const card = move[0], rank = rankOf(card), wild = isWild(table, card);
    table.hands[player] = table.hands[player].replace(card, '');
    table.pile += card;
    table.suit = wild ? Number(move[1]) : -1;
    table.passes = 0;
    if (suitOf(card) === table.missing[player]) table.missing[player] = -1;
    table.notes[player] = ['notePlayed', 0];
    if (!table.hands[player] && endOfHand(table, player, random)) return;

    if (choice.draw?.[rank]) table.due += choice.draw[rank];
    if (rank === choice.reverse && table.players > 2) table.way = -table.way;     // with two it changes nothing
    if (choice.again?.includes(rank)) {
      // One more card, if there is one that fits
      table.drew = false;
      table.again = true;
      if ([...table.hands[player]].some(other => fits(table, other))) return;
      return endTurn(table);
    }
    if (rank === choice.skip) {
      const skipped = nextPlayer(table);
      table.notes[skipped] = ['noteSkipped', 0];
      return endTurn(table, 2);
    }
    endTurn(table);
  }

  function draw(table, player, random) {
    const choice = VARIANTS[table.variant];
    if (table.due) {                                       // the punishment: draw them all, and your turn is over
      table.last.drew = drawCards(table, player, table.due, random);
      table.missing[player] = -1;
      table.due = 0;
      table.notes[player] = ['noteDrew', table.last.drew];
      return endTurn(table);
    }
    table.missing[player] = table.suit >= 0 ? table.suit : isJoker(topOf(table)) ? -1 : suitOf(topOf(table));
    const hasFit = () => fits(table, table.hands[player].at(-1));
    do table.last.drew += drawCards(table, player, 1, random);
    while (choice.drawOn && !hasFit() && canDraw(table));
    table.notes[player] = ['noteDrew', table.last.drew];
    table.drew = true;
    // The turn goes on only if there is something to play
    if (![...table.hands[player]].some(card => fits(table, card))) endTurn(table);
  }

  // The last card is played. Returns true if that ends the round.
  function endOfHand(table, player, random) {
    if (table.numbers && --table.numbers[player] > 0) {
      table.last.drew = drawCards(table, player, table.numbers[player], random);
      table.missing[player] = -1;
      table.notes[player] = ['noteNumber', table.numbers[player]];
      return false;
    }
    end(table, player);
    return true;
  }

  // The winner gets the points of all cards that the others still hold
  function end(table, winner) {
    const costs = table.hands.map(hand => (table.numbers ? 0 : handPoints(table.variant, hand)));
    const lowest = winner === -1 ? 0 : costs[winner];
    table.over = { winner, points: costs.map((_, player) => (player === winner ? costs.reduce((sum, cost) => sum + cost - lowest, 0) : 0)) };
  }

  // A blocked round goes to whoever holds the fewest points. If two hold as little, nobody wins.
  function block(table) {
    const costs = table.hands.map((hand, player) => (table.numbers ? table.numbers[player] * 100 : 0) + handPoints(table.variant, hand));
    const best = Math.min(...costs);
    end(table, costs.filter(cost => cost === best).length === 1 ? costs.indexOf(best) : -1);
  }

  // A copy, so that the computer can try something out
  const copyOf = table => ({ ...table, hands: [...table.hands], notes: [...table.notes], missing: [...table.missing], ...(table.numbers && { numbers: [...table.numbers] }) });

  return { VARIANTS, newRound, legalMoves, isAllowed, play, fits, isWild, wildRank, nextPlayer, topOf, cardPoints, handPoints, copyOf };
})();
