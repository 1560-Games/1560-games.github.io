/*
  Crazy Eights, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  computer.js: the computer players. They play fair: they use only their own cards and what lies on the table.
    easy    plays any card that fits
    medium  gives every move a number of points and takes the best one, see worthOf()
    hard    imagines many times which cards the others could have, plays those games to the end, and takes
            the move that wins most often. This way of thinking is called "Monte Carlo".
*/

const GAMES_TO_IMAGINE = 150;    // for every move, by the level hard

function chooseMove(table, level, random) {
  const moves = rules.legalMoves(table);
  if (moves.length === 1) return moves[0];
  if (level === 'easy') return easyMove(moves, random);
  if (level === 'medium') return bestMove(table, moves);
  return imagineMove(table, moves, random);
}

const pick = (list, random) => list[Math.floor(random() * list.length)];

function easyMove(moves, random) {
  const cards = moves.filter(move => move !== '+' && move !== '-');
  return cards.length ? pick(cards, random) : moves[0];
}

function bestMove(table, moves) {
  let best = moves[0], most = -Infinity;
  for (const move of moves) {
    const worth = worthOf(table, move);
    if (worth > most) { most = worth; best = move; }
  }
  return best;
}

// How good a move looks, from the cards in your own hand
function worthOf(table, move) {
  if (move === '+' || move === '-') return -30;            // only if there is nothing better
  const card = move[0], rank = rankOf(card), suit = move.length > 1 ? Number(move[1]) : suitOf(card);
  const rest = table.hands[table.turn].replace(card, '');
  if (!rest) return 1000;                                  // the last card: you win
  let worth = 0;
  // Cards that fit on this one later on, so that you can go on playing
  for (const other of rest) if (suitOf(other) === suit || rankOf(other) === rank) worth += 2;
  // A wild card is worth keeping, unless you are nearly there or another player is
  const inDanger = table.hands.some((hand, player) => player !== table.turn && hand.length < 3);
  if (move.length > 1 || rank === JOKER) return worth - (inDanger || rest.length < 2 ? 4 : 20);
  worth += rules.cardPoints(table.variant, card) * .4;     // get rid of the expensive cards
  // Cards that hold the next player back, most of all when that player is nearly out of cards
  const { draw, skip, again } = rules.VARIANTS[table.variant];
  if (draw?.[rank] || rank === skip) worth += table.hands[rules.nextPlayer(table)].length < 3 ? 12 : 2;
  if (again?.includes(rank)) worth += 3;
  return worth;
}

/* ---------- Hard ---------- */

// The table as it could be: all cards you cannot see are shuffled and dealt again. A player who had to draw
// probably has no card of that suit and no wild card, so those go back to the draw pile, in exchange for others.
function imagine(table, player, random) {
  const copy = rules.copyOf(table);
  let hidden = shuffled(table.stock + table.hands.filter((_, other) => other !== player).join(''), random);
  copy.hands = table.hands.map((hand, other) => {
    if (other === player) return hand;
    let cards = hidden.slice(0, hand.length);
    hidden = hidden.slice(hand.length);
    if (table.missing[other] === -1) return cards;
    const unlikely = card => suitOf(card) === table.missing[other] || rules.isWild(table, card, other) || isJoker(card);
    for (const card of cards) {
      const swap = unlikely(card) && [...hidden].find(one => !unlikely(one));
      if (!swap) continue;
      cards = cards.replace(card, swap);
      hidden = hidden.replace(swap, card);
    }
    return cards;
  });
  copy.stock = hidden;
  return copy;
}

// Plays a round to the end, with everybody at the level medium. Better than 0 is good for this player.
function playOut(table, player, random) {
  for (let i = 0; i < 300 && !table.over; i++) rules.play(table, bestMove(table, rules.legalMoves(table)), random);
  if (table.over?.winner === player) return 1 + table.over.points[player] / 200;
  return -rules.handPoints(table.variant, table.hands[player]) / 200;
}

function imagineMove(table, moves, random) {
  const player = table.turn;
  // For a wild card, only think about the suits you have most of: that saves a lot of time
  const worths = new Map(moves.map(move => [move, worthOf(table, move)]));
  const bestSuit = card => Math.max(...moves.filter(move => move[0] === card).map(move => worths.get(move)));
  const candidates = moves.filter(move => move.length === 1 || worths.get(move) === bestSuit(move[0]));
  // Every move gets the same imagined cards, so that luck does not decide between them
  const totals = candidates.map(() => 0);
  for (let i = 0; i < GAMES_TO_IMAGINE; i++) {
    const world = imagine(table, player, random), seed = Math.floor(random() * 2 ** 32);
    candidates.forEach((move, index) => {
      const copy = rules.copyOf(world), same = makeSeededRandom(seed);
      rules.play(copy, move, same);
      totals[index] += playOut(copy, player, same);
    });
  }
  return candidates[totals.indexOf(Math.max(...totals))];
}
