/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  lab-texts.js: the words that the physics and maths games for school share, in four languages.
  This file is the same in every such game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  aboutDaily: { en: 'The same five for everyone today', nl: 'Vandaag dezelfde vijf voor iedereen', fr: 'Les cinq mêmes pour tous aujourd’hui', de: 'Heute die gleichen fünf für alle' },
  aboutClock: { en: 'As many as you can in 5 minutes', nl: 'Zoveel mogelijk in 5 minuten', fr: 'Le plus possible en 5 minutes', de: 'So viele wie möglich in 5 Minuten' },
  level: { en: 'Level', nl: 'Niveau', fr: 'Niveau', de: 'Stufe' },
  answer: { en: 'Your answer', nl: 'Je antwoord', fr: 'Votre réponse', de: 'Deine Antwort' },
  keys: { en: 'Digits', nl: 'Cijfers', fr: 'Chiffres', de: 'Ziffern' },
  less: { en: 'Less', nl: 'Minder', fr: 'Moins', de: 'Weniger' },
  more: { en: 'More', nl: 'Meer', fr: 'Plus', de: 'Mehr' },
  chooseFirst: { en: 'Choose your answer first.', nl: 'Kies eerst je antwoord.', fr: 'Choisissez d’abord votre réponse.', de: 'Wähle zuerst deine Antwort.' },
  testing: { en: 'Testing…', nl: 'We testen het…', fr: 'Test en cours…', de: 'Wird getestet…' },
  notYet: { en: 'Not right yet: {names}.', nl: 'Nog niet juist: {names}.', fr: 'Pas encore juste : {names}.', de: 'Noch nicht richtig: {names}.' },
  newBest: { en: 'Your best at this level.', nl: 'Je beste score op dit niveau.', fr: 'Votre record à ce niveau.', de: 'Dein Rekord auf dieser Stufe.' },
  oldBest: { en: 'Your best at this level is {n}.', nl: 'Je beste score op dit niveau is {n}.', fr: 'Votre record à ce niveau est de {n}.', de: 'Dein Rekord auf dieser Stufe ist {n}.' },
  ruleLevels: {
    en: 'Easy, Medium and Hard follow what you learn at school between 14 and 16. Expert goes further.',
    nl: 'Makkelijk, Gemiddeld en Moeilijk volgen wat je in de tweede graad leert. Expert gaat verder.',
    fr: 'Facile, Moyen et Difficile suivent le programme scolaire de 14 à 16 ans. Expert va plus loin.',
    de: 'Leicht, Mittel und Schwer folgen dem Schulstoff von 14 bis 16 Jahren. Experte geht weiter.'
  },
  ruleRounding: {
    en: 'Rounding is fine: up to 2% off is right. Easy calculates with g = 10 N/kg, the other levels with 9.81 N/kg.',
    nl: 'Afronden mag: tot 2% ernaast is juist. Makkelijk rekent met g = 10 N/kg, de andere niveaus met 9,81 N/kg.',
    fr: 'Vous pouvez arrondir : un écart de 2 % est accepté. Le niveau facile utilise g = 10 N/kg, les autres 9,81 N/kg.',
    de: 'Runden ist erlaubt: Bis zu 2 % Abweichung gilt als richtig. Leicht rechnet mit g = 10 N/kg, die anderen Stufen mit 9,81 N/kg.'
  },

  // The modes and topics
  mix: { en: 'Mix', nl: 'Mix', fr: 'Mélange', de: 'Mix' },
  aboutMix: { en: 'Five exercises, all topics', nl: 'Vijf oefeningen, alle onderwerpen', fr: 'Cinq exercices, tous les thèmes', de: 'Fünf Aufgaben, alle Themen' },
  topics: { en: 'Topics', nl: 'Onderwerpen', fr: 'Thèmes', de: 'Themen' },
  clock: { en: 'Against the clock', nl: 'Tegen de klok', fr: 'Contre la montre', de: 'Gegen die Uhr' },
  lives: { en: 'Three mistakes', nl: 'Drie fouten', fr: 'Trois erreurs', de: 'Drei Fehler' },
  aboutLives: { en: 'Go on until your third mistake', nl: 'Ga door tot je derde fout', fr: 'Continuez jusqu’à la troisième erreur', de: 'Weiter bis zum dritten Fehler' },

  // The start screen: where you were
  bestIs: { en: 'Best: {n}', nl: 'Beste: {n}', fr: 'Record : {n}', de: 'Rekord: {n}' },
  progress: { en: 'Exercise {n} of {all}', nl: 'Oefening {n} van {all}', fr: 'Exercice {n} sur {all}', de: 'Aufgabe {n} von {all}' },
  rightSoFar: { en: '{n} right so far', nl: 'Al {n} goed', fr: 'Réponses justes : {n}', de: 'Bisher {n} richtig' },
  playedToday: { en: '{n} out of {all}, a new round tomorrow', nl: '{n} op {all}, morgen een nieuwe ronde', fr: '{n} sur {all}, une nouvelle série demain', de: '{n} von {all}, morgen eine neue Runde' },

  // While playing
  exerciseNumber: { en: 'Exercise {n}', nl: 'Oefening {n}', fr: 'Exercice {n}', de: 'Aufgabe {n}' },
  points: { en: ['{n} point', '{n} points'], nl: ['{n} punt', '{n} punten'], fr: ['{n} point', '{n} points'], de: ['{n} Punkt', '{n} Punkte'] },
  rightCount: { en: '{n} right', nl: '{n} goed', fr: ['{n} juste', '{n} justes'], de: '{n} richtig' },
  mistakesLeft: { en: ['{n} mistake', '{n} mistakes'], nl: ['{n} fout', '{n} fouten'], fr: ['{n} erreur', '{n} erreurs'], de: ['{n} Fehler', '{n} Fehler'] },
  test: { en: 'Test it', nl: 'Test het', fr: 'Tester', de: 'Testen' },
  erase: { en: 'Erase', nl: 'Wissen', fr: 'Effacer', de: 'Löschen' },
  typeFirst: { en: 'Type your answer first.', nl: 'Typ eerst je antwoord.', fr: 'Entrez d’abord votre réponse.', de: 'Gib zuerst deine Antwort ein.' },
  right: { en: 'Right!', nl: 'Juist!', fr: 'Juste !', de: 'Richtig!' },
  wrong: { en: 'Not quite right.', nl: 'Net niet juist.', fr: 'Pas tout à fait juste.', de: 'Nicht ganz richtig.' },
  onceMore: { en: 'Try once more.', nl: 'Probeer het nog een keer.', fr: 'Essayez encore une fois.', de: 'Versuch es noch einmal.' },
  nextExercise: { en: 'Next exercise', nl: 'Volgende oefening', fr: 'Exercice suivant', de: 'Nächste Aufgabe' },
  seeResult: { en: 'See your result', nl: 'Bekijk je resultaat', fr: 'Voir votre résultat', de: 'Ergebnis ansehen' },
  hintCosts: { en: 'With the hint, a right answer gives 1 point instead of 2.', nl: 'Met de hint levert een juist antwoord 1 punt op in plaats van 2.', fr: 'Avec l’indice, une bonne réponse rapporte 1 point au lieu de 2.', de: 'Mit dem Tipp bringt eine richtige Antwort 1 Punkt statt 2.' },
  showHint: { en: 'Show the hint', nl: 'Toon de hint', fr: 'Afficher l’indice', de: 'Tipp anzeigen' },

  // The end
  roundOver: { en: 'Round finished', nl: 'Ronde klaar', fr: 'Série terminée', de: 'Runde beendet' },
  timeUp: { en: 'Time is up', nl: 'De tijd is om', fr: 'Temps écoulé', de: 'Die Zeit ist um' },
  thirdMistake: { en: 'That was your third mistake', nl: 'Dat was je derde fout', fr: 'C’était votre troisième erreur', de: 'Das war dein dritter Fehler' },
  outOf: { en: '{n} out of {all}', nl: '{n} op {all}', fr: '{n} sur {all}', de: '{n} von {all}' },
  roundTomorrow: { en: 'A new round is ready tomorrow.', nl: 'Morgen staat er een nieuwe ronde klaar.', fr: 'Une nouvelle série vous attend demain.', de: 'Morgen gibt es eine neue Runde.' },
  playAgain: { en: 'Play again', nl: 'Nog eens spelen', fr: 'Rejouer', de: 'Noch einmal spielen' },
  dropSure: { en: 'Tap again to drop this game', nl: 'Tik nog eens om dit spel te stoppen', fr: 'Touchez encore pour abandonner', de: 'Zum Abbrechen noch einmal tippen' },

  // Statistics
  statExercises: { en: 'Exercises', nl: 'Oefeningen', fr: 'Exercices', de: 'Aufgaben' },
  statAtOnce: { en: 'Right at once', nl: 'Meteen juist', fr: 'Juste du 1er coup', de: 'Sofort richtig' },

  // How to play
  ruleRound: {
    en: 'A round has five exercises. Right at once gives 2 points. On your second try, or with the hint, you get 1.',
    nl: 'Een ronde heeft vijf oefeningen. Meteen juist levert 2 punten op. Bij je tweede poging, of met de hint, krijg je er 1.',
    fr: 'Une série compte cinq exercices. Une réponse juste du premier coup rapporte 2 points. Au deuxième essai, ou avec l’indice, c’est 1 point.',
    de: 'Eine Runde hat fünf Aufgaben. Sofort richtig bringt 2 Punkte. Beim zweiten Versuch oder mit dem Tipp bekommst du 1.'
  },
  ruleClock: {
    en: 'You have 5 minutes and one try for each exercise. The clock stops while you watch the test and read the solution.',
    nl: 'Je hebt 5 minuten en één poging per oefening. De klok staat stil terwijl je naar de test kijkt en de oplossing leest.',
    fr: 'Vous avez 5 minutes et un seul essai par exercice. Le chrono s’arrête pendant le test et la solution.',
    de: 'Du hast 5 Minuten und einen Versuch pro Aufgabe. Die Uhr steht still, während du den Test und die Lösung ansiehst.'
  },
  ruleLives: {
    en: 'You have one try for each exercise. The game ends at your third mistake.',
    nl: 'Je hebt één poging per oefening. Het spel stopt bij je derde fout.',
    fr: 'Vous avez un seul essai par exercice. La partie s’arrête à la troisième erreur.',
    de: 'Du hast einen Versuch pro Aufgabe. Beim dritten Fehler ist das Spiel vorbei.'
  },
  rulePaper: {
    en: 'Paper and a calculator are allowed. The pictures are not to scale, and a small mistake is drawn a bit larger so that you can see it.',
    nl: 'Papier en een rekenmachine mogen. De tekeningen zijn niet op schaal, en een kleine fout wordt wat groter getekend zodat je ze ziet.',
    fr: 'Le papier et la calculatrice sont permis. Les dessins ne sont pas à l’échelle, et une petite erreur est un peu agrandie pour être visible.',
    de: 'Papier und Taschenrechner sind erlaubt. Die Bilder sind nicht maßstäblich, und ein kleiner Fehler wird etwas größer gezeichnet, damit man ihn sieht.'
  }
});
