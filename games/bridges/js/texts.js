/*
  Bridges, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Bridges', nl: 'Bruggen', fr: 'Ponts', de: 'Brücken' },
  aboutClassic: { en: 'Connect all islands', nl: 'Verbind alle eilanden', fr: 'Reliez toutes les îles', de: 'Verbinde alle Inseln' },
  legend: {
    en: 'Drag from island to island. Again for a second bridge, once more to remove it.',
    nl: 'Sleep van eiland naar eiland. Nog eens voor een tweede brug, en nog eens om ze weg te halen.',
    fr: 'Glissez d’une île à l’autre. Encore pour un deuxième pont, et encore pour l’enlever.',
    de: 'Ziehe von Insel zu Insel. Noch einmal für eine zweite Brücke, und noch einmal zum Entfernen.'
  },
  rule1: {
    en: 'Every island shows how many bridges it needs.',
    nl: 'Elk eiland toont hoeveel bruggen het nodig heeft.',
    fr: 'Chaque île montre combien de ponts il lui faut.',
    de: 'Jede Insel zeigt, wie viele Brücken sie braucht.'
  },
  rule2: {
    en: 'Bridges go straight, across or up and down, and never cross each other.',
    nl: 'Bruggen lopen recht, van links naar rechts of van boven naar onder, en kruisen elkaar nooit.',
    fr: 'Les ponts sont droits, horizontaux ou verticaux, et ne se croisent jamais.',
    de: 'Brücken verlaufen gerade, waagerecht oder senkrecht, und kreuzen sich nie.'
  },
  rule3: {
    en: 'In the end you can walk from any island to any other.',
    nl: 'Op het einde kun je van elk eiland naar elk ander eiland wandelen.',
    fr: 'À la fin, on peut aller de n’importe quelle île à toutes les autres.',
    de: 'Am Ende kommst du von jeder Insel zu jeder anderen.'
  },
  touchRule: {
    en: 'Tap an island to mark it as ready. Hold an island a moment and then drag, to mark that no bridge goes there.',
    nl: 'Tik op een eiland om het als klaar te markeren. Hou een eiland even vast en sleep dan, om aan te geven dat daar geen brug komt.',
    fr: 'Touchez une île pour la marquer comme terminée. Appuyez un instant sur une île puis glissez, pour noter qu’aucun pont ne passe là.',
    de: 'Tippe auf eine Insel, um sie als fertig zu markieren. Halte eine Insel kurz gedrückt und ziehe dann, um zu notieren, dass dort keine Brücke liegt.'
  },
  mostTwo: {
    en: 'At most two bridges join the same two islands.',
    nl: 'Tussen twee eilanden liggen hoogstens twee bruggen.',
    fr: 'Deux ponts au plus relient les deux mêmes îles.',
    de: 'Zwischen zwei Inseln liegen höchstens zwei Brücken.'
  },
  noLoops: { en: 'No loops', nl: 'Geen lussen', fr: 'Sans boucle', de: 'Ohne Schleifen' },
  aboutNoLoops: { en: 'You can never walk in a circle', nl: 'Je kunt nooit in een kring lopen', fr: 'Impossible de tourner en rond', de: 'Du kannst nie im Kreis laufen' },
  ruleNoLoops: {
    en: 'At most two bridges join the same two islands. The bridges may never make a circle that brings you back to where you started.',
    nl: 'Tussen twee eilanden liggen hoogstens twee bruggen. De bruggen mogen nooit een kring vormen die je terugbrengt waar je begon.',
    fr: 'Deux ponts au plus relient les deux mêmes îles. Les ponts ne forment jamais une boucle qui ramène au départ.',
    de: 'Zwischen zwei Inseln liegen höchstens zwei Brücken. Die Brücken dürfen nie einen Kreis bilden, der dich zum Anfang zurückführt.'
  },
  four: { en: 'Four bridges', nl: 'Vier bruggen', fr: 'Quatre ponts', de: 'Vier Brücken' },
  aboutFour: { en: 'Up to four side by side', nl: 'Tot vier naast elkaar', fr: 'Jusqu’à quatre côte à côte', de: 'Bis zu vier nebeneinander' },
  ruleFour: {
    en: 'Up to four bridges may join the same two islands.',
    nl: 'Tussen twee eilanden mogen tot vier bruggen liggen.',
    fr: 'Jusqu’à quatre ponts peuvent relier les deux mêmes îles.',
    de: 'Zwischen zwei Inseln dürfen bis zu vier Brücken liegen.'
  }
};
