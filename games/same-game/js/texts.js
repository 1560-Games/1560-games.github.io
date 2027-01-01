/*
  Same Game, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Same Game', nl: 'Zelfde kleur', fr: 'Même couleur', de: 'Gleiche Farbe' },
  aboutClassic: { en: 'Clear the whole board', nl: 'Maak het hele bord leeg', fr: 'Videz toute la grille', de: 'Räume das ganze Feld ab' },
  legend: {
    en: 'Tap a group of two or more blocks, and tap again to take it away.',
    nl: 'Tik op een groep van twee of meer blokken, en tik nog eens om die weg te halen.',
    fr: 'Touchez un groupe de deux blocs ou plus, puis encore pour l’enlever.',
    de: 'Tippe eine Gruppe aus zwei oder mehr Blöcken an und noch einmal, um sie zu entfernen.'
  },
  rule1: {
    en: 'Take away groups of blocks with the same colour that touch each other.',
    nl: 'Haal groepen blokken van dezelfde kleur weg die elkaar raken.',
    fr: 'Enlevez les groupes de blocs de même couleur qui se touchent.',
    de: 'Entferne Gruppen von Blöcken gleicher Farbe, die sich berühren.'
  },
  rule2: { en: 'A block on its own cannot go.', nl: 'Een blok alleen kan niet weg.', fr: 'Un bloc seul ne peut pas partir.', de: 'Ein einzelner Block kann nicht weg.' },
  rule3: {
    en: 'The blocks above fall down, and an empty column closes up.',
    nl: 'De blokken erboven vallen naar beneden, en een lege kolom schuift dicht.',
    fr: 'Les blocs du dessus tombent, et une colonne vide se referme.',
    de: 'Die Blöcke darüber fallen herunter, und eine leere Spalte schließt sich.'
  },
  rule4: { en: 'You win when the board is empty.', nl: 'Je wint als het bord leeg is.', fr: 'Vous gagnez quand la grille est vide.', de: 'Du gewinnst, wenn das Feld leer ist.' },
  touchRule: {
    en: 'A big group gives far more points than two small ones: a group of 5 gives 9 points, a group of 10 gives 64.',
    nl: 'Een grote groep geeft veel meer punten dan twee kleine: een groep van 5 geeft 9 punten, een groep van 10 geeft er 64.',
    fr: 'Un grand groupe rapporte bien plus que deux petits : 9 points pour 5 blocs, 64 pour 10.',
    de: 'Eine große Gruppe bringt viel mehr Punkte als zwei kleine: 5 Blöcke geben 9 Punkte, 10 Blöcke geben 64.'
  },
  hintRule: {
    en: 'Every board can be cleared, except perhaps in Points. A hint shows a group to take away. If it finds no way to clear the board any more, it takes you back to the last board where it does.',
    nl: 'Elk bord kan leeg, behalve misschien bij Punten. Een hint toont een groep om weg te halen. Vindt hij geen weg meer naar een leeg bord, dan brengt hij je terug naar het laatste bord waar dat wel kan.',
    fr: 'Chaque grille peut être vidée, sauf peut-être en mode Points. Un indice montre un groupe à enlever. S’il ne trouve plus de solution, il vous ramène à la dernière grille où c’est possible.',
    de: 'Jedes Feld lässt sich räumen, außer vielleicht bei „Punkte“. Ein Tipp zeigt eine Gruppe zum Entfernen. Findet er keinen Weg mehr, bringt er dich zum letzten Feld zurück, auf dem es noch geht.'
  },
  aboutMedium: { en: 'the usual size', nl: 'de gewone maat', fr: 'la taille habituelle', de: 'die übliche Größe' },
  aboutHard: { en: 'one more colour', nl: 'een kleur meer', fr: 'une couleur de plus', de: 'eine Farbe mehr' },
  aboutExpert: { en: 'a big board', nl: 'een groot bord', fr: 'une grande grille', de: 'ein großes Feld' },
  points: { en: 'Points', nl: 'Punten', fr: 'Points', de: 'Punkte' },
  aboutPoints: { en: 'Play for the highest score', nl: 'Speel voor de hoogste score', fr: 'Visez le meilleur score', de: 'Spiele um die meisten Punkte' },
  rulePoints: {
    en: 'In Points the game is over when no group is left, and only your score counts. Not every board can be cleared.',
    nl: 'Bij Punten stopt het spel als er geen groep meer over is, en telt alleen je score. Niet elk bord kan leeg.',
    fr: 'En mode Points, la partie finit quand il n’y a plus de groupe, et seul le score compte. Certaines grilles ne peuvent pas être vidées.',
    de: 'Bei „Punkte“ endet das Spiel, wenn keine Gruppe mehr da ist, und nur die Punkte zählen. Nicht jedes Feld lässt sich räumen.'
  },
  colours: { en: 'Many colours', nl: 'Veel kleuren', fr: 'Beaucoup de couleurs', de: 'Viele Farben' },
  aboutColours: { en: 'Five colours, small groups', nl: 'Vijf kleuren, kleine groepen', fr: 'Cinq couleurs, petits groupes', de: 'Fünf Farben, kleine Gruppen' },
  stuckAbout: {
    en: 'There are only single blocks left. Take a move back, or ask for a hint: it goes back to a board that can still be cleared.',
    nl: 'Er zijn alleen losse blokken over. Neem een zet terug, of vraag een hint: die gaat terug naar een bord dat nog leeg kan.',
    fr: 'Il ne reste que des blocs seuls. Annulez un coup ou demandez un indice : il revient à une grille encore possible.',
    de: 'Es sind nur einzelne Blöcke übrig. Nimm einen Zug zurück oder hol dir einen Tipp: Er geht zu einem Feld zurück, das noch lösbar ist.'
  }
};
