/*
  Singles, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Singles', nl: 'Enkelingen', fr: 'Uniques', de: 'Einzelgänger' },
  aboutClassic: {
    en: 'Shade the double numbers',
    nl: 'Kleur de dubbele cijfers weg',
    fr: 'Noircissez les chiffres en double',
    de: 'Schwärze die doppelten Zahlen'
  },
  legend: {
    en: 'Tap: shade a square. Hold: a circle, this one stays.',
    nl: 'Tik: vakje kleuren. Ingedrukt houden: cirkel, dit blijft.',
    fr: 'Toucher : noircir. Appui long : un cercle, elle reste.',
    de: 'Tippen: schwärzen. Gedrückt halten: Kreis, bleibt.'
  },
  rule1: {
    en: 'Shade squares until no number stands twice in a row or column.',
    nl: 'Kleur vakjes tot geen enkel getal nog twee keer in een rij of kolom staat.',
    fr: 'Noircissez des cases jusqu’à ce qu’aucun nombre ne figure deux fois dans une ligne ou une colonne.',
    de: 'Schwärze Felder, bis keine Zahl mehr zweimal in einer Zeile oder Spalte steht.'
  },
  rule2: {
    en: 'Two shaded squares never touch at a side. At a corner they may.',
    nl: 'Twee gekleurde vakjes raken elkaar nooit met een zijde. Met een hoek mag wel.',
    fr: 'Deux cases noircies ne se touchent jamais par un côté. Par un coin, c’est permis.',
    de: 'Zwei geschwärzte Felder berühren sich nie an einer Seite. An einer Ecke dürfen sie.'
  },
  rule3: {
    en: 'All squares that stay are connected: you can walk from any one to any other, without going diagonally.',
    nl: 'Alle vakjes die overblijven hangen aan elkaar: je kunt van elk vakje naar elk ander stappen, maar niet schuin.',
    fr: 'Toutes les cases restantes sont reliées : on peut aller de l’une à l’autre, sans passer en diagonale.',
    de: 'Alle übrigen Felder hängen zusammen: Du kommst von jedem zu jedem anderen, aber nicht schräg.'
  },
  touchRule: {
    en: 'Tap a marked square to clear it. Tap next to the board to see the numbers under the shaded squares.',
    nl: 'Tik op een gemarkeerd vakje om het weer leeg te maken. Tik naast het bord om de getallen onder de gekleurde vakjes te zien.',
    fr: 'Touchez une case marquée pour l’effacer. Touchez à côté de la grille pour voir les nombres sous les cases noircies.',
    de: 'Tippe auf ein markiertes Feld, um es zu leeren. Tippe neben das Spielfeld, um die Zahlen unter den geschwärzten Feldern zu sehen.'
  }
};
