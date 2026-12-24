/*
  1560 Games Spades, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  words.js: what Spades shows and says: the texts at the players, the buttons in the middle and the rules.
  tricks-screen.js calls these, and explains at its top what each one is for.
*/

// The start of every name we save under. Do not change it after release: players would lose their games.
const STORAGE_NAME = 'spades';

// "2 of 4", or "nil" with the number of tricks that should not be there
function bidText({ bids, tricks }, seat) {
  if (bids[seat] === null) return '';
  if (bids[seat] === 0) return t('nil') + (tricks[seat] ? `: ${tricks[seat]}` : '');
  return t('wonOfBid', { won: tricks[seat], bid: bids[seat] });
}

const WORDS = {
  status: table => [t('yourBid', { text: bidText(table, 0) || '-' }), t('bags', { n: table.bags[0] })].join(' · '),
  seatText: bidText,

  /* Bidding */
  ask({ variant, bids }) {
    const partner = VARIANTS[variant].partners ? bids[2] : null, rule = VARIANTS[variant].bids;
    if (rule === 'suicide' && partner !== null) return t(partner === 0 ? 'askHigh' : 'askNil');
    return t({ free: 'askBid', suicide: 'askSuicide', whiz: 'askWhiz', mirror: 'askMirror' }[rule]);
  },
  panelOnly: ({ phase }) => phase === 'bid',               // your cards do nothing while you bid
  panel(table, picked, isReady) {
    if (!isReady) return '&nbsp;';
    const actions = RULES.actions(table);
    return `<div class="choices ${actions.length > 7 ? 'bids' : ''}">${actions.map(action =>
      `<button data-action="${action}" ${action === 'b0' ? '' : `aria-label="${t('tricksWon', { n: Number(action.slice(1)) })}"`}>${action === 'b0' ? t('nil') : action.slice(1)}</button>`).join('')}</div>`;
  },
  said: (before, action, name) => (action === 'b0' ? t('bidsNil', { name }) : t('bidsTricks', { name, n: Number(action.slice(1)) })),

  whyNot: ({ trick }) => (trick ? '' : t('notBroken')),

  describe(table) {
    const { variant } = table, lines = [];
    for (const side of GAME.sideList(table)) {
      const { bid, won, made, bags, penalty } = RULES.result(table, side), name = sideNames()[side];
      if (bid) lines.push(t(made ? 'didMake' : 'didFail', { name, won, bid }) + (bags ? ` ${t('newBags', { n: bags })}` : ''));
      if (penalty) lines.push(t('bagPenalty', { name }));
    }
    table.bids.forEach((bid, seat) => { if (bid === 0) lines.push(t(table.tricks[seat] ? 'nilFailed' : 'nilWorked', { name: nameOf(seat) })); });
    return lines;
  },
  help(variant) {
    const { partners, bids } = VARIANTS[variant];
    return [
      t('helpTricks'), t('helpSpades'), t(partners ? 'helpBid' : 'helpBidSolo'),
      ...(bids === 'free' ? [] : [t({ suicide: 'helpSuicide', whiz: 'helpWhiz', mirror: 'helpMirror' }[bids])]),
      t('helpNil', { n: NIL_POINTS }), t('helpBags'), t('helpBroken'), t('helpEnd', { n: LOWEST })
    ];
  }
};

// How many of your nils worked, for example "2/3"
const specialFacts = games => [[t('statNils'), sumOf(games, 'nils') ? `${sumOf(games, 'nilsMade')}/${sumOf(games, 'nils')}` : '-']];
