/*
  2048, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Undo and Easy, are in language.js.
  {n}, {goal} and so on are filled in by the game: keep them as they are.
  A pair [..., ...] is the text for one and the text for more.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: '2048', nl: '2048', fr: '2048', de: '2048' },

  // The modes and levels. Their names are in language.js.
  aboutDaily: { en: 'The same new tiles for everyone', nl: 'Voor iedereen dezelfde nieuwe tegels', fr: 'Les mêmes nouvelles tuiles pour tous', de: 'Für alle die gleichen neuen Kacheln' },
  aboutClassic: { en: 'Slide and double, on three boards', nl: 'Schuif en verdubbel, op drie borden', fr: 'Glissez et doublez, sur trois grilles', de: 'Schieben und verdoppeln, auf drei Feldern' },
  aboutEasy: { en: '5 by 5, with plenty of room', nl: '5 bij 5, met veel plaats', fr: '5 sur 5, avec beaucoup de place', de: '5 mal 5, mit viel Platz' },
  aboutMedium: { en: '4 by 4, the usual board', nl: '4 bij 4, het gewone bord', fr: '4 sur 4, la grille habituelle', de: '4 mal 4, das übliche Feld' },
  aboutHard: { en: '3 by 3, make 256', nl: '3 bij 3, maak 256', fr: '3 sur 3, formez 256', de: '3 mal 3, bilde 256' },
  aboutBoard: { en: '{size} by {size}, make {goal}', nl: '{size} bij {size}, maak {goal}', fr: '{size} sur {size}, formez {goal}', de: '{size} mal {size}, bilde {goal}' },
  stone: { en: 'Stone', nl: 'Steen', fr: 'Pierre', de: 'Stein' },
  aboutStone: { en: 'One square holds a stone that never moves', nl: 'Op één vakje ligt een steen die nooit schuift', fr: 'Une case porte une pierre qui ne bouge jamais', de: 'Auf einem Feld liegt ein Stein, der nie rutscht' },
  fibonacci: { en: 'Fibonacci', nl: 'Fibonacci', fr: 'Fibonacci', de: 'Fibonacci' },
  aboutFibonacci: { en: '1, 2, 3, 5, 8: join two that follow each other', nl: '1, 2, 3, 5, 8: voeg twee opeenvolgende samen', fr: '1, 2, 3, 5, 8 : unissez deux qui se suivent', de: '1, 2, 3, 5, 8: Verbinde zwei, die aufeinander folgen' },

  // The start screen: where you were
  playedToday: { en: 'Played, new tiles tomorrow', nl: 'Gespeeld, morgen nieuwe tegels', fr: 'Terminé, nouvelles tuiles demain', de: 'Gespielt, morgen neue Kacheln' },
  bestToday: { en: 'Best today: {n}', nl: 'Beste vandaag: {n}', fr: 'Record du jour : {n}', de: 'Bestwert heute: {n}' },
  bestScores: { en: 'Best: {scores}', nl: 'Beste: {scores}', fr: 'Record : {scores}', de: 'Bestwert: {scores}' },
  points: { en: ['{n} point', '{n} points'], nl: ['{n} punt', '{n} punten'], fr: ['{n} point', '{n} points'], de: ['{n} Punkt', '{n} Punkte'] },

  // While playing
  goal: { en: 'Goal {n}', nl: 'Doel {n}', fr: 'But {n}', de: 'Ziel {n}' },
  best: { en: 'Best {n}', nl: 'Beste {n}', fr: 'Record {n}', de: 'Rekord {n}' },
  swipeToMove: { en: 'Swipe to slide all tiles.', nl: 'Veeg om alle tegels te schuiven.', fr: 'Balayez pour faire glisser les tuiles.', de: 'Wische, um zu schieben.' },
  cannotMove: { en: 'Nothing can move that way.', nl: 'Die kant op kan niets schuiven.', fr: 'Rien ne peut glisser par là.', de: 'In diese Richtung geht nichts.' },
  up: { en: 'Up', nl: 'Omhoog', fr: 'Haut', de: 'Hoch' },
  down: { en: 'Down', nl: 'Omlaag', fr: 'Bas', de: 'Runter' },
  left: { en: 'Left', nl: 'Links', fr: 'Gauche', de: 'Links' },
  right: { en: 'Right', nl: 'Rechts', fr: 'Droite', de: 'Rechts' },
  arrows: { en: 'Arrows', nl: 'Pijlen', fr: 'Flèches', de: 'Pfeile' },

  // For screen readers
  aStone: { en: 'stone', nl: 'steen', fr: 'pierre', de: 'Stein' },
  boardRow: { en: 'Row {row}: {tiles}', nl: 'Rij {row}: {tiles}', fr: 'Ligne {row} : {tiles}', de: 'Zeile {row}: {tiles}' },

  // Options
  showArrows: { en: 'Show arrow buttons', nl: 'Toon pijlknoppen', fr: 'Afficher des flèches', de: 'Pfeiltasten anzeigen' },
  showArrowsInfo: { en: 'If you would rather tap than swipe', nl: 'Als je liever tikt dan veegt', fr: 'Si vous préférez toucher plutôt que balayer', de: 'Wenn du lieber tippst als wischst' },
  dropSure: { en: 'Tap again to drop this game', nl: 'Tik nog eens om dit spel te stoppen', fr: 'Touchez encore pour abandonner', de: 'Zum Abbrechen noch einmal tippen' },

  // How to play
  slideRule: {
    en: 'Swipe up, down, left or right, or use the arrow keys. All tiles slide as far as they can.',
    nl: 'Veeg omhoog, omlaag, naar links of naar rechts, of gebruik de pijltjestoetsen. Alle tegels schuiven zo ver mogelijk.',
    fr: 'Balayez vers le haut, le bas, la gauche ou la droite, ou utilisez les touches fléchées. Toutes les tuiles glissent aussi loin que possible.',
    de: 'Wische nach oben, unten, links oder rechts, oder nimm die Pfeiltasten. Alle Kacheln rutschen so weit wie möglich.'
  },
  mergeRule: {
    en: 'Two tiles with the same number become one tile with double the number. You get that number as points. After every move a new 2 or 4 appears.',
    nl: 'Twee tegels met hetzelfde getal worden samen één tegel met het dubbele. Dat getal krijg je als punten. Na elke zet komt er een nieuwe 2 of 4 bij.',
    fr: 'Deux tuiles de même valeur se fondent en une seule, qui vaut le double. Cette valeur s’ajoute à vos points. Après chaque coup, un nouveau 2 ou 4 apparaît.',
    de: 'Zwei Kacheln mit derselben Zahl werden zu einer mit der doppelten Zahl. Diese Zahl bekommst du als Punkte. Nach jedem Zug kommt eine neue 2 oder 4 dazu.'
  },
  fibonacciRule: {
    en: 'The tiles are 1, 2, 3, 5, 8, 13 and so on: each is the sum of the two before it. Two tiles that follow each other join, so 3 and 5 make 8. Two 1s join too. You get the new number as points. After every move a new 1 or 2 appears.',
    nl: 'De tegels zijn 1, 2, 3, 5, 8, 13 enzovoort: elk getal is de som van de twee ervoor. Twee tegels die op elkaar volgen gaan samen, dus 3 en 5 worden 8. Twee enen gaan ook samen. Het nieuwe getal krijg je als punten. Na elke zet komt er een nieuwe 1 of 2 bij.',
    fr: 'Les tuiles sont 1, 2, 3, 5, 8, 13, etc. : chacune est la somme des deux précédentes. Deux tuiles qui se suivent s’unissent : 3 et 5 donnent 8. Deux 1 s’unissent aussi. Le nouveau nombre s’ajoute à vos points. Après chaque coup, un nouveau 1 ou 2 apparaît.',
    de: 'Die Kacheln sind 1, 2, 3, 5, 8, 13 und so weiter: Jede Zahl ist die Summe der zwei davor. Zwei Kacheln, die aufeinander folgen, verbinden sich: 3 und 5 werden 8. Zwei Einsen auch. Die neue Zahl bekommst du als Punkte. Nach jedem Zug kommt eine neue 1 oder 2 dazu.'
  },
  stoneRule: {
    en: 'The stone never moves. Tiles stop against it, and cannot slide past it.',
    nl: 'De steen schuift nooit. Tegels stoppen ertegen en kunnen er niet voorbij.',
    fr: 'La pierre ne bouge jamais. Les tuiles s’arrêtent contre elle et ne peuvent pas passer.',
    de: 'Der Stein rutscht nie. Kacheln halten an ihm an und kommen nicht daran vorbei.'
  },
  goalRule: {
    en: 'Try to make {goal}. After that you can keep playing for a higher score. The game ends when nothing can move.',
    nl: 'Probeer {goal} te maken. Daarna mag je verder spelen voor een hogere score. Het spel stopt als niets meer kan schuiven.',
    fr: 'Essayez de former {goal}. Vous pouvez ensuite continuer pour un meilleur score. La partie se termine quand plus rien ne peut glisser.',
    de: 'Versuche, {goal} zu bilden. Danach kannst du für mehr Punkte weiterspielen. Das Spiel endet, wenn sich nichts mehr schieben lässt.'
  },
  undoRule: {
    en: 'You can undo as often as you like. The same move then brings the same new tile.',
    nl: 'Je mag zo vaak je wilt een zet terugnemen. Dezelfde zet geeft dan weer dezelfde nieuwe tegel.',
    fr: 'Vous pouvez annuler autant que vous voulez. Le même coup donne alors la même nouvelle tuile.',
    de: 'Du kannst beliebig oft Züge zurücknehmen. Derselbe Zug bringt dann wieder dieselbe neue Kachel.'
  },
  dailyRule: {
    en: 'Anyone who makes the same moves today gets the same new tiles. You can start again as often as you like.',
    nl: 'Wie vandaag dezelfde zetten doet, krijgt dezelfde nieuwe tegels. Je mag zo vaak opnieuw beginnen als je wilt.',
    fr: 'Aujourd’hui, les mêmes coups donnent les mêmes nouvelles tuiles à tout le monde. Vous pouvez recommencer autant que vous voulez.',
    de: 'Wer heute dieselben Züge macht, bekommt dieselben neuen Kacheln. Du kannst so oft neu beginnen, wie du willst.'
  },

  // The pop-up at the goal and at the end
  goalReached: { en: 'You made {n}!', nl: 'Je hebt {n} gemaakt!', fr: 'Vous avez formé {n} !', de: 'Du hast {n} geschafft!' },
  keepPlaying: { en: 'Keep playing', nl: 'Verder spelen', fr: 'Continuer', de: 'Weiterspielen' },
  noMoves: { en: 'No moves left', nl: 'Geen zetten meer', fr: 'Plus aucun coup possible', de: 'Kein Zug mehr möglich' },
  movesMade: { en: ['{n} move', '{n} moves'], nl: ['{n} zet', '{n} zetten'], fr: ['{n} coup', '{n} coups'], de: ['{n} Zug', '{n} Züge'] },
  isBestToday: { en: 'This is your best score today.', nl: 'Dit is je beste score van vandaag.', fr: 'C’est votre meilleur score du jour.', de: 'Das ist heute dein bestes Ergebnis.' },
  yourBestToday: { en: 'Your best is {n} today.', nl: 'Je beste score van vandaag is {n}.', fr: 'Votre meilleur score du jour est {n}.', de: 'Dein bestes Ergebnis heute ist {n}.' },
  isBestLevel: { en: 'This is your best score on {level}.', nl: 'Dit is je beste score op niveau {level}.', fr: 'C’est votre meilleur score au niveau {level}.', de: 'Das ist dein bestes Ergebnis auf Stufe {level}.' },
  yourBestLevel: { en: 'Your best is {n} on {level}.', nl: 'Je beste score op niveau {level} is {n}.', fr: 'Votre meilleur score au niveau {level} est {n}.', de: 'Dein bestes Ergebnis auf Stufe {level} ist {n}.' },
  todayAgain: { en: 'Play today’s game again', nl: 'Spel van vandaag opnieuw', fr: 'Rejouer la partie du jour', de: 'Heutiges Spiel noch einmal' },
  undoLast: { en: 'Undo the last move', nl: 'Laatste zet ongedaan maken', fr: 'Annuler le dernier coup', de: 'Letzten Zug zurücknehmen' },

  // The statistics page
  statGoal: { en: 'Goal reached', nl: 'Doel gehaald', fr: 'But atteint', de: 'Ziel erreicht' },
  statTile: { en: 'Highest tile', nl: 'Hoogste tegel', fr: 'Plus haute tuile', de: 'Höchste Kachel' },
  statAbout: {
    en: 'A game counts when no move is left, or when you reach the goal. The numbers stay on this device.',
    nl: 'Een spel telt als er geen zet meer is, of als je het doel haalt. De cijfers blijven op dit toestel.',
    fr: 'Une partie compte quand plus aucun coup n’est possible, ou quand vous atteignez le but. Les chiffres restent sur cet appareil.',
    de: 'Ein Spiel zählt, wenn kein Zug mehr geht oder du das Ziel erreichst. Die Zahlen bleiben auf diesem Gerät.'
  }
};
