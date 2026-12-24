/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  card-table-texts.js: the words that go with card-table.js, in four languages.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  you: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  playerNumber: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  dealer: { en: 'dealer', nl: 'deler', fr: 'donneur', de: 'Geber' },
  cardCount: { en: ['{n} card', '{n} cards'], nl: ['{n} kaart', '{n} kaarten'], fr: ['{n} carte', '{n} cartes'], de: ['{n} Karte', '{n} Karten'] },
  points: { en: ['{n} point', '{n} points'], nl: ['{n} punt', '{n} punten'], fr: ['{n} point', '{n} points'], de: ['{n} Punkt', '{n} Punkte'] },
  roundNumber: { en: 'Round {n}', nl: 'Ronde {n}', fr: 'Manche {n}', de: 'Runde {n}' },
  total: { en: 'Total', nl: 'Totaal', fr: 'Total', de: 'Gesamt' },
  passPhone: { en: 'Pass the phone to {name}', nl: 'Geef de telefoon aan {name}', fr: 'Passez le téléphone : {name}', de: 'Gib das Handy weiter: {name}' },
  passPhoneInfo: { en: 'The cards stay hidden until you are ready.', nl: 'De kaarten blijven verborgen tot je klaar bent.', fr: 'Les cartes restent cachées jusqu’à ce que vous soyez prêt.', de: 'Die Karten bleiben verdeckt, bis du so weit bist.' },
  passReady: { en: 'I am {name}', nl: 'Ik ben {name}', fr: 'Je suis {name}', de: 'Ich bin {name}' }
});
