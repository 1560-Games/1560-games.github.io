/*
  1560 Games Cross sums, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Cross sums', nl: 'Kruis\u00ADsommen', fr: 'Sommes croisées', de: 'Kreuz\u00ADsummen' },
  aboutClassic: { en: 'A crossword with digits and sums', nl: 'Een kruiswoordraadsel met cijfers en sommen', fr: 'Des mots croisés avec des chiffres et des sommes', de: 'Ein Kreuzworträtsel mit Ziffern und Summen' },
  legend: {
    en: 'Tap a square, then a digit.',
    nl: 'Tik op een vakje en dan op een cijfer.',
    fr: 'Touchez une case, puis un chiffre.',
    de: 'Tippe auf ein Feld und dann auf eine Ziffer.'
  },
  rule1: {
    en: 'Put a digit from 1 to 9 in every white square.',
    nl: 'Zet in elk wit vakje een cijfer van 1 tot 9.',
    fr: 'Mettez un chiffre de 1 à 9 dans chaque case blanche.',
    de: 'Setze in jedes weiße Feld eine Ziffer von 1 bis 9.'
  },
  rule2: {
    en: 'A number at the top right of a dark square is the sum of the row to its right. A number at the bottom left is the sum of the column below it.',
    nl: 'Een getal rechtsboven in een donker vakje is de som van de rij rechts ervan. Een getal linksonder is de som van de kolom eronder.',
    fr: 'Un nombre en haut à droite d’une case sombre est la somme de la ligne à sa droite. Un nombre en bas à gauche est la somme de la colonne en dessous.',
    de: 'Eine Zahl oben rechts in einem dunklen Feld ist die Summe der Reihe rechts davon. Eine Zahl unten links ist die Summe der Spalte darunter.'
  },
  rule3: {
    en: 'Within one sum, every digit comes only once. So 4 in two squares is 1 and 3, never 2 and 2.',
    nl: 'Binnen één som komt elk cijfer maar één keer voor. Dus 4 in twee vakjes is 1 en 3, nooit 2 en 2.',
    fr: 'Dans une même somme, un chiffre n’apparaît qu’une fois. Donc 4 en deux cases, c’est 1 et 3, jamais 2 et 2.',
    de: 'Innerhalb einer Summe kommt jede Ziffer nur einmal vor. 4 in zwei Feldern ist also 1 und 3, nie 2 und 2.'
  },
  touchRule: {
    en: 'Tap the same digit again to take it away. With Notes on, digits become small notes, to remember what is still possible. Below the board you see which digits can make the two sums of your square.',
    nl: 'Tik nog eens op hetzelfde cijfer om het weg te halen. Met Notities aan worden cijfers kleine notities, om te onthouden wat nog kan. Onder het bord zie je met welke cijfers je de twee sommen van je vakje kunt maken.',
    fr: 'Touchez encore le même chiffre pour l’enlever. Avec Notes, les chiffres deviennent de petites notes, pour retenir ce qui reste possible. Sous la grille, vous voyez quels chiffres peuvent former les deux sommes de votre case.',
    de: 'Tippe noch einmal auf dieselbe Ziffer, um sie zu entfernen. Mit Notizen werden Ziffern zu kleinen Notizen, damit du dir merkst, was noch möglich ist. Unter dem Spielfeld siehst du, welche Ziffern die zwei Summen deines Feldes ergeben können.'
  },
  hintStep: {
    en: 'Only one digit fits here. Tap again to fill it in.',
    nl: 'Hier past maar één cijfer. Tik nog eens om het in te vullen.',
    fr: 'Un seul chiffre convient ici. Touchez encore pour le mettre.',
    de: 'Hier passt nur eine Ziffer. Tippe noch einmal, um sie einzusetzen.'
  },
  hintMistake: {
    en: 'This digit is not right. Tap again to take it away.',
    nl: 'Dit cijfer klopt niet. Tik nog eens om het weg te halen.',
    fr: 'Ce chiffre est faux. Touchez encore pour l’enlever.',
    de: 'Diese Ziffer stimmt nicht. Tippe noch einmal, um sie zu entfernen.'
  },

  // Which digits fit, below the board
  showGroups: { en: 'Show which digits make a sum', nl: 'Toon met welke cijfers een som kan', fr: 'Montrer les chiffres possibles d’une somme', de: 'Zeigen, welche Ziffern eine Summe ergeben' },
  totalIn: { en: '{total} in {n}:', nl: '{total} in {n}:', fr: '{total} en {n} :', de: '{total} in {n}:' },
  productIn: { en: '{total} in {n}:', nl: '{total} in {n}:', fr: '{total} en {n} :', de: '{total} in {n}:' },
  hiddenIn: { en: '? in {n}:', nl: '? in {n}:', fr: '? en {n} :', de: '? in {n}:' },
  manyGroups: { en: '{n} ways', nl: '{n} manieren', fr: '{n} possibilités', de: '{n} Möglichkeiten' },
  noGroup: { en: 'no way to make it', nl: 'kan niet meer', fr: 'impossible', de: 'nicht möglich' },

  // The variants
  products: { en: 'Products', nl: 'Producten', fr: 'Produits', de: 'Produkte' },
  aboutProducts: { en: 'Multiply instead of adding up', nl: 'Vermenigvuldigen in plaats van optellen', fr: 'Multipliez au lieu d’additionner', de: 'Malnehmen statt zusammenzählen' },
  ruleProducts: {
    en: 'In this variant you multiply the digits. 12 in two squares is 2 and 6, or 3 and 4.',
    nl: 'In deze variant vermenigvuldig je de cijfers. 12 in twee vakjes is 2 en 6, of 3 en 4.',
    fr: 'Dans cette variante, on multiplie les chiffres. 12 en deux cases, c’est 2 et 6, ou 3 et 4.',
    de: 'In dieser Variante werden die Ziffern malgenommen. 12 in zwei Feldern ist 2 und 6 oder 3 und 4.'
  },
  even: { en: 'Even and odd', nl: 'Even en oneven', fr: 'Pair et impair', de: 'Gerade und ungerade' },
  aboutEven: { en: 'Rings show the even digits', nl: 'Ringen tonen de even cijfers', fr: 'Des anneaux montrent les chiffres pairs', de: 'Ringe zeigen die geraden Ziffern' },
  ruleEven: {
    en: 'A square with a ring holds 2, 4, 6 or 8. A square without a ring holds 1, 3, 5, 7 or 9.',
    nl: 'In een vakje met een ring staat 2, 4, 6 of 8. In een vakje zonder ring staat 1, 3, 5, 7 of 9.',
    fr: 'Une case avec un anneau contient 2, 4, 6 ou 8. Une case sans anneau contient 1, 3, 5, 7 ou 9.',
    de: 'In einem Feld mit Ring steht 2, 4, 6 oder 8. In einem Feld ohne Ring steht 1, 3, 5, 7 oder 9.'
  },
  missing: { en: 'Missing sums', nl: 'Sommen weg', fr: 'Sommes cachées', de: 'Summen fehlen' },
  aboutMissing: { en: 'Some sums are hidden', nl: 'Sommige sommen zijn verborgen', fr: 'Certaines sommes sont cachées', de: 'Manche Summen sind verborgen' },
  ruleMissing: {
    en: 'A question mark is a hidden sum. You do not need it to solve the puzzle, but no digit comes twice there either.',
    nl: 'Een vraagteken is een verborgen som. Je hebt die niet nodig om de puzzel op te lossen, maar ook daar komt geen cijfer twee keer voor.',
    fr: 'Un point d’interrogation est une somme cachée. Elle n’est pas nécessaire pour résoudre la grille, mais là non plus aucun chiffre n’apparaît deux fois.',
    de: 'Ein Fragezeichen ist eine verborgene Summe. Du brauchst sie nicht, um das Rätsel zu lösen, aber auch dort kommt keine Ziffer zweimal vor.'
  }
};
