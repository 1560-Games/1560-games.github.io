/*
  1560 Games Hearts, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  words.js: what Hearts shows and says: the texts at the players, the buttons in the middle and the rules.
  tricks-screen.js calls these, and explains at its top what each one is for.
*/

// The start of every name we save under. Do not change it after release: players would lose their games.
const STORAGE_NAME = 'hearts';

const WORDS = {
  status: ({ variant, taken }) => t('thisRound', { n: pointsOfCards(variant, taken[0]) }),
  seatText({ variant, taken, phase }, seat) {
    const points = pointsOfCards(variant, taken[seat]);
    return phase === 'pass' || !taken[seat] ? '' : t('roundPoints', { n: points > 0 ? '+' + points : points });
  },

  /* Passing three cards */
  pickCount: ({ phase }) => (phase === 'pass' ? PASS_COUNT : 0),
  ask: ({ pass }) => t('choosePass', { name: nameOf(pass) }),
  panel: ({ pass }, picked, isReady) => `<div class="choices"><button class="strong" data-pass ${isReady && picked.length === PASS_COUNT ? '' : 'disabled'}>${t('passTo', { name: asHtml(nameOf(pass)), n: picked.length })}</button></div>`,
  said: () => '',
  // The new cards stand up a little until you have played your first card
  received: ({ phase, pass, given, gone, hands }) => (phase === 'play' && pass && !gone[0] ? given[(hands.length - pass) % hands.length] : ''),

  whyNot(table, card) {
    const { trick, played, hands } = table;
    if (!played) return t('twoStarts');
    if (!trick) return t('notBroken');
    const canFollow = hasSuit(table, hands[0], suitOf(trick[0]));
    return !canFollow || suitOf(card) === suitOf(trick[0]) ? t('noPointsYet') : '';
  },
  // All cards with points are gone
  isDecided: ({ variant, trick, hands }) => !trick && ![...hands.join('')].some(card => pointsOfCard(variant, card)),

  describe(table) {
    const shooter = table.hands.findIndex((_, seat) => RULES.shotMoon(table, seat));
    if (shooter === -1) return [];
    return [t(shooter ? 'theyMoon' : 'youMoon', { name: nameOf(shooter), n: ALL_POINTS[table.variant] })];
  },
  help(variant) {
    const { points, hearts, strict, moon, players } = VARIANTS[variant], queen = points[QUEEN_OF_SPADES];
    return [
      t('helpGoal'), t('helpTricks'),
      variant === 'maria' ? t('helpMaria') : t(hearts === 'rank' ? 'helpSpot' : 'helpPoints', { n: queen }),
      ...(points[JACK_OF_DIAMONDS] ? [t('helpJack')] : []),
      t(variant === 'maria' ? 'helpPassRight' : players === 3 ? 'helpPassThree' : 'helpPass'),
      ...(strict ? [t('helpStrict')] : []),
      ...(moon ? [t('helpMoon', { n: ALL_POINTS[variant] })] : [])
    ];
  }
};

const specialFacts = games => [[t('statMoons'), sumOf(games, 'moons')]];
