/*
  Quarter turn, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Quarter turn', nl: 'Kwartslag', fr: 'Quart de tour', de: 'Blöcke drehen' },
  aboutClassic: {
    en: 'Turn blocks until all is in order',
    nl: 'Draai blokken tot alles op volgorde staat',
    fr: 'Tournez des blocs pour tout remettre en ordre',
    de: 'Drehe Blöcke, bis alles in Ordnung ist'
  },
  legend: {
    en: 'Tap the middle of a block to turn it. Hold: the other way.',
    nl: 'Tik op het midden van een blok om te draaien. Ingedrukt houden: andersom.',
    fr: 'Touchez le milieu d’un bloc pour le tourner. Appui long : l’autre sens.',
    de: 'Tippe auf die Mitte eines Blocks, um ihn zu drehen. Halten: andersherum.'
  },
  rule1: {
    en: 'Put the numbers in order: 1 at the top left, then along the rows, and the highest at the bottom right.',
    nl: 'Zet de getallen op volgorde: 1 linksboven, dan rij na rij, en het hoogste rechtsonder.',
    fr: 'Mettez les nombres dans l’ordre : 1 en haut à gauche, puis ligne après ligne, et le plus grand en bas à droite.',
    de: 'Bringe die Zahlen in die richtige Reihenfolge: 1 oben links, dann Reihe für Reihe, und die höchste unten rechts.'
  },
  rule2: {
    en: 'A move turns a block of four tiles a quarter turn. Tap the corner where the four meet.',
    nl: 'Een zet draait een blok van vier tegels een kwartslag. Tik op de hoek waar de vier samenkomen.',
    fr: 'Un coup fait tourner un bloc de quatre tuiles d’un quart de tour. Touchez le coin où elles se rejoignent.',
    de: 'Ein Zug dreht einen Block aus vier Steinen um eine Vierteldrehung. Tippe auf die Ecke, an der sie sich treffen.'
  },
  rule3: {
    en: 'The buttons below the board choose the direction. Hold instead of tapping to turn the other way.',
    nl: 'Met de knoppen onder het bord kies je de richting. Hou ingedrukt in plaats van te tikken om de andere kant op te draaien.',
    fr: 'Les boutons sous le plateau choisissent le sens. Un appui long tourne dans l’autre sens.',
    de: 'Mit den Knöpfen unter dem Brett wählst du die Richtung. Halte gedrückt, um andersherum zu drehen.'
  },
  touchRule: {
    en: 'Start at the top left, and work row by row.',
    nl: 'Begin linksboven en werk rij per rij.',
    fr: 'Commencez en haut à gauche et avancez ligne par ligne.',
    de: 'Fange oben links an und gehe Reihe für Reihe vor.'
  },
  hintRule: {
    en: 'Every board can be solved, and there is no limit to the number of moves. A hint finds a way from where you are now, though not always the shortest.',
    nl: 'Elk bord is op te lossen en je mag zoveel zetten doen als je wilt. Een hint vindt een weg vanaf waar je nu bent, maar niet altijd de kortste.',
    fr: 'Chaque plateau a une solution et le nombre de coups est illimité. Un indice trouve un chemin à partir de votre position, mais pas toujours le plus court.',
    de: 'Jedes Brett ist lösbar, und die Zahl der Züge ist nicht begrenzt. Ein Tipp findet einen Weg von deiner jetzigen Stellung aus, aber nicht immer den kürzesten.'
  },
  hintClockwise: {
    en: 'Turn this block clockwise. Tap Hint again to do it.',
    nl: 'Draai dit blok met de klok mee. Tik nog eens op de hint om het te doen.',
    fr: 'Tournez ce bloc dans le sens horaire. Touchez encore l’indice pour le faire.',
    de: 'Drehe diesen Block im Uhrzeigersinn. Tippe noch einmal auf den Tipp.'
  },
  hintOtherWay: {
    en: 'Turn this block against the clock. Tap Hint again to do it.',
    nl: 'Draai dit blok tegen de klok in. Tik nog eens op de hint om het te doen.',
    fr: 'Tournez ce bloc dans le sens antihoraire. Touchez encore l’indice pour le faire.',
    de: 'Drehe diesen Block gegen den Uhrzeigersinn. Tippe noch einmal auf den Tipp.'
  },
  pickLevelNewPuzzle: { en: 'Pick a board.', nl: 'Kies een bord.', fr: 'Choisissez un plateau.', de: 'Wähle ein Brett.' },
  clockwise: { en: 'Turn clockwise', nl: 'Met de klok mee draaien', fr: 'Tourner dans le sens horaire', de: 'Im Uhrzeigersinn drehen' },
  otherWay: { en: 'Turn against the clock', nl: 'Tegen de klok in draaien', fr: 'Tourner dans le sens antihoraire', de: 'Gegen den Uhrzeigersinn drehen' },
  mixedWith: {
    en: ['mixed with {n} turn', 'mixed with {n} turns'],
    nl: ['{n} keer gedraaid', '{n} keer gedraaid'],
    fr: ['mélangé en {n} tour', 'mélangé en {n} tours'],
    de: ['mit {n} Drehung gemischt', 'mit {n} Drehungen gemischt']
  },
  rowsOnly: { en: 'Rows only', nl: 'Alleen rijen', fr: 'Lignes seulement', de: 'Nur Reihen' },
  aboutRowsOnly: {
    en: 'Equal numbers belong in the same row',
    nl: 'Gelijke getallen horen in dezelfde rij',
    fr: 'Les nombres égaux vont sur la même ligne',
    de: 'Gleiche Zahlen gehören in dieselbe Reihe'
  },
  ruleRowsOnly: {
    en: 'Here all tiles of a row have the same number: the 1s at the top, then the 2s, and so on.',
    nl: 'Hier hebben alle tegels van een rij hetzelfde getal: bovenaan de enen, dan de tweeën, enzovoort.',
    fr: 'Ici, toutes les tuiles d’une ligne portent le même nombre : les 1 en haut, puis les 2, et ainsi de suite.',
    de: 'Hier haben alle Steine einer Reihe dieselbe Zahl: oben die Einsen, dann die Zweien und so weiter.'
  },
  upright: { en: 'Right side up', nl: 'Rechtop', fr: 'À l’endroit', de: 'Richtig herum' },
  aboutUpright: {
    en: 'Every tile must point up too',
    nl: 'Elke tegel moet ook naar boven wijzen',
    fr: 'Chaque tuile doit aussi pointer vers le haut',
    de: 'Jeder Stein muss auch nach oben zeigen'
  },
  ruleUpright: {
    en: 'The triangle on a tile turns along. At the end all triangles must point up.',
    nl: 'De driehoek op een tegel draait mee. Op het einde moeten alle driehoeken naar boven wijzen.',
    fr: 'Le triangle d’une tuile tourne avec elle. À la fin, tous les triangles doivent pointer vers le haut.',
    de: 'Das Dreieck auf einem Stein dreht sich mit. Am Ende müssen alle Dreiecke nach oben zeigen.'
  },
  bigBlocks: { en: 'Big blocks', nl: 'Grote blokken', fr: 'Grands blocs', de: 'Große Blöcke' },
  aboutBigBlocks: { en: 'Nine tiles turn at once', nl: 'Negen tegels draaien tegelijk', fr: 'Neuf tuiles tournent à la fois', de: 'Neun Steine drehen sich zugleich' },
  ruleBigBlocks: {
    en: 'Here you turn a block of nine tiles: tap the tile in its middle. The board was mixed with only a few turns.',
    nl: 'Hier draai je een blok van negen tegels: tik op de middelste tegel. Het bord is met maar een paar draaien door elkaar gehaald.',
    fr: 'Ici, vous tournez un bloc de neuf tuiles : touchez celle du milieu. Le plateau n’a été mélangé qu’en quelques tours.',
    de: 'Hier drehst du einen Block aus neun Steinen: Tippe auf den mittleren. Das Brett wurde mit nur wenigen Drehungen gemischt.'
  }
};
