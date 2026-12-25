/*
  Sliding blocks, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Sliding blocks', nl: 'Schuif­blokken', fr: 'Blocs coulissants', de: 'Schiebe­blöcke' },
  aboutClassic: { en: 'Bring the red block to the exit', nl: 'Breng het rode blok naar de uitgang', fr: 'Menez le bloc rouge à la sortie', de: 'Bring den roten Block zum Ausgang' },
  legend: {
    en: 'Drag the blocks aside, and slide the red one out.',
    nl: 'Sleep de blokken opzij en schuif het rode naar buiten.',
    fr: 'Écartez les blocs et faites sortir le rouge.',
    de: 'Ziehe die Blöcke zur Seite und schiebe den roten hinaus.'
  },
  rule1: {
    en: 'The red block must get to the exit, where the arrow is.',
    nl: 'Het rode blok moet naar de uitgang, bij de pijl.',
    fr: 'Le bloc rouge doit atteindre la sortie, près de la flèche.',
    de: 'Der rote Block muss zum Ausgang, dort wo der Pfeil ist.'
  },
  rule2: {
    en: 'A long block only slides along its own length, as the lines on it show.',
    nl: 'Een lang blok schuift alleen in zijn eigen richting, zoals de lijnen erop tonen.',
    fr: 'Un bloc long ne glisse que dans sa longueur, comme le montrent ses lignes.',
    de: 'Ein langer Block rutscht nur in seiner Längsrichtung, wie die Linien darauf zeigen.'
  },
  rule3: {
    en: 'Blocks cannot turn, and not jump over each other.',
    nl: 'Blokken kunnen niet draaien en niet over elkaar springen.',
    fr: 'Les blocs ne tournent pas et ne sautent pas l’un par-dessus l’autre.',
    de: 'Blöcke können sich nicht drehen und nicht übereinander springen.'
  },
  touchRule: {
    en: 'Every slide of one block is one move, however far it goes.',
    nl: 'Elke keer dat je één blok verschuift is één zet, hoe ver het ook gaat.',
    fr: 'Chaque glissement d’un bloc compte pour un coup, quelle que soit la distance.',
    de: 'Jedes Schieben eines Blocks ist ein Zug, egal wie weit er rutscht.'
  },
  hintRule: {
    en: 'You can never get stuck. A hint shows the next move of the shortest way out. Tap it again to do that move.',
    nl: 'Je kunt nooit vastlopen. Een hint toont de volgende zet van de kortste weg naar buiten. Tik er nog eens op om die zet te doen.',
    fr: 'Vous ne pouvez jamais être bloqué. Un indice montre le prochain coup du chemin le plus court. Touchez-le encore pour le jouer.',
    de: 'Du kannst nie festsitzen. Ein Tipp zeigt den nächsten Zug auf dem kürzesten Weg hinaus. Tippe noch einmal darauf, um ihn auszuführen.'
  },
  hintStep: {
    en: 'Move this block. Tap again to do it.',
    nl: 'Verschuif dit blok. Tik nog eens om het te doen.',
    fr: 'Déplacez ce bloc. Touchez encore pour le faire.',
    de: 'Verschiebe diesen Block. Tippe noch einmal, um es auszuführen.'
  },
  clearSure: { en: 'Tap again to put all blocks back', nl: 'Tik nog eens om alle blokken terug te zetten', fr: 'Touchez encore pour tout remettre en place', de: 'Noch einmal tippen, um alle Blöcke zurückzusetzen' },
  movesFromTo: { en: '{from} to {to} moves', nl: '{from} tot {to} zetten', fr: '{from} à {to} coups', de: '{from} bis {to} Züge' },
  fewestMoves: { en: 'You took {n} moves. It cannot be done in fewer!', nl: 'Je deed er {n} zetten over. Minder kan niet!', fr: 'Vous avez joué {n} coups. Impossible de faire mieux !', de: 'Du hast {n} Züge gebraucht. Weniger geht nicht!' },
  moreMoves: { en: 'You took {n} moves. The shortest way takes {fewest}.', nl: 'Je deed er {n} zetten over. De kortste weg telt er {fewest}.', fr: 'Vous avez joué {n} coups. Le chemin le plus court en compte {fewest}.', de: 'Du hast {n} Züge gebraucht. Der kürzeste Weg hat {fewest}.' },
  stones: { en: 'Stones', nl: 'Stenen', fr: 'Pierres', de: 'Felsen' },
  aboutStones: { en: 'Some things never move', nl: 'Sommige dingen wijken nooit', fr: 'Certaines choses ne bougent jamais', de: 'Manches bewegt sich nie' },
  ruleStones: { en: 'The grey stones cannot move at all.', nl: 'De grijze stenen kunnen helemaal niet bewegen.', fr: 'Les pierres grises ne bougent pas du tout.', de: 'Die grauen Felsen lassen sich nicht bewegen.' },
  big: { en: 'Big board', nl: 'Groot bord', fr: 'Grande grille', de: 'Großes Feld' },
  aboutBig: { en: '7 by 7 squares, more blocks', nl: '7 bij 7 vakjes, meer blokken', fr: '7 cases sur 7, plus de blocs', de: '7 mal 7 Felder, mehr Blöcke' },
  square: { en: 'Big square', nl: 'Groot vierkant', fr: 'Grand carré', de: 'Großes Quadrat' },
  aboutSquare: { en: 'Blocks slide in all directions', nl: 'Blokken schuiven alle kanten op', fr: 'Les blocs glissent dans tous les sens', de: 'Blöcke rutschen in alle Richtungen' },
  ruleSquare: {
    en: 'In this variant every block slides in all directions, also around a corner. The big red square leaves at the bottom.',
    nl: 'In deze variant schuift elk blok alle kanten op, ook een hoek om. Het grote rode vierkant gaat er onderaan uit.',
    fr: 'Dans cette variante, chaque bloc glisse dans tous les sens, même en tournant un coin. Le grand carré rouge sort par le bas.',
    de: 'In dieser Variante rutscht jeder Block in alle Richtungen, auch um eine Ecke. Das große rote Quadrat verlässt das Feld unten.'
  }
};
