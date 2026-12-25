/*
  Filling, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Filling', nl: 'Vlakken vullen', fr: 'Remplissage', de: 'Flächen füllen' },
  aboutClassic: {
    en: 'Every number is the size of its area',
    nl: 'Elk cijfer is de grootte van zijn vlak',
    fr: 'Chaque chiffre est la taille de sa zone',
    de: 'Jede Zahl ist die Größe ihrer Fläche'
  },
  legend: {
    en: 'Tap or swipe over squares, then tap a number.',
    nl: 'Tik op vakjes of veeg erover, en tik dan op een cijfer.',
    fr: 'Touchez ou balayez des cases, puis touchez un chiffre.',
    de: 'Tippe auf Felder oder wische darüber, dann auf eine Zahl.'
  },
  rule1: {
    en: 'Put a number in every square.',
    nl: 'Zet in elk vakje een cijfer.',
    fr: 'Mettez un chiffre dans chaque case.',
    de: 'Schreibe in jedes Feld eine Zahl.'
  },
  rule2: {
    en: 'Squares with the same number that touch at a side form an area. The number says how many squares that area has.',
    nl: 'Vakjes met hetzelfde cijfer die met een zijde aan elkaar liggen, vormen samen een vlak. Het cijfer zegt hoeveel vakjes dat vlak heeft.',
    fr: 'Les cases qui ont le même chiffre et se touchent par un côté forment une zone. Le chiffre dit combien de cases elle compte.',
    de: 'Felder mit derselben Zahl, die sich an einer Seite berühren, bilden eine Fläche. Die Zahl sagt, wie viele Felder sie hat.'
  },
  rule3: {
    en: 'So two areas of the same size never touch at a side. An area can also start without a given number.',
    nl: 'Twee vlakken van dezelfde grootte raken elkaar dus nooit met een zijde. Er zijn ook vlakken waarvan nog geen enkel cijfer gegeven is.',
    fr: 'Deux zones de même taille ne se touchent donc jamais par un côté. Certaines zones n’ont aucun chiffre au départ.',
    de: 'Zwei gleich große Flächen berühren sich also nie an einer Seite. Manche Flächen haben am Anfang noch keine Zahl.'
  },
  touchRule: {
    en: 'Swipe over several squares to give them all the same number. An area that is complete turns green, and one that cannot be right turns red.',
    nl: 'Veeg over meerdere vakjes om ze allemaal hetzelfde cijfer te geven. Een vlak dat klaar is wordt groen, een vlak dat niet kan kloppen wordt rood.',
    fr: 'Balayez plusieurs cases pour leur donner le même chiffre. Une zone terminée devient verte, une zone impossible devient rouge.',
    de: 'Wische über mehrere Felder, um allen dieselbe Zahl zu geben. Eine fertige Fläche wird grün, eine unmögliche rot.'
  }
};
