/*
  Crossword, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. How it works is explained in language.js.
  Words that all games share, such as Hint, are in language.js. Those of all word games are in word-texts.js.
  The words and clues of the crosswords are in clues.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Crossword', nl: 'Kruiswoord', fr: 'Mots croisés', de: 'Kreuzwort\u00ADrätsel' },

  // The ways to play
  translate: { en: 'Translate', nl: 'Vertalen', fr: 'Traduire', de: 'Übersetzen' },
  code: { en: 'Number code', nl: 'Cijfercode', fr: 'Code chiffré', de: 'Zahlencode' },
  fit: { en: 'Fit the words', nl: 'Woorden passen', fr: 'Mots à placer', de: 'Wörter einpassen' },
  aboutClassic: { en: 'Read the clue, fill in the word', nl: 'Lees de omschrijving, vul het woord in', fr: 'Lisez la définition, écrivez le mot', de: 'Lies den Hinweis, trag das Wort ein' },
  aboutTranslate: { en: 'The clue is the word in another language', nl: 'De omschrijving is het woord in een andere taal', fr: 'La définition est le mot dans une autre langue', de: 'Der Hinweis ist das Wort in einer anderen Sprache' },
  aboutCode: { en: 'Every letter is a number. Crack the code', nl: 'Elke letter is een cijfer. Kraak de code', fr: 'Chaque lettre est un nombre. Trouvez le code', de: 'Jeder Buchstabe ist eine Zahl. Knack den Code' },
  aboutFit: { en: 'You get the words. Where do they go?', nl: 'Je krijgt de woorden. Waar horen ze?', fr: 'Vous avez les mots. Où vont-ils ?', de: 'Du hast die Wörter. Wohin gehören sie?' },
  en: { en: 'From English', nl: 'Uit het Engels', fr: 'De l’anglais', de: 'Aus dem Englischen' },
  nl: { en: 'From Dutch', nl: 'Uit het Nederlands', fr: 'Du néerlandais', de: 'Aus dem Niederländischen' },
  fr: { en: 'From French', nl: 'Uit het Frans', fr: 'Du français', de: 'Aus dem Französischen' },
  de: { en: 'From German', nl: 'Uit het Duits', fr: 'De l’allemand', de: 'Aus dem Deutschen' },
  pickLanguage: { en: 'Pick the language of the clues.', nl: 'Kies de taal van de omschrijvingen.', fr: 'Choisissez la langue des définitions.', de: 'Wähle die Sprache der Hinweise.' },
  levelWords: { en: 'About {n} words', nl: 'Ongeveer {n} woorden', fr: 'Environ {n} mots', de: 'Etwa {n} Wörter' },
  savedAt: { en: '{level}, {n} of {all} words', nl: '{level}, {n} van {all} woorden', fr: '{level}, {n} mots sur {all}', de: '{level}, {n} von {all} Wörtern' },

  // During the game
  wordOf: { en: '{n} of {all} words', nl: '{n} van {all} woorden', fr: '{n} mots sur {all}', de: '{n} von {all} Wörtern' },
  across: { en: 'Across', nl: 'Horizontaal', fr: 'Horizontal', de: 'Waagerecht' },
  down: { en: 'Down', nl: 'Verticaal', fr: 'Vertical', de: 'Senkrecht' },
  clues: { en: 'All clues', nl: 'Alles', fr: 'Tout voir', de: 'Alle' },
  allClues: { en: 'All clues', nl: 'Alle omschrijvingen', fr: 'Toutes les définitions', de: 'Alle Hinweise' },
  previousWord: { en: 'Previous word', nl: 'Vorige woord', fr: 'Mot précédent', de: 'Voriges Wort' },
  nextWord: { en: 'Next word', nl: 'Volgende woord', fr: 'Mot suivant', de: 'Nächstes Wort' },
  goOn: { en: 'Next', nl: 'Verder', fr: 'Suite', de: 'Weiter' },
  check: { en: 'Check', nl: 'Controle', fr: 'Vérifier', de: 'Prüfen' },
  noClue: { en: 'No clue for this word. Use the numbers.', nl: 'Geen omschrijving. Gebruik de cijfers.', fr: 'Pas de définition. Servez-vous des nombres.', de: 'Kein Hinweis. Nutze die Zahlen.' },
  pickWord: { en: 'Which word of {n} letters goes here?', nl: 'Welk woord van {n} letters past hier?', fr: 'Quel mot de {n} lettres va ici ?', de: 'Welches Wort mit {n} Buchstaben passt hier?' },
  tapToTake: { en: 'Tap {word} in the list to take it back.', nl: 'Tik op {word} in de lijst om het terug te nemen.', fr: 'Touchez {word} dans la liste pour le reprendre.', de: 'Tippe in der Liste auf {word}, um es zurückzunehmen.' },
  startWord: { en: 'This word was there from the start.', nl: 'Dit woord stond er al.', fr: 'Ce mot était là dès le début.', de: 'Dieses Wort war schon da.' },
  doesNotFit: { en: '{word} does not fit there.', nl: '{word} past daar niet.', fr: '{word} ne va pas là.', de: '{word} passt dort nicht.' },
  taken: { en: '{letter} already has another number.', nl: '{letter} heeft al een ander cijfer.', fr: '{letter} a déjà un autre nombre.', de: '{letter} hat schon eine andere Zahl.' },
  allGood: { en: 'Everything is right so far.', nl: 'Alles klopt tot nu toe.', fr: 'Tout est juste jusqu’ici.', de: 'Bis jetzt stimmt alles.' },
  wrongLetters: { en: ['{n} letter is not right.', '{n} letters are not right.'], nl: ['{n} letter klopt niet.', '{n} letters kloppen niet.'], fr: ['{n} lettre est fausse.', '{n} lettres sont fausses.'], de: ['{n} Buchstabe stimmt nicht.', '{n} Buchstaben stimmen nicht.'] },
  notYet: { en: 'Full, but not everything is right yet. Tap Check.', nl: 'Vol, maar nog niet alles klopt. Tik op Controle.', fr: 'Tout est rempli, mais il reste des erreurs. Touchez Vérifier.', de: 'Voll, aber noch nicht alles stimmt. Tippe auf Prüfen.' },
  number: { en: 'number {n}', nl: 'cijfer {n}', fr: 'nombre {n}', de: 'Zahl {n}' },
  wrongLetter: { en: 'not right', nl: 'klopt niet', fr: 'faux', de: 'stimmt nicht' },
  words: { en: 'Words', nl: 'Woorden', fr: 'Mots', de: 'Wörter' },
  statWords: { en: 'Words filled in', nl: 'Woorden ingevuld', fr: 'Mots remplis', de: 'Wörter gelöst' },

  // How to play
  mainRule: { en: 'Fill in all words. Words that cross each other share a letter.', nl: 'Vul alle woorden in. Woorden die elkaar kruisen, delen een letter.', fr: 'Remplissez tous les mots. Les mots qui se croisent partagent une lettre.', de: 'Trag alle Wörter ein. Wörter, die sich kreuzen, teilen sich einen Buchstaben.' },
  ruleTap: { en: 'Tap a square to choose a word. Tap it again to go from across to down.', nl: 'Tik op een vakje om een woord te kiezen. Tik nog eens om van horizontaal naar verticaal te gaan.', fr: 'Touchez une case pour choisir un mot. Touchez encore pour passer de l’horizontal au vertical.', de: 'Tippe auf ein Feld, um ein Wort zu wählen. Tippe noch einmal, um von waagerecht zu senkrecht zu wechseln.' },
  ruleTranslate: { en: 'The clue is the same word in another language. Fill in the translation.', nl: 'De omschrijving is hetzelfde woord in een andere taal. Vul de vertaling in.', fr: 'La définition est le même mot dans une autre langue. Écrivez la traduction.', de: 'Der Hinweis ist dasselbe Wort in einer anderen Sprache. Trag die Übersetzung ein.' },
  ruleCode: { en: 'The same number is always the same letter. Some words have a clue, start with those.', nl: 'Hetzelfde cijfer is altijd dezelfde letter. Bij enkele woorden staat een omschrijving, begin daarmee.', fr: 'Le même nombre est toujours la même lettre. Quelques mots ont une définition, commencez par eux.', de: 'Die gleiche Zahl ist immer der gleiche Buchstabe. Einige Wörter haben einen Hinweis, fang damit an.' },
  ruleFit: { en: 'Choose a place on the board and tap the word that fits. Every word is used once.', nl: 'Kies een plaats op het bord en tik op het woord dat past. Elk woord komt één keer voor.', fr: 'Choisissez une place sur la grille et touchez le mot qui convient. Chaque mot sert une fois.', de: 'Wähle eine Stelle auf dem Feld und tippe auf das passende Wort. Jedes Wort kommt einmal vor.' },
  ruleCheck: { en: 'Check marks the letters that are not right. A hint gives one letter.', nl: 'Controle duidt de letters aan die niet kloppen. Een hint geeft één letter.', fr: 'Vérifier marque les lettres fausses. Un indice donne une lettre.', de: 'Prüfen markiert falsche Buchstaben. Ein Tipp gibt dir einen Buchstaben.' },
  ruleHintWord: { en: 'A hint puts one word in the right place.', nl: 'Een hint zet één woord op de juiste plaats.', fr: 'Un indice place un mot au bon endroit.', de: 'Ein Tipp legt ein Wort an die richtige Stelle.' }
};
