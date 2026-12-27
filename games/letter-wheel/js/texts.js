/*
  Letter wheel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. How it works is explained in language.js.
  Words that all games share, such as Hint, are in language.js. Those of all word games are in word-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Letter wheel', nl: 'Letterwiel', fr: 'Roue des lettres', de: 'Buchstaben\u00ADrad' },

  // The ways to play
  middle: { en: 'Middle letter', nl: 'Middelste letter', fr: 'Lettre du milieu', de: 'Buchstabe in der Mitte' },
  mist: { en: 'In the mist', nl: 'In de mist', fr: 'Dans la brume', de: 'Im Nebel' },
  timed: { en: 'Timed', nl: 'Tegen de tijd', fr: 'Contre la montre', de: 'Auf Zeit' },
  aboutClassic: { en: 'Fill the crossword with the letters on the wheel', nl: 'Vul het kruiswoord met de letters op het wiel', fr: 'Remplissez la grille avec les lettres de la roue', de: 'Fülle das Kreuzworträtsel mit den Buchstaben am Rad' },
  aboutMiddle: { en: 'Every word has the letter in the middle', nl: 'In elk woord zit de letter in het midden', fr: 'Chaque mot contient la lettre du milieu', de: 'Jedes Wort enthält den Buchstaben in der Mitte' },
  aboutMist: { en: 'You only see the crossword when you find words', nl: 'Je ziet het kruiswoord pas als je woorden vindt', fr: 'La grille n’apparaît que quand vous trouvez des mots', de: 'Du siehst das Rätsel erst, wenn du Wörter findest' },
  aboutTimed: { en: 'How many points in 3 minutes?', nl: 'Hoeveel punten in 3 minuten?', fr: 'Combien de points en 3 minutes ?', de: 'Wie viele Punkte in 3 Minuten?' },
  levelLetters: { en: '{n} letters', nl: '{n} letters', fr: '{n} lettres', de: '{n} Buchstaben' },
  levelWords: { en: '{n} letters, about {words} words', nl: '{n} letters, ongeveer {words} woorden', fr: '{n} lettres, environ {words} mots', de: '{n} Buchstaben, etwa {words} Wörter' },
  savedAt: { en: '{level}, {n} of {all} words', nl: '{level}, {n} van {all} woorden', fr: '{level}, {n} mots sur {all}', de: '{level}, {n} von {all} Wörtern' },
  savedTimed: { en: ['{n} point, {time} left', '{n} points, {time} left'], nl: ['{n} punt, nog {time}', '{n} punten, nog {time}'], fr: ['{n} point, reste {time}', '{n} points, reste {time}'], de: ['{n} Punkt, noch {time}', '{n} Punkte, noch {time}'] },

  // During the game
  wordOf: { en: '{n} of {all} words', nl: '{n} van {all} woorden', fr: '{n} mots sur {all}', de: '{n} von {all} Wörtern' },
  wordsDone: { en: ['{n} word', '{n} words'], nl: ['{n} woord', '{n} woorden'], fr: ['{n} mot', '{n} mots'], de: ['{n} Wort', '{n} Wörter'] },
  points: { en: ['{n} point', '{n} points'], nl: ['{n} punt', '{n} punten'], fr: ['{n} point', '{n} points'], de: ['{n} Punkt', '{n} Punkte'] },
  letters: { en: 'Letters on the wheel', nl: 'Letters op het wiel', fr: 'Lettres de la roue', de: 'Buchstaben am Rad' },
  start: { en: 'Swipe over the letters to make a word, or tap them.', nl: 'Veeg over de letters om een woord te maken, of tik ze aan.', fr: 'Glissez sur les lettres pour former un mot, ou touchez-les.', de: 'Wische über die Buchstaben, um ein Wort zu bilden, oder tippe sie an.' },
  startMiddle: { en: 'Swipe a word that has the letter in the middle.', nl: 'Veeg een woord met de letter in het midden erin.', fr: 'Formez un mot qui contient la lettre du milieu.', de: 'Wische ein Wort, in dem der Buchstabe in der Mitte vorkommt.' },
  startMist: { en: 'Swipe a word. If it is in the crossword, it appears out of the mist.', nl: 'Veeg een woord. Staat het in het kruiswoord, dan komt het uit de mist.', fr: 'Formez un mot. S’il est dans la grille, il sort de la brume.', de: 'Wische ein Wort. Wenn es im Rätsel steht, taucht es aus dem Nebel auf.' },
  startTimed: { en: 'Long words are worth more. After five words you get other letters.', nl: 'Lange woorden zijn meer waard. Na vijf woorden krijg je andere letters.', fr: 'Les mots longs valent plus. Après cinq mots, les lettres changent.', de: 'Lange Wörter zählen mehr. Nach fünf Wörtern bekommst du andere Buchstaben.' },
  found: { en: '{word} is right!', nl: '{word} is goed!', fr: '{word}, bien trouvé !', de: '{word} ist richtig!' },
  foundPoints: { en: ['{word}: {n} point', '{word}: {n} points'], nl: ['{word}: {n} punt', '{word}: {n} punten'], fr: ['{word} : {n} point', '{word} : {n} points'], de: ['{word}: {n} Punkt', '{word}: {n} Punkte'] },
  extra: { en: ['{word} is an extra word. You have {n}.', '{word} is an extra word. You have {n}.'], nl: ['{word} is een extra woord. Je hebt er {n}.', '{word} is een extra woord. Je hebt er {n}.'], fr: ['{word} est un mot en plus. Vous en avez {n}.', '{word} est un mot en plus. Vous en avez {n}.'], de: ['{word} ist ein Zusatzwort. Du hast {n}.', '{word} ist ein Zusatzwort. Du hast {n}.'] },
  extraCount: { en: ['{n} extra word', '{n} extra words'], nl: ['{n} extra woord', '{n} extra woorden'], fr: ['{n} mot en plus', '{n} mots en plus'], de: ['{n} Zusatzwort', '{n} Zusatzwörter'] },
  again: { en: 'You already have {word}.', nl: '{word} heb je al.', fr: 'Vous avez déjà {word}.', de: '{word} hast du schon.' },
  short: { en: 'A word has at least three letters.', nl: 'Een woord heeft minstens drie letters.', fr: 'Un mot a au moins trois lettres.', de: 'Ein Wort hat mindestens drei Buchstaben.' },
  noMiddle: { en: 'The {letter} in the middle has to be in the word.', nl: 'De {letter} in het midden moet in het woord zitten.', fr: 'Le mot doit contenir le {letter} du milieu.', de: 'Das {letter} in der Mitte muss im Wort vorkommen.' },
  noWord: { en: '{word} is not in our word list.', nl: '{word} staat niet in onze woordenlijst.', fr: '{word} n’est pas dans notre liste de mots.', de: '{word} steht nicht in unserer Wortliste.' },
  mix: { en: 'Mix', nl: 'Hussel', fr: 'Mélanger', de: 'Mischen' },
  erase: { en: 'Clear', nl: 'Wissen', fr: 'Effacer', de: 'Löschen' },
  skip: { en: 'Skip', nl: 'Verder', fr: 'Passer', de: 'Weiter' },
  ready: { en: 'Enter', nl: 'Klaar', fr: 'Valider', de: 'Fertig' },

  // At the end
  allFound: { en: 'All words found!', nl: 'Alle woorden gevonden!', fr: 'Tous les mots sont trouvés !', de: 'Alle Wörter gefunden!' },
  extraText: { en: ['You also found {n} extra word.', 'You also found {n} extra words.'], nl: ['Je vond ook {n} extra woord.', 'Je vond ook {n} extra woorden.'], fr: ['Vous avez aussi trouvé {n} mot en plus.', 'Vous avez aussi trouvé {n} mots en plus.'], de: ['Du hast auch {n} Zusatzwort gefunden.', 'Du hast auch {n} Zusatzwörter gefunden.'] },
  timedText: { en: ['You found {n} word: {points}.', 'You found {n} words: {points}.'], nl: ['Je vond {n} woord: {points}.', 'Je vond {n} woorden: {points}.'], fr: ['Vous avez trouvé {n} mot : {points}.', 'Vous avez trouvé {n} mots : {points}.'], de: ['Du hast {n} Wort gefunden: {points}.', 'Du hast {n} Wörter gefunden: {points}.'] },
  statWords: { en: 'Words found', nl: 'Woorden gevonden', fr: 'Mots trouvés', de: 'Gefundene Wörter' },

  // How to play
  mainRule: {
    en: 'Make words with the letters on the wheel. Swipe from letter to letter and let go at the end of the word. Find all words of the puzzle.',
    nl: 'Maak woorden met de letters op het wiel. Veeg van letter naar letter en laat los op het einde van het woord. Vind alle woorden van de puzzel.',
    fr: 'Formez des mots avec les lettres de la roue. Glissez de lettre en lettre et relâchez à la fin du mot. Trouvez tous les mots de la grille.',
    de: 'Bilde Wörter mit den Buchstaben am Rad. Wische von Buchstabe zu Buchstabe und lass am Ende des Wortes los. Finde alle Wörter des Rätsels.'
  },
  ruleTap: { en: 'You can also tap or type the letters and then press Enter.', nl: 'Je kan de letters ook aantikken of typen en daarna op Klaar tikken.', fr: 'Vous pouvez aussi toucher ou taper les lettres, puis Valider.', de: 'Du kannst die Buchstaben auch antippen oder eintippen und dann auf Fertig tippen.' },
  ruleOnce: { en: 'You can use every letter on the wheel once per word. A word has at least three letters.', nl: 'Je mag elke letter op het wiel één keer per woord gebruiken. Een woord heeft minstens drie letters.', fr: 'Chaque lettre de la roue sert une seule fois par mot. Un mot a au moins trois lettres.', de: 'Jeder Buchstabe am Rad zählt pro Wort nur einmal. Ein Wort hat mindestens drei Buchstaben.' },
  ruleExtra: { en: 'Words that are right but not in the puzzle count as extra words. They are below the puzzle, tap them to see the whole list.', nl: 'Juiste woorden die niet in de puzzel staan, tellen als extra woorden. Ze staan onder de puzzel, tik erop voor de hele lijst.', fr: 'Les mots justes qui ne sont pas dans la grille comptent comme mots en plus. Ils sont sous la grille, touchez-les pour voir toute la liste.', de: 'Richtige Wörter, die nicht im Rätsel stehen, zählen als Zusatzwörter. Sie stehen unter dem Rätsel, tippe darauf für die ganze Liste.' },
  ruleMiddle: { en: 'The letter in the middle is in every word. The short words come first, in the order of the alphabet.', nl: 'De letter in het midden zit in elk woord. De korte woorden staan eerst, in de volgorde van het alfabet.', fr: 'La lettre du milieu est dans chaque mot. Les mots courts viennent d’abord, dans l’ordre alphabétique.', de: 'Der Buchstabe in der Mitte ist in jedem Wort. Die kurzen Wörter kommen zuerst, in der Reihenfolge des Alphabets.' },
  ruleMist: { en: 'The crossword is hidden. The words you find show how it goes on.', nl: 'Het kruiswoord is verborgen. De woorden die je vindt, tonen hoe het verder loopt.', fr: 'La grille est cachée. Les mots trouvés montrent comment elle continue.', de: 'Das Rätsel ist versteckt. Die Wörter, die du findest, zeigen, wie es weitergeht.' },
  ruleTimed: { en: 'You have three minutes. A word of three letters is worth 1 point, and every extra letter 1 more. After five words you get other letters, or earlier with Skip.', nl: 'Je hebt drie minuten. Een woord van drie letters is 1 punt waard, en elke letter meer nog 1 punt. Na vijf woorden krijg je andere letters, of vroeger met Verder.', fr: 'Vous avez trois minutes. Un mot de trois lettres vaut 1 point, et chaque lettre de plus 1 point. Après cinq mots, les lettres changent, ou plus tôt avec Passer.', de: 'Du hast drei Minuten. Ein Wort mit drei Buchstaben zählt 1 Punkt, jeder weitere Buchstabe 1 Punkt mehr. Nach fünf Wörtern bekommst du andere Buchstaben, mit Weiter auch früher.' },
  hintRule: { en: 'A hint shows one letter of the puzzle.', nl: 'Een hint toont één letter van de puzzel.', fr: 'Un indice montre une lettre de la grille.', de: 'Ein Tipp zeigt einen Buchstaben des Rätsels.' }
};
