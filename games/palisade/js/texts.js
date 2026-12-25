/*
  Palisade, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Palisade', nl: 'Palissade', fr: 'Palissade', de: 'Palisade' },
  aboutClassic: {
    en: 'Fence off areas of equal size',
    nl: 'Omhein gebieden die even groot zijn',
    fr: 'Clôturez des zones de même taille',
    de: 'Zäune gleich große Gebiete ein'
  },
  legend: {
    en: 'Tap between two squares: a fence. Hold: no fence here.',
    nl: 'Tik tussen twee vakjes: een hek. Ingedrukt houden: hier geen hek.',
    fr: 'Touchez entre deux cases : une clôture. Appui long : pas de clôture ici.',
    de: 'Tippe zwischen zwei Felder: ein Zaun. Halten: hier kein Zaun.'
  },
  rule1: {
    en: 'Divide the board into areas. All areas have the same number of squares: you see it above the board.',
    nl: 'Verdeel het bord in gebieden. Elk gebied telt evenveel vakjes: het aantal staat boven het bord.',
    fr: 'Divisez la grille en zones. Toutes les zones ont le même nombre de cases, indiqué au-dessus de la grille.',
    de: 'Teile das Spielfeld in Gebiete auf. Alle Gebiete haben gleich viele Felder: Die Zahl steht über dem Spielfeld.'
  },
  rule2: {
    en: 'A number says how many sides of that square have a fence. The edge of the board counts too.',
    nl: 'Een getal zegt aan hoeveel kanten van dat vakje een hek staat. De rand van het bord telt mee.',
    fr: 'Un nombre indique combien de côtés de la case ont une clôture. Le bord de la grille compte aussi.',
    de: 'Eine Zahl sagt, an wie vielen Seiten des Feldes ein Zaun steht. Der Rand des Spielfelds zählt mit.'
  },
  rule3: {
    en: 'A fence always stands between two different areas.',
    nl: 'Een hek staat altijd tussen twee verschillende gebieden.',
    fr: 'Une clôture sépare toujours deux zones différentes.',
    de: 'Ein Zaun steht immer zwischen zwei verschiedenen Gebieten.'
  },
  touchRule: {
    en: 'Tap a fence again to take it away. Red means that something cannot be right any more.',
    nl: 'Tik nog eens op een hek om het weg te halen. Rood betekent dat er iets niet meer kan kloppen.',
    fr: 'Touchez encore une clôture pour l’enlever. Le rouge signale une impossibilité.',
    de: 'Tippe noch einmal auf einen Zaun, um ihn zu entfernen. Rot heißt: Hier kann etwas nicht mehr stimmen.'
  },
  squaresPerArea: { en: 'Squares per area: {n}', nl: 'Vakjes per gebied: {n}', fr: 'Cases par zone : {n}', de: 'Felder je Gebiet: {n}' },
  areasOf: { en: 'areas of {n}', nl: 'gebieden van {n}', fr: 'zones de {n}', de: 'Gebiete mit {n}' },
  fours: { en: 'Areas of four', nl: 'Gebieden van vier', fr: 'Zones de quatre', de: 'Vierergebiete' },
  aboutFours: {
    en: 'Many small areas of four squares',
    nl: 'Veel kleine gebieden van vier vakjes',
    fr: 'Beaucoup de petites zones de quatre cases',
    de: 'Viele kleine Gebiete aus vier Feldern'
  },
  largeAreas: { en: 'Large areas', nl: 'Grote gebieden', fr: 'Grandes zones', de: 'Große Gebiete' },
  aboutLargeAreas: {
    en: 'Only a few areas, with winding edges',
    nl: 'Maar een paar gebieden, met grillige randen',
    fr: 'Quelques zones seulement, aux bords sinueux',
    de: 'Nur wenige Gebiete mit verwinkelten Rändern'
  }
};
