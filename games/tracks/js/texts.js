/*
  Tracks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Tracks', nl: 'Spoorlijn', fr: 'Voie ferrée', de: 'Gleise' },
  aboutClassic: { en: 'Lay the railway from A to B', nl: 'Leg het spoor van A naar B', fr: 'Posez les rails de A à B', de: 'Verlege die Gleise von A nach B' },
  legend: {
    en: 'Tap between two squares for rails. Hold for a cross: no rails here.',
    nl: 'Tik tussen twee vakjes voor rails. Hou vast voor een kruisje: hier geen rails.',
    fr: 'Touchez entre deux cases pour des rails. Appuyez longtemps pour une croix : pas de rails ici.',
    de: 'Tippe zwischen zwei Felder für Gleise. Halte gedrückt für ein Kreuz: hier keine Gleise.'
  },
  rule1: {
    en: 'Lay one railway from A to B.',
    nl: 'Leg één spoorlijn van A naar B.',
    fr: 'Posez une seule voie ferrée de A à B.',
    de: 'Verlege eine einzige Strecke von A nach B.'
  },
  rule2: {
    en: 'A number says how many squares in that row or column have rails.',
    nl: 'Een cijfer zegt hoeveel vakjes in die rij of kolom rails hebben.',
    fr: 'Un nombre dit combien de cases de cette ligne ou colonne ont des rails.',
    de: 'Eine Zahl sagt, wie viele Felder dieser Zeile oder Spalte Gleise haben.'
  },
  ruleCrossed: {
    en: 'A number is crossed out when its row or column has that many squares with rails. That does not mean they are in the right place.',
    nl: 'Een cijfer wordt doorstreept zodra zijn rij of kolom zoveel vakjes met rails heeft. Dat betekent niet dat ze goed liggen.',
    fr: 'Un nombre est barré dès que sa ligne ou colonne a autant de cases avec des rails. Cela ne veut pas dire qu’ils sont bien placés.',
    de: 'Eine Zahl wird durchgestrichen, sobald ihre Zeile oder Spalte so viele Felder mit Gleisen hat. Das heißt nicht, dass sie richtig liegen.'
  },
  rule3: {
    en: 'Rails go straight on or turn a corner. The railway never splits or crosses itself.',
    nl: 'Rails gaan rechtdoor of maken een bocht. Het spoor splitst nooit en kruist zichzelf nooit.',
    fr: 'Les rails vont tout droit ou tournent. La voie ne se divise jamais et ne se croise jamais.',
    de: 'Gleise gehen geradeaus oder um die Ecke. Die Strecke teilt und kreuzt sich nie.'
  },
  rule4: {
    en: 'The rails that are there at the start stay where they are.',
    nl: 'De rails die er in het begin al liggen, blijven liggen.',
    fr: 'Les rails présents au départ ne bougent pas.',
    de: 'Die Gleise vom Anfang bleiben liegen.'
  },
  scenery: { en: 'Show the river and the mountains. They are only decoration.', nl: 'Rivier en bergen tonen. Ze zijn alleen versiering.', fr: 'Montrer la rivière et les montagnes. Elles ne sont que décoratives.', de: 'Fluss und Berge zeigen. Sie sind nur Verzierung.' },
  touchRule: {
    en: 'Tap the middle of a square to colour it: there are rails here, but you do not know yet how they go. Drag over a row to colour more squares. Hold and then drag to put crosses.',
    nl: 'Tik in het midden van een vakje om het te kleuren: hier liggen rails, maar je weet nog niet hoe. Sleep over een rij om meer vakjes te kleuren. Hou even vast en sleep dan om kruisjes te zetten.',
    fr: 'Touchez le milieu d’une case pour la colorer : il y a des rails, mais vous ne savez pas encore comment. Glissez pour colorer plusieurs cases. Appuyez un instant puis glissez pour mettre des croix.',
    de: 'Tippe in die Mitte eines Feldes, um es zu färben: Hier liegen Gleise, aber du weißt noch nicht wie. Ziehe, um mehrere Felder zu färben. Halte kurz gedrückt und ziehe dann, um Kreuze zu setzen.'
  }
};
