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
    en: 'Tap between two squares for rails. Tap again for a cross: no rails here. One more tap clears it.',
    nl: 'Tik tussen twee vakjes voor rails. Tik nog eens voor een kruisje: hier geen rails. Met een derde tik is het weer leeg.',
    fr: 'Touchez entre deux cases pour des rails. Touchez encore pour une croix : pas de rails ici. Une fois de plus et c’est vide.',
    de: 'Tippe zwischen zwei Felder für Gleise. Tippe noch einmal für ein Kreuz: hier keine Gleise. Beim dritten Mal ist es wieder leer.'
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
    en: 'Rails go straight on or turn a corner. The railway never splits.',
    nl: 'Rails gaan rechtdoor of maken een bocht. Het spoor splitst nooit.',
    fr: 'Les rails vont tout droit ou tournent. La voie ne se divise jamais.',
    de: 'Gleise gehen geradeaus oder um die Ecke. Die Strecke teilt sich nie.'
  },
  rule4: {
    en: 'The rails that are there at the start stay where they are.',
    nl: 'De rails die er in het begin al liggen, blijven liggen.',
    fr: 'Les rails présents au départ ne bougent pas.',
    de: 'Die Gleise vom Anfang bleiben liegen.'
  },
  ruleRiver: {
    en: 'You can only cross a river straight on, with a bridge. There is no room for a bridge on a bend of the river.',
    nl: 'Een rivier steek je alleen recht over, met een brug. In een bocht van de rivier past geen brug.',
    fr: 'On ne traverse une rivière que tout droit, avec un pont. Il n’y a pas de place pour un pont dans un méandre.',
    de: 'Einen Fluss überquerst du nur gerade, mit einer Brücke. In einer Biegung des Flusses ist kein Platz für eine Brücke.'
  },
  ruleHill: {
    en: 'Go around the mountains. You cannot dig a tunnel: only the tunnels that are there from the start exist, and the railway uses them all. The dots show the way inside, and those squares count for the numbers.',
    nl: 'Ga om de bergen heen. Zelf een tunnel graven kan niet: er zijn alleen de tunnels die er in het begin al zijn, en het spoor gebruikt ze allemaal. De stippen tonen de weg binnenin, en die vakjes tellen mee voor de cijfers.',
    fr: 'Contournez les montagnes. On ne peut pas creuser de tunnel : il n’y a que ceux du départ, et la voie les utilise tous. Les points montrent le chemin à l’intérieur, et ces cases comptent pour les nombres.',
    de: 'Fahre um die Berge herum. Du kannst keinen Tunnel graben: Es gibt nur die Tunnel vom Anfang, und die Strecke nutzt sie alle. Die Punkte zeigen den Weg im Berg, und diese Felder zählen für die Zahlen mit.'
  },
  ruleCrossing: {
    en: 'The railway crosses itself only where a crossing is there from the start: a level crossing, or a bridge over the lower track. There it always goes straight on, and the square counts once.',
    nl: 'Het spoor kruist zichzelf alleen waar er in het begin al een kruising ligt: een gelijkvloerse kruising, of een brug over het onderste spoor. Daar gaat het altijd rechtdoor, en het vakje telt één keer.',
    fr: 'La voie ne se croise que là où il y a un croisement au départ : à niveau, ou un pont au-dessus de l’autre voie. Elle y va toujours tout droit, et la case compte une fois.',
    de: 'Die Strecke kreuzt sich nur dort, wo am Anfang schon eine Kreuzung liegt: eine Kreuzung auf gleicher Höhe oder eine Brücke über das untere Gleis. Dort geht es immer geradeaus, und das Feld zählt einmal.'
  },

  // The tick boxes for a new game
  rivers: { en: 'Rivers and bridges', nl: 'Rivieren en bruggen', fr: 'Rivières et ponts', de: 'Flüsse und Brücken' },
  mountains: { en: 'Mountains and tunnels', nl: 'Bergen en tunnels', fr: 'Montagnes et tunnels', de: 'Berge und Tunnel' },
  crossings: { en: 'Railway crossings', nl: 'Spoorkruisingen', fr: 'Croisements de voies', de: 'Gleiskreuzungen' },

  // After a tap that did nothing
  noRailsHill: { en: 'No rails on a mountain. Go around it, or use the tunnel that is there.', nl: 'Geen rails op een berg. Ga eromheen, of gebruik de tunnel die er al is.', fr: 'Pas de rails sur une montagne. Contournez-la, ou prenez le tunnel qui existe.', de: 'Keine Gleise auf einem Berg. Fahre außen herum oder nimm den Tunnel, der schon da ist.' },
  noRailsRiver: { en: 'A bridge goes straight over the river, and never on a bend.', nl: 'Een brug gaat recht over de rivier, en nooit in een bocht.', fr: 'Un pont traverse la rivière tout droit, jamais dans un méandre.', de: 'Eine Brücke geht gerade über den Fluss, nie in einer Biegung.' },
  noRailsFixed: { en: 'The rails here were there at the start. They stay.', nl: 'De rails hier lagen er in het begin al. Ze blijven liggen.', fr: 'Ces rails étaient là au départ. Ils restent.', de: 'Diese Gleise lagen am Anfang schon da. Sie bleiben.' },
  runTrain: { en: 'Run the train', nl: 'Laat de trein rijden', fr: 'Faire rouler le train', de: 'Zug fahren lassen' },
  touchRule: {
    en: 'Tap the middle of a square to colour it: there are rails here, but you do not know yet how they go. Tap again for a cross. Drag over a row to colour more squares. Hold and then drag to put crosses.',
    nl: 'Tik in het midden van een vakje om het te kleuren: hier liggen rails, maar je weet nog niet hoe. Tik nog eens voor een kruisje. Sleep over een rij om meer vakjes te kleuren. Hou even vast en sleep dan om kruisjes te zetten.',
    fr: 'Touchez le milieu d’une case pour la colorer : il y a des rails, mais vous ne savez pas encore comment. Touchez encore pour une croix. Glissez pour colorer plusieurs cases. Appuyez un instant puis glissez pour mettre des croix.',
    de: 'Tippe in die Mitte eines Feldes, um es zu färben: Hier liegen Gleise, aber du weißt noch nicht wie. Tippe noch einmal für ein Kreuz. Ziehe, um mehrere Felder zu färben. Halte kurz gedrückt und ziehe dann, um Kreuze zu setzen.'
  },
};
