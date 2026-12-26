/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  logic-texts.js: the words that all logic puzzles share, in four languages.
  This file is the same in every logic puzzle. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js. A text that the game has too stays
  as it is in the game.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
for (const [key, versions] of Object.entries({
  // One line about each level
  sizeBy: { en: '{n} by {m}', nl: '{n} bij {m}', fr: '{n} sur {m}', de: '{n} mal {m}' },
  aboutEasy: { en: 'to learn the puzzle', nl: 'om de puzzel te leren', fr: 'pour apprendre', de: 'zum Kennenlernen' },
  aboutMedium: { en: 'a bit of thinking', nl: 'even nadenken', fr: 'un peu de réflexion', de: 'ein wenig nachdenken' },
  aboutHard: { en: 'combine several clues', nl: 'combineer meerdere aanwijzingen', fr: 'combinez plusieurs indices', de: 'mehrere Hinweise verbinden' },
  aboutExpert: { en: 'for when Hard is too easy', nl: 'voor wie Moeilijk te makkelijk is', fr: 'si Difficile est trop facile', de: 'wenn Schwer zu leicht ist' },
  aboutGiant: { en: 'take your time', nl: 'neem je tijd', fr: 'prenez votre temps', de: 'nimm dir Zeit' },
  aboutGiantMode: { en: 'One big board', nl: 'Eén groot bord', fr: 'Une grande grille', de: 'Ein großes Spielfeld' },

  // While playing
  doIt: { en: 'Do it', nl: 'Doe het', fr: 'Appliquer', de: 'Ausführen' },
  notes: { en: 'Notes', nl: 'Notities', fr: 'Notes', de: 'Notizen' },
  lightDigit: { en: 'Light up {n}', nl: '{n} laten oplichten', fr: 'Mettre {n} en évidence', de: '{n} hervorheben' },
  erase: { en: 'Erase', nl: 'Wissen', fr: 'Effacer', de: 'Löschen' },
  hintStep: { en: 'You can go on here. Tap again to do it.', nl: 'Hier kun je verder. Tik nog eens om het te doen.', fr: 'Vous pouvez continuer ici. Touchez encore pour l’appliquer.', de: 'Hier geht es weiter. Tippe noch einmal, um es auszuführen.' },
  hintMistake: { en: 'Something is wrong here. Tap again to take it away.', nl: 'Hier klopt iets niet. Tik nog eens om het weg te halen.', fr: 'Il y a une erreur ici. Touchez encore pour l’enlever.', de: 'Hier stimmt etwas nicht. Tippe noch einmal, um es zu entfernen.' },
  hintBack: {
    en: ['No way found to solve it from here. Tap again to take back {n} move.', 'No way found to solve it from here. Tap again to take back {n} moves.'],
    nl: ['Geen oplossing gevonden vanaf hier. Tik nog eens om {n} zet terug te nemen.', 'Geen oplossing gevonden vanaf hier. Tik nog eens om {n} zetten terug te nemen.'],
    fr: ['Aucune solution trouvée à partir d’ici. Touchez encore pour annuler {n} coup.', 'Aucune solution trouvée à partir d’ici. Touchez encore pour annuler {n} coups.'],
    de: ['Von hier aus keine Lösung gefunden. Tippe noch einmal, um {n} Zug zurückzunehmen.', 'Von hier aus keine Lösung gefunden. Tippe noch einmal, um {n} Züge zurückzunehmen.']
  },
  noHint: { en: 'No hint found for this board.', nl: 'Geen hint gevonden voor dit bord.', fr: 'Aucun indice trouvé pour cette grille.', de: 'Kein Tipp für dieses Spielfeld gefunden.' },
  moves: { en: 'Moves: {n}', nl: 'Zetten: {n}', fr: 'Coups : {n}', de: 'Züge: {n}' },
  score: { en: 'Score: {n}', nl: 'Score: {n}', fr: 'Score : {n}', de: 'Punkte: {n}' },
  stuck: { en: 'No moves left', nl: 'Geen zetten meer', fr: 'Plus aucun coup', de: 'Keine Züge mehr' },
  check: { en: 'Check the row', nl: 'Rij controleren', fr: 'Vérifier la ligne', de: 'Reihe prüfen' },
  notReady: { en: 'Fill the whole row first.', nl: 'Vul eerst de hele rij.', fr: 'Remplissez d’abord toute la ligne.', de: 'Fülle zuerst die ganze Reihe.' },
  lostAbout: { en: 'You can see the solution on the board.', nl: 'Je ziet de oplossing op het bord.', fr: 'La solution est affichée sur la grille.', de: 'Die Lösung steht auf dem Spielfeld.' },
  undoLast: { en: 'Undo the last move', nl: 'Laatste zet terugnemen', fr: 'Annuler le dernier coup', de: 'Letzten Zug zurücknehmen' },
  levelScore: { en: '{level}, score {n}.', nl: '{level}, score {n}.', fr: '{level}, score {n}.', de: '{level}, {n} Punkte.' },
  bestScore: { en: 'Your highest score at this level.', nl: 'Je hoogste score op dit niveau.', fr: 'Votre meilleur score à ce niveau.', de: 'Deine höchste Punktzahl auf dieser Stufe.' },
  yourBestScore: { en: 'Your best is {n}.', nl: 'Je beste score is {n}.', fr: 'Votre record est de {n}.', de: 'Dein Rekord ist {n}.' },
  board: { en: 'Board', nl: 'Bord', fr: 'Grille', de: 'Spielfeld' },
  clearSure: { en: 'Tap again to clear the board', nl: 'Tik nog eens om het bord te wissen', fr: 'Touchez encore pour tout effacer', de: 'Zum Löschen noch einmal tippen' },

  // Save points
  savePoint: { en: 'Save', nl: 'Bewaren', fr: 'Garder', de: 'Merken' },
  savePoints: { en: 'Save points', nl: 'Bewaarpunten', fr: 'Points de retour', de: 'Merkpunkte' },
  savePointsAbout: {
    en: 'Save the board as it is now, try something out, and come back if it goes wrong. The points stay until the puzzle is solved.',
    nl: 'Bewaar het bord zoals het nu is, probeer iets uit, en keer terug als het fout loopt. De punten blijven tot de puzzel opgelost is.',
    fr: 'Gardez la grille telle quelle, essayez une piste, et revenez si elle ne mène à rien. Les points restent jusqu’à la solution.',
    de: 'Merke dir das Spielfeld, probiere etwas aus und kehre zurück, wenn es nicht stimmt. Die Punkte bleiben, bis das Rätsel gelöst ist.'
  },
  addPoint: { en: 'Save this board', nl: 'Dit bord bewaren', fr: 'Garder cette grille', de: 'Dieses Spielfeld merken' },
  pointNumber: { en: 'Point {n}', nl: 'Punt {n}', fr: 'Point {n}', de: 'Punkt {n}' },
  pointBefore: { en: 'Before you went back', nl: 'Voor je terugkeerde', fr: 'Avant votre retour', de: 'Vor deiner Rückkehr' },
  pointSaved: { en: 'Point {n} is saved. Tap “Save” to go back to it.', nl: 'Punt {n} is bewaard. Tik op “Bewaren” om ernaar terug te keren.', fr: 'Le point {n} est gardé. Touchez « Garder » pour y revenir.', de: 'Punkt {n} ist gemerkt. Tippe auf „Merken“, um zurückzukehren.' },
  removePoint: { en: 'Remove: {name}', nl: 'Wissen: {name}', fr: 'Supprimer : {name}', de: 'Löschen: {name}' },

  // How to play
  hintRule: {
    en: 'Every puzzle has exactly one solution, and you never need to guess. A hint shows where you can go on, or where something is wrong. Tap it again to do that step.',
    nl: 'Elke puzzel heeft precies één oplossing en je hoeft nooit te gokken. Een hint toont waar je verder kunt, of waar iets niet klopt. Tik er nog eens op om die stap te zetten.',
    fr: 'Chaque grille a une seule solution, et il ne faut jamais deviner. Un indice montre où continuer, ou ce qui est faux. Touchez-le encore pour appliquer cette étape.',
    de: 'Jedes Rätsel hat genau eine Lösung, und du musst nie raten. Ein Tipp zeigt, wo es weitergeht oder wo etwas nicht stimmt. Tippe noch einmal darauf, um den Schritt auszuführen.'
  },
  madeBy: {
    en: 'The puzzles come from Simon Tatham’s Portable Puzzle Collection (MIT licence).',
    nl: 'De puzzels komen uit Simon Tathams Portable Puzzle Collection (MIT-licentie).',
    fr: 'Les grilles viennent de la Portable Puzzle Collection de Simon Tatham (licence MIT).',
    de: 'Die Rätsel stammen aus Simon Tathams Portable Puzzle Collection (MIT-Lizenz).'
  }
})) TEXTS[key] ??= versions;
