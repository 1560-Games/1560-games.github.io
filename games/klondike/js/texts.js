/*
  Klondike, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only Klondike uses, in four languages. The words of all solitaire games are in
  solitaire-texts.js, the names of the cards in card-texts.js, and words such as Undo in language.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Klondike', nl: 'Klondike', fr: 'Klondike', de: 'Klondike' },
  aboutClassic: { en: 'Build from ace to king', nl: 'Bouw van aas tot heer', fr: 'Construisez de l’as au roi', de: 'Baue vom Ass zum König' },

  // The levels. Their names, such as Easy, are in language.js.
  aboutEasy: { en: 'Draw 1 card, as often as you like', nl: 'Trek 1 kaart, zo vaak je wilt', fr: 'Piochez 1 carte, sans limite', de: 'Zieh 1 Karte, so oft du willst' },
  aboutMedium: { en: 'Draw 1 card, 3 times through the pile', nl: 'Trek 1 kaart, 3 keer door de stapel', fr: 'Piochez 1 carte, 3 passages', de: 'Zieh 1 Karte, 3-mal durch den Stapel' },
  aboutHard: { en: 'Draw 3 cards, as often as you like', nl: 'Trek 3 kaarten, zo vaak je wilt', fr: 'Piochez 3 cartes, sans limite', de: 'Zieh 3 Karten, so oft du willst' },
  aboutExpert: { en: 'Draw 3 cards, 3 times through the pile', nl: 'Trek 3 kaarten, 3 keer door de stapel', fr: 'Piochez 3 cartes, 3 passages', de: 'Zieh 3 Karten, 3-mal durch den Stapel' },

  // The variants. A name has the same key as in VARIANTS in games.js.
  open: { en: 'Open cards', nl: 'Open kaarten', fr: 'Cartes visibles', de: 'Offene Karten' },
  aboutOpen: { en: 'You see all cards on the table. Draw 3', nl: 'Je ziet alle kaarten op tafel. Trek er 3', fr: 'Toute la table est visible. Piochez 3 cartes', de: 'Du siehst alle Karten auf dem Tisch. Zieh\u00a03' },
  yukon: { en: 'Yukon', nl: 'Yukon', fr: 'Yukon', de: 'Yukon' },
  aboutYukon: { en: 'No draw pile, but you can take any face-up card', nl: 'Geen trekstapel, maar je mag elke open kaart nemen', fr: 'Pas de pioche, mais toute carte visible se prend', de: 'Kein Nachziehstapel, dafür darfst du jede offene Karte nehmen' },
  russian: { en: 'Russian', nl: 'Russisch', fr: 'Russe', de: 'Russisch' },
  aboutRussian: { en: 'Like Yukon, but in the same suit. Hard', nl: 'Zoals Yukon, maar in dezelfde soort. Moeilijk', fr: 'Comme Yukon, mais par enseigne. Difficile', de: 'Wie Yukon, aber in derselben Kartenfarbe. Schwer' },
  easthaven: { en: 'Easthaven', nl: 'Easthaven', fr: 'Easthaven', de: 'Easthaven' },
  aboutEasthaven: { en: 'The draw pile puts a card on every column', nl: 'De trekstapel legt een kaart op elke kolom', fr: 'La pioche pose une carte sur chaque colonne', de: 'Der Nachziehstapel legt auf jede Spalte eine Karte' },
  double: { en: 'Double Klondike', nl: 'Dubbele Klondike', fr: 'Double Klondike', de: 'Doppel-Klondike' },
  aboutDouble: { en: 'Two decks and nine columns, for a long game', nl: 'Twee kaartspellen en negen kolommen, voor een lang spel', fr: 'Deux jeux de cartes et neuf colonnes : une longue partie', de: 'Zwei Kartenspiele und neun Spalten, für ein langes Spiel' },

  // The rules that only Klondike has. games.js says which ones a level has.
  helpDraw1: { en: 'Tap the draw pile for 1 new card.', nl: 'Tik op de trekstapel voor 1 nieuwe kaart.', fr: 'Touchez la pioche pour obtenir 1 nouvelle carte.', de: 'Tippe auf den Nachziehstapel für 1 neue Karte.' },
  helpDraw3: { en: 'Tap the draw pile for 3 new cards. You can only use the top one.', nl: 'Tik op de trekstapel voor 3 nieuwe kaarten. Je kunt alleen de bovenste gebruiken.', fr: 'Touchez la pioche pour obtenir 3 nouvelles cartes. Seule celle du dessus est jouable.', de: 'Tippe auf den Nachziehstapel für 3 neue Karten. Nur die oberste kannst du benutzen.' },
  helpThrice: { en: 'You can go through the draw pile 3 times.', nl: 'Je mag 3 keer door de trekstapel.', fr: 'Vous pouvez parcourir la pioche 3 fois.', de: 'Du darfst 3-mal durch den Nachziehstapel.' },
  helpRows: { en: 'Tap the draw pile to put a new card on every column.', nl: 'Tik op de trekstapel om op elke kolom een nieuwe kaart te leggen.', fr: 'Touchez la pioche pour poser une nouvelle carte sur chaque colonne.', de: 'Tippe auf den Nachziehstapel, um auf jede Spalte eine neue Karte zu legen.' },
  helpDouble: { en: 'You play with two decks, so every suit has two piles at the top.', nl: 'Je speelt met twee kaartspellen, dus elke soort heeft bovenaan twee stapels.', fr: 'Vous jouez avec deux jeux : chaque enseigne a deux piles en haut.', de: 'Du spielst mit zwei Kartenspielen, also hat jede Kartenfarbe oben zwei Stapel.' }
};
