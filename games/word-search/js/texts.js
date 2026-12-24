/*
  Word search, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. How it works is explained in language.js.
  Words that all games share, such as Hint, are in language.js. Those of all word games are in word-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Word search', nl: 'Woordzoeker', fr: 'Mots mêlés', de: 'Wortsuche' },

  // The ways to play
  message: { en: 'Secret message', nl: 'Geheime boodschap', fr: 'Message secret', de: 'Geheime Botschaft' },
  noList: { en: 'Without a list', nl: 'Zonder lijst', fr: 'Sans liste', de: 'Ohne Liste' },
  aboutClassic: { en: 'Find the words from the list', nl: 'Zoek de woorden uit de lijst', fr: 'Trouvez les mots de la liste', de: 'Finde die Wörter aus der Liste' },
  aboutMessage: { en: 'The letters that are left make one more word', nl: 'De letters die overblijven, vormen nog een woord', fr: 'Les lettres restantes forment encore un mot', de: 'Die übrigen Buchstaben ergeben noch ein Wort' },
  aboutNoList: { en: 'You only know the theme and the lengths', nl: 'Je kent alleen het thema en de lengtes', fr: 'Vous ne connaissez que le thème et les longueurs', de: 'Du kennst nur das Thema und die Längen' },
  levelAbout: { en: '{width} by {height}, {ways}', nl: '{width} bij {height}, {ways}', fr: '{width} sur {height}, {ways}', de: '{width} mal {height}, {ways}' },
  waysStraight: { en: 'across and down', nl: 'horizontaal en verticaal', fr: 'à l’horizontale et à la verticale', de: 'waagerecht und senkrecht' },
  waysSlanted: { en: 'also diagonal', nl: 'ook schuin', fr: 'aussi en diagonale', de: 'auch schräg' },
  waysAll: { en: 'in all directions, also backwards', nl: 'in alle richtingen, ook achterstevoren', fr: 'dans tous les sens, même à l’envers', de: 'in alle Richtungen, auch rückwärts' },
  savedAt: { en: '{level}, {n} of {all} words', nl: '{level}, {n} van {all} woorden', fr: '{level}, {n} mots sur {all}', de: '{level}, {n} von {all} Wörtern' },

  // During the game
  count: { en: '{n} of {all}', nl: '{n} van {all}', fr: '{n} sur {all}', de: '{n} von {all}' },
  start: { en: 'Drag over a word, or tap its first and last letter.', nl: 'Sleep over een woord, of tik op de eerste en de laatste letter.', fr: 'Glissez sur un mot, ou touchez sa première et sa dernière lettre.', de: 'Ziehe über ein Wort oder tippe auf den ersten und letzten Buchstaben.' },
  tapEnd: { en: 'Now tap the last letter of the word.', nl: 'Tik nu op de laatste letter van het woord.', fr: 'Touchez maintenant la dernière lettre du mot.', de: 'Tippe jetzt auf den letzten Buchstaben des Wortes.' },
  notInList: { en: '{word} is not one of the words.', nl: '{word} is geen van de woorden.', fr: '{word} n’est pas dans la liste.', de: '{word} ist keines der Wörter.' },
  hintStart: { en: '{word} starts here. Tap Hint again to mark it.', nl: '{word} begint hier. Tik nog eens op Hint om het te markeren.', fr: '{word} commence ici. Touchez encore Indice pour le marquer.', de: '{word} beginnt hier. Tippe noch einmal auf Tipp, um es zu markieren.' },
  hintHidden: { en: 'A word of {n} letters starts here. Tap Hint again to mark it.', nl: 'Hier begint een woord van {n} letters. Tik nog eens op Hint om het te markeren.', fr: 'Un mot de {n} lettres commence ici. Touchez encore Indice pour le marquer.', de: 'Hier beginnt ein Wort mit {n} Buchstaben. Tippe noch einmal auf Tipp, um es zu markieren.' },
  words: { en: 'Words to find', nl: 'Woorden om te zoeken', fr: 'Mots à trouver', de: 'Gesuchte Wörter' },
  foundWord: { en: '{word}, found', nl: '{word}, gevonden', fr: '{word}, trouvé', de: '{word}, gefunden' },
  hiddenWord: { en: 'A word of {n} letters', nl: 'Een woord van {n} letters', fr: 'Un mot de {n} lettres', de: 'Ein Wort mit {n} Buchstaben' },

  // At the end
  allFound: { en: 'All words found!', nl: 'Alle woorden gevonden!', fr: 'Tous les mots sont trouvés !', de: 'Alle Wörter gefunden!' },
  messageIs: { en: 'The letters that are left:', nl: 'De letters die overblijven:', fr: 'Les lettres restantes :', de: 'Die übrigen Buchstaben:' },
  statWords: { en: 'Words found', nl: 'Woorden gevonden', fr: 'Mots trouvés', de: 'Gefundene Wörter' },

  // How to play
  mainRule: {
    en: 'The words are hidden between the letters. Drag your finger from the first to the last letter of a word, or tap those two letters.',
    nl: 'De woorden zitten verstopt tussen de letters. Sleep met je vinger van de eerste naar de laatste letter van een woord, of tik op die twee letters.',
    fr: 'Les mots sont cachés entre les lettres. Glissez le doigt de la première à la dernière lettre d’un mot, ou touchez ces deux lettres.',
    de: 'Die Wörter sind zwischen den Buchstaben versteckt. Ziehe mit dem Finger vom ersten zum letzten Buchstaben eines Wortes oder tippe auf diese beiden.'
  },
  ruleStraight: { en: 'At this level, words go from left to right or from top to bottom.', nl: 'Op dit niveau gaan woorden van links naar rechts of van boven naar onder.', fr: 'À ce niveau, les mots vont de gauche à droite ou de haut en bas.', de: 'Auf dieser Stufe verlaufen die Wörter von links nach rechts oder von oben nach unten.' },
  ruleSlanted: { en: 'At this level, words can also be diagonal, but never backwards.', nl: 'Op dit niveau kunnen woorden ook schuin staan, maar nooit achterstevoren.', fr: 'À ce niveau, les mots peuvent aussi être en diagonale, mais jamais à l’envers.', de: 'Auf dieser Stufe können Wörter auch schräg stehen, aber nie rückwärts.' },
  ruleAll: { en: 'At this level, words go in all eight directions, also backwards.', nl: 'Op dit niveau gaan woorden in alle acht richtingen, ook achterstevoren.', fr: 'À ce niveau, les mots vont dans les huit directions, même à l’envers.', de: 'Auf dieser Stufe verlaufen die Wörter in alle acht Richtungen, auch rückwärts.' },
  ruleShare: { en: 'Words can cross and share letters.', nl: 'Woorden kunnen elkaar kruisen en letters delen.', fr: 'Les mots peuvent se croiser et partager des lettres.', de: 'Wörter können sich kreuzen und Buchstaben teilen.' },
  ruleMessage: { en: 'When you have all words, read the letters that are left from left to right. They make one more word of the theme.', nl: 'Heb je alle woorden? Lees dan de letters die overblijven van links naar rechts. Ze vormen nog een woord van het thema.', fr: 'Quand vous avez tous les mots, lisez les lettres restantes de gauche à droite. Elles forment encore un mot du thème.', de: 'Wenn du alle Wörter hast, lies die übrigen Buchstaben von links nach rechts. Sie ergeben noch ein Wort zum Thema.' },
  ruleNoList: { en: 'You see how long each word is, but not the word itself.', nl: 'Je ziet hoe lang elk woord is, maar niet het woord zelf.', fr: 'Vous voyez la longueur de chaque mot, mais pas le mot.', de: 'Du siehst, wie lang jedes Wort ist, aber nicht das Wort selbst.' },
  hintRule: { en: 'A hint shows where a word starts. Tap it again to mark that word.', nl: 'Een hint toont waar een woord begint. Tik nog eens om dat woord te markeren.', fr: 'Un indice montre où commence un mot. Touchez-le encore pour marquer ce mot.', de: 'Ein Tipp zeigt, wo ein Wort beginnt. Tippe noch einmal, um das Wort zu markieren.' }
};
