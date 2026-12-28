/*
  Sum blocks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Sum blocks', nl: 'Rekenblokken', fr: 'Blocs de calcul', de: 'Rechenblöcke' },
  aboutClassic: { en: 'Make every sum right', nl: 'Laat elke som kloppen', fr: 'Rendez chaque calcul juste', de: 'Bring jede Rechnung zum Stimmen' },
  legend: {
    en: 'Tap a square, then a number.',
    nl: 'Tik op een vakje en dan op een cijfer.',
    fr: 'Touchez une case, puis un chiffre.',
    de: 'Tippe auf ein Feld, dann auf eine Zahl.'
  },
  times: { en: 'Only times', nl: 'Alleen maal', fr: 'Que des produits', de: 'Nur mal' },
  aboutTimes: {
    en: 'Every block is a multiplication',
    nl: 'Elk blok is een vermenigvuldiging',
    fr: 'Chaque bloc est une multiplication',
    de: 'Jeder Block ist eine Multiplikation'
  },
  ruleTimes: {
    en: 'Here every block is a multiplication, so the sign is left out.',
    nl: 'Hier is elk blok een vermenigvuldiging, dus het teken staat er niet bij.',
    fr: 'Ici, chaque bloc est une multiplication : le signe n’est donc pas indiqué.',
    de: 'Hier ist jeder Block eine Multiplikation, deshalb fehlt das Zeichen.'
  },
  aboutLarge: {
    en: 'Seven or eight numbers in every row',
    nl: 'Zeven of acht cijfers in elke rij',
    fr: 'Sept ou huit chiffres dans chaque ligne',
    de: 'Sieben oder acht Zahlen in jeder Zeile'
  },
  rule1: {
    en: 'Every number stands once in each row and once in each column.',
    nl: 'Elk cijfer staat één keer in elke rij en één keer in elke kolom.',
    fr: 'Chaque chiffre apparaît une fois par ligne et une fois par colonne.',
    de: 'Jede Zahl steht einmal in jeder Zeile und einmal in jeder Spalte.'
  },
  rule2: {
    en: 'The corner of a block shows the result and the sign. With 15+ the numbers in the block add up to 15, with 12× you multiply them.',
    nl: 'In de hoek van een blok staan de uitkomst en het teken. Bij 15+ zijn de cijfers in het blok samen 15, bij 12× vermenigvuldig je ze.',
    fr: 'Le coin d’un bloc montre le résultat et le signe. Avec 15+, la somme des chiffres du bloc est 15 ; avec 12×, on les multiplie.',
    de: 'In der Ecke eines Blocks stehen Ergebnis und Zeichen. Bei 15+ ergeben die Zahlen im Block zusammen 15, bei 12× werden sie multipliziert.'
  },
  rule3: {
    en: 'With − and ÷ a block has two squares, and it does not matter which one holds the larger number. A number can be in one block twice.',
    nl: 'Bij − en ÷ heeft een blok twee vakjes, en het maakt niet uit in welk vakje het grootste cijfer staat. Een cijfer mag twee keer in hetzelfde blok staan.',
    fr: 'Avec − et ÷, un bloc a deux cases, et le plus grand chiffre peut être dans l’une ou l’autre. Un chiffre peut figurer deux fois dans un bloc.',
    de: 'Bei − und ÷ hat ein Block zwei Felder, und die größere Zahl darf in jedem davon stehen. Eine Zahl darf in einem Block zweimal vorkommen.'
  },
  touchRule: {
    en: 'With Notes on, you write small numbers that are still possible. A number you fill in disappears by itself from the notes in its row and column.',
    nl: 'Met Notities aan schrijf je kleine cijfers die nog kunnen. Een cijfer dat je invult, verdwijnt vanzelf uit de notities in zijn rij en kolom.',
    fr: 'Avec Notes, vous écrivez en petit les chiffres encore possibles. Un chiffre que vous placez disparaît tout seul des notes de sa ligne et de sa colonne.',
    de: 'Mit Notizen schreibst du kleine Zahlen, die noch möglich sind. Eine Zahl, die du einträgst, verschwindet von selbst aus den Notizen in ihrer Zeile und Spalte.'
  }
};
