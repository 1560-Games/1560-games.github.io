/*
  FreeCell, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only FreeCell uses, in four languages. The words of all solitaire games are in
  solitaire-texts.js, the names of the cards in card-texts.js, and words such as Undo in language.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'FreeCell', nl: 'FreeCell', fr: 'FreeCell', de: 'FreeCell' },
  aboutClassic: { en: 'All cards open, no luck needed', nl: 'Alle kaarten open, geen geluk nodig', fr: 'Tout est visible, sans hasard', de: 'Alle Karten offen, ganz ohne Glück' },

  // The levels. Their names, such as Easy, are in language.js.
  aboutEasy: { en: '{n} free cells, room to try things', nl: '{n} vrije cellen, ruimte om te proberen', fr: '{n} cellules libres, de la place pour essayer', de: '{n} freie Zellen, Platz zum Ausprobieren' },
  aboutMedium: { en: '{n} free cells, the well-known game', nl: '{n} vrije cellen, het bekende spel', fr: '{n} cellules libres, le jeu bien connu', de: '{n} freie Zellen, das bekannte Spiel' },
  aboutHard: { en: '{n} free cells, plan ahead', nl: '{n} vrije cellen, denk vooruit', fr: '{n} cellules libres, anticipez', de: '{n} freie Zellen, denk voraus' },
  aboutExpert: { en: '{n} free cells, every move counts', nl: '{n} vrije cellen, elke zet telt', fr: '{n} cellules libres, chaque coup compte', de: '{n} freie Zellen, jeder Zug zählt' },

  // The variants. A name has the same key as in VARIANTS in games.js.
  bakers: { en: 'Baker’s Game', nl: 'Baker’s Game', fr: 'Baker’s Game', de: 'Baker’s Game' },
  aboutBakers: { en: '{n} free cells, and you build in the same suit', nl: '{n} vrije cellen, en je bouwt in dezelfde soort', fr: '{n} cellules libres, et on construit par enseigne', de: '{n} freie Zellen, und du baust in derselben Kartenfarbe' },
  eightOff: { en: 'Eight Off', nl: 'Eight Off', fr: 'Eight Off', de: 'Eight Off' },
  aboutEightOff: { en: '{n} free cells, 4 of them taken at the start', nl: '{n} vrije cellen, waarvan 4 al bezet zijn', fr: '{n} cellules libres, dont 4 occupées au départ', de: '{n} freie Zellen, 4 davon am Anfang besetzt' },
  seaTowers: { en: 'Sea Towers', nl: 'Sea Towers', fr: 'Sea Towers', de: 'Sea Towers' },
  aboutSeaTowers: { en: '10 short columns and {n} free cells, 2 of them taken', nl: '10 korte kolommen en {n} vrije cellen, waarvan 2 bezet', fr: '10 colonnes courtes et {n} cellules libres, dont 2 occupées', de: '10 kurze Spalten und {n} freie Zellen, 2 davon besetzt' },

  // Playing a deal by its number
  playNumber: { en: 'Or play a famous deal, 1 to 32000', nl: 'Of speel een bekend spel, 1 tot 32000', fr: 'Ou jouez une partie connue, de 1 à 32000', de: 'Oder spiel ein bekanntes Spiel, 1 bis 32000' },
  playDeal: { en: 'Play', nl: 'Spelen', fr: 'Jouer', de: 'Spielen' },

  // The rules that only FreeCell has. games.js says which ones a level has.
  helpCells: { en: 'A free cell holds one card, for as long as you like.', nl: 'In een vrije cel past één kaart, zo lang je wilt.', fr: 'Une cellule libre garde une carte aussi longtemps que vous voulez.', de: 'In eine freie Zelle passt eine Karte, so lange du willst.' },
  helpLimited: { en: 'You can move cards together if there is room to move them one by one. More free cells means more cards at once.', nl: 'Kaarten kunnen samen weg als er plaats is om ze één voor één te verplaatsen. Hoe meer vrije cellen, hoe meer kaarten tegelijk.', fr: 'Des cartes se déplacent ensemble s’il y a la place de les déplacer une par une. Plus il y a de cellules libres, plus vous en déplacez.', de: 'Du kannst Karten zusammen bewegen, wenn genug Platz ist, um sie einzeln umzulegen. Je mehr freie Zellen, desto mehr Karten auf einmal.' },
  helpNumbers: { en: 'The deals have the same numbers as on old computers. Of 1 to 32000, only number 11982 cannot be won.', nl: 'De spellen hebben dezelfde nummers als op oude computers. Van 1 tot 32000 is alleen nummer 11982 niet te winnen.', fr: 'Les parties portent les mêmes numéros que sur les anciens ordinateurs. De 1 à 32000, seule la 11982 est impossible.', de: 'Die Spiele haben dieselben Nummern wie auf alten Computern. Von 1 bis 32000 ist nur Nummer 11982 nicht zu gewinnen.' }
};
