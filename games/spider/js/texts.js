/*
  Spider, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only Spider uses, in four languages. The words of all solitaire games are in
  solitaire-texts.js, the names of the cards in card-texts.js, and words such as Undo in language.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Spider', nl: 'Spider', fr: 'Spider', de: 'Spider' },
  aboutClassic: { en: 'Make runs from king to ace', nl: 'Maak rijen van heer tot aas', fr: 'Formez des suites du roi à l’as', de: 'Bilde Reihen vom König zum Ass' },

  // The levels. Their names, such as Easy, are in language.js.
  aboutEasy: { en: '1 suit, everything fits together', nl: '1 soort, alles past bij elkaar', fr: '1 enseigne, tout va ensemble', de: '1 Kartenfarbe, alles passt zusammen' },
  aboutMedium: { en: '2 suits', nl: '2 soorten', fr: '2 enseignes', de: '2 Kartenfarben' },
  aboutHard: { en: '4 suits, one of the hardest solitaires', nl: '4 soorten, een van de moeilijkste patiencespellen', fr: '4 enseignes, l’une des réussites les plus difficiles', de: '4 Kartenfarben, eine der schwersten Patiencen' },

  // The variants. A name has the same key as in VARIANTS in games.js.
  open: { en: 'Open cards', nl: 'Open kaarten', fr: 'Cartes visibles', de: 'Offene Karten' },
  aboutOpen: { en: '2 suits, and you see all cards on the table', nl: '2 soorten, en je ziet alle kaarten op tafel', fr: '2 enseignes, et toute la table est visible', de: '2 Kartenfarben, und du siehst alle Karten auf dem Tisch' },
  spiderette: { en: 'Spiderette', nl: 'Spiderette', fr: 'Spiderette', de: 'Spiderette' },
  aboutSpiderette: { en: 'Small and tricky: 1 deck, 4 suits, 7 columns', nl: 'Klein en lastig: 1 kaartspel, 4 soorten, 7 kolommen', fr: 'Petite mais coriace : 1 jeu, 4 enseignes, 7 colonnes', de: 'Klein und knifflig: 1 Kartenspiel, 4 Kartenfarben, 7 Spalten' },
  simon: { en: 'Simple Simon', nl: 'Simple Simon', fr: 'Simple Simon', de: 'Simple Simon' },
  aboutSimon: { en: 'All 52 cards open, and no draw pile', nl: 'Alle 52 kaarten open, en geen trekstapel', fr: 'Les 52 cartes visibles, sans pioche', de: 'Alle 52 Karten offen, kein Nachziehstapel' },
  scorpion: { en: 'Scorpion', nl: 'Scorpion', fr: 'Scorpion', de: 'Scorpion' },
  aboutScorpion: { en: 'Build in one suit, and take any face-up card', nl: 'Bouw in één soort, en neem elke open kaart', fr: 'Une seule enseigne, mais toute carte visible se prend', de: 'Baue in einer Kartenfarbe und nimm jede offene Karte' },

  // The rules that only Spider has. games.js says which ones a level has.
  helpRowsFull: { en: 'Tap the draw pile to put a new card on every column. That only works if no column is empty.', nl: 'Tik op de trekstapel om op elke kolom een nieuwe kaart te leggen. Dat kan alleen als geen kolom leeg is.', fr: 'Touchez la pioche pour poser une nouvelle carte sur chaque colonne. Aucune colonne ne doit être vide.', de: 'Tippe auf den Nachziehstapel, um auf jede Spalte eine neue Karte zu legen. Das geht nur, wenn keine Spalte leer ist.' },
  helpLast3: { en: 'The draw pile has 3 cards. They go on the first three columns.', nl: 'De trekstapel heeft 3 kaarten. Die gaan op de eerste drie kolommen.', fr: 'La pioche contient 3 cartes. Elles vont sur les trois premières colonnes.', de: 'Der Nachziehstapel hat 3 Karten. Sie kommen auf die ersten drei Spalten.' }
};
