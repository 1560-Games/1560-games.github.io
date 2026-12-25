/*
  Hidden dominoes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Hidden dominoes', nl: 'Verborgen domino’s', fr: 'Dominos cachés', de: 'Versteckte Dominos' },
  aboutClassic: { en: 'Find every domino once', nl: 'Vind elke dominosteen één keer', fr: 'Trouvez chaque domino une fois', de: 'Finde jeden Dominostein einmal' },
  upTo: { en: 'numbers 0 to {n}', nl: 'cijfers 0 tot {n}', fr: 'nombres de 0 à {n}', de: 'Zahlen von 0 bis {n}' },
  legend: {
    en: 'Tap between two numbers for a domino. Hold for a line: no domino here.',
    nl: 'Tik tussen twee cijfers voor een steen. Hou vast voor een lijn: hier geen steen.',
    fr: 'Touchez entre deux nombres pour un domino. Appuyez longtemps pour une ligne : pas de domino ici.',
    de: 'Tippe zwischen zwei Zahlen für einen Stein. Halte gedrückt für eine Linie: hier kein Stein.'
  },
  rule1: {
    en: 'A full set of dominoes lies on the board, but you only see the numbers. Find where each domino lies.',
    nl: 'Op het bord ligt een volledige set dominostenen, maar je ziet alleen de cijfers. Zoek waar elke steen ligt.',
    fr: 'Un jeu complet de dominos est posé sur la grille, mais vous ne voyez que les nombres. Trouvez la place de chaque domino.',
    de: 'Auf dem Feld liegt ein kompletter Satz Dominosteine, aber du siehst nur die Zahlen. Finde heraus, wo jeder Stein liegt.'
  },
  rule2: {
    en: 'Every domino covers two squares next to each other, and every square is covered.',
    nl: 'Elke steen ligt op twee vakjes naast elkaar, en elk vakje is bedekt.',
    fr: 'Chaque domino couvre deux cases voisines, et toutes les cases sont couvertes.',
    de: 'Jeder Stein liegt auf zwei Feldern nebeneinander, und jedes Feld ist bedeckt.'
  },
  rule3: {
    en: 'Every pair of numbers comes exactly once. Two of the same turn red.',
    nl: 'Elk paar cijfers komt precies één keer voor. Twee dezelfde kleuren rood.',
    fr: 'Chaque paire de nombres existe une seule fois. Deux dominos identiques deviennent rouges.',
    de: 'Jedes Zahlenpaar gibt es genau einmal. Zwei gleiche Steine werden rot.'
  },
  touchRule: {
    en: 'You can also swipe from one number to the other. Tap a domino again to take it away. The buttons below the board light up a number, at most two at a time.',
    nl: 'Je kunt ook van het ene cijfer naar het andere vegen. Tik nog eens op een steen om hem weg te halen. De knoppen onder het bord laten een cijfer oplichten, hoogstens twee tegelijk.',
    fr: 'Vous pouvez aussi glisser d’un nombre à l’autre. Touchez encore un domino pour l’enlever. Les boutons sous la grille mettent un nombre en évidence, deux au plus à la fois.',
    de: 'Du kannst auch von einer Zahl zur anderen wischen. Tippe noch einmal auf einen Stein, um ihn wegzunehmen. Die Knöpfe unter dem Feld heben eine Zahl hervor, höchstens zwei zugleich.'
  }
};
