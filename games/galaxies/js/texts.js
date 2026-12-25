/*
  Galaxies, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Galaxies', nl: 'Sterren\u00ADstelsels', fr: 'Galaxies', de: 'Galaxien' },
  aboutClassic: { en: 'One star in every galaxy', nl: 'Eén ster in elk stelsel', fr: 'Une étoile par galaxie', de: 'Ein Stern in jeder Galaxie' },
  legend: {
    en: 'Tap between two squares for a line. Drag from a star to mark a square.',
    nl: 'Tik tussen twee vakjes voor een lijn. Sleep vanaf een ster om een vakje te markeren.',
    fr: 'Touchez entre deux cases pour une ligne. Glissez depuis une étoile pour marquer une case.',
    de: 'Tippe zwischen zwei Felder für eine Linie. Ziehe von einem Stern, um ein Feld zu markieren.'
  },
  rule1: {
    en: 'Divide the board into galaxies with lines. Every square belongs to one galaxy.',
    nl: 'Verdeel het bord met lijnen in sterrenstelsels. Elk vakje hoort bij één stelsel.',
    fr: 'Divisez la grille en galaxies avec des lignes. Chaque case appartient à une galaxie.',
    de: 'Teile das Feld mit Linien in Galaxien. Jedes Feld gehört zu einer Galaxie.'
  },
  rule2: {
    en: 'Every galaxy has exactly one star, right in its middle.',
    nl: 'Elk stelsel heeft precies één ster, juist in het midden.',
    fr: 'Chaque galaxie a exactement une étoile, juste en son centre.',
    de: 'Jede Galaxie hat genau einen Stern, und zwar in ihrer Mitte.'
  },
  rule3: {
    en: 'Turn a galaxy half a turn around its star, and it looks the same.',
    nl: 'Draai een stelsel een halve slag rond zijn ster, en het ziet er hetzelfde uit.',
    fr: 'Faites un demi-tour autour de l’étoile : la galaxie garde la même forme.',
    de: 'Drehe eine Galaxie um ihren Stern auf den Kopf, und sie sieht gleich aus.'
  },
  rule4: {
    en: 'A galaxy that is right gets a colour.',
    nl: 'Een stelsel dat klopt, krijgt een kleur.',
    fr: 'Une galaxie correcte prend une couleur.',
    de: 'Eine richtige Galaxie wird farbig.'
  },
  touchRule: {
    en: 'Tap a line again to take it away. The arrows only help you remember which star a square belongs to: drag one off the board to remove it. On an enlarged board your finger moves the board, so there you can only draw lines.',
    nl: 'Tik nog eens op een lijn om ze weg te halen. De pijlen helpen je alleen onthouden bij welke ster een vakje hoort: sleep er een van het bord om hem weg te doen. Op een vergroot bord verschuift je vinger het bord, dus daar kun je alleen lijnen tekenen.',
    fr: 'Touchez encore une ligne pour l’enlever. Les flèches vous rappellent seulement à quelle étoile appartient une case : faites-en glisser une hors de la grille pour l’enlever. Sur une grille agrandie, votre doigt déplace la grille : vous ne pouvez y tracer que des lignes.',
    de: 'Tippe noch einmal auf eine Linie, um sie zu entfernen. Die Pfeile helfen dir nur, dir zu merken, zu welchem Stern ein Feld gehört: Ziehe einen vom Spielfeld, um ihn zu löschen. Auf einem vergrößerten Feld verschiebt dein Finger das Feld, dort kannst du nur Linien zeichnen.'
  }
};
