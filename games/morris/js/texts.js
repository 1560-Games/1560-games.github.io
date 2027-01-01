/*
  Nine Men's Morris, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Who starts" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Nine Men’s Morris', nl: 'Molenspel', fr: 'Jeu du moulin', de: 'Mühle' },

  // Ways to play
  classicAbout: { en: 'Nine pieces each, three in a row takes one', nl: 'Negen stenen elk, drie op een rij pakt er een', fr: 'Neuf pions chacun, trois alignés en prennent un', de: 'Je neun Steine, drei in einer Reihe nehmen einen' },
  noFlying: { en: 'No flying', nl: 'Niet vliegen', fr: 'Sans envol', de: 'Ohne Springen' },
  noFlyingAbout: { en: 'Also with three pieces left you move one step', nl: 'Ook met drie stenen schuif je één stap', fr: 'Même avec trois pions, on avance d’un pas', de: 'Auch mit drei Steinen ziehst du nur ein Feld' },
  lasker: { en: 'Ten pieces', nl: 'Tien stenen', fr: 'Dix pions', de: 'Zehn Steine' },
  laskerAbout: { en: 'Place or move, as you like, from the first turn', nl: 'Leggen of schuiven, je kiest vanaf het begin', fr: 'Placer ou déplacer, au choix, dès le début', de: 'Setzen oder ziehen, von Anfang an deine Wahl' },
  twelve: { en: 'Twelve pieces', nl: 'Twaalf stenen', fr: 'Douze pions', de: 'Zwölf Steine' },
  twelveAbout: { en: 'With slanted lines in the corners', nl: 'Met schuine lijnen in de hoeken', fr: 'Avec des lignes en diagonale dans les coins', de: 'Mit schrägen Linien in den Ecken' },
  six: { en: 'Six pieces', nl: 'Zes stenen', fr: 'Six pions', de: 'Sechs Steine' },
  sixAbout: { en: 'A smaller board and a shorter game', nl: 'Een kleiner bord en een korter spel', fr: 'Un plateau plus petit, une partie plus courte', de: 'Ein kleineres Brett und ein kürzeres Spiel' },
  three: { en: 'Three pieces', nl: 'Drie stenen', fr: 'Trois pions', de: 'Drei Steine' },
  threeAbout: { en: 'Tiny: the first three in a row wins', nl: 'Heel klein: de eerste drie op een rij wint', fr: 'Tout petit : le premier à en aligner trois gagne', de: 'Ganz klein: Die erste Dreierreihe gewinnt' },

  // Levels
  easyInfo: { en: 'Often misses something', nl: 'Ziet vaak iets over het hoofd', fr: 'Oublie souvent quelque chose', de: 'Übersieht oft etwas' },
  mediumInfo: { en: 'Sees most mills', nl: 'Ziet de meeste molens', fr: 'Voit la plupart des moulins', de: 'Sieht die meisten Mühlen' },
  hardInfo: { en: 'Thinks about your answer', nl: 'Denkt aan jouw antwoord', fr: 'Pense à votre réponse', de: 'Denkt an deine Antwort' },
  expertInfo: { en: 'Looks far ahead and forgives nothing', nl: 'Kijkt ver vooruit en vergeeft niets', fr: 'Voit loin et ne pardonne rien', de: 'Schaut weit voraus und verzeiht nichts' },

  // During the game
  white: { en: 'White', nl: 'Wit', fr: 'Blanc', de: 'Weiß' },
  black: { en: 'Black', nl: 'Zwart', fr: 'Noir', de: 'Schwarz' },
  toPlace: { en: '{n} to place', nl: 'Nog {n} te leggen', fr: '{n} à placer', de: 'Noch {n} zu setzen' },
  pieces: { en: ['{n} piece', '{n} pieces'], nl: ['{n} steen', '{n} stenen'], fr: ['{n} pion', '{n} pions'], de: ['{n} Stein', '{n} Steine'] },
  moves: { en: ['{n} move', '{n} moves'], nl: ['{n} zet', '{n} zetten'], fr: ['{n} coup', '{n} coups'], de: ['{n} Zug', '{n} Züge'] },
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  placePiece: { en: 'Tap an empty point to place a piece', nl: 'Tik op een leeg punt om een steen te leggen', fr: 'Touchez un point libre pour placer un pion', de: 'Tippe auf einen freien Punkt, um einen Stein zu setzen' },
  placeOrMove: { en: 'Place a piece, or tap one of yours to move it', nl: 'Leg een steen, of tik op een van jouw stenen om te schuiven', fr: 'Placez un pion, ou touchez un des vôtres pour le déplacer', de: 'Setze einen Stein oder tippe auf einen eigenen, um zu ziehen' },
  movePiece: { en: 'Tap the piece you want to move', nl: 'Tik op de steen die je wilt schuiven', fr: 'Touchez le pion à déplacer', de: 'Tippe auf den Stein, den du ziehen willst' },
  mayFly: { en: 'Three pieces left: they can fly to any empty point', nl: 'Nog drie stenen: ze vliegen naar elk leeg punt', fr: 'Plus que trois pions : ils volent vers tout point libre', de: 'Noch drei Steine: Sie springen auf jeden freien Punkt' },
  tapPoint: { en: 'Now tap where it goes', nl: 'Tik nu waar hij heen gaat', fr: 'Touchez maintenant sa destination', de: 'Tippe jetzt auf das Ziel' },
  takeOne: { en: 'A mill! Tap a piece to take it', nl: 'Een molen! Tik op een steen om die te pakken', fr: 'Un moulin ! Touchez le pion à prendre', de: 'Eine Mühle! Tippe auf den Stein, den du nimmst' },
  hintPlace: { en: 'Try the marked point', nl: 'Probeer het gemarkeerde punt', fr: 'Essayez le point marqué', de: 'Versuch den markierten Punkt' },
  hintMove: { en: 'Try the marked move', nl: 'Probeer de gemarkeerde zet', fr: 'Essayez le coup marqué', de: 'Versuch den markierten Zug' },
  hintTake: { en: 'You can make a mill and take the red ringed piece', nl: 'Je kunt een molen maken en de steen met de rode ring pakken', fr: 'Vous pouvez faire un moulin et prendre le pion cerclé de rouge', de: 'Du kannst eine Mühle schließen und den rot umrandeten Stein nehmen' },

  // The board, for screen readers
  canGoHere: { en: 'possible move', nl: 'mogelijke zet', fr: 'coup possible', de: 'möglicher Zug' },
  canTake: { en: 'can be taken', nl: 'kun je pakken', fr: 'peut être pris', de: 'kannst du nehmen' },

  // The end. {name} is who lost
  endFew: { en: '{name}: only two pieces left.', nl: '{name}: nog maar twee stenen over.', fr: '{name} : plus que deux pions.', de: '{name}: nur noch zwei Steine übrig.' },
  endStuck: { en: '{name}: no move left.', nl: '{name}: geen zet meer mogelijk.', fr: '{name} : plus aucun coup possible.', de: '{name}: kein Zug mehr möglich.' },
  endMill: { en: 'Three in a row!', nl: 'Drie op een rij!', fr: 'Trois pions alignés !', de: 'Drei in einer Reihe!' },
  endFull: { en: 'The board is full and nobody can move.', nl: 'Het bord is vol en niemand kan nog schuiven.', fr: 'Le plateau est plein et personne ne peut jouer.', de: 'Das Brett ist voll und niemand kann ziehen.' },
  endRepeated: { en: 'The same situation came up three times.', nl: 'Dezelfde stand kwam drie keer voor.', fr: 'La même position est apparue trois fois.', de: 'Dieselbe Stellung kam dreimal vor.' },
  endQuiet: { en: 'Fifty moves each without a mill.', nl: 'Elk vijftig zetten zonder molen.', fr: 'Cinquante coups chacun sans moulin.', de: 'Je fünfzig Züge ohne Mühle.' },

  // Statistics
  statTaken: { en: 'Pieces taken', nl: 'Stenen gepakt', fr: 'Pions pris', de: 'Steine genommen' },
  statFastest: { en: 'Fastest win', nl: 'Snelste winst', fr: 'Victoire la plus rapide', de: 'Schnellster Sieg' },

  // Rules
  rulePlace: {
    en: 'Take turns to place your {pieces} pieces on empty points.',
    nl: 'Leg om de beurt je {pieces} stenen op lege punten.',
    fr: 'Placez tour à tour vos {pieces} pions sur des points libres.',
    de: 'Setzt abwechselnd eure {pieces} Steine auf freie Punkte.'
  },
  rulePlaceOrMove: {
    en: 'You have {pieces} pieces. In every turn you either place a new one on an empty point, or move one that is already on the board.',
    nl: 'Je hebt {pieces} stenen. Elke beurt leg je een nieuwe op een leeg punt, of schuif je er een die al op het bord ligt.',
    fr: 'Vous avez {pieces} pions. À chaque tour, vous en placez un nouveau sur un point libre ou vous déplacez un pion déjà posé.',
    de: 'Du hast {pieces} Steine. In jedem Zug setzt du einen neuen auf einen freien Punkt oder ziehst einen, der schon auf dem Brett liegt.'
  },
  ruleMill: {
    en: 'Three of your pieces in a row on one line is a mill. Every time you make one, you take a piece of the other player. Pieces in a mill are safe, unless there are no others.',
    nl: 'Drie van jouw stenen naast elkaar op één lijn is een molen. Telkens als je er een maakt, pak je een steen van de ander. Stenen in een molen zijn veilig, tenzij er geen andere zijn.',
    fr: 'Trois de vos pions alignés sur une ligne forment un moulin. Chaque fois que vous en faites un, vous prenez un pion adverse. Les pions d’un moulin sont protégés, sauf s’il n’y en a pas d’autres.',
    de: 'Drei deiner Steine nebeneinander auf einer Linie sind eine Mühle. Jedes Mal, wenn du eine schließt, nimmst du einen gegnerischen Stein. Steine in einer Mühle sind geschützt, außer es gibt keine anderen.'
  },
  ruleMove: {
    en: 'When all pieces are placed, you move one along a line to the next empty point. You may open a mill and close it again later, and then you take another piece.',
    nl: 'Liggen alle stenen er, dan schuif je er een langs een lijn naar het volgende lege punt. Je mag een molen openen en later weer sluiten, en dan pak je opnieuw een steen.',
    fr: 'Quand tous les pions sont placés, vous en déplacez un le long d’une ligne jusqu’au point libre voisin. Vous pouvez ouvrir un moulin et le refermer plus tard, et vous prenez alors un autre pion.',
    de: 'Sind alle Steine gesetzt, ziehst du einen entlang einer Linie auf den nächsten freien Punkt. Du darfst eine Mühle öffnen und später wieder schließen, dann nimmst du noch einen Stein.'
  },
  ruleMoveOn: {
    en: 'A piece moves along a line to the next empty point. You may open a mill and close it again later, and then you take another piece.',
    nl: 'Een steen schuift langs een lijn naar het volgende lege punt. Je mag een molen openen en later weer sluiten, en dan pak je opnieuw een steen.',
    fr: 'Un pion avance le long d’une ligne jusqu’au point libre voisin. Vous pouvez ouvrir un moulin et le refermer plus tard, et vous prenez alors un autre pion.',
    de: 'Ein Stein zieht entlang einer Linie auf den nächsten freien Punkt. Du darfst eine Mühle öffnen und später wieder schließen, dann nimmst du noch einen Stein.'
  },
  ruleFlying: {
    en: 'With only three pieces left and none to place, your pieces can fly: they go to any empty point.',
    nl: 'Heb je er nog maar drie en geen meer te leggen, dan kunnen je stenen vliegen: ze gaan naar elk leeg punt.',
    fr: 'Quand il ne vous reste que trois pions et aucun à placer, ils peuvent voler vers n’importe quel point libre.',
    de: 'Hast du nur noch drei Steine und keinen mehr zu setzen, dürfen sie springen: auf jeden freien Punkt.'
  },
  ruleNoFlying: {
    en: 'Pieces never fly in this variant: also with three left, you move one step at a time.',
    nl: 'In deze variant vliegen stenen nooit: ook met drie stenen schuif je één stap per keer.',
    fr: 'Dans cette variante, les pions ne volent jamais : même à trois, on avance d’un pas à la fois.',
    de: 'In dieser Variante springen Steine nie: Auch mit drei Steinen ziehst du nur ein Feld weit.'
  },
  ruleEnd: {
    en: 'You win when the other player has only two pieces left, or cannot move.',
    nl: 'Je wint als de ander nog maar twee stenen heeft, of niet meer kan schuiven.',
    fr: 'Vous gagnez quand l’adversaire n’a plus que deux pions, ou ne peut plus jouer.',
    de: 'Du gewinnst, wenn dein Gegenüber nur noch zwei Steine hat oder nicht mehr ziehen kann.'
  },
  ruleDraw: {
    en: 'It is a draw when the same situation comes up three times, or after fifty moves each without a mill.',
    nl: 'Het is gelijkspel als dezelfde stand drie keer voorkomt, of na elk vijftig zetten zonder molen.',
    fr: 'La partie est nulle si la même position apparaît trois fois, ou après cinquante coups chacun sans moulin.',
    de: 'Es ist unentschieden, wenn dieselbe Stellung dreimal vorkommt oder nach je fünfzig Zügen ohne Mühle.'
  },
  ruleTip: {
    en: 'Tip: place your first pieces on the crossings, where four lines meet. From there you can go everywhere.',
    nl: 'Tip: leg je eerste stenen op de kruispunten, waar vier lijnen samenkomen. Vandaar kun je alle kanten op.',
    fr: 'Astuce : placez vos premiers pions aux croisements, là où quatre lignes se rejoignent. De là, on va partout.',
    de: 'Tipp: Setze deine ersten Steine auf die Kreuzungen, wo vier Linien zusammentreffen. Von dort kommst du überall hin.'
  },
  ruleTwelve: {
    en: 'The slanted lines count like all the others. If the board is full before anyone has taken a piece, it is a draw.',
    nl: 'De schuine lijnen tellen mee zoals alle andere. Is het bord vol voordat iemand een steen heeft gepakt, dan is het gelijkspel.',
    fr: 'Les diagonales comptent comme les autres lignes. Si le plateau est plein avant toute prise, la partie est nulle.',
    de: 'Die schrägen Linien zählen wie alle anderen. Ist das Brett voll, bevor jemand einen Stein genommen hat, ist es unentschieden.'
  },
  ruleThree: {
    en: 'Take turns to place your three pieces. The first with three in a row wins, also along a slanted line.',
    nl: 'Leg om de beurt je drie stenen. Wie als eerste drie op een rij heeft, wint, ook langs een schuine lijn.',
    fr: 'Placez tour à tour vos trois pions. Le premier qui en aligne trois gagne, aussi en diagonale.',
    de: 'Setzt abwechselnd eure drei Steine. Wer zuerst drei in einer Reihe hat, gewinnt, auch auf einer schrägen Linie.'
  },
  ruleThreeMove: {
    en: 'When all six pieces are placed, you move one along a line to the next empty point. If you cannot move, you lose.',
    nl: 'Liggen alle zes de stenen er, dan schuif je er een langs een lijn naar het volgende lege punt. Kun je niet schuiven, dan verlies je.',
    fr: 'Quand les six pions sont placés, vous en déplacez un le long d’une ligne jusqu’au point libre voisin. Si vous ne pouvez pas jouer, vous perdez.',
    de: 'Sind alle sechs Steine gesetzt, ziehst du einen entlang einer Linie auf den nächsten freien Punkt. Kannst du nicht ziehen, verlierst du.'
  },
  ruleThreeStart: {
    en: 'The very first piece may not go in the centre. Otherwise the player who starts could always win.',
    nl: 'De allereerste steen mag niet in het midden. Anders kan wie begint altijd winnen.',
    fr: 'Le tout premier pion ne peut pas aller au centre. Sinon, celui qui commence pourrait toujours gagner.',
    de: 'Der allererste Stein darf nicht in die Mitte. Sonst könnte, wer anfängt, immer gewinnen.'
  }
};
