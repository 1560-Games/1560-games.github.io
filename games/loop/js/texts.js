/*
  Loop, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Loop', nl: 'Lus', fr: 'Boucle', de: 'Schleife' },
  aboutClassic: { en: 'Draw one closed loop', nl: 'Teken één gesloten lus', fr: 'Tracez une seule boucle fermée', de: 'Zeichne eine geschlossene Schleife' },
  legend: {
    en: 'Tap a line to draw it, tap again to cross it out.',
    nl: 'Tik op een lijn om ze te tekenen, tik nog eens om ze weg te strepen.',
    fr: 'Touchez une ligne pour la tracer, encore pour l’exclure.',
    de: 'Tippe auf eine Linie, um sie zu zeichnen, noch einmal, um sie zu streichen.'
  },
  rule1: {
    en: 'Draw one closed loop along the lines. It never crosses itself and has no loose ends.',
    nl: 'Teken één gesloten lus langs de lijnen. Ze kruist zichzelf nooit en heeft geen losse einden.',
    fr: 'Tracez une seule boucle fermée le long des lignes. Elle ne se croise jamais et n’a pas de bout libre.',
    de: 'Zeichne eine geschlossene Schleife entlang der Linien. Sie kreuzt sich nie und hat keine losen Enden.'
  },
  rule2: {
    en: 'A number says how many of the lines around it belong to the loop.',
    nl: 'Een cijfer zegt hoeveel van de lijnen eromheen bij de lus horen.',
    fr: 'Un chiffre dit combien des lignes autour de lui font partie de la boucle.',
    de: 'Eine Zahl sagt, wie viele der Linien um sie herum zur Schleife gehören.'
  },
  rule3: {
    en: 'Around a square without a number, anything is possible.',
    nl: 'Rond een vakje zonder cijfer kan alles.',
    fr: 'Autour d’une case sans chiffre, tout est possible.',
    de: 'Um ein Feld ohne Zahl ist alles möglich.'
  },
  touchRule: {
    en: 'A crossed-out line becomes very thin. Tap a third time to bring it back. Hold a line a moment to cross it out right away.',
    nl: 'Een weggestreepte lijn wordt heel dun. Tik een derde keer om ze terug te krijgen. Hou een lijn even vast om ze meteen weg te strepen.',
    fr: 'Une ligne exclue devient très fine. Touchez une troisième fois pour la rétablir. Appuyez un instant sur une ligne pour l’exclure tout de suite.',
    de: 'Eine gestrichene Linie wird ganz dünn. Tippe ein drittes Mal, um sie zurückzuholen. Halte eine Linie kurz gedrückt, um sie gleich zu streichen.'
  },
  honeycomb: { en: 'Honeycomb', nl: 'Honingraat', fr: 'Alvéoles', de: 'Bienenwabe' },
  aboutHoneycomb: { en: 'Six sides everywhere', nl: 'Overal zes zijden', fr: 'Six côtés partout', de: 'Überall sechs Seiten' },
  triangles: { en: 'Triangles', nl: 'Driehoeken', fr: 'Triangles', de: 'Dreiecke' },
  aboutTriangles: { en: 'Six lines meet at every point', nl: 'Zes lijnen in elk punt', fr: 'Six lignes à chaque point', de: 'Sechs Linien an jedem Punkt' },
  pentagons: { en: 'Pentagons', nl: 'Vijfhoeken', fr: 'Pentagones', de: 'Fünfecke' },
  aboutPentagons: { en: 'The street tiles of Cairo', nl: 'De straattegels van Caïro', fr: 'Les pavés du Caire', de: 'Die Pflastersteine von Kairo' },
  octagons: { en: 'Octagons', nl: 'Achthoeken', fr: 'Octogones', de: 'Achtecke' },
  aboutOctagons: { en: 'With small squares in between', nl: 'Met kleine vierkantjes ertussen', fr: 'Avec de petits carrés entre eux', de: 'Mit kleinen Quadraten dazwischen' },
  penrose: { en: 'Penrose', nl: 'Penrose', fr: 'Penrose', de: 'Penrose' },
  aboutPenrose: { en: 'Diamonds that never repeat', nl: 'Ruiten die zich nooit herhalen', fr: 'Des losanges sans répétition', de: 'Rauten, die sich nie wiederholen' },
  hats: { en: 'Hats', nl: 'Hoeden', fr: 'Chapeaux', de: 'Hüte' },
  aboutHats: { en: 'One odd tile that never repeats', nl: 'Eén gekke tegel die zich nooit herhaalt', fr: 'Un seul pavé, sans répétition', de: 'Eine Kachel, die sich nie wiederholt' }
};
