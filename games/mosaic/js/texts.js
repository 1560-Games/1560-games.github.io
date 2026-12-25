/*
  Mosaic, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Mosaic', nl: 'Mozaïek', fr: 'Mosaïque', de: 'Mosaik' },
  aboutClassic: { en: 'Dark or light? Count and find out', nl: 'Donker of licht? Tel het uit', fr: 'Foncé ou clair ? Comptez', de: 'Dunkel oder hell? Zähl nach' },
  legend: {
    en: 'Tap: dark. Hold: light. Drag to do several.',
    nl: 'Tik: donker. Ingedrukt houden: licht. Sleep voor meer.',
    fr: 'Toucher : foncé. Appui long : clair. Glissez pour plusieurs.',
    de: 'Tippen: dunkel. Halten: hell. Ziehen für mehrere.'
  },
  rule1: {
    en: 'Make every square dark or light.',
    nl: 'Maak elk vakje donker of licht.',
    fr: 'Rendez chaque case foncée ou claire.',
    de: 'Mach jedes Feld dunkel oder hell.'
  },
  rule2: {
    en: 'A number says how many squares are dark in the block of 3 by 3 around it. The square of the number itself counts too.',
    nl: 'Een getal zegt hoeveel vakjes donker zijn in het blok van 3 bij 3 eromheen. Het vakje van het getal zelf telt mee.',
    fr: 'Un nombre indique combien de cases sont foncées dans le carré de 3 sur 3 qui l’entoure. Sa propre case compte aussi.',
    de: 'Eine Zahl sagt, wie viele Felder im 3-mal-3-Block um sie herum dunkel sind. Das Feld der Zahl selbst zählt mit.'
  },
  rule3: {
    en: 'At the edge the block is smaller, so there are fewer squares to count.',
    nl: 'Aan de rand is het blok kleiner, dus daar tel je minder vakjes.',
    fr: 'Au bord, le carré est plus petit : il y a moins de cases à compter.',
    de: 'Am Rand ist der Block kleiner, dort zählst du also weniger Felder.'
  },
  touchRule: {
    en: 'A number turns grey when its whole block is filled in, and red when it cannot be right any more. Tap a filled square to change it.',
    nl: 'Een getal wordt grijs als het hele blok ingevuld is, en rood als het niet meer kan kloppen. Tik op een ingevuld vakje om het te veranderen.',
    fr: 'Un nombre devient gris quand son carré est rempli, et rouge s’il ne peut plus être juste. Touchez une case remplie pour la changer.',
    de: 'Eine Zahl wird grau, wenn ihr ganzer Block gefüllt ist, und rot, wenn sie nicht mehr stimmen kann. Tippe auf ein gefülltes Feld, um es zu ändern.'
  }
};
