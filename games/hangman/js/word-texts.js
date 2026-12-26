/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  word-texts.js: the words that all word games share, in four languages.
  This file is the same in every word game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  // The themes, see word-themes.js
  animals: { en: 'Animals', nl: 'Dieren', fr: 'Animaux', de: 'Tiere' },
  food: { en: 'Food', nl: 'Eten', fr: 'Nourriture', de: 'Essen' },
  nature: { en: 'Nature', nl: 'Natuur', fr: 'Nature', de: 'Natur' },
  house: { en: 'At home', nl: 'In huis', fr: 'À la maison', de: 'Zu Hause' },
  clothes: { en: 'Clothes', nl: 'Kleding', fr: 'Vêtements', de: 'Kleidung' },
  travel: { en: 'Travel', nl: 'Op reis', fr: 'Voyage', de: 'Reisen' },
  body: { en: 'The body', nl: 'Het lichaam', fr: 'Le corps', de: 'Der Körper' },
  jobs: { en: 'Jobs', nl: 'Beroepen', fr: 'Métiers', de: 'Berufe' },
  music: { en: 'Music', nl: 'Muziek', fr: 'Musique', de: 'Musik' },
  school: { en: 'School', nl: 'School', fr: 'École', de: 'Schule' },
  town: { en: 'In town', nl: 'In de stad', fr: 'En ville', de: 'In der Stadt' },

  // On the start screen
  newWordTomorrow: { en: 'A new word is ready tomorrow.', nl: 'Morgen staat er een nieuw woord klaar.', fr: 'Un nouveau mot vous attend demain.', de: 'Morgen gibt es ein neues Wort.' },
  pickLevelNewWords: {
    en: 'Pick a difficulty. You get other words every time.',
    nl: 'Kies een niveau. Je krijgt elke keer andere woorden.',
    fr: 'Choisissez un niveau. Les mots changent à chaque fois.',
    de: 'Wähle eine Stufe. Du bekommst jedes Mal andere Wörter.'
  },

  // During the game
  timeLeft: { en: 'Time left {time}', nl: 'Resterende tijd {time}', fr: 'Temps restant {time}', de: 'Restzeit {time}' },
  timeUp: { en: 'Time is up!', nl: 'De tijd is om!', fr: 'Temps écoulé !', de: 'Die Zeit ist um!' },
  keyboard: { en: 'Keyboard', nl: 'Toetsenbord', fr: 'Clavier', de: 'Tastatur' },
  keyboardAbout: {
    en: 'Your choice counts for all word games.',
    nl: 'Je keuze geldt voor alle woordspellen.',
    fr: 'Votre choix vaut pour tous les jeux de mots.',
    de: 'Deine Wahl gilt für alle Wortspiele.'
  },
  enter: { en: 'Enter', nl: 'Enter', fr: 'Valider', de: 'Enter' },
  eraseLetter: { en: 'Erase a letter', nl: 'Letter wissen', fr: 'Effacer une lettre', de: 'Buchstaben löschen' },
  bestScoreNew: { en: 'That is your best score.', nl: 'Dat is je beste score.', fr: 'C’est votre meilleur score.', de: 'Das ist dein bestes Ergebnis.' },
  bestScoreOld: { en: 'Your best score is {n}.', nl: 'Je beste score is {n}.', fr: 'Votre meilleur score est de {n}.', de: 'Dein bestes Ergebnis ist {n}.' },

  // How to play
  languageRule: {
    en: 'The words are in the language you pick on the start screen. Every language keeps its own saved games.',
    nl: 'De woorden zijn in de taal die je op het startscherm kiest. Elke taal bewaart haar eigen spellen.',
    fr: 'Les mots sont dans la langue choisie à l’accueil. Chaque langue garde ses propres parties.',
    de: 'Die Wörter sind in der Sprache, die du auf dem Startbildschirm wählst. Jede Sprache hat ihre eigenen Spielstände.'
  },
  accentRule: {
    en: 'All words are in capitals, without accents.',
    nl: 'Alle woorden staan in hoofdletters, zonder accenten. IJ telt als twee letters.',
    fr: 'Les mots sont en majuscules, sans accents : É compte comme E, Ç comme C et Œ comme OE.',
    de: 'Alle Wörter stehen in Großbuchstaben. Ä, Ö und Ü sind eigene Buchstaben, ß wird zu SS.'
  }
});
