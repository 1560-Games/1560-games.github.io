/*
  Hangman, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. How it works is explained in language.js.
  Words that all games share, such as Hint, are in language.js. Those of all word games are in word-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Hangman', nl: 'Galgje', fr: 'Le pendu', de: 'Galgenraten' },

  // The ways to play
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  vowels: { en: 'Only vowels', nl: 'Alleen klinkers', fr: 'Que les voyelles', de: 'Nur Vokale' },
  flight: { en: 'Long flight', nl: 'Lange vlucht', fr: 'Long vol', de: 'Langer Flug' },
  aboutClassic: { en: 'Guess the word, letter by letter', nl: 'Raad het woord, letter voor letter', fr: 'Devinez le mot, lettre par lettre', de: 'Errate das Wort, Buchstabe für Buchstabe' },
  aboutFriend: { en: 'One types a word, the other guesses', nl: 'De ene typt een woord, de andere raadt', fr: 'L’un tape un mot, l’autre devine', de: 'Einer tippt ein Wort, der andere rät' },
  aboutVowels: { en: 'You get the other letters. Three balloons', nl: 'De andere letters krijg je. Drie ballonnen', fr: 'Les autres lettres sont données. Trois ballons', de: 'Die anderen Buchstaben bekommst du. Drei Ballons' },
  aboutFlight: { en: 'How many words before the balloons are gone?', nl: 'Hoeveel woorden voor de ballonnen op zijn?', fr: 'Combien de mots avant de perdre tous les ballons ?', de: 'Wie viele Wörter, bis die Ballons weg sind?' },
  levelTheme: { en: '{n} balloons, and you see the theme', nl: '{n} ballonnen, en je ziet het thema', fr: '{n} ballons, et vous voyez le thème', de: '{n} Ballons, und du siehst das Thema' },
  levelNoTheme: { en: '{n} balloons, without a theme', nl: '{n} ballonnen, zonder thema', fr: '{n} ballons, sans thème', de: '{n} Ballons, ohne Thema' },
  savedAt: { en: ['{level}, {n} balloon left', '{level}, {n} balloons left'], nl: ['{level}, nog {n} ballon', '{level}, nog {n} ballonnen'], fr: ['{level}, reste {n} ballon', '{level}, reste {n} ballons'], de: ['{level}, noch {n} Ballon', '{level}, noch {n} Ballons'] },
  savedFlight: { en: ['{n} word so far', '{n} words so far'], nl: ['Al {n} woord', 'Al {n} woorden'], fr: ['Déjà {n} mot', 'Déjà {n} mots'], de: ['Schon {n} Wort', 'Schon {n} Wörter'] },

  // During the game
  theme: { en: 'Theme: {name}', nl: 'Thema: {name}', fr: 'Thème : {name}', de: 'Thema: {name}' },
  noTheme: { en: 'No theme at this level', nl: 'Geen thema op dit niveau', fr: 'Pas de thème à ce niveau', de: 'Kein Thema auf dieser Stufe' },
  clueIs: { en: 'Clue: {name}', nl: 'Tip: {name}', fr: 'Piste : {name}', de: 'Hinweis: {name}' },
  balloons: { en: ['{n} balloon left', '{n} balloons left'], nl: ['nog {n} ballon', 'nog {n} ballonnen'], fr: ['reste {n} ballon', 'reste {n} ballons'], de: ['noch {n} Ballon', 'noch {n} Ballons'] },
  wordsDone: { en: ['{n} word', '{n} words'], nl: ['{n} woord', '{n} woorden'], fr: ['{n} mot', '{n} mots'], de: ['{n} Wort', '{n} Wörter'] },
  theWord: { en: 'The word', nl: 'Het woord', fr: 'Le mot', de: 'Das Wort' },
  hidden: { en: 'hidden', nl: 'verborgen', fr: 'caché', de: 'verdeckt' },
  right: { en: 'in the word', nl: 'in het woord', fr: 'dans le mot', de: 'im Wort' },
  wrong: { en: 'not in the word', nl: 'niet in het woord', fr: 'pas dans le mot', de: 'nicht im Wort' },
  popped: { en: 'Pop! There is no {letter} in it.', nl: 'Pats! Er zit geen {letter} in.', fr: 'Pan ! Il n’y a pas de {letter}.', de: 'Peng! Es gibt kein {letter}.' },
  lastBalloon: { en: 'Careful, this is your last balloon.', nl: 'Pas op, dit is je laatste ballon.', fr: 'Attention, c’est votre dernier ballon.', de: 'Vorsicht, das ist dein letzter Ballon.' },
  hintLetter: { en: 'There is a letter {letter} in it.', nl: 'Er zit een letter {letter} in.', fr: 'Il y a la lettre {letter}.', de: 'Der Buchstabe {letter} kommt vor.' },
  extraBalloon: { en: 'No mistakes: you get a balloon back.', nl: 'Geen fouten: je krijgt een ballon terug.', fr: 'Sans faute : vous regagnez un ballon.', de: 'Ohne Fehler: Du bekommst einen Ballon zurück.' },

  // The pop-up for a word from a friend
  friendTitle: { en: 'Think of a word', nl: 'Bedenk een woord', fr: 'Pensez à un mot', de: 'Denk dir ein Wort aus' },
  friendAbout: { en: 'Do not let the other person look. Then pass the phone.', nl: 'Laat de andere niet meekijken. Geef daarna de telefoon door.', fr: 'Ne laissez pas l’autre regarder. Passez ensuite le téléphone.', de: 'Lass den anderen nicht zusehen. Gib dann das Handy weiter.' },
  friendWord: { en: 'Your word', nl: 'Je woord', fr: 'Votre mot', de: 'Dein Wort' },
  friendClue: { en: 'A clue (you can leave this out)', nl: 'Een tip (hoeft niet)', fr: 'Une piste (facultatif)', de: 'Ein Hinweis (muss nicht sein)' },
  friendStart: { en: 'Hide it and start', nl: 'Verberg het en begin', fr: 'Cacher et commencer', de: 'Verstecken und starten' },
  friendAboutOnline: { en: '{name} has to guess it. The other way round you get a word too.', nl: '{name} moet het raden. Omgekeerd krijg jij ook een woord.', fr: '{name} doit le deviner. Vous recevrez aussi un mot en échange.', de: '{name} muss es erraten. Umgekehrt bekommst du auch ein Wort.' },
  friendSend: { en: 'Send the word', nl: 'Stuur het woord', fr: 'Envoyer le mot', de: 'Wort senden' },
  onlyLetters: { en: 'Use only letters, spaces and hyphens.', nl: 'Gebruik alleen letters, spaties en streepjes.', fr: 'Utilisez seulement des lettres, des espaces et des tirets.', de: 'Verwende nur Buchstaben, Leerzeichen und Bindestriche.' },
  tooShort: { en: 'Use at least two different letters.', nl: 'Gebruik minstens twee verschillende letters.', fr: 'Utilisez au moins deux lettres différentes.', de: 'Verwende mindestens zwei verschiedene Buchstaben.' },

  // Online, against a friend on another phone
  wordOf: { en: 'Word {n} of {all}', nl: 'Woord {n} van {all}', fr: 'Mot {n} sur {all}', de: 'Wort {n} von {all}' },
  giveWord: { en: 'Think of a word', nl: 'Bedenk een woord', fr: 'Penser à un mot', de: 'Denk dir ein Wort aus' },
  giveFirst: { en: 'Think of a word for {name}.', nl: 'Bedenk een woord voor {name}.', fr: 'Pensez à un mot pour {name}.', de: 'Denk dir ein Wort für {name} aus.' },
  waitForWord: { en: '{name} still has to think of a word for you.', nl: '{name} moet nog een woord voor jou bedenken.', fr: '{name} doit encore penser à un mot pour vous.', de: '{name} muss sich noch ein Wort für dich ausdenken.' },
  onlineHow: { en: 'You both get the same {n} words, and play whenever you like. Every balloon that is left after a word is a point.', nl: 'Jullie krijgen allebei dezelfde {n} woorden en spelen wanneer het past. Elke ballon die na een woord over is, is een punt.', fr: 'Vous avez tous les deux les mêmes {n} mots et jouez quand vous voulez. Chaque ballon qui reste après un mot vaut un point.', de: 'Ihr bekommt beide die gleichen {n} Wörter und spielt, wann ihr wollt. Jeder Ballon, der nach einem Wort übrig ist, ist ein Punkt.' },
  onlineHowFlight: { en: 'You both get the same words, and play whenever you like. The most words win.', nl: 'Jullie krijgen allebei dezelfde woorden en spelen wanneer het past. De meeste woorden winnen.', fr: 'Vous avez tous les deux les mêmes mots et jouez quand vous voulez. Le plus de mots gagne.', de: 'Ihr bekommt beide die gleichen Wörter und spielt, wann ihr wollt. Die meisten Wörter gewinnen.' },
  onlineHowFriend: { en: 'You each think of a word for the other. Every balloon that is left is a point.', nl: 'Jullie bedenken elk een woord voor de ander. Elke ballon die over is, is een punt.', fr: 'Chacun pense à un mot pour l’autre. Chaque ballon qui reste vaut un point.', de: 'Jeder denkt sich ein Wort für den anderen aus. Jeder Ballon, der übrig ist, ist ein Punkt.' },
  onlineWordsIn: { en: 'The words are in this language: {name}.', nl: 'De woorden zijn in deze taal: {name}.', fr: 'Les mots sont dans cette langue : {name}.', de: 'Die Wörter sind in dieser Sprache: {name}.' },

  // At the end
  won: { en: 'You guessed it!', nl: 'Geraden!', fr: 'Bien deviné !', de: 'Erraten!' },
  lost: { en: 'The basket has landed', nl: 'De mand is geland', fr: 'La nacelle a atterri', de: 'Der Korb ist gelandet' },
  lostText: { en: 'All balloons are gone. This was the word.', nl: 'Alle ballonnen zijn op. Dit was het woord.', fr: 'Il n’y a plus de ballons. C’était ce mot.', de: 'Alle Ballons sind weg. Das war das Wort.' },
  flightText: { en: ['{n} word guessed in {time}.', '{n} words guessed in {time}.'], nl: ['{n} woord geraden in {time}.', '{n} woorden geraden in {time}.'], fr: ['{n} mot deviné en {time}.', '{n} mots devinés en {time}.'], de: ['{n} Wort erraten in {time}.', '{n} Wörter erraten in {time}.'] },
  statNoMistakes: { en: 'Without mistakes', nl: 'Zonder fouten', fr: 'Sans faute', de: 'Ohne Fehler' },

  // How to play
  mainRule: {
    en: 'Guess the hidden word by picking letters. For every wrong letter a balloon pops, and the basket sinks a little. Find the word before it lands.',
    nl: 'Raad het verborgen woord door letters te kiezen. Bij elke foute letter knapt er een ballon en zakt de mand een stukje. Vind het woord voor ze landt.',
    fr: 'Devinez le mot caché en choisissant des lettres. À chaque erreur, un ballon éclate et la nacelle descend un peu. Trouvez le mot avant qu’elle atterrisse.',
    de: 'Errate das verdeckte Wort, indem du Buchstaben wählst. Bei jedem falschen Buchstaben platzt ein Ballon und der Korb sinkt ein Stück. Finde das Wort, bevor er landet.'
  },
  ruleAllPlaces: { en: 'A right letter appears everywhere it occurs in the word.', nl: 'Een juiste letter verschijnt overal waar ze in het woord staat.', fr: 'Une bonne lettre apparaît partout où elle se trouve dans le mot.', de: 'Ein richtiger Buchstabe erscheint überall, wo er im Wort vorkommt.' },
  ruleVowels: { en: 'Only the vowels are hidden. Y counts as a vowel.', nl: 'Alleen de klinkers zijn verborgen. Y telt als klinker.', fr: 'Seules les voyelles sont cachées. Y compte comme voyelle.', de: 'Nur die Vokale sind verdeckt. Y zählt als Vokal.' },
  ruleFlight: { en: 'You keep your balloons for the next word. A word without mistakes gives you one back.', nl: 'Je neemt je ballonnen mee naar het volgende woord. Een woord zonder fouten geeft er één terug.', fr: 'Vous gardez vos ballons pour le mot suivant. Un mot sans faute vous en rend un.', de: 'Du nimmst deine Ballons zum nächsten Wort mit. Für ein Wort ohne Fehler bekommst du einen zurück.' },
  hintRule: { en: 'A hint gives you a letter, without losing a balloon.', nl: 'Een hint geeft je een letter, zonder dat je een ballon verliest.', fr: 'Un indice vous donne une lettre, sans perdre de ballon.', de: 'Ein Tipp verrät dir einen Buchstaben, ohne dass ein Ballon platzt.' }
};
