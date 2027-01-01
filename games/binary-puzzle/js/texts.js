/*
  Binary puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Undo and Easy, are in language.js.
  {n}, {time} and so on are filled in by the game: keep them as they are.
  A pair [..., ...] is the text for one and the text for more.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Binary puzzle', nl: 'Binaire puzzel', fr: 'Puzzle binaire', de: 'Binärrätsel' },

  // The modes Daily and Classic have their names in language.js.
  aboutClassic: { en: 'Fill the grid with 0 and 1', nl: 'Vul het bord met 0 en 1', fr: 'Remplissez la grille de 0 et de 1', de: 'Fülle das Gitter mit 0 und 1' },

  // One line about each level. {size} is "6 by 6", from the text below.
  sizeBy: { en: '{n} by {n}', nl: '{n} bij {n}', fr: '{n} sur {n}', de: '{n} mal {n}' },
  findPairs: { en: '{size}, look for pairs', nl: '{size}, zoek paren', fr: '{size}, cherchez les paires', de: '{size}, suche Paare' },
  countLeft: { en: '{size}, count what is left', nl: '{size}, tel wat er nog moet komen', fr: '{size}, comptez ce qui manque', de: '{size}, zähle, was noch fehlt' },
  wholeLine: { en: '{size}, think a whole row ahead', nl: '{size}, denk een hele rij vooruit', fr: '{size}, pensez à toute la ligne', de: '{size}, denke eine ganze Zeile voraus' },
  compareLines: { en: '{size}, compare rows and columns', nl: '{size}, vergelijk rijen en kolommen', fr: '{size}, comparez lignes et colonnes', de: '{size}, vergleiche Zeilen und Spalten' },

  // While playing
  filledOf: { en: '{n} of {total}', nl: '{n} van {total}', fr: '{n} sur {total}', de: '{n} von {total}' },
  tapOnce: { en: 'Tap once', nl: '1x tikken', fr: 'Touchez 1x', de: '1x tippen' },
  tapTwice: { en: 'Twice', nl: '2x', fr: '2x', de: '2x' },
  tapThree: { en: 'Three times', nl: '3x', fr: '3x', de: '3x' },
  doIt: { en: 'Do it', nl: 'Doe het', fr: 'Appliquer', de: 'Ausführen' },
  givenStays: { en: 'This digit belongs to the puzzle.', nl: 'Dit cijfer hoort bij de puzzel.', fr: 'Ce chiffre fait partie de la grille.', de: 'Diese Ziffer gehört zum Rätsel.' },
  clashThree: { en: 'Never three the same next to each other.', nl: 'Nooit drie dezelfde naast elkaar.', fr: 'Jamais trois chiffres identiques à la suite.', de: 'Nie drei gleiche nebeneinander.' },
  clashMany: { en: 'Too many of the same digit in one line.', nl: 'Te veel dezelfde cijfers op één lijn.', fr: 'Trop de chiffres identiques sur une même ligne.', de: 'Zu viele gleiche Ziffern in einer Linie.' },
  clashSame: { en: 'Two rows or two columns are the same.', nl: 'Twee rijen of twee kolommen zijn gelijk.', fr: 'Deux lignes ou deux colonnes sont identiques.', de: 'Zwei Zeilen oder zwei Spalten sind gleich.' },
  fullButWrong: { en: 'The board is full, but something is not right yet.', nl: 'Het bord is vol, maar er klopt nog iets niet.', fr: 'La grille est pleine, mais il reste une erreur.', de: 'Das Gitter ist voll, aber etwas stimmt noch nicht.' },

  // Hints. {kind} is row or column. {value} is the right digit, {other} the wrong one.
  row: { en: 'row', nl: 'rij', fr: 'ligne', de: 'Zeile' },
  column: { en: 'column', nl: 'kolom', fr: 'colonne', de: 'Spalte' },
  wrongDigit: { en: 'This {value} cannot stay here.', nl: 'Deze {value} kan hier niet blijven.', fr: 'Ce {value} ne peut pas rester ici.', de: 'Diese {value} kann hier nicht bleiben.' },
  digitHere: { en: 'A {value} goes here.', nl: 'Hier komt een {value}.', fr: 'Un {value} va ici.', de: 'Hier steht eine {value}.' },
  hintPair: {
    en: 'There are already two {other}s together, so next to them comes a {value}.',
    nl: 'Er staat al twee keer {other} naast elkaar, dus daarnaast komt een {value}.',
    fr: 'Il y a déjà deux {other} à la suite, donc un {value} vient à côté.',
    de: 'Hier steht schon zweimal {other} nebeneinander, also kommt daneben eine {value}.'
  },
  hintBetween: {
    en: 'A {other} here would make three in a row, so between them comes a {value}.',
    nl: 'Met een {other} hier staan er drie op een rij, dus ertussen komt een {value}.',
    fr: 'Un {other} ici en ferait trois à la suite, donc un {value} vient au milieu.',
    de: 'Mit einer {other} hier wären es drei in Folge, also kommt dazwischen eine {value}.'
  },
  hintFull: {        // {n} is the number of marked squares
    en: ['This {kind} already has all its {other}s, so the last square is a {value}.', 'This {kind} already has all its {other}s, so the rest is {value}.'],
    nl: ['In deze {kind} staat elke {other} al, dus het laatste vakje is een {value}.', 'In deze {kind} staat elke {other} al, dus de rest is {value}.'],
    fr: ['Cette {kind} a déjà tous ses {other}, donc la dernière case est un {value}.', 'Cette {kind} a déjà tous ses {other}, donc le reste est {value}.'],
    de: ['In dieser {kind} steht {other} schon oft genug, also ist das letzte Feld eine {value}.', 'In dieser {kind} steht {other} schon oft genug, also ist der Rest {value}.']
  },
  hintLast: {
    en: 'This {kind} needs only one more {other}. If you put it here, three {value}s end up together. So this is a {value}.',
    nl: 'Deze {kind} heeft nog maar één {other} nodig. Zet je die hier, dan komt drie keer {value} naast elkaar. Dus dit is een {value}.',
    fr: 'Il ne manque qu’un {other} dans cette {kind}. S’il va ici, trois {value} se suivent. Donc c’est un {value}.',
    de: 'Dieser {kind} fehlt nur noch eine {other}. Steht sie hier, kommt dreimal {value} nebeneinander. Also ist das eine {value}.'
  },
  hintLine: {
    en: 'With a {other} here, there is no way left to finish this {kind} by the rules. So this is a {value}.',
    nl: 'Met een {other} hier kun je deze {kind} niet meer volgens de regels afmaken. Dus dit is een {value}.',
    fr: 'Avec un {other} ici, impossible de finir cette {kind} selon les règles. Donc c’est un {value}.',
    de: 'Mit einer {other} hier lässt sich diese {kind} nicht mehr nach den Regeln füllen. Also ist das eine {value}.'
  },
  hintSame: {
    en: 'With a {other} here, this {kind} would become the same as the dashed one. So this is a {value}.',
    nl: 'Met een {other} hier wordt deze {kind} gelijk aan de gestippelde. Dus dit is een {value}.',
    fr: 'Avec un {other} ici, cette {kind} serait identique à celle en pointillés. Donc c’est un {value}.',
    de: 'Mit einer {other} hier wäre diese {kind} genauso wie die gestrichelte. Also ist das eine {value}.'
  },

  // For screen readers
  given: { en: 'given', nl: 'gegeven', fr: 'donné', de: 'vorgegeben' },
  breaksRule: { en: 'breaks a rule', nl: 'tegen de regels', fr: 'contraire aux règles', de: 'gegen die Regeln' },
  markedByHint: { en: 'marked by the hint', nl: 'gemarkeerd door de hint', fr: 'marquée par l’indice', de: 'vom Tipp markiert' },

  // Options
  showClashes: { en: 'Show broken rules right away', nl: 'Fouten tegen de regels meteen tonen', fr: 'Montrer les erreurs tout de suite', de: 'Regelfehler sofort zeigen' },
  showClashesInfo: { en: 'Digits that break a rule turn red', nl: 'Cijfers die niet mogen, worden rood', fr: 'Les chiffres interdits passent au rouge', de: 'Ziffern, die nicht passen, werden rot' },
  clearSure: { en: 'Tap again to clear the board', nl: 'Tik nog eens om het bord te wissen', fr: 'Touchez encore pour tout effacer', de: 'Zum Löschen noch einmal tippen' },

  // How to play
  mainRule: {
    en: 'Fill every square with a 0 or a 1. There are three rules:',
    nl: 'Vul elk vakje met een 0 of een 1. Er zijn drie regels:',
    fr: 'Mettez un 0 ou un 1 dans chaque case. Il y a trois règles :',
    de: 'Fülle jedes Feld mit einer 0 oder einer 1. Es gibt drei Regeln:'
  },
  ruleThree: {
    en: 'Never more than two of the same next to each other or below each other.',
    nl: 'Nooit meer dan twee dezelfde naast elkaar of onder elkaar.',
    fr: 'Jamais plus de deux chiffres identiques côte à côte ou l’un sous l’autre.',
    de: 'Nie mehr als zwei gleiche nebeneinander oder untereinander.'
  },
  ruleHalf: {
    en: 'Every row and every column has as many zeros as ones.',
    nl: 'In elke rij en elke kolom staan evenveel nullen als enen.',
    fr: 'Chaque ligne et chaque colonne contient autant de 0 que de 1.',
    de: 'In jeder Zeile und jeder Spalte stehen gleich viele Nullen und Einsen.'
  },
  ruleSame: {
    en: 'No two rows are the same, and no two columns are the same.',
    nl: 'Geen twee rijen zijn gelijk, en geen twee kolommen zijn gelijk.',
    fr: 'Deux lignes ne sont jamais identiques, deux colonnes non plus.',
    de: 'Keine zwei Zeilen sind gleich, und keine zwei Spalten sind gleich.'
  },
  tapRule: {
    en: 'Tap a square for a 0, tap again for a 1, and once more to clear it. The bold digits belong to the puzzle and stay where they are.',
    nl: 'Tik op een vakje voor een 0, tik nog eens voor een 1, en nog eens om het leeg te maken. De vette cijfers horen bij de puzzel en blijven staan.',
    fr: 'Touchez une case pour un 0, encore une fois pour un 1, et une fois de plus pour la vider. Les chiffres en gras font partie de la grille et ne changent pas.',
    de: 'Tippe auf ein Feld für eine 0, noch einmal für eine 1 und ein drittes Mal, um es zu leeren. Die fetten Ziffern gehören zum Rätsel und bleiben stehen.'
  },
  hintRule: {
    en: 'Every puzzle has exactly one solution, and you never need to guess. A hint explains the next step. Tap it again to let it do that step.',
    nl: 'Elke puzzel heeft precies één oplossing en je hoeft nooit te gokken. Een hint legt de volgende stap uit. Tik er nog eens op om die stap te laten zetten.',
    fr: 'Chaque grille a une seule solution, et vous n’avez jamais besoin de deviner. Un indice explique l’étape suivante. Touchez-le encore pour appliquer cette étape.',
    de: 'Jedes Rätsel hat genau eine Lösung, und du musst nie raten. Ein Tipp erklärt den nächsten Schritt. Tippe noch einmal darauf, um ihn auszuführen.'
  }
};
