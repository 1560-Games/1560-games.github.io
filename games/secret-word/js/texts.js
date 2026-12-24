/*
  Secret word, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. How it works is explained in language.js.
  Words that all games share, such as Hint, are in language.js. Those of all word games are in word-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Secret word', nl: 'Geheim woord', fr: 'Mot secret', de: 'Geheimwort' },

  // The ways to play
  first: { en: 'First letter', nl: 'Eerste letter', fr: 'Première lettre', de: 'Erster Buchstabe' },
  strict: { en: 'No going back', nl: 'Geen weg terug', fr: 'Sans retour', de: 'Kein Zurück' },
  two: { en: 'Two words', nl: 'Twee woorden', fr: 'Deux mots', de: 'Zwei Wörter' },
  aboutDaily: { en: 'the same word for everyone', nl: 'voor iedereen hetzelfde woord', fr: 'le même mot pour tous', de: 'für alle dasselbe Wort' },
  aboutClassic: { en: 'Words of 4, 5 or 6 letters', nl: 'Woorden van 4, 5 of 6 letters', fr: 'Des mots de 4, 5 ou 6 lettres', de: 'Wörter mit 4, 5 oder 6 Buchstaben' },
  aboutFirst: { en: 'You get the first letter, but one guess less', nl: 'Je krijgt de eerste letter, maar één poging minder', fr: 'La première lettre est donnée, mais un essai de moins', de: 'Du bekommst den ersten Buchstaben, aber einen Versuch weniger' },
  aboutStrict: { en: 'Every guess must use what you know', nl: 'Elke poging moet gebruiken wat je weet', fr: 'Chaque essai doit utiliser ce que vous savez', de: 'Jeder Versuch muss nutzen, was du weißt' },
  aboutTwo: { en: 'Find two words with the same nine guesses', nl: 'Zoek twee woorden met dezelfde negen pogingen', fr: 'Trouvez deux mots avec les mêmes neuf essais', de: 'Finde zwei Wörter mit denselben neun Versuchen' },
  letters4: { en: '4 letters', nl: '4 letters', fr: '4 lettres', de: '4 Buchstaben' },
  letters5: { en: '5 letters', nl: '5 letters', fr: '5 lettres', de: '5 Buchstaben' },
  letters6: { en: '6 letters', nl: '6 letters', fr: '6 lettres', de: '6 Buchstaben' },
  guessesFor: { en: '{n} guesses', nl: '{n} pogingen', fr: '{n} essais', de: '{n} Versuche' },
  savedAt: { en: ['{level}, {n} guess done', '{level}, {n} guesses done'], nl: ['{level}, {n} poging gedaan', '{level}, {n} pogingen gedaan'], fr: ['{level}, {n} essai fait', '{level}, {n} essais faits'], de: ['{level}, {n} Versuch gemacht', '{level}, {n} Versuche gemacht'] },

  // During the game
  guessesLeft: { en: ['{n} guess left', '{n} guesses left'], nl: ['nog {n} poging', 'nog {n} pogingen'], fr: ['reste {n} essai', 'reste {n} essais'], de: ['noch {n} Versuch', 'noch {n} Versuche'] },
  start: { en: 'Type a word and tap Enter.', nl: 'Typ een woord en tik op Enter.', fr: 'Tapez un mot, puis Valider.', de: 'Tippe ein Wort und dann Enter.' },
  yourWord: { en: 'Your word', nl: 'Je woord', fr: 'Votre mot', de: 'Dein Wort' },
  earlier: { en: 'Earlier guesses, newest first', nl: 'Eerdere pogingen, nieuwste eerst', fr: 'Essais précédents, le plus récent en premier', de: 'Frühere Versuche, neueste zuerst' },
  right: { en: 'right place', nl: 'juiste plaats', fr: 'bonne place', de: 'richtige Stelle' },
  near: { en: 'other place', nl: 'andere plaats', fr: 'autre place', de: 'andere Stelle' },
  no: { en: 'not in the word', nl: 'niet in het woord', fr: 'pas dans le mot', de: 'nicht im Wort' },
  tooShort: { en: 'The word has {n} letters.', nl: 'Het woord heeft {n} letters.', fr: 'Le mot a {n} lettres.', de: 'Das Wort hat {n} Buchstaben.' },
  already: { en: 'You already tried that word.', nl: 'Dat woord heb je al geprobeerd.', fr: 'Vous avez déjà essayé ce mot.', de: 'Dieses Wort hattest du schon.' },
  notAWord: { en: '{word} is not in our word list. It does not cost a guess.', nl: '{word} staat niet in onze woordenlijst. Dat kost geen poging.', fr: '{word} n’est pas dans notre liste. Cela ne coûte pas d’essai.', de: '{word} steht nicht in unserer Wortliste. Das kostet keinen Versuch.' },
  strictPlace: { en: 'Letter {n} has to be {letter}.', nl: 'Letter {n} moet een {letter} zijn.', fr: 'La lettre {n} doit être {letter}.', de: 'Buchstabe {n} muss {letter} sein.' },
  strictLetter: { en: 'There has to be a letter {letter} in it.', nl: 'Er moet een letter {letter} in zitten.', fr: 'Il faut la lettre {letter} dans le mot.', de: 'Der Buchstabe {letter} muss vorkommen.' },
  strictMore: { en: 'The letter {letter} has to be in it {n} times.', nl: 'De letter {letter} moet er {n} keer in zitten.', fr: 'Il faut {n} fois la lettre {letter}.', de: 'Der Buchstabe {letter} muss {n}-mal vorkommen.' },
  hintLetter: { en: 'Letter {n} is {letter}.', nl: 'Letter {n} is een {letter}.', fr: 'La lettre {n} est {letter}.', de: 'Buchstabe {n} ist {letter}.' },
  hintLetterTwo: { en: 'Word {word}: letter {n} is {letter}.', nl: 'Woord {word}: letter {n} is een {letter}.', fr: 'Mot {word} : la lettre {n} est {letter}.', de: 'Wort {word}: Buchstabe {n} ist {letter}.' },
  hintNone: { en: 'You already know every letter.', nl: 'Je kent alle letters al.', fr: 'Vous connaissez déjà toutes les lettres.', de: 'Du kennst schon alle Buchstaben.' },
  oneFound: { en: 'One word found, one to go!', nl: 'Eén woord gevonden, nog één!', fr: 'Un mot trouvé, encore un !', de: 'Ein Wort gefunden, noch eins!' },

  // At the end
  found: { en: 'You found it!', nl: 'Gevonden!', fr: 'Trouvé !', de: 'Gefunden!' },
  notFound: { en: 'Not this time', nl: 'Deze keer niet', fr: 'Pas cette fois', de: 'Diesmal nicht' },
  foundIn: { en: ['In {n} guess and {time}.', 'In {n} guesses and {time}.'], nl: ['In {n} poging en {time}.', 'In {n} pogingen en {time}.'], fr: ['En {n} essai et {time}.', 'En {n} essais et {time}.'], de: ['In {n} Versuch und {time}.', 'In {n} Versuchen und {time}.'] },
  wasTheWord: { en: 'This was the secret.', nl: 'Dit was het geheim.', fr: 'C’était le secret.', de: 'Das war das Geheimnis.' },
  statGuesses: { en: 'Guesses', nl: 'Beurten', fr: 'Essais', de: 'Versuche' },
  statTimes: { en: 'Times', nl: 'Aantal', fr: 'Fois', de: 'Anzahl' },
  statInGuesses: { en: 'Guesses you needed', nl: 'Pogingen die je nodig had', fr: 'Essais nécessaires', de: 'So viele Versuche waren nötig' },
  inGuesses: { en: ['{n} guess', '{n} guesses'], nl: ['{n} poging', '{n} pogingen'], fr: ['{n} essai', '{n} essais'], de: ['{n} Versuch', '{n} Versuche'] },

  // How to play
  mainRule: {
    en: 'Find the secret word. Every guess has to be a real word. The colours then show how close you are:',
    nl: 'Zoek het geheime woord. Elke poging moet een bestaand woord zijn. De kleuren tonen dan hoe dicht je bent:',
    fr: 'Trouvez le mot secret. Chaque essai doit être un vrai mot. Les couleurs montrent ensuite où vous en êtes :',
    de: 'Finde das geheime Wort. Jeder Versuch muss ein echtes Wort sein. Die Farben zeigen dann, wie nah du bist:'
  },
  ruleRight: { en: 'Full circle: this letter is on the right place.', nl: 'Volle cirkel: deze letter staat op de juiste plaats.', fr: 'Cercle plein : la lettre est à la bonne place.', de: 'Voller Kreis: Der Buchstabe steht an der richtigen Stelle.' },
  ruleNear: { en: 'Open ring: this letter is in the word, but on another place.', nl: 'Open ring: deze letter zit in het woord, maar op een andere plaats.', fr: 'Anneau vide : la lettre est dans le mot, mais à une autre place.', de: 'Offener Ring: Der Buchstabe kommt vor, aber an einer anderen Stelle.' },
  ruleNo: { en: 'No circle: this letter is not in the word, or not this many times.', nl: 'Geen cirkel: deze letter zit niet in het woord, of niet zo vaak.', fr: 'Sans cercle : la lettre n’est pas dans le mot, ou pas autant de fois.', de: 'Kein Kreis: Der Buchstabe kommt nicht vor, oder nicht so oft.' },
  ruleFirst: { en: 'You get the first letter as a present.', nl: 'De eerste letter krijg je cadeau.', fr: 'La première lettre vous est offerte.', de: 'Den ersten Buchstaben bekommst du geschenkt.' },
  ruleStrict: { en: 'Letters you have found must come back in every next guess, and on the right place if you know it.', nl: 'Letters die je gevonden hebt, moeten in elke volgende poging terugkomen, en op de juiste plaats als je die kent.', fr: 'Les lettres trouvées doivent revenir dans chaque essai suivant, à leur place si vous la connaissez.', de: 'Gefundene Buchstaben müssen in jedem weiteren Versuch vorkommen, und an der richtigen Stelle, wenn du sie kennst.' },
  ruleTwo: { en: 'Every guess counts for both words. The left and the right column each belong to one word.', nl: 'Elke poging telt voor beide woorden. De linkse en de rechtse kolom horen elk bij één woord.', fr: 'Chaque essai compte pour les deux mots. La colonne de gauche et celle de droite ont chacune leur mot.', de: 'Jeder Versuch zählt für beide Wörter. Die linke und die rechte Spalte gehören zu je einem Wort.' },
  hintRule: { en: 'A hint gives you one letter.', nl: 'Een hint geeft je één letter.', fr: 'Un indice vous donne une lettre.', de: 'Ein Tipp verrät dir einen Buchstaben.' }
};
