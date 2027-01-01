/*
  1560 Games Euchre, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  words.js: what Euchre shows and says: the texts at the players, the buttons in the middle and the rules.
  tricks-screen.js calls these, and explains at its top what each one is for.
*/

// The start of every name we save under. Do not change it after release: players would lose their games.
const STORAGE_NAME = 'euchre';

const WORDS = {
  // The trumps, and who chose them
  status: ({ trumps, maker }) => (trumps === -1 ? t('noTrumps') : `${t('trumps')} ${suitSign(trumps)} · ${asHtml(nameOf(maker))}`),
  seatText({ phase, tricks, out }, seat) {
    if (out === seat) return t('sitsOut');
    return phase === 'play' || phase === 'done' ? t('tricksWon', { n: tricks[seat] }) : '';
  },

  /* Choosing trumps */
  ask({ phase, turn, dealer, up }) {
    if (phase === 'discard') return t('askDiscard');
    if (phase === 'blind') return t('askBlind');
    if (phase === 'name') return t('askName');
    const suit = t('suit' + suitOf(up));
    return turn === dealer ? t('askTake') : t('askOrder', { suit: suit[0].toUpperCase() + suit.slice(1), name: nameOf(dealer) });
  },
  hidden: ({ phase, dealer }) => phase === 'blind' && dealer === 0,
  panelOnly: ({ phase }) => phase !== 'play' && phase !== 'discard',
  panel(table, picked, isReady) {
    const { phase, up } = table;
    if (phase === 'discard') return '&nbsp;';
    const card = phase === 'name' ? '' : `<span class="up-card"><span class="${cardClass(up)}" role="img" aria-label="${cardName(up)}">${cardFace(up)}</span></span>`;
    if (!isReady) return `<div class="turned">${card || '&nbsp;'}</div>`;
    const actions = RULES.actions(table), can = action => actions.includes(action);
    const button = (action, html, label = '') => (can(action) ? `<button data-action="${action}" ${label && `aria-label="${label}"`}>${html}</button>` : '');
    const suits = letter => [0, 1, 2, 3].map(suit => button(letter + suit, suitSign(suit))).join('');
    const buttons = phase === 'order'
      ? button('take', `${t('trumps')} ${suitSign(suitOf(up))}`) + button('alone', t('alone')) + button('pass', t('pass'))
      : suits('s') + button('pass', t('pass')) + (can('a1') || can('a0') ? `<div class="choices alone"><b>${t('alone')}</b>${suits('a')}</div>` : '');
    return `<div class="turned">${card}<div class="choices">${buttons}</div></div>`;
  },
  said({ phase, up }, action, name) {
    if (phase === 'discard') return '';
    if (action === 'pass') return t('saysPass', { name });
    const suit = t('suit' + (phase === 'order' ? suitOf(up) : action[1]));
    return t(action[0] === 'a' ? 'saysAlone' : 'saysSuit', { name, suit });
  },

  whyNot: () => '',

  describe(table) {
    const { maker, trumps, alone } = table, { won, made, points, side } = RULES.result(table), pairs = GAME.sides(table.variant) === 2;
    const names = sideNames(), others = pairs ? names[1 - side] : names.filter((_, i) => i !== side).join(', ');
    return [
      t(maker ? 'theyChose' : 'youChose', { name: nameOf(maker), suit: t('suit' + trumps) }) + (alone ? ` ${t('wasAlone')}` : ''),
      t(made ? 'didMake' : 'didFail', { n: won, points, name: made ? names[side] : others })
    ];
  },
  help(variant) {
    const { players, benny, stick, partnerAlone, lowest } = VARIANTS[variant], pairs = players === 4;
    return [
      t('helpTricks'), t(pairs ? 'helpGoal' : 'helpGoalThree', { n: lowest }), t('helpJacks'), t('helpOrder'), t(stick ? 'helpStick' : 'helpAllPass'),
      ...(benny ? [t('helpBenny')] : []), ...(partnerAlone ? [t('helpPartnerAlone')] : []),
      ...(pairs ? [t('helpAlone'), t('helpPoints')] : [t('helpPointsThree')])
    ];
  }
};

// How often it worked when you chose trumps
const specialFacts = games => [[t('statMade'), percent(sumOf(games, 'made'), sumOf(games, 'called'))]];
