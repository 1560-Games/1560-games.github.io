/*
  Trivia, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. How it works is explained in language.js.
  Words that all games share, such as Hint, are in language.js. The questions are in questions-nature.js and so on.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Trivia', nl: 'Trivia', fr: 'Trivia', de: 'Trivia' },

  // The ways to play
  theme: { en: 'One theme', nl: 'Eén thema', fr: 'Un thème', de: 'Ein Thema' },
  friends: { en: 'With friends', nl: 'Met vrienden', fr: 'Entre amis', de: 'Mit Freunden' },
  claims: { en: 'Right or wrong', nl: 'Juist of fout', fr: 'Vrai ou faux', de: 'Richtig oder falsch' },
  timed: { en: 'Timed', nl: 'Tegen de tijd', fr: 'Contre la montre', de: 'Auf Zeit' },
  lives: { en: 'Three mistakes', nl: 'Drie fouten', fr: 'Trois erreurs', de: 'Drei Fehler' },
  aboutDaily: { en: 'the same ten questions for everyone', nl: 'dezelfde tien vragen voor iedereen', fr: 'les mêmes dix questions pour tous', de: 'die gleichen zehn Fragen für alle' },
  aboutClassic: { en: 'Ten questions about everything', nl: 'Tien vragen over van alles', fr: 'Dix questions sur tous les sujets', de: 'Zehn Fragen quer durch alle Themen' },
  aboutTheme: { en: 'Ten questions about what you like', nl: 'Tien vragen over wat jij leuk vindt', fr: 'Dix questions sur votre sujet préféré', de: 'Zehn Fragen zu deinem Lieblingsthema' },
  aboutFriends: { en: 'Take turns on one phone, two to four players', nl: 'Om de beurt op één telefoon, met twee tot vier', fr: 'Chacun son tour sur un téléphone, de deux à quatre', de: 'Abwechselnd an einem Handy, zu zweit bis viert' },
  aboutClaims: { en: 'You see one answer. Is it right?', nl: 'Je ziet één antwoord. Klopt het?', fr: 'Vous voyez une réponse. Est-elle juste ?', de: 'Du siehst eine Antwort. Stimmt sie?' },
  aboutTimed: { en: 'How many right answers in 2 minutes?', nl: 'Hoeveel juiste antwoorden in 2 minuten?', fr: 'Combien de bonnes réponses en 2 minutes ?', de: 'Wie viele richtige Antworten in 2 Minuten?' },
  aboutLives: { en: 'It gets harder. How far do you get?', nl: 'Het wordt steeds moeilijker. Hoe ver kom je?', fr: 'De plus en plus difficile. Jusqu’où irez-vous ?', de: 'Es wird immer schwerer. Wie weit kommst du?' },
  mixed: { en: 'Mixed', nl: 'Gemengd', fr: 'Mélangé', de: 'Gemischt' },
  two: { en: 'Two players', nl: 'Twee spelers', fr: 'Deux joueurs', de: 'Zwei Spieler' },
  three: { en: 'Three players', nl: 'Drie spelers', fr: 'Trois joueurs', de: 'Drei Spieler' },
  four: { en: 'Four players', nl: 'Vier spelers', fr: 'Quatre joueurs', de: 'Vier Spieler' },
  pickOne: { en: 'Pick one. You get other questions every time.', nl: 'Maak je keuze. Je krijgt elke keer andere vragen.', fr: 'Faites votre choix. Les questions changent à chaque fois.', de: 'Triff deine Wahl. Du bekommst jedes Mal andere Fragen.' },
  levelQuestions: { en: '{n} questions', nl: '{n} vragen', fr: '{n} questions', de: '{n} Fragen' },
  levelRising: { en: '{n} questions, from easy to hard', nl: '{n} vragen, van makkelijk naar moeilijk', fr: '{n} questions, de facile à difficile', de: '{n} Fragen, von leicht bis schwer' },
  levelEach: { en: '{n} questions each', nl: 'Elk {n} vragen', fr: '{n} questions chacun', de: 'Je {n} Fragen' },
  solvedNextTomorrow: { en: 'Done, new questions tomorrow', nl: 'Gespeeld, morgen nieuwe vragen', fr: 'Terminé, de nouvelles questions demain', de: 'Gespielt, morgen gibt es neue Fragen' },
  newWordTomorrow: { en: 'New questions are ready tomorrow.', nl: 'Morgen staan er nieuwe vragen klaar.', fr: 'De nouvelles questions vous attendent demain.', de: 'Morgen gibt es neue Fragen.' },
  savedTimed: { en: ['{n} right, {time} left', '{n} right, {time} left'], nl: ['{n} juist, nog {time}', '{n} juist, nog {time}'], fr: ['{n} bonne réponse, reste {time}', '{n} bonnes réponses, reste {time}'], de: ['{n} richtig, noch {time}', '{n} richtig, noch {time}'] },

  // The themes
  nature: { en: 'Animals and nature', nl: 'Dieren en natuur', fr: 'Animaux et nature', de: 'Tiere und Natur' },
  geography: { en: 'Geography', nl: 'Aardrijks\u00ADkunde', fr: 'Géographie', de: 'Erdkunde' },
  history: { en: 'History', nl: 'Geschiedenis', fr: 'Histoire', de: 'Geschichte' },
  science: { en: 'Science', nl: 'Wetenschap', fr: 'Sciences', de: 'Wissenschaft' },
  culture: { en: 'Art, books and music', nl: 'Kunst, boeken en muziek', fr: 'Art, livres et musique', de: 'Kunst, Bücher und Musik' },
  food: { en: 'Food and drink', nl: 'Eten en drinken', fr: 'Cuisine et boissons', de: 'Essen und Trinken' },
  games: { en: 'Sports and games', nl: 'Sport en spel', fr: 'Sports et jeux', de: 'Sport und Spiel' },
  everyday: { en: 'Body and daily life', nl: 'Lichaam en alledag', fr: 'Corps et quotidien', de: 'Körper und Alltag' },

  // During the game
  questionOf: { en: 'Question {n} of {all}', nl: 'Vraag {n} van {all}', fr: 'Question {n} sur {all}', de: 'Frage {n} von {all}' },
  questionNumber: { en: 'Question {n}', nl: 'Vraag {n}', fr: 'Question {n}', de: 'Frage {n}' },
  rightCount: { en: '{n} right', nl: '{n} juist', fr: ['{n} bonne', '{n} bonnes'], de: '{n} richtig' },
  livesLeft: { en: ['{n} life left', '{n} lives left'], nl: ['nog {n} leven', 'nog {n} levens'], fr: ['{n} vie restante', '{n} vies restantes'], de: ['noch {n} Leben', 'noch {n} Leben'] },
  start: { en: 'Tap the right answer.', nl: 'Tik op het juiste antwoord.', fr: 'Touchez la bonne réponse.', de: 'Tippe auf die richtige Antwort.' },
  startClaims: { en: 'Is this answer right?', nl: 'Klopt dit antwoord?', fr: 'Cette réponse est-elle juste ?', de: 'Stimmt diese Antwort?' },
  yourTurn: { en: 'Player {n}, it is your turn.', nl: 'Speler {n}, jij bent aan de beurt.', fr: 'Joueur {n}, à vous de jouer.', de: 'Spieler {n}, du bist dran.' },
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  right: { en: 'Right!', nl: 'Juist!', fr: 'Bonne réponse !', de: 'Richtig!' },
  wrong: { en: 'No, it is: {answer}', nl: 'Nee, het is: {answer}', fr: 'Non, c’est : {answer}', de: 'Nein, richtig ist: {answer}' },
  claimRight: { en: 'Right', nl: 'Juist', fr: 'Vrai', de: 'Richtig' },
  claimWrong: { en: 'Wrong', nl: 'Fout', fr: 'Faux', de: 'Falsch' },
  next: { en: 'Next', nl: 'Volgende', fr: 'Suivante', de: 'Weiter' },
  toResult: { en: 'See the result', nl: 'Bekijk de uitslag', fr: 'Voir le résultat', de: 'Ergebnis ansehen' },
  hintUsed: { en: ['Two wrong answers are gone. You have {n} hint left.', 'Two wrong answers are gone. You have {n} hints left.'], nl: ['Twee foute antwoorden zijn weg. Je hebt nog {n} hint.', 'Twee foute antwoorden zijn weg. Je hebt nog {n} hints.'], fr: ['Deux mauvaises réponses ont disparu. Il vous reste {n} indice.', 'Deux mauvaises réponses ont disparu. Il vous reste {n} indices.'], de: ['Zwei falsche Antworten sind weg. Du hast noch {n} Tipp.', 'Zwei falsche Antworten sind weg. Du hast noch {n} Tipps.'] },
  wasRight: { en: 'right answer', nl: 'juiste antwoord', fr: 'bonne réponse', de: 'richtige Antwort' },
  wasWrong: { en: 'wrong', nl: 'fout', fr: 'faux', de: 'falsch' },
  yourAnswer: { en: 'You said: {answer}', nl: 'Jij zei: {answer}', fr: 'Votre réponse : {answer}', de: 'Deine Antwort: {answer}' },
  answers: { en: 'Answers', nl: 'Antwoorden', fr: 'Réponses', de: 'Antworten' },
  enter: { en: 'Enter', nl: 'Enter', fr: 'Valider', de: 'Enter' },     // word-screen.js knows this key
  timeLeft: { en: 'Time left {time}', nl: 'Resterende tijd {time}', fr: 'Temps restant {time}', de: 'Restzeit {time}' },

  // At the end
  timeUp: { en: 'Time is up!', nl: 'De tijd is om!', fr: 'Temps écoulé !', de: 'Die Zeit ist um!' },
  threeMistakes: { en: 'Three mistakes', nl: 'Drie fouten', fr: 'Trois erreurs', de: 'Drei Fehler' },
  scoreOf: { en: '{n} out of {all} right', nl: '{n} van de {all} juist', fr: '{n} sur {all}', de: '{n} von {all} richtig' },
  allRight: { en: 'Everything right!', nl: 'Alles juist!', fr: 'Tout est juste !', de: 'Alles richtig!' },
  wellDone: { en: 'Well done!', nl: 'Goed gedaan!', fr: 'Bien joué !', de: 'Gut gemacht!' },
  nextTime: { en: 'And you learned something', nl: 'En je hebt iets bijgeleerd', fr: 'Et vous avez appris des choses', de: 'Und du hast etwas gelernt' },
  playerWins: { en: 'Player {n} wins!', nl: 'Speler {n} wint!', fr: 'Le joueur {n} gagne !', de: 'Spieler {n} gewinnt!' },
  tie: { en: 'It is a tie!', nl: 'Gelijkspel!', fr: 'Égalité !', de: 'Unentschieden!' },
  inTime: { en: 'In {time}.', nl: 'In {time}.', fr: 'En {time}.', de: 'In {time}.' },
  bestScoreNew: { en: 'That is your best score.', nl: 'Dat is je beste score.', fr: 'C’est votre meilleur score.', de: 'Das ist dein bestes Ergebnis.' },
  bestScoreOld: { en: 'Your best score is {n}.', nl: 'Je beste score is {n}.', fr: 'Votre meilleur score est de {n}.', de: 'Dein bestes Ergebnis ist {n}.' },
  playAnother: { en: 'Play again', nl: 'Nog eens spelen', fr: 'Rejouer', de: 'Noch einmal spielen' },
  lookAtBoard: { en: 'Look at the answers', nl: 'Bekijk de antwoorden', fr: 'Voir les réponses', de: 'Antworten ansehen' },
  statRight: { en: 'Right answers', nl: 'Juiste antwoorden', fr: 'Bonnes réponses', de: 'Richtige Antworten' },
  statPart: { en: 'Of all questions', nl: 'Van alle vragen', fr: 'De toutes les questions', de: 'Von allen Fragen' },

  // How to play
  mainRule: { en: 'Read the question and tap the answer that you think is right. You see at once if you had it right.', nl: 'Lees de vraag en tik op het antwoord dat volgens jou juist is. Je ziet meteen of het klopt.', fr: 'Lisez la question et touchez la réponse qui vous semble juste. Vous voyez aussitôt si c’est la bonne.', de: 'Lies die Frage und tippe auf die Antwort, die du für richtig hältst. Du siehst sofort, ob sie stimmt.' },
  ruleHint: { en: 'A hint takes two wrong answers away. You have two hints per game.', nl: 'Een hint haalt twee foute antwoorden weg. Je hebt twee hints per spel.', fr: 'Un indice enlève deux mauvaises réponses. Vous avez deux indices par partie.', de: 'Ein Tipp nimmt zwei falsche Antworten weg. Du hast zwei Tipps pro Spiel.' },
  ruleDaily: { en: 'Everybody gets the same questions today, in every language. So you can compare.', nl: 'Iedereen krijgt vandaag dezelfde vragen, in elke taal. Zo kunnen jullie vergelijken.', fr: 'Tout le monde a les mêmes questions aujourd’hui, dans toutes les langues. Vous pouvez donc comparer.', de: 'Alle bekommen heute die gleichen Fragen, in jeder Sprache. So könnt ihr vergleichen.' },
  ruleFriends: { en: 'Answer in turns and pass the phone on. The player with the most right answers wins.', nl: 'Antwoord om de beurt en geef de telefoon door. Wie de meeste juiste antwoorden heeft, wint.', fr: 'Répondez chacun votre tour et passez le téléphone. Le joueur qui a le plus de bonnes réponses gagne.', de: 'Antwortet abwechselnd und gebt das Handy weiter. Wer die meisten richtigen Antworten hat, gewinnt.' },
  onlineHow: {
    en: 'You both get the same questions, and play whenever you like. The most right answers win.',
    nl: 'Jullie krijgen allebei dezelfde vragen en spelen wanneer het past. De meeste juiste antwoorden winnen.',
    fr: 'Vous avez tous les deux les mêmes questions et jouez quand vous voulez. Le plus de bonnes réponses gagne.',
    de: 'Ihr bekommt beide die gleichen Fragen und spielt, wann ihr wollt. Die meisten richtigen Antworten gewinnen.'
  },
  ruleClaims: { en: 'Under the question is one answer. Say if it is right or wrong.', nl: 'Onder de vraag staat één antwoord. Zeg of het juist of fout is.', fr: 'Sous la question se trouve une réponse. Dites si elle est vraie ou fausse.', de: 'Unter der Frage steht eine Antwort. Sag, ob sie richtig oder falsch ist.' },
  ruleTimed: { en: 'You have two minutes. A mistake costs no points, only a moment.', nl: 'Je hebt twee minuten. Een fout kost geen punten, alleen wat tijd.', fr: 'Vous avez deux minutes. Une erreur ne coûte pas de points, juste un peu de temps.', de: 'Du hast zwei Minuten. Ein Fehler kostet keine Punkte, nur etwas Zeit.' },
  ruleLives: { en: 'The game goes on until your third mistake.', nl: 'Het spel gaat door tot je derde fout.', fr: 'La partie continue jusqu’à votre troisième erreur.', de: 'Das Spiel geht weiter bis zu deinem dritten Fehler.' },
  ruleKeys: { en: 'On a keyboard: A to D for the answers, Enter for the next question.', nl: 'Op een toetsenbord: A tot D voor de antwoorden, Enter voor de volgende vraag.', fr: 'Au clavier : de A à D pour répondre, Entrée pour la question suivante.', de: 'Auf einer Tastatur: A bis D für die Antworten, Enter für die nächste Frage.' },
  ruleMistake: { en: 'All questions were written for this game. Did you find a mistake? Please let us know.', nl: 'Alle vragen zijn voor dit spel geschreven. Vond je een fout? Laat het ons weten.', fr: 'Toutes les questions ont été écrites pour ce jeu. Une erreur ? Dites-le-nous.', de: 'Alle Fragen wurden für dieses Spiel geschrieben. Hast du einen Fehler gefunden? Sag uns Bescheid.' }
};
