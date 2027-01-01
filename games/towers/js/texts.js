/*
  Towers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Towers', nl: 'Torens', fr: 'Tours', de: 'Türme' },
  aboutClassic: { en: 'How many towers can you see?', nl: 'Hoeveel torens zie je?', fr: 'Combien de tours voyez-vous ?', de: 'Wie viele Türme siehst du?' },
  legend: { en: 'Tap a square, then a number.', nl: 'Tik op een vakje en dan op een cijfer.', fr: 'Touchez une case, puis un chiffre.', de: 'Tippe auf ein Feld, dann auf eine Zahl.' },
  rule1: {
    en: 'Build a tower on every square. The number is its height.',
    nl: 'Bouw op elk vakje een toren. Het cijfer is de hoogte.',
    fr: 'Construisez une tour sur chaque case. Le chiffre est sa hauteur.',
    de: 'Baue auf jedes Feld einen Turm. Die Zahl ist seine Höhe.'
  },
  rule2: {
    en: 'Every height stands once in each row and once in each column.',
    nl: 'Elke hoogte staat één keer in elke rij en één keer in elke kolom.',
    fr: 'Chaque hauteur apparaît une fois par ligne et une fois par colonne.',
    de: 'Jede Höhe steht einmal in jeder Zeile und einmal in jeder Spalte.'
  },
  rule3: {
    en: 'A number at the edge says how many towers you see from there. A high tower hides the lower ones behind it.',
    nl: 'Een cijfer aan de rand zegt hoeveel torens je van daar ziet. Een hoge toren verbergt de lagere erachter.',
    fr: 'Un chiffre au bord dit combien de tours on voit de là. Une haute tour cache les plus basses derrière elle.',
    de: 'Eine Zahl am Rand sagt, wie viele Türme du von dort siehst. Ein hoher Turm verdeckt die niedrigeren dahinter.'
  },
  touchRule: {
    en: 'With Notes on, you write small numbers that are still possible. A number you fill in disappears by itself from the notes in its row and column. Tap a number at the edge to mark it as ready. A number that is right gets a line through it by itself.',
    nl: 'Met Notities aan schrijf je kleine cijfers die nog kunnen. Een cijfer dat je invult, verdwijnt vanzelf uit de notities in zijn rij en kolom. Tik op een cijfer aan de rand om het als klaar te markeren. Een cijfer dat klopt, wordt vanzelf doorstreept.',
    fr: 'Avec Notes, vous écrivez en petit les chiffres encore possibles. Un chiffre que vous placez disparaît tout seul des notes de sa ligne et de sa colonne. Touchez un chiffre au bord pour le marquer comme terminé. Un chiffre respecté est barré tout seul.',
    de: 'Mit Notizen schreibst du kleine Zahlen, die noch möglich sind. Eine Zahl, die du einträgst, verschwindet von selbst aus den Notizen in ihrer Zeile und Spalte. Tippe auf eine Zahl am Rand, um sie als fertig zu markieren. Eine Zahl, die stimmt, wird von selbst durchgestrichen.'
  },
  flat: { en: 'Flat towers, only numbers', nl: 'Platte torens, alleen cijfers', fr: 'Tours plates, seulement des chiffres', de: 'Flache Türme, nur Zahlen' },
  aboutSeven: { en: 'Seven towers in every row', nl: 'Zeven torens in elke rij', fr: 'Sept tours dans chaque ligne', de: 'Sieben Türme in jeder Zeile' }
};
