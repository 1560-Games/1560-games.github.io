/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  cards.js: a deck of playing cards for every card game: shuffling, reading, drawing and naming cards.
  This file is the same in every card game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". How the cards look is in cards.css, next to it.

  How a card is stored
  - One card is one letter, and a pile of cards is a text. So 'ABC' is a pile of three cards, with C on top.
    That is small to save, and quick to copy and compare.
  - Behind every letter is a number, and that number holds the card:
        64 + 16 x suit + rank        A is 65 = 64 + 0 + 1: suit 0, rank 1, the ace of spades
    The suits are 0 spades, 1 hearts, 2 clubs, 3 diamonds, so an odd suit is red.
    The ranks are 1 (ace) to 13 (king). A joker is rank 14, for games that use them. It also has a suit, but only
    to give it a colour.
  - A card that lies face down has 128 more: the same card, another letter.
  - A game with two decks can give the cards of the second deck 256 more, with secondDeck(). They look the same, but
    every card on the table then has its own letter. Solitaire games do not do that.
*/

const ACE = 1, JACK = 11, QUEEN = 12, KING = 13, JOKER = 14;
const SUITS = 4;

const cardOf = (suit, rank) => String.fromCharCode(64 + 16 * suit + rank);
const rankOf = card => card.charCodeAt(0) & 15;
const suitOf = card => card.charCodeAt(0) >> 4 & 3;
const isRed = card => (card.charCodeAt(0) & 16) !== 0;
const isDown = card => (card.charCodeAt(0) & 128) !== 0;
const isJoker = card => rankOf(card) === JOKER;

const faceUp = cards => String.fromCharCode(...[...cards].map(card => card.charCodeAt(0) & ~128));
const faceDown = cards => String.fromCharCode(...[...cards].map(card => card.charCodeAt(0) | 128));
const secondDeck = cards => String.fromCharCode(...[...cards].map(card => card.charCodeAt(0) | 256));
const turned = cards => [...cards].reverse().join('');       // the bottom card becomes the top card

/* ---------- Shuffling ---------- */

// Dice that always give the same throws for the same starting number (the "seed").
// The Daily game uses the date as seed, so everyone gets the same cards without a server.
function makeSeededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 2 ** 32;
  };
}

// One or more full decks as one pile, face up and in order.
// `suits` can be 1 or 2 to get the same number of cards with fewer different suits, as in Spider.
function makeDeck(decks = 1, suits = SUITS) {
  let cards = '';
  for (let i = 0; i < decks * SUITS; i++) {
    for (let rank = ACE; rank <= KING; rank++) cards += cardOf(i % suits, rank);
  }
  return cards;
}

// The same cards in a random order (the "Fisher-Yates" shuffle)
function shuffled(cards, random = Math.random) {
  const list = [...cards];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.join('');
}

/* ---------- Drawing ---------- */

const RANK_SIGNS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

// The shapes, drawn once. <use href="#suit-1"> shows a copy. No letters such as ♥, because
// phones like to replace those by an emoji.
const CARD_SHAPES = `<svg width="0" height="0" style="position: absolute" aria-hidden="true">
  <symbol id="suit-0" viewBox="0 0 24 24"><path d="M12 1.5C14 6 22 9.5 22 14.5A4.8 4.8 0 0 1 13.4 17.5C13.6 19.5 14.5 21.5 16 22.5H8C9.5 21.5 10.4 19.5 10.6 17.5A4.8 4.8 0 0 1 2 14.5C2 9.5 10 6 12 1.5Z"/></symbol>
  <symbol id="suit-1" viewBox="0 0 24 24"><path d="M12 22C-4 11 4 0 12 7C20 0 28 11 12 22Z"/></symbol>
  <symbol id="suit-2" viewBox="0 0 24 24"><path d="M12 1.5A5 5 0 0 1 16.2 9.2A5 5 0 1 1 13.3 16.5C13.5 19.5 14.5 21.5 16 22.5H8C9.5 21.5 10.5 19.5 10.7 16.5A5 5 0 1 1 7.8 9.2A5 5 0 0 1 12 1.5Z"/></symbol>
  <symbol id="suit-3" viewBox="0 0 24 24"><path d="M12 1L21 12L12 23L3 12Z"/></symbol>
  <symbol id="court-11" viewBox="0 0 24 14"><path d="M4 10.5H20V13.5H4ZM4.5 9.3C0 5 6 1.5 11.5 2.6C17 1.5 22.5 5 19.5 9.3ZM15.5 2.2L23.5 0C23.5 3 22 5 20 5.6C19 4 17.5 2.8 15.5 2.2Z"/></symbol>
  <symbol id="court-12" viewBox="0 0 24 14"><path d="M4 13L2 5L8 9L12 3L16 9L22 5L20 13Z"/><circle cx="2" cy="4" r="1.7"/><circle cx="12" cy="2" r="1.9"/><circle cx="22" cy="4" r="1.7"/></symbol>
  <symbol id="court-13" viewBox="0 0 24 14"><path d="M3 13V3L8 7L10.7 3.6H10.7V2.7H9.4V1.3H10.7V0H13.3V1.3H14.6V2.7H13.3V3.6L16 7L21 3V13Z"/></symbol>
  <symbol id="joker" viewBox="0 0 24 24"><path d="M12 1L15.2 8.6L23.4 9.3L17.1 14.6L19.1 22.6L12 18.3L4.9 22.6L6.9 14.6L.6 9.3L8.8 8.6Z"/></symbol>
</svg>`;

const shape = name => `<svg><use href="#${name}"/></svg>`;

// The inside of a card as HTML. The card itself is an element with the classes from cardClass().
function cardFace(card) {
  if (isDown(card)) return '';
  if (isJoker(card)) return `<b>${shape('joker')}</b><span>${shape('joker')}</span>`;
  const rank = rankOf(card), suit = shape('suit-' + suitOf(card));
  return `<b>${RANK_SIGNS[rank]}</b>${suit}<span>${rank >= JACK ? shape('court-' + rank) : ''}${suit}</span>`;
}

const cardClass = card => isDown(card) ? 'card down' : `card suit-${suitOf(card)} rank-${rankOf(card)}`;

// For screen readers: "7 of hearts", in Dutch "harten 7"
const cardName = card => isDown(card) ? t('cardDown') : isJoker(card) ? t('joker') : t('cardName', { rank: t('rank' + rankOf(card)), suit: t('suit' + suitOf(card)) });
