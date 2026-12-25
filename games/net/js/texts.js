/*
  Net, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Net', nl: 'Netwerk', fr: 'Réseau', de: 'Netzwerk' },
  aboutClassic: { en: 'Light every lamp', nl: 'Laat elke lamp branden', fr: 'Allumez toutes les lampes', de: 'Bring jede Lampe zum Leuchten' },
  legend: {
    en: 'Tap a tile to turn it. Hold it a moment to lock it.',
    nl: 'Tik op een tegel om te draaien. Hou hem even vast om hem vast te zetten.',
    fr: 'Touchez une tuile pour la tourner. Appuyez un instant pour la bloquer.',
    de: 'Tippe auf eine Kachel, um sie zu drehen. Halte sie kurz gedrückt, um sie festzustellen.'
  },
  rule1: {
    en: 'Turn the tiles until all cables form one network.',
    nl: 'Draai de tegels tot alle kabels samen één netwerk vormen.',
    fr: 'Tournez les tuiles jusqu’à ce que tous les câbles forment un seul réseau.',
    de: 'Drehe die Kacheln, bis alle Kabel ein einziges Netz bilden.'
  },
  rule2: {
    en: 'Every lamp must be connected to the dark block in the middle. What is connected lights up.',
    nl: 'Elke lamp moet verbonden zijn met het donkere blok in het midden. Wat verbonden is, licht op.',
    fr: 'Chaque lampe doit être reliée au bloc foncé du milieu. Ce qui est relié s’allume.',
    de: 'Jede Lampe muss mit dem dunklen Block in der Mitte verbunden sein. Was verbunden ist, leuchtet.'
  },
  rule3: {
    en: 'No cable has a loose end, and the network has no loops.',
    nl: 'Geen enkele kabel heeft een los eind, en het netwerk heeft geen lussen.',
    fr: 'Aucun câble n’a de bout libre, et le réseau n’a pas de boucle.',
    de: 'Kein Kabel hat ein loses Ende, und das Netz hat keine Schleifen.'
  },
  touchRule: {
    en: 'A locked tile does not turn when you tap it. Hold it again to unlock it. A hint turns a tile and locks it.',
    nl: 'Een vastgezette tegel draait niet als je erop tikt. Hou hem nog eens vast om hem los te maken. Een hint draait een tegel en zet hem vast.',
    fr: 'Une tuile bloquée ne tourne plus quand vous la touchez. Appuyez encore un instant pour la débloquer. Un indice tourne une tuile et la bloque.',
    de: 'Eine festgestellte Kachel dreht sich nicht, wenn du sie antippst. Halte sie noch einmal gedrückt, um sie zu lösen. Ein Tipp dreht eine Kachel und stellt sie fest.'
  },
  walls: { en: 'Walls', nl: 'Muren', fr: 'Murs', de: 'Wände' },
  aboutWalls: { en: 'No cable goes through a wall', nl: 'Geen kabel gaat door een muur', fr: 'Aucun câble ne traverse un mur', de: 'Kein Kabel geht durch eine Wand' },
  ruleWalls: {
    en: 'A cable never goes through one of the thick walls between the tiles.',
    nl: 'Een kabel gaat nooit door een van de dikke muren tussen de tegels.',
    fr: 'Un câble ne traverse jamais un des murs épais entre les tuiles.',
    de: 'Ein Kabel geht nie durch eine der dicken Wände zwischen den Kacheln.'
  },
  roundTheEdge: { en: 'Round the edge', nl: 'Voorbij de rand', fr: 'Au-delà du bord', de: 'Über den Rand' },
  aboutRoundTheEdge: { en: 'Left goes on at the right', nl: 'Links loopt rechts verder', fr: 'La gauche continue à droite', de: 'Links geht es rechts weiter' },
  ruleRoundTheEdge: {
    en: 'A cable that leaves the board on one side comes back on the opposite side.',
    nl: 'Een kabel die aan één kant het bord verlaat, komt aan de overkant weer binnen.',
    fr: 'Un câble qui sort d’un côté revient du côté opposé.',
    de: 'Ein Kabel, das das Feld auf einer Seite verlässt, kommt auf der anderen Seite wieder herein.'
  }
};
