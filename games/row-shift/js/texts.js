/*
  Row shift, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Row shift', nl: 'Rijen schuiven', fr: 'Lignes glissantes', de: 'Reihen schieben' },
  aboutClassic: {
    en: 'Slide the rows until all is in order',
    nl: 'Schuif de rijen tot alles op volgorde staat',
    fr: 'Faites glisser les lignes pour tout remettre en ordre',
    de: 'Schiebe die Reihen, bis alles in Ordnung ist'
  },
  legend: {
    en: 'Drag a row or a column, or tap an arrow.',
    nl: 'Sleep een rij of kolom, of tik op een pijl.',
    fr: 'Faites glisser une ligne ou une colonne, ou touchez une flèche.',
    de: 'Ziehe eine Reihe oder Spalte, oder tippe auf einen Pfeil.'
  },
  rule1: {
    en: 'Put the numbers in order: 1 at the top left, then along the rows, and the highest at the bottom right.',
    nl: 'Zet de getallen op volgorde: 1 linksboven, dan rij na rij, en het hoogste rechtsonder.',
    fr: 'Mettez les nombres dans l’ordre : 1 en haut à gauche, puis ligne après ligne, et le plus grand en bas à droite.',
    de: 'Bringe die Zahlen in die richtige Reihenfolge: 1 oben links, dann Reihe für Reihe, und die höchste unten rechts.'
  },
  rule2: {
    en: 'You always slide a whole row or a whole column.',
    nl: 'Je schuift altijd een hele rij of een hele kolom.',
    fr: 'On fait toujours glisser une ligne ou une colonne entière.',
    de: 'Du schiebst immer eine ganze Reihe oder Spalte.'
  },
  rule3: {
    en: 'A tile that goes off on one side comes back on the other.',
    nl: 'Een tegel die er aan de ene kant af gaat, komt aan de andere kant terug.',
    fr: 'Une tuile qui sort d’un côté revient de l’autre.',
    de: 'Ein Stein, der auf einer Seite hinausgeht, kommt auf der anderen zurück.'
  },
  touchRule: {
    en: 'The first tiles are easy. For the last ones you slide a row, then a column, and then both back again.',
    nl: 'De eerste tegels zijn makkelijk. Voor de laatste schuif je een rij, dan een kolom, en dan allebei weer terug.',
    fr: 'Les premières tuiles sont faciles. Pour les dernières, faites glisser une ligne, puis une colonne, et ramenez-les ensuite toutes les deux.',
    de: 'Die ersten Steine sind leicht. Für die letzten schiebst du eine Reihe, dann eine Spalte, und dann beide wieder zurück.'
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
  }
};
