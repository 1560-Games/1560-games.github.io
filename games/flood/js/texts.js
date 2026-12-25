/*
  Flood, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Flood', nl: 'Kleurenvloed', fr: 'Inondation', de: 'Farbflut' },
  aboutClassic: {
    en: 'Give the whole board one colour',
    nl: 'Geef het hele bord één kleur',
    fr: 'Mettez toute la grille d’une seule couleur',
    de: 'Gib dem ganzen Spielfeld eine Farbe'
  },
  legend: {
    en: 'Tap a colour. The flood starts in the top left corner.',
    nl: 'Tik op een kleur. De vloed begint linksboven.',
    fr: 'Touchez une couleur. L’inondation part du coin en haut à gauche.',
    de: 'Tippe auf eine Farbe. Die Flut beginnt oben links.'
  },
  movesLeft: {
    en: ['{n} move left', '{n} moves left'],
    nl: ['Nog {n} zet', 'Nog {n} zetten'],
    fr: ['Reste {n} coup', 'Reste {n} coups'],
    de: ['Noch {n} Zug', 'Noch {n} Züge']
  },
  colourCount: { en: '{n} colours', nl: '{n} kleuren', fr: '{n} couleurs', de: '{n} Farben' },
  noSpare: { en: 'No spare moves', nl: 'Geen zet te veel', fr: 'Aucun coup de trop', de: 'Kein Zug zu viel' },
  aboutNoSpare: {
    en: 'You get as few moves as the computer needed',
    nl: 'Je krijgt maar zoveel zetten als de computer nodig had',
    fr: 'Vous avez autant de coups que l’ordinateur',
    de: 'Du hast nur so viele Züge, wie der Computer brauchte'
  },
  three: { en: 'Three colours', nl: 'Drie kleuren', fr: 'Trois couleurs', de: 'Drei Farben' },
  aboutThree: {
    en: 'Short games on larger boards',
    nl: 'Korte spelletjes op grotere borden',
    fr: 'Parties courtes sur de grandes grilles',
    de: 'Kurze Spiele auf größeren Feldern'
  },
  eight: { en: 'Eight colours', nl: 'Acht kleuren', fr: 'Huit couleurs', de: 'Acht Farben' },
  aboutEight: {
    en: 'More colours to choose from',
    nl: 'Meer kleuren om uit te kiezen',
    fr: 'Plus de couleurs au choix',
    de: 'Mehr Farben zur Auswahl'
  },
  stuckAbout: {
    en: 'Your moves are used up, and the board still has more than one colour.',
    nl: 'Je zetten zijn op en het bord heeft nog meer dan één kleur.',
    fr: 'Vous n’avez plus de coups, et la grille a encore plusieurs couleurs.',
    de: 'Deine Züge sind aufgebraucht, und das Spielfeld hat noch mehr als eine Farbe.'
  },
  rule1: {
    en: 'The flood is the top left square, with all squares of the same colour that are connected to it.',
    nl: 'De vloed is het vakje linksboven, samen met alle vakjes van dezelfde kleur die eraan vastzitten.',
    fr: 'L’inondation est la case en haut à gauche, avec toutes les cases de la même couleur qui y sont reliées.',
    de: 'Die Flut ist das Feld oben links mit allen gleichfarbigen Feldern, die damit verbunden sind.'
  },
  rule2: {
    en: 'Pick a colour: the whole flood takes it, and swallows the squares of that colour next to it.',
    nl: 'Kies een kleur: de hele vloed krijgt die kleur en slokt de vakjes van die kleur ernaast op.',
    fr: 'Choisissez une couleur : toute l’inondation la prend et avale les cases voisines de cette couleur.',
    de: 'Wähle eine Farbe: Die ganze Flut nimmt sie an und verschluckt die Felder dieser Farbe daneben.'
  },
  rule3: {
    en: 'Give the whole board one colour before your moves run out.',
    nl: 'Geef het hele bord één kleur voor je zetten op zijn.',
    fr: 'Mettez toute la grille d’une seule couleur avant de manquer de coups.',
    de: 'Gib dem ganzen Spielfeld eine Farbe, bevor dir die Züge ausgehen.'
  },
  touchRule: {
    en: 'You can also tap a square on the board to pick its colour.',
    nl: 'Je kunt ook op een vakje van het bord tikken om die kleur te kiezen.',
    fr: 'Vous pouvez aussi toucher une case de la grille pour choisir sa couleur.',
    de: 'Du kannst auch auf ein Feld tippen, um seine Farbe zu wählen.'
  },
  hintRule: {
    en: 'Every board can be solved within the number of moves you get. A hint shows a square with a good next colour. If there are too few moves left, it offers to go back.',
    nl: 'Elk bord is op te lossen met het aantal zetten dat je krijgt. Een hint toont een vakje met een goede volgende kleur. Zijn er te weinig zetten over, dan stelt hij voor om terug te gaan.',
    fr: 'Chaque grille peut être résolue avec les coups donnés. Un indice montre une case d’une bonne couleur. S’il reste trop peu de coups, il propose de revenir en arrière.',
    de: 'Jedes Spielfeld lässt sich mit den gegebenen Zügen lösen. Ein Tipp zeigt ein Feld mit einer guten nächsten Farbe. Reichen die Züge nicht mehr, schlägt er vor zurückzugehen.'
  }
};
