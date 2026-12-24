/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  card-texts.js: the names of the cards, in four languages. Every card game uses them.
  This file is the same in every card game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  cardName: { en: '{rank} of {suit}', nl: '{suit} {rank}', fr: '{rank} de {suit}', de: '{suit} {rank}' },
  cardDown: { en: 'face-down card', nl: 'dichte kaart', fr: 'carte cachée', de: 'verdeckte Karte' },
  joker: { en: 'joker', nl: 'joker', fr: 'joker', de: 'Joker' },
  suit0: { en: 'spades', nl: 'schoppen', fr: 'pique', de: 'Pik' },
  suit1: { en: 'hearts', nl: 'harten', fr: 'cœur', de: 'Herz' },
  suit2: { en: 'clubs', nl: 'klaveren', fr: 'trèfle', de: 'Kreuz' },
  suit3: { en: 'diamonds', nl: 'ruiten', fr: 'carreau', de: 'Karo' },
  rank1: { en: 'ace', nl: 'aas', fr: 'as', de: 'Ass' },
  rank2: { en: '2', nl: '2', fr: '2', de: '2' },
  rank3: { en: '3', nl: '3', fr: '3', de: '3' },
  rank4: { en: '4', nl: '4', fr: '4', de: '4' },
  rank5: { en: '5', nl: '5', fr: '5', de: '5' },
  rank6: { en: '6', nl: '6', fr: '6', de: '6' },
  rank7: { en: '7', nl: '7', fr: '7', de: '7' },
  rank8: { en: '8', nl: '8', fr: '8', de: '8' },
  rank9: { en: '9', nl: '9', fr: '9', de: '9' },
  rank10: { en: '10', nl: '10', fr: '10', de: '10' },
  rank11: { en: 'jack', nl: 'boer', fr: 'valet', de: 'Bube' },
  rank12: { en: 'queen', nl: 'vrouw', fr: 'dame', de: 'Dame' },
  rank13: { en: 'king', nl: 'heer', fr: 'roi', de: 'König' }
});
