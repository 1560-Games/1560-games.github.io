/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  arcade-texts.js: the words that all arcade games share. A game's own words are in its texts.js, and win.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy" to copy it to all games.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const ARCADE_TEXTS = {
  // While playing
  pause: { en: 'Pause', nl: 'Pauze', fr: 'Pause', de: 'Pause' },
  swipeToStart: { en: 'Swipe to start', nl: 'Veeg om te beginnen', fr: 'Balayez pour commencer', de: 'Wische zum Starten' },
  swipeToGoOn: { en: 'Swipe to go on', nl: 'Veeg om verder te gaan', fr: 'Balayez pour continuer', de: 'Wische zum Weiterspielen' },
  tapToStart: { en: 'Tap to start', nl: 'Tik om te beginnen', fr: 'Touchez pour commencer', de: 'Tippe zum Starten' },
  tapToGoOn: { en: 'Tap to go on', nl: 'Tik om verder te gaan', fr: 'Touchez pour continuer', de: 'Tippe zum Weiterspielen' },
  best: { en: 'Best {n}', nl: 'Beste {n}', fr: 'Record {n}', de: 'Rekord {n}' },
  points: { en: ['{n} point', '{n} points'], nl: ['{n} punt', '{n} punten'], fr: ['{n} point', '{n} points'], de: ['{n} Punkt', '{n} Punkte'] },
  up: { en: 'Up', nl: 'Omhoog', fr: 'Haut', de: 'Hoch' },
  down: { en: 'Down', nl: 'Omlaag', fr: 'Bas', de: 'Runter' },
  left: { en: 'Left', nl: 'Links', fr: 'Gauche', de: 'Links' },
  right: { en: 'Right', nl: 'Rechts', fr: 'Droite', de: 'Rechts' },
  arrows: { en: 'Arrows', nl: 'Pijlen', fr: 'Flèches', de: 'Pfeile' },

  // The start screen
  playedToday: { en: 'Played, a new one tomorrow', nl: 'Gespeeld, morgen een nieuw', fr: 'Terminé, une nouvelle partie demain', de: 'Gespielt, morgen gibt es ein neues' },
  bestToday: { en: 'Best today: {n}', nl: 'Beste vandaag: {n}', fr: 'Record du jour : {n}', de: 'Bestwert heute: {n}' },
  bestScores: { en: 'Best: {scores}', nl: 'Beste: {scores}', fr: 'Record : {scores}', de: 'Bestwert: {scores}' },

  pickRules: { en: 'Pick the rules.', nl: 'Kies de regels.', fr: 'Choisissez les règles.', de: 'Wähle die Regeln.' },

  // Options
  sound: { en: 'Sound', nl: 'Geluid', fr: 'Son', de: 'Ton' },
  showArrows: { en: 'Show arrow buttons', nl: 'Toon pijlknoppen', fr: 'Afficher des flèches', de: 'Pfeiltasten anzeigen' },
  showArrowsInfo: { en: 'If you would rather tap than swipe', nl: 'Als je liever tikt dan veegt', fr: 'Si vous préférez toucher plutôt que balayer', de: 'Wenn du lieber tippst als wischst' },
  dropSure: { en: 'Tap again to drop this game', nl: 'Tik nog eens om dit spel te stoppen', fr: 'Touchez encore pour abandonner', de: 'Zum Abbrechen noch einmal tippen' },

  // The pop-up at the end
  isBestToday: { en: 'This is your best score today.', nl: 'Dit is je beste score van vandaag.', fr: 'C’est votre meilleur score du jour.', de: 'Das ist heute dein bestes Ergebnis.' },
  yourBestToday: { en: 'Your best is {n} today.', nl: 'Je beste score van vandaag is {n}.', fr: 'Votre meilleur score du jour est {n}.', de: 'Dein bestes Ergebnis heute ist {n}.' },
  isBestLevel: { en: 'This is your best score on {level}.', nl: 'Dit is je beste score op niveau {level}.', fr: 'C’est votre meilleur score au niveau {level}.', de: 'Das ist dein bestes Ergebnis auf Stufe {level}.' },
  yourBestLevel: { en: 'Your best is {n} on {level}.', nl: 'Je beste score op niveau {level} is {n}.', fr: 'Votre meilleur score au niveau {level} est {n}.', de: 'Dein bestes Ergebnis auf Stufe {level} ist {n}.' },
  playAgain: { en: 'Play again', nl: 'Opnieuw spelen', fr: 'Rejouer', de: 'Noch einmal spielen' },
  startNumber: { en: 'Start', nl: 'Start', fr: 'Commencer', de: 'Start' },
  otherLevel: { en: 'Other level', nl: 'Ander niveau', fr: 'Autre niveau', de: 'Andere Stufe' },
  otherRules: { en: 'Other rules', nl: 'Andere regels', fr: 'Autres règles', de: 'Andere Regeln' }
};
for (const [key, versions] of Object.entries(ARCADE_TEXTS)) TEXTS[key] ??= versions;
