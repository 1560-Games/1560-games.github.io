/*
  Ribbons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Ribbons', nl: 'Linten', fr: 'Rubans', de: 'Bänder' },
  aboutClassic: { en: 'Connect the dots, fill the board', nl: 'Verbind de stippen, vul het bord', fr: 'Reliez les points, remplissez la grille', de: 'Verbinde die Punkte, fülle das Feld' },
  legend: {
    en: 'Drag from dot to dot. Every square must be filled.',
    nl: 'Sleep van stip naar stip. Elk vakje moet gevuld zijn.',
    fr: 'Glissez d’un point à l’autre. Chaque case doit être remplie.',
    de: 'Ziehe von Punkt zu Punkt. Jedes Feld muss gefüllt sein.'
  },
  emptySquares: { en: 'Empty: {n}', nl: 'Leeg: {n}', fr: 'Vides : {n}', de: 'Leer: {n}' },
  numbers: { en: 'Numbers on the dots', nl: 'Cijfers op de stippen', fr: 'Des chiffres sur les points', de: 'Zahlen auf den Punkten' },
  rule1: {
    en: 'Connect every two dots of the same colour with a ribbon.',
    nl: 'Verbind elke twee stippen van dezelfde kleur met een lint.',
    fr: 'Reliez par un ruban les deux points de chaque couleur.',
    de: 'Verbinde je zwei Punkte der gleichen Farbe mit einem Band.'
  },
  rule2: { en: 'Ribbons never cross.', nl: 'Linten kruisen elkaar nooit.', fr: 'Les rubans ne se croisent jamais.', de: 'Bänder kreuzen sich nie.' },
  rule3: {
    en: 'At the end, a ribbon runs through every square.',
    nl: 'Op het einde loopt er door elk vakje een lint.',
    fr: 'À la fin, un ruban passe dans chaque case.',
    de: 'Am Ende läuft durch jedes Feld ein Band.'
  },
  touchRule: {
    en: 'You can stop halfway and go on later from the end. Drag back to make a ribbon shorter, and tap a dot to take its ribbon away.',
    nl: 'Je kunt halverwege stoppen en later verdergaan vanaf het uiteinde. Sleep terug om een lint korter te maken, en tik op een stip om het lint weg te halen.',
    fr: 'Vous pouvez vous arrêter en route et reprendre plus tard au bout du ruban. Revenez en arrière pour le raccourcir, et touchez un point pour l’enlever.',
    de: 'Du kannst unterwegs anhalten und später am Ende weiterziehen. Ziehe zurück, um ein Band zu kürzen, und tippe auf einen Punkt, um es zu entfernen.'
  },
  hintRule: {
    en: 'Every board has exactly one solution. A hint points to a ribbon you can lay, or to a place where one goes wrong. Tap it again to do that step.',
    nl: 'Elk bord heeft precies één oplossing. Een hint wijst een lint aan dat je kunt leggen, of een plek waar er een fout loopt. Tik er nog eens op om die stap te zetten.',
    fr: 'Chaque grille a une seule solution. Un indice montre un ruban à poser, ou l’endroit où un ruban se trompe. Touchez-le encore pour appliquer cette étape.',
    de: 'Jedes Spielfeld hat genau eine Lösung. Ein Tipp zeigt ein Band, das du legen kannst, oder eine Stelle, an der eines falsch läuft. Tippe noch einmal darauf, um den Schritt auszuführen.'
  },
  hintStep: {
    en: 'You can lay the ribbon from this dot. Tap again to do it.',
    nl: 'Je kunt het lint vanaf deze stip leggen. Tik nog eens om het te doen.',
    fr: 'Vous pouvez poser le ruban de ce point. Touchez encore pour l’appliquer.',
    de: 'Du kannst das Band ab diesem Punkt legen. Tippe noch einmal, um es auszuführen.'
  },
  hintMistake: {
    en: 'This ribbon goes wrong here. Tap again to make it shorter.',
    nl: 'Dit lint loopt hier verkeerd. Tik nog eens om het korter te maken.',
    fr: 'Ce ruban se trompe ici. Touchez encore pour le raccourcir.',
    de: 'Dieses Band läuft hier falsch. Tippe noch einmal, um es zu kürzen.'
  },
  aboutHard: { en: 'long ribbons', nl: 'lange linten', fr: 'de longs rubans', de: 'lange Bänder' },
  walls: { en: 'Walls', nl: 'Muren', fr: 'Murs', de: 'Mauern' },
  aboutWalls: { en: 'Go around the walls', nl: 'Ga om de muren heen', fr: 'Contournez les murs', de: 'Geh um die Mauern herum' },
  ruleWalls: { en: 'A ribbon cannot go through a wall.', nl: 'Een lint kan niet door een muur.', fr: 'Un ruban ne traverse pas les murs.', de: 'Ein Band kann nicht durch eine Mauer.' },
  wrap: { en: 'Round the edge', nl: 'Over de rand', fr: 'Par-dessus le bord', de: 'Über den Rand' },
  aboutWrap: { en: 'Out on one side, in on the other', nl: 'Links eruit, rechts erin', fr: 'Sortez d’un côté, rentrez de l’autre', de: 'Auf einer Seite raus, gegenüber rein' },
  ruleWrap: {
    en: 'A ribbon may leave the board on any side. It comes back on the opposite side. Drag over the edge, let go, and go on from the end on the other side.',
    nl: 'Een lint mag het bord aan elke kant verlaten. Het komt aan de overkant terug. Sleep over de rand, laat los en ga aan de andere kant verder.',
    fr: 'Un ruban peut sortir de chaque côté. Il revient par le côté opposé. Glissez par-dessus le bord, lâchez, et continuez au bout du ruban de l’autre côté.',
    de: 'Ein Band darf das Feld auf jeder Seite verlassen. Es kommt gegenüber wieder herein. Ziehe über den Rand, lass los und mach auf der anderen Seite weiter.'
  },
  hex: { en: 'Hexagons', nl: 'Zeshoeken', fr: 'Hexagones', de: 'Sechsecke' },
  aboutHex: { en: 'Six ways to go', nl: 'Zes kanten op', fr: 'Six directions possibles', de: 'Sechs Richtungen' },
  ruleHex: { en: 'From a hexagon a ribbon can go six ways.', nl: 'Vanaf een zeshoek kan een lint zes kanten op.', fr: 'Depuis un hexagone, un ruban peut aller dans six directions.', de: 'Von einem Sechseck kann ein Band in sechs Richtungen gehen.' }
};
