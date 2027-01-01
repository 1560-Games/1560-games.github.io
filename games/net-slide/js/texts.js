/*
  Net slide, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Net slide', nl: 'Schuifnet', fr: 'Réseau glissant', de: 'Schiebenetz' },
  aboutClassic: { en: 'Slide the cables together', nl: 'Schuif de kabels aan elkaar', fr: 'Faites glisser les câbles pour les relier', de: 'Schiebe die Kabel zusammen' },
  legend: {
    en: 'Drag a row or a column, or tap an arrow.',
    nl: 'Sleep een rij of kolom, of tik op een pijl.',
    fr: 'Faites glisser une ligne ou une colonne, ou touchez une flèche.',
    de: 'Ziehe eine Reihe oder Spalte, oder tippe auf einen Pfeil.'
  },
  rule1: {
    en: 'Connect all the cables to the block in the middle. What is connected turns green.',
    nl: 'Verbind alle kabels met het blok in het midden. Wat verbonden is, wordt groen.',
    fr: 'Reliez tous les câbles au bloc du milieu. Ce qui est relié devient vert.',
    de: 'Verbinde alle Kabel mit dem Block in der Mitte. Was verbunden ist, wird grün.'
  },
  rule2: {
    en: 'You always slide a whole row or a whole column. What goes off on one side comes back on the other.',
    nl: 'Je schuift altijd een hele rij of een hele kolom. Wat er aan de ene kant af gaat, komt aan de andere kant terug.',
    fr: 'On fait toujours glisser une ligne ou une colonne entière. Ce qui sort d’un côté revient de l’autre.',
    de: 'Du schiebst immer eine ganze Reihe oder Spalte. Was auf einer Seite hinausgeht, kommt auf der anderen zurück.'
  },
  rule3: {
    en: 'The row and the column through the middle stay where they are.',
    nl: 'De rij en de kolom door het midden blijven staan.',
    fr: 'La ligne et la colonne du milieu ne bougent pas.',
    de: 'Die Reihe und die Spalte durch die Mitte bleiben stehen.'
  },
  touchRule: {
    en: 'A red line is a wall: no cable goes through it. The walls stay where they are.',
    nl: 'Een rode lijn is een muur: daar gaat geen kabel door. De muren blijven staan.',
    fr: 'Une ligne rouge est un mur : aucun câble ne le traverse. Les murs ne bougent pas.',
    de: 'Eine rote Linie ist eine Wand: Kein Kabel geht hindurch. Die Wände bleiben stehen.'
  },
  hintRule: {
    en: 'Every board can be solved, and there is no limit to the number of moves. A hint finds a way from where you are now, though not always the shortest.',
    nl: 'Elk bord is op te lossen en je mag zoveel zetten doen als je wilt. Een hint vindt een weg vanaf waar je nu bent, maar niet altijd de kortste.',
    fr: 'Chaque plateau a une solution et le nombre de coups est illimité. Un indice trouve un chemin à partir de votre position, mais pas toujours le plus court.',
    de: 'Jedes Brett ist lösbar, und die Zahl der Züge ist nicht begrenzt. Ein Tipp findet einen Weg von deiner jetzigen Stellung aus, aber nicht immer den kürzesten.'
  },
  hintStep: {
    en: 'Tap this arrow. Or tap Hint again to do it.',
    nl: 'Tik op deze pijl. Of tik nog eens op de hint om het te doen.',
    fr: 'Touchez cette flèche. Ou touchez encore l’indice pour le faire.',
    de: 'Tippe auf diesen Pfeil. Oder tippe noch einmal auf den Tipp.'
  },
  pickLevelNewPuzzle: { en: 'Pick a board.', nl: 'Kies een bord.', fr: 'Choisissez un plateau.', de: 'Wähle ein Brett.' },
  mixedWith: {
    en: ['mixed with {n} move', 'mixed with {n} moves'],
    nl: ['{n} zet door elkaar', '{n} zetten door elkaar'],
    fr: ['mélangé en {n} coup', 'mélangé en {n} coups'],
    de: ['mit {n} Zug gemischt', 'mit {n} Zügen gemischt']
  },
  fewMoves: { en: 'A few moves', nl: 'Een paar zetten', fr: 'Quelques coups', de: 'Ein paar Züge' },
  aboutFewMoves: {
    en: 'Almost right: can you find the way back?',
    nl: 'Bijna goed: vind jij de weg terug?',
    fr: 'Presque bon : trouvez-vous le chemin du retour ?',
    de: 'Fast richtig: Findest du den Weg zurück?'
  },
  ruleFewMoves: {
    en: 'This board was mixed with only a few moves. So it can be put right in just as many.',
    nl: 'Dit bord is met maar een paar zetten door elkaar gehaald. Met evenveel zetten kan het dus weer goed.',
    fr: 'Ce plateau n’a été mélangé qu’en quelques coups. Il suffit donc d’autant de coups pour le remettre en ordre.',
    de: 'Dieses Brett wurde mit nur wenigen Zügen gemischt. Mit ebenso vielen lässt es sich also wieder ordnen.'
  },
  roundTheEdge: { en: 'Round the edge', nl: 'Over de rand', fr: 'Par-dessus le bord', de: 'Über den Rand' },
  aboutRoundTheEdge: {
    en: 'Cables go on at the other side',
    nl: 'Kabels lopen door aan de overkant',
    fr: 'Les câbles continuent de l’autre côté',
    de: 'Kabel gehen gegenüber weiter'
  },
  ruleRoundTheEdge: {
    en: 'A cable that goes off the board comes back on the opposite side.',
    nl: 'Een kabel die van het bord gaat, komt aan de overkant terug.',
    fr: 'Un câble qui sort du plateau revient du côté opposé.',
    de: 'Ein Kabel, das vom Brett geht, kommt gegenüber zurück.'
  }
};
