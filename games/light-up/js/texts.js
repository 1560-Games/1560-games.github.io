/*
  Light Up, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Light Up', nl: 'Licht aan', fr: 'Lumière', de: 'Licht an' },
  aboutClassic: { en: 'Light every square', nl: 'Verlicht elk vakje', fr: 'Éclairez chaque case', de: 'Beleuchte jedes Feld' },
  legend: {
    en: 'Tap for a lamp, tap again for a dot: no lamp here.',
    nl: 'Tik voor een lamp, tik nog eens voor een stip: hier geen lamp.',
    fr: 'Touchez pour une lampe, encore pour un point : pas de lampe ici.',
    de: 'Tippe für eine Lampe, noch einmal für einen Punkt: hier keine Lampe.'
  },
  rule1: {
    en: 'Place lamps until every white square is lit.',
    nl: 'Zet lampen tot elk wit vakje verlicht is.',
    fr: 'Placez des lampes jusqu’à ce que chaque case blanche soit éclairée.',
    de: 'Setze Lampen, bis jedes weiße Feld beleuchtet ist.'
  },
  rule2: {
    en: 'A lamp shines straight in four directions, until a wall.',
    nl: 'Een lamp schijnt rechtdoor in vier richtingen, tot aan een muur.',
    fr: 'Une lampe éclaire tout droit dans quatre directions, jusqu’à un mur.',
    de: 'Eine Lampe leuchtet gerade in vier Richtungen, bis zu einer Wand.'
  },
  rule3: {
    en: 'Two lamps may never shine on each other.',
    nl: 'Twee lampen mogen nooit op elkaar schijnen.',
    fr: 'Deux lampes ne s’éclairent jamais l’une l’autre.',
    de: 'Zwei Lampen dürfen sich nie gegenseitig anleuchten.'
  },
  rule4: {
    en: 'A number on a wall says how many lamps touch its sides.',
    nl: 'Een cijfer op een muur zegt hoeveel lampen tegen de zijkanten staan.',
    fr: 'Un chiffre sur un mur dit combien de lampes touchent ses côtés.',
    de: 'Eine Zahl auf einer Wand sagt, wie viele Lampen ihre Seiten berühren.'
  },
  touchRule: {
    en: 'Tap a third time to clear a square. Hold a square a moment to put a dot right away.',
    nl: 'Tik een derde keer om een vakje leeg te maken. Hou een vakje even vast om meteen een stip te zetten.',
    fr: 'Touchez une troisième fois pour vider la case. Appuyez un instant sur une case pour mettre un point tout de suite.',
    de: 'Tippe ein drittes Mal, um das Feld zu leeren. Halte ein Feld kurz gedrückt, um gleich einen Punkt zu setzen.'
  },
  fewWalls: { en: 'Few walls', nl: 'Weinig muren', fr: 'Peu de murs', de: 'Wenige Wände' },
  aboutFewWalls: { en: 'Light that shines far', nl: 'Licht dat ver schijnt', fr: 'Une lumière qui porte loin', de: 'Licht, das weit reicht' },
  manyWalls: { en: 'Many walls', nl: 'Veel muren', fr: 'Beaucoup de murs', de: 'Viele Wände' },
  aboutManyWalls: { en: 'Short corridors, many numbers', nl: 'Korte gangen, veel cijfers', fr: 'Couloirs courts, beaucoup de chiffres', de: 'Kurze Gänge, viele Zahlen' }
};
