/*
  Line of sight, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Line of sight', nl: 'Vrij zicht', fr: 'Champ libre', de: 'Freie Sicht' },
  aboutClassic: { en: 'How far can every number see?', nl: 'Hoe ver kijkt elk getal?', fr: 'Jusqu’où voit chaque nombre ?', de: 'Wie weit sieht jede Zahl?' },
  legend: {
    en: 'Tap: dark square. Hold: a dot, this one stays light.',
    nl: 'Tik: donker vakje. Ingedrukt houden: stip, dit blijft licht.',
    fr: 'Toucher : case foncée. Appui long : un point, elle reste claire.',
    de: 'Tippen: dunkles Feld. Halten: Punkt, bleibt hell.'
  },
  rule1: {
    en: 'Make some squares dark. A number counts the light squares it sees to the left, right, up and down, and itself too. Dark squares block the view.',
    nl: 'Maak een aantal vakjes donker. Een getal telt de lichte vakjes die het ziet naar links, rechts, boven en onder, en ook zichzelf. Donkere vakjes houden het zicht tegen.',
    fr: 'Noircissez certaines cases. Un nombre compte les cases claires qu’il voit à gauche, à droite, en haut et en bas, et la sienne. Les cases foncées bloquent la vue.',
    de: 'Mach einige Felder dunkel. Eine Zahl zählt die hellen Felder, die sie links, rechts, oben und unten sieht, und sich selbst. Dunkle Felder versperren die Sicht.'
  },
  rule2: {
    en: 'Two dark squares never touch at a side. At a corner they may. A number is never dark.',
    nl: 'Twee donkere vakjes raken elkaar nooit met een zijde. Met een hoek mag wel. Een getal is nooit donker.',
    fr: 'Deux cases foncées ne se touchent jamais par un côté. Par un coin, c’est permis. Un nombre n’est jamais foncé.',
    de: 'Zwei dunkle Felder berühren sich nie an einer Seite. An einer Ecke dürfen sie. Eine Zahl ist nie dunkel.'
  },
  rule3: {
    en: 'All light squares are connected: you can walk from any one to any other, without going diagonally.',
    nl: 'Alle lichte vakjes hangen aan elkaar: je kunt van elk vakje naar elk ander stappen, maar niet schuin.',
    fr: 'Toutes les cases claires sont reliées : on peut aller de l’une à l’autre, sans passer en diagonale.',
    de: 'Alle hellen Felder hängen zusammen: Du kommst von jedem zu jedem anderen, aber nicht schräg.'
  },
  touchRule: {
    en: 'Tap a dark square or a dot to change it or clear it. A number turns red when it cannot be right any more.',
    nl: 'Tik op een donker vakje of een stip om het te veranderen of te wissen. Een getal wordt rood als het niet meer kan kloppen.',
    fr: 'Touchez une case foncée ou un point pour le changer ou l’effacer. Un nombre devient rouge s’il ne peut plus être juste.',
    de: 'Tippe auf ein dunkles Feld oder einen Punkt, um es zu ändern oder zu leeren. Eine Zahl wird rot, wenn sie nicht mehr stimmen kann.'
  }
};
