/*
  Fifteen, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Fifteen', nl: 'Schuif­puzzel', fr: 'Taquin', de: 'Schiebe­puzzle' },
  aboutClassic: { en: 'Put the tiles in order', nl: 'Zet de tegels op volgorde', fr: 'Remettez les pièces en ordre', de: 'Bringe die Steine in Ordnung' },
  legend: {
    en: 'Tap or swipe a tile next to the gap. A whole row can move at once.',
    nl: 'Tik op een tegel naast het gat of veeg erover. Een hele rij kan tegelijk schuiven.',
    fr: 'Touchez ou faites glisser une pièce à côté du trou. Toute une rangée peut bouger d’un coup.',
    de: 'Tippe oder wische einen Stein neben der Lücke. Eine ganze Reihe kann auf einmal rutschen.'
  },
  rule1: {
    en: 'Slide the tiles until the numbers are in order, row by row.',
    nl: 'Verschuif de tegels tot de getallen op volgorde staan, rij per rij.',
    fr: 'Faites glisser les pièces jusqu’à ce que les nombres soient en ordre, ligne par ligne.',
    de: 'Verschiebe die Steine, bis die Zahlen der Reihe nach stehen, Zeile für Zeile.'
  },
  rule2: { en: 'The gap ends in the bottom right corner.', nl: 'Het gat eindigt rechts onderaan.', fr: 'Le trou finit en bas à droite.', de: 'Die Lücke ist am Ende unten rechts.' },
  rule3: {
    en: 'Only tiles in the same row or column as the gap can move.',
    nl: 'Alleen tegels in dezelfde rij of kolom als het gat kunnen bewegen.',
    fr: 'Seules les pièces de la même ligne ou colonne que le trou peuvent bouger.',
    de: 'Nur Steine in derselben Zeile oder Spalte wie die Lücke können sich bewegen.'
  },
  touchRule: {
    en: 'Tap a tile further away to move all tiles between it and the gap.',
    nl: 'Tik op een tegel verderop om alle tegels tussen die tegel en het gat mee te schuiven.',
    fr: 'Touchez une pièce plus éloignée pour déplacer toutes celles qui la séparent du trou.',
    de: 'Tippe einen Stein weiter weg an, um alle Steine bis zur Lücke mitzuschieben.'
  },
  hintRule: {
    en: 'Every board can be solved. A hint shows which tile to move next. It takes a safe way, not the shortest one. Tap it again to do that step.',
    nl: 'Elk bord is op te lossen. Een hint toont welke tegel nu moet schuiven. Dat is een zekere weg, niet de kortste. Tik er nog eens op om die stap te zetten.',
    fr: 'Chaque grille a une solution. Un indice montre la pièce à déplacer. Ce chemin est sûr, mais pas le plus court. Touchez-le encore pour appliquer cette étape.',
    de: 'Jedes Spielfeld ist lösbar. Ein Tipp zeigt, welcher Stein als Nächstes rutscht. Das ist ein sicherer Weg, nicht der kürzeste. Tippe noch einmal darauf, um den Schritt auszuführen.'
  },
  aboutMedium: { en: 'the usual size', nl: 'de gewone maat', fr: 'la taille habituelle', de: 'die übliche Größe' },
  aboutHard: { en: 'a longer puzzle', nl: 'een langere puzzel', fr: 'une grille plus longue', de: 'ein längeres Rätsel' },
  aboutExpert: { en: 'for patient people', nl: 'voor wie geduld heeft', fr: 'pour les patients', de: 'für Geduldige' },
  nearly: { en: 'Nearly there', nl: 'Bijna klaar', fr: 'Presque fini', de: 'Fast geschafft' },
  aboutNearly: { en: 'Only a few steps from done', nl: 'Maar een paar stappen te gaan', fr: 'À quelques coups de la fin', de: 'Nur wenige Schritte vor dem Ziel' },
  ruleNearly: {
    en: 'This board was mixed with only a few steps. Can you find the way back without a detour?',
    nl: 'Dit bord is met maar een paar stappen door elkaar gehaald. Vind je de weg terug zonder omweg?',
    fr: 'Cette grille a été mélangée en quelques coups. Trouverez-vous le retour sans détour ?',
    de: 'Dieses Spielfeld wurde mit nur wenigen Schritten gemischt. Findest du ohne Umweg zurück?'
  },
  steps: { en: '{n} steps or fewer', nl: '{n} stappen of minder', fr: '{n} coups ou moins', de: 'höchstens {n} Schritte' },
  narrow: { en: 'Narrow boards', nl: 'Smalle borden', fr: 'Grilles étroites', de: 'Schmale Felder' },
  aboutNarrow: { en: 'Little room to turn', nl: 'Weinig plaats om te keren', fr: 'Peu de place pour tourner', de: 'Wenig Platz zum Wenden' }
};
