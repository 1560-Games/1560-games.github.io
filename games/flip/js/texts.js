/*
  Flip, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Flip', nl: 'Omdraaien', fr: 'Retourner', de: 'Umdrehen' },
  aboutClassic: { en: 'Make every square light', nl: 'Maak elk vakje licht', fr: 'Rendez chaque case claire', de: 'Mach jedes Feld hell' },
  legend: {
    en: 'Tap a square to turn it over, with the squares in its little drawing.',
    nl: 'Tik op een vakje om het om te draaien, samen met de vakjes op het tekeningetje.',
    fr: 'Touchez une case pour la retourner, avec les cases de son petit dessin.',
    de: 'Tippe ein Feld an, um es umzudrehen, mit den Feldern auf der kleinen Zeichnung.'
  },
  rule1: {
    en: 'Make all squares light at the same time.',
    nl: 'Maak alle vakjes tegelijk licht.',
    fr: 'Rendez toutes les cases claires en même temps.',
    de: 'Mach alle Felder gleichzeitig hell.'
  },
  rule2: {
    en: 'A tap turns over the square and its neighbours: left, right, above and below.',
    nl: 'Een tik draait het vakje en zijn buren om: links, rechts, boven en onder.',
    fr: 'Toucher une case la retourne avec ses voisines : à gauche, à droite, en haut et en bas.',
    de: 'Ein Tippen dreht das Feld und seine Nachbarn um: links, rechts, oben und unten.'
  },
  rule3: {
    en: 'The order of your taps makes no difference, and tapping a square twice does nothing.',
    nl: 'De volgorde maakt niets uit, en twee keer op hetzelfde vakje tikken doet niets.',
    fr: 'L’ordre ne change rien, et toucher deux fois la même case ne fait rien.',
    de: 'Die Reihenfolge ist egal, und zweimal auf dasselbe Feld tippen ändert nichts.'
  },
  touchRule: {
    en: 'Start at the top and make row after row light with the row below it. Then see what is left at the bottom.',
    nl: 'Begin bovenaan en maak rij na rij licht met de rij eronder. Kijk dan wat er onderaan overblijft.',
    fr: 'Commencez en haut et éclaircissez chaque ligne avec celle du dessous. Regardez ensuite ce qui reste en bas.',
    de: 'Beginne oben und mach Zeile für Zeile mit der Zeile darunter hell. Dann sieh, was unten übrig bleibt.'
  },
  hintRule: {
    en: 'Every board can be solved. A hint shows a tap of the shortest solution from here. Tap it again to do that step.',
    nl: 'Elk bord is op te lossen. Een hint toont een tik uit de kortste oplossing vanaf hier. Tik er nog eens op om die stap te zetten.',
    fr: 'Chaque grille a une solution. Un indice montre une case de la solution la plus courte à partir d’ici. Touchez-le encore pour appliquer cette étape.',
    de: 'Jedes Spielfeld ist lösbar. Ein Tipp zeigt ein Feld der kürzesten Lösung von hier aus. Tippe noch einmal darauf, um den Schritt auszuführen.'
  },
  aboutMedium: { en: 'the usual size', nl: 'de gewone maat', fr: 'la taille habituelle', de: 'die übliche Größe' },
  aboutHard: { en: 'think ahead', nl: 'denk vooruit', fr: 'réfléchissez à l’avance', de: 'denk voraus' },
  diagonal: { en: 'Diagonal', nl: 'Schuin', fr: 'En diagonale', de: 'Schräg' },
  aboutDiagonal: { en: 'The corners turn along', nl: 'De hoeken draaien mee', fr: 'Les coins se retournent aussi', de: 'Die Ecken drehen sich mit' },
  knight: { en: 'Knight jumps', nl: 'Paardensprong', fr: 'Saut du cavalier', de: 'Springerzug' },
  aboutKnight: {
    en: 'Turns squares like a chess knight',
    nl: 'Draait vakjes om zoals een paard springt',
    fr: 'Retourne les cases comme un cavalier',
    de: 'Dreht Felder um, wie ein Springer zieht'
  },
  mixed: { en: 'Mixed shapes', nl: 'Gemengde vormen', fr: 'Formes mélangées', de: 'Gemischte Formen' },
  aboutMixed: { en: 'Every square turns another shape', nl: 'Elk vakje draait een andere vorm om', fr: 'Chaque case a sa propre forme', de: 'Jedes Feld dreht eine andere Form' },
  ruleSigns: {
    en: 'In this variant other squares turn along. The little drawing in a square shows which ones.',
    nl: 'In deze variant draaien andere vakjes mee. Het tekeningetje in een vakje toont welke.',
    fr: 'Dans cette variante, d’autres cases se retournent. Le petit dessin dans la case montre lesquelles.',
    de: 'In dieser Variante drehen sich andere Felder mit. Die kleine Zeichnung im Feld zeigt welche.'
  }
};
