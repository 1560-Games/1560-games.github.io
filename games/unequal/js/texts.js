/*
  Unequal, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Unequal', nl: 'Ongelijk', fr: 'Inégal', de: 'Ungleich' },
  aboutClassic: {
    en: 'Which number is larger?',
    nl: 'Welk cijfer is groter?',
    fr: 'Quel chiffre est le plus grand ?',
    de: 'Welche Zahl ist größer?'
  },
  legend: {
    en: 'Tap a square, then a number.',
    nl: 'Tik op een vakje en dan op een cijfer.',
    fr: 'Touchez une case, puis un chiffre.',
    de: 'Tippe auf ein Feld, dann auf eine Zahl.'
  },
  neighbours: { en: 'Neighbours', nl: 'Buren', fr: 'Voisins', de: 'Nachbarn' },
  aboutNeighbours: {
    en: 'A bar joins numbers that follow each other',
    nl: 'Een balkje verbindt cijfers die op elkaar volgen',
    fr: 'Une barre relie les chiffres qui se suivent',
    de: 'Ein Balken verbindet Zahlen, die aufeinander folgen'
  },
  ruleNeighbours: {
    en: 'Here there are bars instead of signs. A bar means that the two numbers differ by one, such as 3 and 4. Without a bar they never do.',
    nl: 'Hier staan er balkjes in plaats van tekens. Een balkje betekent dat de twee cijfers één verschillen, zoals 3 en 4. Staat er geen balkje, dan is dat nooit zo.',
    fr: 'Ici, il y a des barres à la place des signes. Une barre veut dire que les deux chiffres se suivent, comme 3 et 4. Sans barre, ils ne se suivent jamais.',
    de: 'Hier gibt es Balken statt Zeichen. Ein Balken heißt: Die beiden Zahlen folgen aufeinander, wie 3 und 4. Ohne Balken tun sie das nie.'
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
    en: 'A sign between two squares points to the smaller number: 3 > 1.',
    nl: 'Een teken tussen twee vakjes wijst naar het kleinste cijfer: 3 > 1.',
    fr: 'Un signe entre deux cases pointe vers le plus petit chiffre : 3 > 1.',
    de: 'Ein Zeichen zwischen zwei Feldern zeigt auf die kleinere Zahl: 3 > 1.'
  },
  rule3: {
    en: 'Mistakes turn red right away.',
    nl: 'Fouten worden meteen rood.',
    fr: 'Les erreurs deviennent tout de suite rouges.',
    de: 'Fehler werden sofort rot.'
  },
  touchRule: {
    en: 'With Notes on, you write small numbers that are still possible. A number you fill in disappears by itself from the notes in its row and column. Tap a sign to mark it as ready.',
    nl: 'Met Notities aan schrijf je kleine cijfers die nog kunnen. Een cijfer dat je invult, verdwijnt vanzelf uit de notities in zijn rij en kolom. Tik op een teken om het als klaar te markeren.',
    fr: 'Avec Notes, vous écrivez en petit les chiffres encore possibles. Un chiffre que vous placez disparaît tout seul des notes de sa ligne et de sa colonne. Touchez un signe pour le marquer comme terminé.',
    de: 'Mit Notizen schreibst du kleine Zahlen, die noch möglich sind. Eine Zahl, die du einträgst, verschwindet von selbst aus den Notizen in ihrer Zeile und Spalte. Tippe auf ein Zeichen, um es als fertig zu markieren.'
  }
};
