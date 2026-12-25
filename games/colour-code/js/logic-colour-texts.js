/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  logic-colour-texts.js: the names of the colours in logic-colours.js, for people who have the buttons read aloud.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
for (const [key, versions] of Object.entries({
  red: { en: 'Red, heart', nl: 'Rood, hart', fr: 'Rouge, cœur', de: 'Rot, Herz' },
  yellow: { en: 'Yellow, star', nl: 'Geel, ster', fr: 'Jaune, étoile', de: 'Gelb, Stern' },
  green: { en: 'Green, triangle', nl: 'Groen, driehoek', fr: 'Vert, triangle', de: 'Grün, Dreieck' },
  blue: { en: 'Blue, square', nl: 'Blauw, vierkant', fr: 'Bleu, carré', de: 'Blau, Quadrat' },
  orange: { en: 'Orange, plus', nl: 'Oranje, plus', fr: 'Orange, plus', de: 'Orange, Plus' },
  purple: { en: 'Purple, diamond', nl: 'Paars, ruit', fr: 'Violet, losange', de: 'Lila, Raute' },
  brown: { en: 'Brown, two bars', nl: 'Bruin, twee balken', fr: 'Marron, deux barres', de: 'Braun, zwei Balken' },
  lightBlue: { en: 'Light blue, ring', nl: 'Lichtblauw, ring', fr: 'Bleu clair, anneau', de: 'Hellblau, Ring' },
  pink: { en: 'Pink, moon', nl: 'Roze, maan', fr: 'Rose, lune', de: 'Rosa, Mond' },
  grey: { en: 'Grey, cross', nl: 'Grijs, kruis', fr: 'Gris, croix', de: 'Grau, Kreuz' },
  signs: { en: 'A sign on every colour', nl: 'Een teken op elke kleur', fr: 'Un signe sur chaque couleur', de: 'Ein Zeichen auf jeder Farbe' }
})) TEXTS[key] ??= versions;
