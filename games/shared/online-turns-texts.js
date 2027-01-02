/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-turns-texts.js: the words of online-turns.js, word-online.js and arcade-online.js. Load it after online-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

Object.assign(TEXTS, {
  onlineYou: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  onlineYourMove: { en: 'Your turn', nl: 'Jij bent aan de beurt', fr: 'À vous de jouer', de: 'Du bist dran' },
  onlineStart: { en: 'Start', nl: 'Beginnen', fr: 'Commencer', de: 'Starten' },
  onlineYouWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous avez gagné !', de: 'Du gewinnst!' },
  onlineDraw: { en: 'A draw', nl: 'Gelijkspel', fr: 'Égalité', de: 'Unentschieden' },
  onlineReady: { en: 'You are done!', nl: 'Jij bent klaar!', fr: 'Vous avez fini !', de: 'Du bist fertig!' },
  onlineStillPlaying: { en: '{name} is still playing', nl: '{name} is nog bezig', fr: '{name} joue encore', de: '{name} spielt noch' },
  onlineResultLater: { en: 'You see who won as soon as {name} is done too.', nl: 'Je ziet wie wint zodra {name} ook klaar is.', fr: 'Vous verrez qui gagne dès que {name} aura fini aussi.', de: 'Du siehst, wer gewinnt, sobald {name} auch fertig ist.' },
  onlineDone: { en: '{n} done', nl: '{n} gedaan', fr: ['{n} fait', '{n} faits'], de: '{n} fertig' },
  onlineAllDone: { en: 'ready', nl: 'klaar', fr: 'fini', de: 'fertig' }
});
