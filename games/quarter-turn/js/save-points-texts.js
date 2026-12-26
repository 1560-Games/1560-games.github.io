/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  save-points-texts.js: the words of save-points.js, in four languages.
  This file is the same in every game that has save points. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
for (const [key, versions] of Object.entries({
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
  pointMoves: { en: 'Moves: {n}', nl: 'Zetten: {n}', fr: 'Coups : {n}', de: 'Züge: {n}' },
  pointBefore: { en: 'Before you went back', nl: 'Voor je terugkeerde', fr: 'Avant votre retour', de: 'Vor deiner Rückkehr' },
  pointSaved: { en: 'Point {n} is saved. Tap “Save” to go back to it.', nl: 'Punt {n} is bewaard. Tik op “Bewaren” om ernaar terug te keren.', fr: 'Le point {n} est gardé. Touchez « Garder » pour y revenir.', de: 'Punkt {n} ist gemerkt. Tippe auf „Merken“, um zurückzukehren.' },
  removePoint: { en: 'Remove: {name}', nl: 'Wissen: {name}', fr: 'Supprimer : {name}', de: 'Löschen: {name}' }
})) TEXTS[key] ??= versions;
