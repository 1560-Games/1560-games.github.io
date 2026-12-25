/*
  Rectangles, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Rectangles', nl: 'Rechthoeken', fr: 'Rectangles', de: 'Rechtecke' },
  aboutClassic: {
    en: 'Divide the board into rectangles',
    nl: 'Verdeel het bord in rechthoeken',
    fr: 'Partagez la grille en rectangles',
    de: 'Teile das Spielfeld in Rechtecke'
  },
  legend: {
    en: 'Drag from corner to corner to draw a rectangle.',
    nl: 'Sleep van hoek tot hoek om een rechthoek te tekenen.',
    fr: 'Glissez d’un coin à l’autre pour tracer un rectangle.',
    de: 'Ziehe von Ecke zu Ecke, um ein Rechteck zu zeichnen.'
  },
  large: { en: 'Large rectangles', nl: 'Grote rechthoeken', fr: 'Grands rectangles', de: 'Große Rechtecke' },
  aboutLarge: {
    en: 'Fewer numbers, more room',
    nl: 'Minder getallen, meer ruimte',
    fr: 'Moins de nombres, plus d’espace',
    de: 'Weniger Zahlen, mehr Platz'
  },
  rule1: {
    en: 'Divide the whole board into rectangles. Squares count too.',
    nl: 'Verdeel het hele bord in rechthoeken. Vierkanten mogen ook.',
    fr: 'Partagez toute la grille en rectangles. Les carrés comptent aussi.',
    de: 'Teile das ganze Spielfeld in Rechtecke. Quadrate zählen auch.'
  },
  rule2: {
    en: 'There is exactly one number in every rectangle.',
    nl: 'In elke rechthoek staat precies één getal.',
    fr: 'Chaque rectangle contient exactement un nombre.',
    de: 'In jedem Rechteck steht genau eine Zahl.'
  },
  rule3: {
    en: 'That number says how many squares the rectangle has. A rectangle that is right gets a colour.',
    nl: 'Dat getal zegt hoeveel vakjes de rechthoek heeft. Een rechthoek die klopt, krijgt een kleur.',
    fr: 'Ce nombre dit combien de cases a le rectangle. Un rectangle juste se colore.',
    de: 'Diese Zahl sagt, wie viele Felder das Rechteck hat. Ein richtiges Rechteck bekommt eine Farbe.'
  },
  touchRule: {
    en: 'Tap a line between two squares to draw it or wipe it out. Hold, and then drag, to wipe out all lines in an area.',
    nl: 'Tik op een lijn tussen twee vakjes om ze te tekenen of te wissen. Houd ingedrukt en sleep dan om alle lijnen in een gebied te wissen.',
    fr: 'Touchez une ligne entre deux cases pour la tracer ou l’effacer. Appuyez longuement puis glissez pour effacer toutes les lignes d’une zone.',
    de: 'Tippe auf eine Linie zwischen zwei Feldern, um sie zu zeichnen oder zu löschen. Halte gedrückt und ziehe dann, um alle Linien in einem Bereich zu löschen.'
  }
};
