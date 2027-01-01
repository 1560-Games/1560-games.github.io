/*
  Physics lab, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as New and Close, are in language.js. The ages are in age-texts.js.
  {n}, {m1} and so on are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Physics lab', nl: 'Fysicalab', fr: 'Labo de physique', de: 'Physiklabor' },

  // The modes and topics
  mix: { en: 'Mix', nl: 'Mix', fr: 'Mélange', de: 'Mix' },
  aboutDaily: { en: 'The same five for everyone of your age', nl: 'Dezelfde vijf voor iedereen van jouw leeftijd', fr: 'Les cinq mêmes pour tous ceux de votre âge', de: 'Die gleichen fünf für alle in deinem Alter' },
  aboutMix: { en: 'Five exercises, all topics', nl: 'Vijf oefeningen, alle onderwerpen', fr: 'Cinq exercices, tous les thèmes', de: 'Fünf Aufgaben, alle Themen' },
  topics: { en: 'Topics', nl: 'Onderwerpen', fr: 'Thèmes', de: 'Themen' },
  seesaw: { en: 'Seesaw', nl: 'Wip', fr: 'Balançoire', de: 'Wippe' },
  motion: { en: 'Motion', nl: 'Beweging', fr: 'Mouvement', de: 'Bewegung' },
  slope: { en: 'Slope', nl: 'Helling', fr: 'Pente', de: 'Rampe' },
  beam: { en: 'Beam', nl: 'Balk', fr: 'Poutre', de: 'Balken' },
  clock: { en: 'Against the clock', nl: 'Tegen de klok', fr: 'Contre la montre', de: 'Gegen die Uhr' },
  aboutClock: { en: 'As many as you can in 3 minutes', nl: 'Zoveel mogelijk in 3 minuten', fr: 'Le plus possible en 3 minutes', de: 'So viele wie möglich in 3 Minuten' },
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
  yourAnswer: { en: 'Your answer', nl: 'Je antwoord', fr: 'Votre réponse', de: 'Deine Antwort' },
  answerIs: { en: 'Your answer: {answer}', nl: 'Je antwoord: {answer}', fr: 'Votre réponse : {answer}', de: 'Deine Antwort: {answer}' },
  test: { en: 'Test it', nl: 'Test het', fr: 'Tester', de: 'Testen' },
  erase: { en: 'Erase', nl: 'Wissen', fr: 'Effacer', de: 'Löschen' },
  numbers: { en: 'Numbers', nl: 'Cijfers', fr: 'Chiffres', de: 'Ziffern' },
  typeFirst: { en: 'Type your answer first.', nl: 'Typ eerst je antwoord.', fr: 'Entrez d’abord votre réponse.', de: 'Gib zuerst deine Antwort ein.' },
  right: { en: 'Right!', nl: 'Juist!', fr: 'Juste !', de: 'Richtig!' },
  wrong: { en: 'Not quite', nl: 'Net niet', fr: 'Pas tout à fait', de: 'Nicht ganz' },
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
  newBest: { en: 'Your best at this age.', nl: 'Je beste score op deze leeftijd.', fr: 'Votre record à cet âge.', de: 'Dein Rekord in diesem Alter.' },
  oldBest: { en: 'Your best at this age is {n}.', nl: 'Je beste score op deze leeftijd is {n}.', fr: 'Votre record à cet âge est de {n}.', de: 'Dein Rekord in diesem Alter ist {n}.' },
  roundTomorrow: { en: 'A new round is ready tomorrow.', nl: 'Morgen staat er een nieuwe ronde klaar.', fr: 'Une nouvelle série vous attend demain.', de: 'Morgen gibt es eine neue Runde.' },
  playAgain: { en: 'Play again', nl: 'Nog eens spelen', fr: 'Rejouer', de: 'Noch einmal spielen' },
  dropSure: { en: 'Tap again to drop this game', nl: 'Tik nog eens om dit spel te stoppen', fr: 'Touchez encore pour abandonner', de: 'Zum Abbrechen noch einmal tippen' },

  // Statistics
  statExercises: { en: 'Exercises', nl: 'Oefeningen', fr: 'Exercices', de: 'Aufgaben' },
  statAtOnce: { en: 'Right at once', nl: 'Meteen juist', fr: 'Juste du 1er coup', de: 'Sofort richtig' },

  // How to play
  ruleTest: {
    en: 'Work out the answer, type it and tap Test it. The picture then shows what happens with your number.',
    nl: 'Bereken het antwoord, typ het en tik op Test het. De tekening toont dan wat er met jouw getal gebeurt.',
    fr: 'Calculez la réponse, entrez-la et touchez Tester. Le dessin montre alors ce qui se passe avec votre nombre.',
    de: 'Berechne die Antwort, gib sie ein und tippe auf Testen. Das Bild zeigt dann, was mit deiner Zahl passiert.'
  },
  ruleRound: {
    en: 'A round has five exercises. Right at once gives 2 points. On your second try, or with the hint, you get 1.',
    nl: 'Een ronde heeft vijf oefeningen. Meteen juist levert 2 punten op. Bij je tweede poging, of met de hint, krijg je er 1.',
    fr: 'Une série compte cinq exercices. Une réponse juste du premier coup rapporte 2 points. Au deuxième essai, ou avec l’indice, c’est 1 point.',
    de: 'Eine Runde hat fünf Aufgaben. Sofort richtig bringt 2 Punkte. Beim zweiten Versuch oder mit dem Tipp bekommst du 1.'
  },
  ruleClock: {
    en: 'You have 3 minutes and one try for each exercise. The clock stops while you watch the test and read the solution.',
    nl: 'Je hebt 3 minuten en één poging per oefening. De klok staat stil terwijl je naar de test kijkt en de oplossing leest.',
    fr: 'Vous avez 3 minutes et un seul essai par exercice. Le chrono s’arrête pendant le test et la solution.',
    de: 'Du hast 3 Minuten und einen Versuch pro Aufgabe. Die Uhr steht still, während du den Test und die Lösung ansiehst.'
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
  },
  ruleRounding: {
    en: 'At this age you may round. Up to 2% off is right.',
    nl: 'Op deze leeftijd mag je afronden. Tot 2% ernaast is juist.',
    fr: 'À cet âge, vous pouvez arrondir. Un écart de 2 % est accepté.',
    de: 'In diesem Alter darfst du runden. Bis zu 2 % Abweichung gilt als richtig.'
  },

  /* ---------- The questions. The keys are the types in exercises.js ---------- */

  seesawAdd: {
    en: 'Both sides are equally far from the middle. On the left there is {a} kg, on the right {b} kg. How many kg do you add on the right for balance?',
    nl: 'Beide kanten staan even ver van het midden. Links staat {a} kg, rechts {b} kg. Hoeveel kg zet je er rechts bij voor evenwicht?',
    fr: 'Les deux côtés sont à la même distance du milieu. À gauche il y a {a} kg, à droite {b} kg. Combien de kg ajoutez-vous à droite pour l’équilibre ?',
    de: 'Beide Seiten sind gleich weit von der Mitte entfernt. Links stehen {a} kg, rechts {b} kg. Wie viele kg kommen rechts dazu, damit die Wippe im Gleichgewicht ist?'
  },
  seesawDistance: {
    en: 'On the left, {m1} kg stands {d1} m from the middle. How far from the middle do you put {m2} kg on the right for balance?',
    nl: 'Links staat {m1} kg op {d1} m van het midden. Hoe ver van het midden zet je rechts {m2} kg voor evenwicht?',
    fr: 'À gauche, {m1} kg se trouvent à {d1} m du milieu. À quelle distance du milieu placez-vous {m2} kg à droite pour l’équilibre ?',
    de: 'Links stehen {m1} kg im Abstand von {d1} m zur Mitte. Wie weit von der Mitte stellst du rechts {m2} kg hin, damit die Wippe im Gleichgewicht ist?'
  },
  seesawMass: {
    en: 'On the left, {m1} kg stands {d1} m from the middle. How many kg do you put on the right, {d2} m from the middle, for balance?',
    nl: 'Links staat {m1} kg op {d1} m van het midden. Hoeveel kg zet je rechts, op {d2} m van het midden, voor evenwicht?',
    fr: 'À gauche, {m1} kg se trouvent à {d1} m du milieu. Combien de kg placez-vous à droite, à {d2} m du milieu, pour l’équilibre ?',
    de: 'Links stehen {m1} kg im Abstand von {d1} m zur Mitte. Wie viele kg stellst du rechts im Abstand von {d2} m hin, damit die Wippe im Gleichgewicht ist?'
  },
  seesawThree: {
    en: 'On the left stand {m1} kg at {d1} m and {m2} kg at {d2} m from the middle. How far from the middle do you put {m3} kg on the right for balance?',
    nl: 'Links staan {m1} kg op {d1} m en {m2} kg op {d2} m van het midden. Hoe ver van het midden zet je rechts {m3} kg voor evenwicht?',
    fr: 'À gauche se trouvent {m1} kg à {d1} m et {m2} kg à {d2} m du milieu. À quelle distance du milieu placez-vous {m3} kg à droite pour l’équilibre ?',
    de: 'Links stehen {m1} kg bei {d1} m und {m2} kg bei {d2} m Abstand zur Mitte. Wie weit von der Mitte stellst du rechts {m3} kg hin, damit die Wippe im Gleichgewicht ist?'
  },
  seesawPlank: {
    en: 'The plank weighs {p} kg. Its centre of mass is {a} m left of the support. On the left, {m1} kg stands {d1} m from the support. How many kg do you put on the right, at {d2} m?',
    nl: 'De plank weegt {p} kg. Het zwaartepunt ligt {a} m links van het steunpunt. Links staat {m1} kg op {d1} m van het steunpunt. Hoeveel kg zet je rechts, op {d2} m?',
    fr: 'La planche pèse {p} kg. Son centre de gravité est à {a} m à gauche de l’appui. À gauche, {m1} kg se trouvent à {d1} m de l’appui. Combien de kg placez-vous à droite, à {d2} m ?',
    de: 'Das Brett wiegt {p} kg. Sein Schwerpunkt liegt {a} m links von der Stütze. Links stehen {m1} kg im Abstand von {d1} m zur Stütze. Wie viele kg stellst du rechts bei {d2} m hin?'
  },

  motionFar: {
    en: 'The robot drives {v} metres every second. It drives for {s} seconds. How many metres from the start do you put the flag?',
    nl: 'De robot rijdt elke seconde {v} meter. Hij rijdt {s} seconden. Op hoeveel meter van de start zet je de vlag?',
    fr: 'Le robot avance de {v} mètres par seconde. Il roule pendant {s} secondes. À combien de mètres du départ placez-vous le drapeau ?',
    de: 'Der Roboter fährt jede Sekunde {v} Meter. Er fährt {s} Sekunden lang. Wie viele Meter vom Start entfernt stellst du die Fahne auf?'
  },
  motionStart: {
    en: 'The robot starts from standing still and speeds up by {a} m/s². It drives for {s} seconds. How many metres from the start do you put the flag?',
    nl: 'De robot vertrekt uit stilstand met een versnelling van {a} m/s². Hij rijdt {s} seconden. Op hoeveel meter van de start zet je de vlag?',
    fr: 'Le robot part de l’arrêt avec une accélération de {a} m/s². Il roule pendant {s} secondes. À combien de mètres du départ placez-vous le drapeau ?',
    de: 'Der Roboter startet aus dem Stand mit einer Beschleunigung von {a} m/s². Er fährt {s} Sekunden lang. Wie viele Meter vom Start entfernt stellst du die Fahne auf?'
  },
  motionPull: {
    en: 'The robot starts from standing still and must be at the flag, {x} metres away, after {s} seconds. Which constant acceleration does it need?',
    nl: 'De robot vertrekt uit stilstand en moet na {s} seconden bij de vlag zijn, {x} meter verder. Welke constante versnelling heeft hij nodig?',
    fr: 'Le robot part de l’arrêt et doit être au drapeau, à {x} mètres, après {s} secondes. De quelle accélération constante a-t-il besoin ?',
    de: 'Der Roboter startet aus dem Stand und soll nach {s} Sekunden an der Fahne sein, {x} Meter entfernt. Welche konstante Beschleunigung braucht er?'
  },
  motionTime: {
    en: 'The robot drives {v} metres every second. The flag is {x} metres away. After how many seconds must the robot stop?',
    nl: 'De robot rijdt elke seconde {v} meter. De vlag staat {x} meter verder. Na hoeveel seconden moet de robot stoppen?',
    fr: 'Le robot avance de {v} mètres par seconde. Le drapeau est à {x} mètres. Après combien de secondes le robot doit-il s’arrêter ?',
    de: 'Der Roboter fährt jede Sekunde {v} Meter. Die Fahne ist {x} Meter entfernt. Nach wie vielen Sekunden muss der Roboter anhalten?'
  },
  motionSpeed: {
    en: 'The robot drives for {s} seconds. The flag is {x} metres away. How many metres must it drive every second to stop at the flag?',
    nl: 'De robot rijdt {s} seconden. De vlag staat {x} meter verder. Hoeveel meter moet hij elke seconde rijden om bij de vlag te stoppen?',
    fr: 'Le robot roule pendant {s} secondes. Le drapeau est à {x} mètres. De combien de mètres doit-il avancer par seconde pour s’arrêter au drapeau ?',
    de: 'Der Roboter fährt {s} Sekunden lang. Die Fahne ist {x} Meter entfernt. Wie viele Meter muss er jede Sekunde fahren, um an der Fahne anzuhalten?'
  },
  motionMeet: {
    en: 'Two robots are {x} m apart and drive towards each other, at {v1} m/s and {v2} m/s. After how many seconds do they meet?',
    nl: 'Twee robots staan {x} m uit elkaar en rijden naar elkaar toe, met {v1} m/s en {v2} m/s. Na hoeveel seconden ontmoeten ze elkaar?',
    fr: 'Deux robots distants de {x} m roulent l’un vers l’autre, à {v1} m/s et {v2} m/s. Après combien de secondes se rencontrent-ils ?',
    de: 'Zwei Roboter sind {x} m voneinander entfernt und fahren mit {v1} m/s und {v2} m/s aufeinander zu. Nach wie vielen Sekunden treffen sie sich?'
  },
  motionTower: {
    en: 'A ball is thrown straight forward from a tower {h} m high, at {v} m/s. How far from the tower do you put the basket? No air resistance, g = {g} m/s².',
    nl: 'Een bal wordt horizontaal van een toren van {h} m hoog gegooid, met {v} m/s. Hoe ver van de toren zet je de mand? Geen luchtweerstand, g = {g} m/s².',
    fr: 'Une balle est lancée à l’horizontale d’une tour de {h} m, à {v} m/s. À quelle distance de la tour placez-vous le panier ? Sans résistance de l’air, g = {g} m/s².',
    de: 'Ein Ball wird waagerecht von einem {h} m hohen Turm geworfen, mit {v} m/s. Wie weit vom Turm entfernt stellst du den Korb auf? Ohne Luftwiderstand, g = {g} m/s².'
  },
  motionTowerSpeed: {
    en: 'A ball is thrown straight forward from a tower {h} m high. The basket is {x} m from the tower. How fast must you throw, in m/s? No air resistance, g = {g} m/s².',
    nl: 'Een bal wordt horizontaal van een toren van {h} m hoog gegooid. De mand staat op {x} m van de toren. Hoe snel moet je gooien, in m/s? Geen luchtweerstand, g = {g} m/s².',
    fr: 'Une balle est lancée à l’horizontale d’une tour de {h} m. Le panier est à {x} m de la tour. À quelle vitesse faut-il la lancer, en m/s ? Sans résistance de l’air, g = {g} m/s².',
    de: 'Ein Ball wird waagerecht von einem {h} m hohen Turm geworfen. Der Korb steht {x} m vom Turm entfernt. Wie schnell musst du werfen, in m/s? Ohne Luftwiderstand, g = {g} m/s².'
  },
  motionAngle: {
    en: 'A ball leaves the ground at {v} m/s, at an angle of {angle}°. How many metres away does it land? No air resistance, g = {g} m/s².',
    nl: 'Een bal vertrekt vanaf de grond met {v} m/s, onder een hoek van {angle}°. Na hoeveel meter komt hij neer? Geen luchtweerstand, g = {g} m/s².',
    fr: 'Une balle part du sol à {v} m/s, avec un angle de {angle}°. À combien de mètres retombe-t-elle ? Sans résistance de l’air, g = {g} m/s².',
    de: 'Ein Ball startet am Boden mit {v} m/s in einem Winkel von {angle}°. Nach wie vielen Metern landet er? Ohne Luftwiderstand, g = {g} m/s².'
  },
  motionAngleSpeed: {
    en: 'A ball leaves the ground at an angle of {angle}°. The basket is {x} m away. At what speed must it leave, in m/s? No air resistance, g = {g} m/s².',
    nl: 'Een bal vertrekt vanaf de grond onder een hoek van {angle}°. De mand staat op {x} m. Met welke snelheid moet hij vertrekken, in m/s? Geen luchtweerstand, g = {g} m/s².',
    fr: 'Une balle part du sol avec un angle de {angle}°. Le panier est à {x} m. À quelle vitesse doit-elle partir, en m/s ? Sans résistance de l’air, g = {g} m/s².',
    de: 'Ein Ball startet am Boden in einem Winkel von {angle}°. Der Korb ist {x} m entfernt. Mit welcher Geschwindigkeit muss er starten, in m/s? Ohne Luftwiderstand, g = {g} m/s².'
  },

  slopeFar: {
    en: 'For every step higher that the marble starts, it rolls {k} cm further over the floor. It starts on step {n}. How many cm away do you put the flag?',
    nl: 'Voor elke trede die de knikker hoger start, rolt hij {k} cm verder over de vloer. Hij start op trede {n}. Op hoeveel cm zet je de vlag?',
    fr: 'Pour chaque marche de plus au départ, la bille roule {k} cm plus loin sur le sol. Elle part de la marche {n}. À combien de cm placez-vous le drapeau ?',
    de: 'Für jede Stufe, die die Murmel höher startet, rollt sie {k} cm weiter über den Boden. Sie startet auf Stufe {n}. Nach wie vielen cm stellst du die Fahne auf?'
  },
  slopeHeight: {
    en: 'From {h1} cm high, a marble rolls {x1} cm over the floor. Twice as high is twice as far. From what height, in cm, does it roll {x2} cm?',
    nl: 'Van {h1} cm hoog rolt een knikker {x1} cm over de vloer. Twee keer zo hoog is twee keer zo ver. Van welke hoogte, in cm, rolt hij {x2} cm?',
    fr: 'Depuis {h1} cm de haut, une bille roule {x1} cm sur le sol. Deux fois plus haut, c’est deux fois plus loin. De quelle hauteur, en cm, roule-t-elle {x2} cm ?',
    de: 'Aus {h1} cm Höhe rollt eine Murmel {x1} cm über den Boden. Doppelt so hoch ist doppelt so weit. Aus welcher Höhe, in cm, rollt sie {x2} cm?'
  },
  slopePull: {
    en: 'A crate weighs {w} N. The slope is {l} m long and {h} m high, and has no friction. With how many N do you pull it up at a steady speed?',
    nl: 'Een kist weegt {w} N. De helling is {l} m lang en {h} m hoog, en heeft geen wrijving. Met hoeveel N trek je de kist aan een vaste snelheid omhoog?',
    fr: 'Une caisse pèse {w} N. La pente fait {l} m de long et {h} m de haut, sans frottement. Avec combien de N la tirez-vous vers le haut à vitesse constante ?',
    de: 'Eine Kiste wiegt {w} N. Die Rampe ist {l} m lang und {h} m hoch und hat keine Reibung. Mit wie vielen N ziehst du sie mit gleichbleibender Geschwindigkeit hinauf?'
  },
  slopeFriction: {
    en: 'A crate of {m} kg stands on a slope {l} m long and {h} m high. The friction is {f} N. With how many N do you pull it up at a steady speed? g = {g} m/s².',
    nl: 'Een kist van {m} kg staat op een helling van {l} m lang en {h} m hoog. De wrijving is {f} N. Met hoeveel N trek je ze aan een vaste snelheid omhoog? g = {g} m/s².',
    fr: 'Une caisse de {m} kg se trouve sur une pente de {l} m de long et {h} m de haut. Le frottement est de {f} N. Avec combien de N la tirez-vous vers le haut à vitesse constante ? g = {g} m/s².',
    de: 'Eine Kiste von {m} kg steht auf einer {l} m langen und {h} m hohen Rampe. Die Reibung beträgt {f} N. Mit wie vielen N ziehst du sie mit gleichbleibender Geschwindigkeit hinauf? g = {g} m/s².'
  },
  slopeAngle: {
    en: 'A crate of {m} kg stands on a slope of {angle}°. The coefficient of friction is {mu}. With how many N do you pull it up along the slope at a steady speed? g = {g} m/s².',
    nl: 'Een kist van {m} kg staat op een helling van {angle}°. De wrijvingscoëfficiënt is {mu}. Met hoeveel N trek je ze langs de helling aan een vaste snelheid omhoog? g = {g} m/s².',
    fr: 'Une caisse de {m} kg se trouve sur une pente de {angle}°. Le coefficient de frottement est {mu}. Avec combien de N la tirez-vous le long de la pente à vitesse constante ? g = {g} m/s².',
    de: 'Eine Kiste von {m} kg steht auf einer Rampe von {angle}°. Die Reibungszahl ist {mu}. Mit wie vielen N ziehst du sie entlang der Rampe mit gleichbleibender Geschwindigkeit hinauf? g = {g} m/s².'
  },

  beamMiddle: {
    en: 'A box of {m} kg stands exactly in the middle of a light plank on two pillars. How many kg does each pillar carry?',
    nl: 'Een doos van {m} kg staat precies in het midden van een lichte plank op twee pijlers. Hoeveel kg draagt elke pijler?',
    fr: 'Une boîte de {m} kg est posée juste au milieu d’une planche légère sur deux piliers. Combien de kg chaque pilier porte-t-il ?',
    de: 'Eine Kiste von {m} kg steht genau in der Mitte eines leichten Bretts auf zwei Pfeilern. Wie viele kg trägt jeder Pfeiler?'
  },
  beamStack: {
    en: 'Two boxes, of {m1} kg and {m2} kg, stand exactly in the middle of a light plank on two pillars. How many kg does each pillar carry?',
    nl: 'Twee dozen, van {m1} kg en {m2} kg, staan precies in het midden van een lichte plank op twee pijlers. Hoeveel kg draagt elke pijler?',
    fr: 'Deux boîtes, de {m1} kg et {m2} kg, sont posées juste au milieu d’une planche légère sur deux piliers. Combien de kg chaque pilier porte-t-il ?',
    de: 'Zwei Kisten von {m1} kg und {m2} kg stehen genau in der Mitte eines leichten Bretts auf zwei Pfeilern. Wie viele kg trägt jeder Pfeiler?'
  },
  beamRight: {
    en: 'A light plank of {l} m lies on two pillars. A box of {m} kg stands {a} m from the left pillar. How many kg does the right pillar carry?',
    nl: 'Een lichte plank van {l} m ligt op twee pijlers. Een doos van {m} kg staat op {a} m van de linkerpijler. Hoeveel kg draagt de rechterpijler?',
    fr: 'Une planche légère de {l} m repose sur deux piliers. Une boîte de {m} kg est à {a} m du pilier gauche. Combien de kg le pilier droit porte-t-il ?',
    de: 'Ein leichtes Brett von {l} m liegt auf zwei Pfeilern. Eine Kiste von {m} kg steht {a} m vom linken Pfeiler entfernt. Wie viele kg trägt der rechte Pfeiler?'
  },
  beamLeft: {
    en: 'A light beam of {l} m lies on two pillars. It carries a load of {w} N, {a} m from the left pillar. How many N does the left pillar carry?',
    nl: 'Een lichte balk van {l} m ligt op twee pijlers. Op {a} m van de linkerpijler rust een last van {w} N. Hoeveel N draagt de linkerpijler?',
    fr: 'Une poutre légère de {l} m repose sur deux piliers. Elle porte une charge de {w} N à {a} m du pilier gauche. Combien de N le pilier gauche porte-t-il ?',
    de: 'Ein leichter Balken von {l} m liegt auf zwei Pfeilern. Er trägt eine Last von {w} N, {a} m vom linken Pfeiler entfernt. Wie viele N trägt der linke Pfeiler?'
  },
  beamTwo: {
    en: 'A light beam of {l} m lies on two pillars. It carries {f1} kN at {a1} m and {f2} kN at {a2} m from the left pillar. How many kN does the right pillar carry?',
    nl: 'Een lichte balk van {l} m ligt op twee pijlers. Hij draagt {f1} kN op {a1} m en {f2} kN op {a2} m van de linkerpijler. Hoeveel kN draagt de rechterpijler?',
    fr: 'Une poutre légère de {l} m repose sur deux piliers. Elle porte {f1} kN à {a1} m et {f2} kN à {a2} m du pilier gauche. Combien de kN le pilier droit porte-t-il ?',
    de: 'Ein leichter Balken von {l} m liegt auf zwei Pfeilern. Er trägt {f1} kN bei {a1} m und {f2} kN bei {a2} m vom linken Pfeiler. Wie viele kN trägt der rechte Pfeiler?'
  },
  beamPoint: {
    en: 'A beam of {l} m rests on two supports. It carries a load of {f} kN, {a} m from the left support. Ignore its own weight. What is the largest bending moment, in kNm?',
    nl: 'Een balk van {l} m rust op twee steunpunten. Hij draagt een last van {f} kN, op {a} m van het linkersteunpunt. Verwaarloos het eigengewicht. Wat is het grootste buigmoment, in kNm?',
    fr: 'Une poutre de {l} m repose sur deux appuis. Elle porte une charge de {f} kN à {a} m de l’appui gauche. Négligez son propre poids. Quel est le moment fléchissant maximal, en kNm ?',
    de: 'Ein Balken von {l} m liegt auf zwei Stützen. Er trägt eine Last von {f} kN, {a} m von der linken Stütze entfernt. Das Eigengewicht zählt nicht. Wie groß ist das größte Biegemoment, in kNm?'
  },
  beamSpread: {
    en: 'A beam of {l} m rests on two supports. It carries {q} kN per metre over its whole length. What is the largest bending moment, in kNm?',
    nl: 'Een balk van {l} m rust op twee steunpunten. Hij draagt {q} kN per meter over de hele lengte. Wat is het grootste buigmoment, in kNm?',
    fr: 'Une poutre de {l} m repose sur deux appuis. Elle porte {q} kN par mètre sur toute sa longueur. Quel est le moment fléchissant maximal, en kNm ?',
    de: 'Ein Balken von {l} m liegt auf zwei Stützen. Er trägt {q} kN pro Meter auf der ganzen Länge. Wie groß ist das größte Biegemoment, in kNm?'
  },
  beamBoth: {
    en: 'A beam of {l} m rests on two supports. It carries {q} kN per metre over its whole length, and {f} kN in the middle. What is the largest bending moment, in kNm?',
    nl: 'Een balk van {l} m rust op twee steunpunten. Hij draagt {q} kN per meter over de hele lengte, en {f} kN in het midden. Wat is het grootste buigmoment, in kNm?',
    fr: 'Une poutre de {l} m repose sur deux appuis. Elle porte {q} kN par mètre sur toute sa longueur, et {f} kN au milieu. Quel est le moment fléchissant maximal, en kNm ?',
    de: 'Ein Balken von {l} m liegt auf zwei Stützen. Er trägt {q} kN pro Meter auf der ganzen Länge und {f} kN in der Mitte. Wie groß ist das größte Biegemoment, in kNm?'
  },

  /* ---------- The hints. The key is the type with Hint behind it ---------- */

  seesawAddHint: { en: 'Both sides must weigh the same. How much more is there on the left?', nl: 'Beide kanten moeten evenveel wegen. Hoeveel staat er links meer?', fr: 'Les deux côtés doivent peser autant. Combien y a-t-il de plus à gauche ?', de: 'Beide Seiten müssen gleich viel wiegen. Wie viel mehr steht links?' },
  seesawDistanceHint: { en: 'Mass × distance must be the same on both sides.', nl: 'Massa × afstand moet aan beide kanten gelijk zijn.', fr: 'Masse × distance doit être égale des deux côtés.', de: 'Masse × Abstand muss auf beiden Seiten gleich sein.' },
  seesawMassHint: { en: 'Mass × distance must be the same on both sides.', nl: 'Massa × afstand moet aan beide kanten gelijk zijn.', fr: 'Masse × distance doit être égale des deux côtés.', de: 'Masse × Abstand muss auf beiden Seiten gleich sein.' },
  seesawThreeHint: { en: 'Work out mass × distance for both boxes on the left and add them up. The right side must give the same.', nl: 'Bereken massa × afstand voor beide dozen links en tel op. Rechts moet hetzelfde uitkomen.', fr: 'Calculez masse × distance pour les deux boîtes à gauche et additionnez. À droite, il faut le même résultat.', de: 'Berechne Masse × Abstand für beide Kisten links und addiere. Rechts muss das Gleiche herauskommen.' },
  seesawPlankHint: { en: 'The plank acts as one box at its centre of mass. It helps the left side: add its mass × distance there.', nl: 'De plank werkt als één doos in haar zwaartepunt. Ze helpt links mee: tel daar haar massa × afstand bij op.', fr: 'La planche agit comme une seule boîte placée à son centre de gravité. Elle aide le côté gauche : ajoutez-y sa masse × distance.', de: 'Das Brett wirkt wie eine Kiste in seinem Schwerpunkt. Es hilft links: Addiere dort seine Masse × Abstand.' },
  motionFarHint: { en: 'Every second gives the same number of metres. Multiply by the number of seconds.', nl: 'Elke seconde komen er evenveel meters bij. Vermenigvuldig met het aantal seconden.', fr: 'Chaque seconde ajoute le même nombre de mètres. Multipliez par le nombre de secondes.', de: 'Jede Sekunde kommen gleich viele Meter dazu. Multipliziere mit der Anzahl der Sekunden.' },
  motionStartHint: { en: 'From standing still: x = a × t² ÷ 2.', nl: 'Vanuit stilstand: x = a × t² ÷ 2.', fr: 'Depuis l’arrêt : x = a × t² ÷ 2.', de: 'Aus dem Stand: x = a × t² ÷ 2.' },
  motionPullHint: { en: 'x = a × t² ÷ 2, so a = 2 × x ÷ t².', nl: 'x = a × t² ÷ 2, dus a = 2 × x ÷ t².', fr: 'x = a × t² ÷ 2, donc a = 2 × x ÷ t².', de: 'x = a × t² ÷ 2, also a = 2 × x ÷ t².' },
  motionTimeHint: { en: 'How many times does one second of driving fit in the whole distance?', nl: 'Hoeveel keer past één seconde rijden in de hele afstand?', fr: 'Combien de fois une seconde de trajet entre-t-elle dans toute la distance ?', de: 'Wie oft passt eine Sekunde Fahrt in die ganze Strecke?' },
  motionSpeedHint: { en: 'Divide the distance fairly over all the seconds.', nl: 'Verdeel de afstand eerlijk over alle seconden.', fr: 'Partagez la distance en parts égales entre toutes les secondes.', de: 'Verteile die Strecke gleichmäßig auf alle Sekunden.' },
  motionMeetHint: { en: 'Every second, the gap shrinks by both speeds together.', nl: 'Elke seconde wordt de afstand kleiner met beide snelheden samen.', fr: 'Chaque seconde, l’écart diminue des deux vitesses additionnées.', de: 'Jede Sekunde wird der Abstand um beide Geschwindigkeiten zusammen kleiner.' },
  motionTowerHint: { en: 'First work out how long the fall takes: h = ½ × g × t². Meanwhile the ball keeps its forward speed.', nl: 'Bereken eerst hoelang de val duurt: h = ½ × g × t². Intussen houdt de bal zijn snelheid vooruit.', fr: 'Calculez d’abord la durée de la chute : h = ½ × g × t². Pendant ce temps, la balle garde sa vitesse vers l’avant.', de: 'Berechne zuerst, wie lange der Fall dauert: h = ½ × g × t². Dabei behält der Ball seine Geschwindigkeit nach vorn.' },
  motionTowerSpeedHint: { en: 'First work out how long the fall takes: h = ½ × g × t². In that time the ball must reach the basket.', nl: 'Bereken eerst hoelang de val duurt: h = ½ × g × t². In die tijd moet de bal bij de mand zijn.', fr: 'Calculez d’abord la durée de la chute : h = ½ × g × t². Pendant ce temps, la balle doit atteindre le panier.', de: 'Berechne zuerst, wie lange der Fall dauert: h = ½ × g × t². In dieser Zeit muss der Ball beim Korb sein.' },
  motionAngleHint: { en: 'The distance is v² × sin(2 × angle) ÷ g.', nl: 'De afstand is v² × sin(2 × hoek) ÷ g.', fr: 'La distance vaut v² × sin(2 × angle) ÷ g.', de: 'Die Weite ist v² × sin(2 × Winkel) ÷ g.' },
  motionAngleSpeedHint: { en: 'The distance is v² × sin(2 × angle) ÷ g. Turn it around to find v.', nl: 'De afstand is v² × sin(2 × hoek) ÷ g. Vorm om naar v.', fr: 'La distance vaut v² × sin(2 × angle) ÷ g. Transformez la formule pour trouver v.', de: 'Die Weite ist v² × sin(2 × Winkel) ÷ g. Stelle nach v um.' },
  slopeFarHint: { en: 'Every step gives the same number of cm. Multiply by the number of steps.', nl: 'Elke trede geeft evenveel cm. Vermenigvuldig met het aantal treden.', fr: 'Chaque marche donne le même nombre de cm. Multipliez par le nombre de marches.', de: 'Jede Stufe gibt gleich viele cm. Multipliziere mit der Anzahl der Stufen.' },
  slopeHeightHint: { en: 'First work out how many cm it rolls for each cm of height.', nl: 'Bereken eerst hoeveel cm hij rolt per cm hoogte.', fr: 'Calculez d’abord combien de cm elle roule pour chaque cm de hauteur.', de: 'Berechne zuerst, wie viele cm sie pro cm Höhe rollt.' },
  slopePullHint: { en: 'The slope makes the way longer and the pull smaller: pull × length = weight × height.', nl: 'De helling maakt de weg langer en de trekkracht kleiner: trekkracht × lengte = gewicht × hoogte.', fr: 'La pente allonge le chemin et réduit la force : force × longueur = poids × hauteur.', de: 'Die Rampe macht den Weg länger und die Kraft kleiner: Kraft × Länge = Gewicht × Höhe.' },
  slopeFrictionHint: { en: 'The weight is m × g. Without friction: pull × length = weight × height. Then add the friction.', nl: 'Het gewicht is m × g. Zonder wrijving: trekkracht × lengte = gewicht × hoogte. Tel daarna de wrijving erbij.', fr: 'Le poids vaut m × g. Sans frottement : force × longueur = poids × hauteur. Ajoutez ensuite le frottement.', de: 'Das Gewicht ist m × g. Ohne Reibung: Kraft × Länge = Gewicht × Höhe. Addiere dann die Reibung.' },
  slopeAngleHint: { en: 'Along the slope the weight pulls with m × g × sin. The friction is the coefficient × m × g × cos. Add them up.', nl: 'Langs de helling trekt het gewicht met m × g × sin. De wrijving is de coëfficiënt × m × g × cos. Tel ze op.', fr: 'Le long de la pente, le poids tire avec m × g × sin. Le frottement vaut le coefficient × m × g × cos. Additionnez-les.', de: 'Entlang der Rampe zieht das Gewicht mit m × g × sin. Die Reibung ist die Reibungszahl × m × g × cos. Addiere beide.' },
  beamMiddleHint: { en: 'In the middle, both pillars help equally.', nl: 'In het midden helpen beide pijlers evenveel.', fr: 'Au milieu, les deux piliers aident autant.', de: 'In der Mitte helfen beide Pfeiler gleich viel.' },
  beamStackHint: { en: 'Add up the boxes first. In the middle, both pillars help equally.', nl: 'Tel eerst de dozen op. In het midden helpen beide pijlers evenveel.', fr: 'Additionnez d’abord les boîtes. Au milieu, les deux piliers aident autant.', de: 'Addiere zuerst die Kisten. In der Mitte helfen beide Pfeiler gleich viel.' },
  beamRightHint: { en: 'The closer to the right pillar, the more it carries. At {a} of the {l} metres, it carries {a} parts out of {l}.', nl: 'Hoe dichter bij de rechterpijler, hoe meer die draagt. Op {a} van de {l} meter draagt hij {a} van de {l} delen.', fr: 'Plus la boîte est près du pilier droit, plus il porte. À {a} mètres sur {l}, il porte {a} parts sur {l}.', de: 'Je näher am rechten Pfeiler, desto mehr trägt er. Bei {a} von {l} Metern trägt er {a} von {l} Teilen.' },
  beamLeftHint: { en: 'For the left pillar, the distance from the load to the right pillar counts. Pillar × whole length = load × that distance.', nl: 'Voor de linkerpijler telt de afstand van de last tot de rechterpijler. Pijler × hele lengte = last × die afstand.', fr: 'Pour le pilier gauche, c’est la distance entre la charge et le pilier droit qui compte. Pilier × longueur totale = charge × cette distance.', de: 'Für den linken Pfeiler zählt der Abstand der Last zum rechten Pfeiler. Pfeiler × ganze Länge = Last × dieser Abstand.' },
  beamTwoHint: { en: 'See the left pillar as a hinge. Force × distance of both loads together equals the right pillar × the whole length.', nl: 'Zie de linkerpijler als een scharnier. Kracht × afstand van beide lasten samen is gelijk aan de rechterpijler × de hele lengte.', fr: 'Voyez le pilier gauche comme une charnière. Force × distance des deux charges ensemble est égal au pilier droit × la longueur totale.', de: 'Sieh den linken Pfeiler als Gelenk. Kraft × Abstand beider Lasten zusammen ist gleich rechter Pfeiler × ganze Länge.' },
  beamPointHint: { en: 'The moment is largest under the load: F × a × b ÷ l. Here b is the distance to the other support.', nl: 'Het moment is het grootst onder de last: F × a × b ÷ l. Hier is b de afstand tot het andere steunpunt.', fr: 'Le moment est maximal sous la charge : F × a × b ÷ l. Ici, b est la distance jusqu’à l’autre appui.', de: 'Das Moment ist unter der Last am größten: F × a × b ÷ l. Dabei ist b der Abstand zur anderen Stütze.' },
  beamSpreadHint: { en: 'The moment is largest in the middle: q × l² ÷ 8.', nl: 'Het moment is het grootst in het midden: q × l² ÷ 8.', fr: 'Le moment est maximal au milieu : q × l² ÷ 8.', de: 'Das Moment ist in der Mitte am größten: q × l² ÷ 8.' },
  beamBothHint: { en: 'Both moments are largest in the middle, so add them up: q × l² ÷ 8 and F × l ÷ 4.', nl: 'Beide momenten zijn het grootst in het midden, dus tel ze op: q × l² ÷ 8 en F × l ÷ 4.', fr: 'Les deux moments sont maximaux au milieu, additionnez-les donc : q × l² ÷ 8 et F × l ÷ 4.', de: 'Beide Momente sind in der Mitte am größten, also addiere sie: q × l² ÷ 8 und F × l ÷ 4.' },

  /* ---------- What goes wrong. The key is `miss` in exercises.js, with High or Low behind it ---------- */

  // The level that follows the curriculum, see AGES.grade2 in exercises.js
  grade2: { en: 'Mechanics at school, 14–16', nl: 'Mechanica, 2de graad', fr: 'Mécanique, 2e degré', de: 'Mechanik in der Schule, 14–16' },

  tipHigh: { en: 'Too much: the right side goes down.', nl: 'Te veel: de rechterkant zakt.', fr: 'Trop : le côté droit descend.', de: 'Zu viel: Die rechte Seite sinkt.' },
  tipLow: { en: 'Too little: the left side goes down.', nl: 'Te weinig: de linkerkant zakt.', fr: 'Pas assez : le côté gauche descend.', de: 'Zu wenig: Die linke Seite sinkt.' },
  flagHigh: { en: 'The flag is too far.', nl: 'De vlag staat te ver.', fr: 'Le drapeau est trop loin.', de: 'Die Fahne steht zu weit weg.' },
  flagLow: { en: 'The flag is too close.', nl: 'De vlag staat te dichtbij.', fr: 'Le drapeau est trop près.', de: 'Die Fahne steht zu nah.' },
  driveHigh: { en: 'Too much: it goes past the flag.', nl: 'Te veel: voorbij de vlag.', fr: 'Trop : le drapeau est dépassé.', de: 'Zu viel: an der Fahne vorbei.' },
  driveLow: { en: 'Too little: it does not reach the flag.', nl: 'Te weinig: de vlag wordt niet gehaald.', fr: 'Pas assez : le drapeau n’est pas atteint.', de: 'Zu wenig: Die Fahne wird nicht erreicht.' },
  meetHigh: { en: 'Too long: they have already bumped into each other.', nl: 'Te lang: ze zijn al gebotst.', fr: 'Trop long : ils se sont déjà heurtés.', de: 'Zu lang: Sie sind schon zusammengestoßen.' },
  meetLow: { en: 'Too short: there is still a gap.', nl: 'Te kort: er is nog afstand tussen.', fr: 'Trop court : il reste un écart.', de: 'Zu kurz: Es ist noch eine Lücke da.' },
  netHigh: { en: 'Too far: the ball lands before the basket.', nl: 'Te ver: de bal valt voor de mand.', fr: 'Trop loin : la balle tombe avant le panier.', de: 'Zu weit: Der Ball landet vor dem Korb.' },
  netLow: { en: 'Too close: the ball flies over the basket.', nl: 'Te dichtbij: de bal vliegt over de mand.', fr: 'Trop près : la balle passe au-dessus du panier.', de: 'Zu nah: Der Ball fliegt über den Korb.' },
  throwHigh: { en: 'Too fast: the ball flies over the basket.', nl: 'Te snel: de bal vliegt over de mand.', fr: 'Trop vite : la balle passe au-dessus du panier.', de: 'Zu schnell: Der Ball fliegt über den Korb.' },
  throwLow: { en: 'Too slow: the ball lands before the basket.', nl: 'Te traag: de bal valt voor de mand.', fr: 'Trop lent : la balle tombe avant le panier.', de: 'Zu langsam: Der Ball landet vor dem Korb.' },
  pullHigh: { en: 'Too hard: the crate goes faster and faster.', nl: 'Te hard: de kist gaat steeds sneller.', fr: 'Trop fort : la caisse va de plus en plus vite.', de: 'Zu stark: Die Kiste wird immer schneller.' },
  pullLow: { en: 'Not enough: the crate does not go up.', nl: 'Niet genoeg: de kist gaat niet omhoog.', fr: 'Pas assez : la caisse ne monte pas.', de: 'Nicht genug: Die Kiste geht nicht hinauf.' },
  pillarHigh: { en: 'Too much: the pillar is stronger than needed.', nl: 'Te veel: de pijler is sterker dan nodig.', fr: 'Trop : le pilier est plus solide que nécessaire.', de: 'Zu viel: Der Pfeiler ist stärker als nötig.' },
  pillarLow: { en: 'Too little: the pillar gives way.', nl: 'Te weinig: de pijler bezwijkt.', fr: 'Pas assez : le pilier cède.', de: 'Zu wenig: Der Pfeiler gibt nach.' },
  beamHigh: { en: 'Too much: the beam is stronger than needed.', nl: 'Te veel: de balk is sterker dan nodig.', fr: 'Trop : la poutre est plus solide que nécessaire.', de: 'Zu viel: Der Balken ist stärker als nötig.' },
  beamLow: { en: 'Too little: the beam breaks.', nl: 'Te weinig: de balk breekt.', fr: 'Pas assez : la poutre casse.', de: 'Zu wenig: Der Balken bricht.' }
};
