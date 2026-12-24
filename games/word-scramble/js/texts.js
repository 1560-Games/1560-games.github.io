/*
  Word scramble, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. How it works is explained in language.js.
  Words that all games share, such as Hint, are in language.js. Those of all word games are in word-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Word scramble', nl: 'Woordhussel', fr: 'Anagrammes', de: 'Wortsalat' },

  // The ways to play
  odd: { en: 'Odd letter out', nl: 'Letter te veel', fr: 'Lettre en trop', de: 'Ein Buchstabe zu viel' },
  timed: { en: 'Timed', nl: 'Tegen de tijd', fr: 'Contre la montre', de: 'Auf Zeit' },
  aboutClassic: { en: 'Five words with mixed-up letters', nl: 'Vijf woorden met gehusselde letters', fr: 'Cinq mots aux lettres mélangées', de: 'Fünf Wörter mit vertauschten Buchstaben' },
  aboutOdd: { en: 'One of the letters does not belong', nl: 'Een van de letters hoort er niet bij', fr: 'Une des lettres est de trop', de: 'Einer der Buchstaben gehört nicht dazu' },
  aboutTimed: { en: 'How many words in 3 minutes?', nl: 'Hoeveel woorden in 3 minuten?', fr: 'Combien de mots en 3 minutes ?', de: 'Wie viele Wörter in 3 Minuten?' },
  levelTheme: { en: '{a} to {b} letters, with the theme', nl: '{a} tot {b} letters, met het thema', fr: '{a} à {b} lettres, avec le thème', de: '{a} bis {b} Buchstaben, mit Thema' },
  levelNoTheme: { en: '{a} to {b} letters, without a theme', nl: '{a} tot {b} letters, zonder thema', fr: '{a} à {b} lettres, sans thème', de: '{a} bis {b} Buchstaben, ohne Thema' },
  savedAt: { en: '{level}, word {n} of {all}', nl: '{level}, woord {n} van {all}', fr: '{level}, mot {n} sur {all}', de: '{level}, Wort {n} von {all}' },
  savedTimed: { en: ['{n} word, {time} left', '{n} words, {time} left'], nl: ['{n} woord, nog {time}', '{n} woorden, nog {time}'], fr: ['{n} mot, reste {time}', '{n} mots, reste {time}'], de: ['{n} Wort, noch {time}', '{n} Wörter, noch {time}'] },

  // During the game
  wordOf: { en: 'Word {n} of {all}', nl: 'Woord {n} van {all}', fr: 'Mot {n} sur {all}', de: 'Wort {n} von {all}' },
  wordsDone: { en: ['{n} word', '{n} words'], nl: ['{n} woord', '{n} woorden'], fr: ['{n} mot', '{n} mots'], de: ['{n} Wort', '{n} Wörter'] },
  theme: { en: 'Theme: {name}', nl: 'Thema: {name}', fr: 'Thème : {name}', de: 'Thema: {name}' },
  noTheme: { en: 'No theme at this level', nl: 'Geen thema op dit niveau', fr: 'Pas de thème à ce niveau', de: 'Kein Thema auf dieser Stufe' },
  yourWord: { en: 'Your word', nl: 'Je woord', fr: 'Votre mot', de: 'Dein Wort' },
  letters: { en: 'Letters', nl: 'Letters', fr: 'Lettres', de: 'Buchstaben' },
  usedUp: { en: '{letter}, used', nl: '{letter}, gebruikt', fr: '{letter}, utilisée', de: '{letter}, verbraucht' },
  start: { en: 'Tap the letters in the right order.', nl: 'Tik de letters aan in de juiste volgorde.', fr: 'Touchez les lettres dans le bon ordre.', de: 'Tippe die Buchstaben in der richtigen Reihenfolge an.' },
  startOdd: { en: 'Tap the letters in order. One is left over.', nl: 'Tik de letters aan op volgorde. Eén blijft er over.', fr: 'Touchez les lettres dans l’ordre. Il en reste une.', de: 'Tippe die Buchstaben der Reihe nach an. Einer bleibt übrig.' },
  notIt: { en: 'That is not the word. Tap a letter to take it back.', nl: 'Dat is het woord niet. Tik op een letter om ze terug te nemen.', fr: 'Ce n’est pas le mot. Touchez une lettre pour la reprendre.', de: 'Das ist nicht das Wort. Tippe auf einen Buchstaben, um ihn zurückzunehmen.' },
  mix: { en: 'Mix', nl: 'Hussel', fr: 'Mélanger', de: 'Mischen' },
  erase: { en: 'Clear', nl: 'Wissen', fr: 'Effacer', de: 'Löschen' },
  skip: { en: 'Skip', nl: 'Overslaan', fr: 'Passer', de: 'Weiter' },
  skipped: { en: 'That was {word}.', nl: 'Dat was {word}.', fr: 'C’était {word}.', de: 'Das war {word}.' },

  // At the end
  allFound: { en: 'All words found!', nl: 'Alle woorden gevonden!', fr: 'Tous les mots sont trouvés !', de: 'Alle Wörter gefunden!' },
  timedText: { en: ['You found {n} word.', 'You found {n} words.'], nl: ['Je vond {n} woord.', 'Je vond {n} woorden.'], fr: ['Vous avez trouvé {n} mot.', 'Vous avez trouvé {n} mots.'], de: ['Du hast {n} Wort gefunden.', 'Du hast {n} Wörter gefunden.'] },
  statWords: { en: 'Words found', nl: 'Woorden gevonden', fr: 'Mots trouvés', de: 'Gefundene Wörter' },

  // How to play
  mainRule: {
    en: 'The letters of a word are mixed up. Tap them in the right order to build the word. When it is right, the next one comes by itself.',
    nl: 'De letters van een woord zijn door elkaar gehusseld. Tik ze in de juiste volgorde aan om het woord te maken. Is het juist, dan komt het volgende vanzelf.',
    fr: 'Les lettres d’un mot sont mélangées. Touchez-les dans le bon ordre pour former le mot. S’il est juste, le suivant arrive tout seul.',
    de: 'Die Buchstaben eines Wortes sind durcheinander. Tippe sie in der richtigen Reihenfolge an, um das Wort zu bilden. Wenn es stimmt, kommt das nächste von selbst.'
  },
  ruleBack: { en: 'Tap a letter in your word to take it back.', nl: 'Tik op een letter in je woord om ze terug te nemen.', fr: 'Touchez une lettre de votre mot pour la reprendre.', de: 'Tippe auf einen Buchstaben in deinem Wort, um ihn zurückzunehmen.' },
  ruleAlso: { en: 'Another word with exactly the same letters is also right.', nl: 'Een ander woord met precies dezelfde letters is ook goed.', fr: 'Un autre mot avec exactement les mêmes lettres est aussi accepté.', de: 'Ein anderes Wort mit genau denselben Buchstaben gilt auch.' },
  ruleOdd: { en: 'One letter does not belong and is left over at the end.', nl: 'Eén letter hoort er niet bij en blijft op het einde over.', fr: 'Une lettre est de trop et reste à la fin.', de: 'Ein Buchstabe gehört nicht dazu und bleibt am Ende übrig.' },
  ruleTimed: { en: 'You have three minutes. You can skip a word whenever you like.', nl: 'Je hebt drie minuten. Je mag een woord altijd overslaan.', fr: 'Vous avez trois minutes. Vous pouvez passer un mot quand vous voulez.', de: 'Du hast drei Minuten. Du kannst ein Wort jederzeit überspringen.' },
  hintRule: { en: 'A hint puts the next right letter in place.', nl: 'Een hint zet de volgende juiste letter op haar plaats.', fr: 'Un indice place la bonne lettre suivante.', de: 'Ein Tipp setzt den nächsten richtigen Buchstaben ein.' }
};
