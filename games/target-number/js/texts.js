/*
  Target number, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. How it works is explained in language.js.
  Words that all games share, such as Undo, are in language.js. The ages are in age-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Target number', nl: 'Doelgetal', fr: 'Nombre cible', de: 'Zielzahl' },

  // The signs, as they are written at school. Dutch and German use : to divide, German uses · to multiply.
  signplus: { en: '+', nl: '+', fr: '+', de: '+' },
  signminus: { en: '−', nl: '−', fr: '−', de: '−' },
  signtimes: { en: '×', nl: '×', fr: '×', de: '·' },
  signdivide: { en: '÷', nl: ':', fr: '÷', de: ':' },
  signpower: { en: 'xʸ', nl: 'xʸ', fr: 'xʸ', de: 'xʸ' },
  // The same for screen readers
  plus: { en: 'plus', nl: 'plus', fr: 'plus', de: 'plus' },
  minus: { en: 'minus', nl: 'min', fr: 'moins', de: 'minus' },
  times: { en: 'times', nl: 'maal', fr: 'fois', de: 'mal' },
  divide: { en: 'divided by', nl: 'gedeeld door', fr: 'divisé par', de: 'geteilt durch' },
  power: { en: 'to the power of', nl: 'tot de macht', fr: 'puissance', de: 'hoch' },

  // The ways to play
  timed: { en: 'Timed', nl: 'Tegen de tijd', fr: 'Contre la montre', de: 'Auf Zeit' },
  useAll: { en: 'Use them all', nl: 'Alles gebruiken', fr: 'Tout utiliser', de: 'Alle verwenden' },
  make24: { en: 'Make 24', nl: 'Maak 24', fr: 'Faites 24', de: 'Mach 24' },
  broken: { en: 'Broken key', nl: 'Kapotte toets', fr: 'Touche cassée', de: 'Kaputte Taste' },
  powers: { en: 'Powers', nl: 'Machten', fr: 'Puissances', de: 'Potenzen' },
  aboutDaily: { en: 'the same target for everyone', nl: 'voor iedereen hetzelfde doel', fr: 'la même cible pour tous', de: 'für alle dasselbe Ziel' },
  aboutClassic: { en: 'Take all the time you need', nl: 'Neem gerust je tijd', fr: 'Prenez tout votre temps', de: 'Nimm dir so viel Zeit, wie du willst' },
  aboutTimed: { en: 'How many targets in 3 minutes?', nl: 'Hoeveel doelen in 3 minuten?', fr: 'Combien de cibles en 3 minutes ?', de: 'Wie viele Ziele in 3 Minuten?' },
  aboutUseAll: { en: 'Every number has to be used', nl: 'Je moet elk getal gebruiken', fr: 'Chaque nombre doit servir', de: 'Jede Zahl muss vorkommen' },
  aboutMake24: { en: 'Four numbers, and the target is always 24', nl: 'Vier getallen, en het doel is altijd 24', fr: 'Quatre nombres, et la cible est toujours 24', de: 'Vier Zahlen, und das Ziel ist immer 24' },
  aboutBroken: { en: 'One of the signs does not work', nl: 'Een van de tekens werkt niet', fr: 'Un des signes ne marche pas', de: 'Eins der Zeichen geht nicht' },
  aboutPowers: { en: 'With an extra key, for 5² and 2³', nl: 'Met een extra toets, voor 5² en 2³', fr: 'Avec une touche en plus, pour 5² et 2³', de: 'Mit einer Extrataste, für 5² und 2³' },

  // The start screen
  dailyGivenUp: { en: 'You looked at the solution, next one tomorrow', nl: 'Je bekeek de oplossing, morgen een nieuwe', fr: 'Solution consultée, la suite demain', de: 'Lösung angesehen, morgen gibt es ein neues' },
  timedSaved: { en: ['{n} target, {time} left', '{n} targets, {time} left'], nl: ['{n} doel, nog {time}', '{n} doelen, nog {time}'], fr: ['{n} cible, reste {time}', '{n} cibles, reste {time}'], de: ['{n} Ziel, noch {time}', '{n} Ziele, noch {time}'] },

  // During the game
  target: { en: 'Target', nl: 'Doel', fr: 'Cible', de: 'Ziel' },
  yourSteps: { en: 'Your steps', nl: 'Je stappen', fr: 'Vos étapes', de: 'Deine Schritte' },
  numbers: { en: 'Numbers', nl: 'Getallen', fr: 'Nombres', de: 'Zahlen' },
  signs: { en: 'Signs', nl: 'Tekens', fr: 'Signes', de: 'Zeichen' },
  usedUp: { en: 'used', nl: 'gebruikt', fr: 'utilisé', de: 'verbraucht' },
  isBroken: { en: 'broken', nl: 'kapot', fr: 'cassé', de: 'kaputt' },
  start: { en: 'Tap a number, a sign and another number.', nl: 'Tik op een getal, een teken en nog een getal.', fr: 'Touchez un nombre, un signe, puis un autre nombre.', de: 'Tippe auf eine Zahl, ein Zeichen und noch eine Zahl.' },
  useAllShort: { en: 'Use all', nl: 'Gebruik alles', fr: 'Tout utiliser', de: 'Alle nutzen' },
  scoreNow: { en: ['{n} target', '{n} targets'], nl: ['{n} doel', '{n} doelen'], fr: ['{n} cible', '{n} cibles'], de: ['{n} Ziel', '{n} Ziele'] },
  timeLeft: { en: 'Time left {time}', nl: 'Resterende tijd {time}', fr: 'Temps restant {time}', de: 'Restzeit {time}' },
  numberFirst: { en: 'Tap a number first.', nl: 'Tik eerst op een getal.', fr: 'Touchez d’abord un nombre.', de: 'Tippe zuerst auf eine Zahl.' },
  tooLow: {
    en: '{step} is less than 1. Every answer has to be 1 or more.',
    nl: '{step} is minder dan 1. Elke uitkomst moet 1 of meer zijn.',
    fr: '{step} fait moins de 1. Chaque résultat doit être au moins 1.',
    de: '{step} ist weniger als 1. Jedes Ergebnis muss mindestens 1 sein.'
  },
  notWhole: {
    en: '{step} is not a whole number.',
    nl: '{step} is geen geheel getal.',
    fr: '{step} n’est pas un nombre entier.',
    de: '{step} ist keine ganze Zahl.'
  },
  tooBig: {
    en: '{step} is more than 999,999. That does not fit on a tile.',
    nl: '{step} is meer dan 999.999. Dat past niet op een tegel.',
    fr: '{step} dépasse 999 999. Cela ne tient pas sur une tuile.',
    de: '{step} ist mehr als 999.999. Das passt nicht auf eine Kachel.'
  },
  useRest: { en: 'That is the target, but you have to use every number.', nl: 'Dat is het doel, maar je moet elk getal gebruiken.', fr: 'C’est la cible, mais il faut utiliser tous les nombres.', de: 'Das ist das Ziel, aber du musst alle Zahlen verwenden.' },
  missed: { en: 'You end on {value}, not {target}. Undo a step and try another way.', nl: 'Je komt uit op {value}, niet op {target}. Maak een stap ongedaan en probeer iets anders.', fr: 'Vous arrivez à {value}, pas à {target}. Annulez une étape et essayez autrement.', de: 'Du landest bei {value}, nicht bei {target}. Nimm einen Schritt zurück und versuche es anders.' },
  nextOne: { en: 'Yes, {target}! Here is the next one.', nl: 'Ja, {target}! Hier is de volgende.', fr: 'Oui, {target} ! Voici la suivante.', de: 'Ja, {target}! Hier kommt das nächste.' },
  skip: { en: 'Skip', nl: 'Overslaan', fr: 'Passer', de: 'Weiter' },

  // Hints
  doIt: { en: 'Do it', nl: 'Doe maar', fr: 'Le faire', de: 'Mach es' },
  hintStep: { en: 'You can start with {step}.', nl: 'Je kunt beginnen met {step}.', fr: 'Vous pouvez commencer par {step}.', de: 'Du kannst mit {step} anfangen.' },
  hintLast: { en: 'You are nearly there. Look at {step}.', nl: 'Je bent er bijna. Kijk eens naar {step}.', fr: 'Vous y êtes presque. Regardez {step}.', de: 'Du hast es fast. Schau dir {step} an.' },
  hintBack: {
    en: ['From here you cannot reach the target. Take back {n} step.', 'From here you cannot reach the target. Take back {n} steps.'],
    nl: ['Vanaf hier kun je het doel niet meer halen. Neem {n} stap terug.', 'Vanaf hier kun je het doel niet meer halen. Neem {n} stappen terug.'],
    fr: ['D’ici, la cible est hors d’atteinte. Revenez {n} étape en arrière.', 'D’ici, la cible est hors d’atteinte. Revenez {n} étapes en arrière.'],
    de: ['Von hier aus erreichst du das Ziel nicht mehr. Geh {n} Schritt zurück.', 'Von hier aus erreichst du das Ziel nicht mehr. Geh {n} Schritte zurück.']
  },

  // Pop-ups
  newTarget: { en: 'New target', nl: 'Nieuw doel', fr: 'Nouvelle cible', de: 'Neues Ziel' },
  showSolution: { en: 'Stop and show a solution', nl: 'Stop en toon een oplossing', fr: 'Arrêter et voir une solution', de: 'Aufhören und eine Lösung zeigen' },
  showSolutionSure: { en: 'Tap again to stop this puzzle', nl: 'Tik nog eens om te stoppen', fr: 'Touchez encore pour arrêter', de: 'Noch einmal tippen zum Aufhören' },
  mainRule: {
    en: 'Make the target with the numbers you get. Tap a number, a sign and another number. The answer is a new number that you can use again.',
    nl: 'Maak het doel met de getallen die je krijgt. Tik op een getal, een teken en nog een getal. De uitkomst is een nieuw getal waar je mee verder kunt.',
    fr: 'Formez la cible avec les nombres donnés. Touchez un nombre, un signe, puis un autre nombre. Le résultat est un nouveau nombre, que vous pouvez utiliser à votre tour.',
    de: 'Bilde das Ziel aus den Zahlen, die du bekommst. Tippe auf eine Zahl, ein Zeichen und noch eine Zahl. Das Ergebnis ist eine neue Zahl, mit der du weiterrechnen kannst.'
  },
  ruleOnce: { en: 'You can use every number once. You do not need them all.', nl: 'Je mag elk getal één keer gebruiken. Je hebt ze niet allemaal nodig.', fr: 'Chaque nombre sert une seule fois. Vous n’avez pas besoin de tous.', de: 'Du darfst jede Zahl einmal benutzen. Du brauchst nicht alle.' },
  ruleOnceAll: { en: 'In this variant you have to use every number, exactly once.', nl: 'In deze variant moet je elk getal gebruiken, precies één keer.', fr: 'Dans cette variante, chaque nombre doit servir, une seule fois.', de: 'In dieser Variante musst du jede Zahl genau einmal benutzen.' },
  ruleWhole: { en: 'Every answer has to be a whole number of 1 or more.', nl: 'Elke uitkomst moet een geheel getal van 1 of meer zijn.', fr: 'Chaque résultat doit être un nombre entier d’au moins 1.', de: 'Jedes Ergebnis muss eine ganze Zahl ab 1 sein.' },
  ruleSolvable: { en: 'Every target can be reached exactly, often in more than one way.', nl: 'Elk doel kun je precies halen, vaak op meer dan één manier.', fr: 'Chaque cible peut être atteinte exactement, souvent de plusieurs façons.', de: 'Jedes Ziel lässt sich genau erreichen, oft auf mehrere Arten.' },
  rulePower: { en: 'Tap 5, xʸ and 2 for 5² = 5 × 5 = 25.', nl: 'Tik op 5, xʸ en 2 voor 5² = 5 × 5 = 25.', fr: 'Touchez 5, xʸ et 2 pour 5² = 5 × 5 = 25.', de: 'Tippe auf 5, xʸ und 2 für 5² = 5 · 5 = 25.' },
  ruleBroken: { en: 'One sign is broken. Find a way without it.', nl: 'Eén teken is kapot. Zoek een weg zonder.', fr: 'Un signe est cassé. Trouvez un chemin sans lui.', de: 'Ein Zeichen ist kaputt. Finde einen Weg ohne.' },
  ruleTimed: { en: 'You have 3 minutes. Skipping a target only costs you the time you spent on it.', nl: 'Je hebt 3 minuten. Een doel overslaan kost alleen de tijd die je er al aan besteedde.', fr: 'Vous avez 3 minutes. Passer une cible ne coûte que le temps déjà passé dessus.', de: 'Du hast 3 Minuten. Ein Ziel zu überspringen kostet nur die Zeit, die du schon gebraucht hast.' },
  hintRule: {
    en: 'A hint shows one step, or tells you when to go back. Tap again to do it. Games with hints get no best time.',
    nl: 'Een hint toont één stap, of zegt wanneer je terug moet. Tik nog eens om hem uit te voeren. Spellen met hints krijgen geen beste tijd.',
    fr: 'Un indice montre une étape, ou vous dit de revenir en arrière. Touchez encore pour l’exécuter. Les parties avec indices ne comptent pas pour le record.',
    de: 'Ein Tipp zeigt einen Schritt oder sagt dir, wann du zurückmusst. Tippe noch einmal, um ihn auszuführen. Spiele mit Tipps zählen nicht für die Bestzeit.'
  },
  reached: { en: 'Target reached!', nl: 'Doel bereikt!', fr: 'Cible atteinte !', de: 'Ziel erreicht!' },
  oneSolution: { en: 'A solution', nl: 'Een oplossing', fr: 'Une solution', de: 'Eine Lösung' },
  timeUp: { en: 'Time’s up!', nl: 'De tijd is om!', fr: 'Temps écoulé !', de: 'Die Zeit ist um!' },
  shorter: { en: 'It can also be done with fewer numbers:', nl: 'Het kan ook met minder getallen:', fr: 'C’est aussi possible avec moins de nombres :', de: 'Es geht auch mit weniger Zahlen:' },
  lastSolution: { en: 'A way to the last target:', nl: 'Een manier voor het laatste doel:', fr: 'Une solution pour la dernière cible :', de: 'Ein Weg zum letzten Ziel:' },
  timedResult: { en: ['You reached {n} target.', 'You reached {n} targets.'], nl: ['Je haalde {n} doel.', 'Je haalde {n} doelen.'], fr: ['Vous avez atteint {n} cible.', 'Vous avez atteint {n} cibles.'], de: ['Du hast {n} Ziel erreicht.', 'Du hast {n} Ziele erreicht.'] },
  bestScoreNew: { en: 'Your best score at this age.', nl: 'Je beste score op deze leeftijd.', fr: 'Votre meilleur score à cet âge.', de: 'Dein bester Wert in diesem Alter.' },
  bestScoreOld: { en: 'Your best is {n}.', nl: 'Je beste score is {n}.', fr: 'Votre record est de {n}.', de: 'Dein Rekord ist {n}.' },
  lookAtSteps: { en: 'Look at the steps', nl: 'Bekijk de stappen', fr: 'Voir les étapes', de: 'Schritte ansehen' },

  // The statistics page
  statTargets: { en: 'Targets', nl: 'Doelen', fr: 'Cibles', de: 'Ziele' }
};
