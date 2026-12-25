/*
  Rolling cube, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Rolling cube', nl: 'Rollende kubus', fr: 'Cube roulant', de: 'Rollwürfel' },
  aboutClassic: { en: 'Pick up all the paint', nl: 'Raap alle verf op', fr: 'Ramassez toute la peinture', de: 'Sammle die ganze Farbe auf' },
  legend: {
    en: 'Swipe to roll, or tap where to go.',
    nl: 'Veeg om te rollen, of tik waar je heen wilt.',
    fr: 'Balayez pour rouler, ou touchez la destination.',
    de: 'Wische zum Rollen, oder tippe, wohin du willst.'
  },
  rule1: {
    en: 'Roll the cube over the board. You win when all its sides are painted.',
    nl: 'Rol de kubus over het bord. Je wint als al zijn kanten geverfd zijn.',
    fr: 'Faites rouler le cube sur le plateau. Vous gagnez quand toutes ses faces sont peintes.',
    de: 'Rolle den Würfel über das Brett. Du gewinnst, wenn alle seine Seiten bemalt sind.'
  },
  rule2: {
    en: 'When a bare side lands on a painted square, it picks up the paint.',
    nl: 'Komt een kale kant op een geverfd vakje, dan neemt hij de verf mee.',
    fr: 'Quand une face nue se pose sur une case peinte, elle prend la peinture.',
    de: 'Landet eine leere Seite auf einem bemalten Feld, nimmt sie die Farbe mit.'
  },
  rule3: {
    en: 'When a painted side lands on a bare square, the paint goes back to the board.',
    nl: 'Komt een geverfde kant op een kaal vakje, dan gaat de verf terug naar het bord.',
    fr: 'Quand une face peinte se pose sur une case nue, la peinture retourne sur le plateau.',
    de: 'Landet eine bemalte Seite auf einem leeren Feld, geht die Farbe zurück auf das Brett.'
  },
  touchRule: {
    en: 'Paint on paint changes nothing. So think about which side will be at the bottom.',
    nl: 'Verf op verf verandert niets. Denk dus na over welke kant onderaan komt.',
    fr: 'Peinture sur peinture : rien ne change. Pensez donc à la face qui sera en dessous.',
    de: 'Farbe auf Farbe ändert nichts. Überlege also, welche Seite unten landet.'
  },
  hintRule: {
    en: 'Every board can be solved, and there is no limit to the number of moves. A hint finds a way from where you are now, though not always the shortest.',
    nl: 'Elk bord is op te lossen en je mag zoveel zetten doen als je wilt. Een hint vindt een weg vanaf waar je nu bent, maar niet altijd de kortste.',
    fr: 'Chaque plateau a une solution et le nombre de coups est illimité. Un indice trouve un chemin à partir de votre position, mais pas toujours le plus court.',
    de: 'Jedes Brett ist lösbar, und die Zahl der Züge ist nicht begrenzt. Ein Tipp findet einen Weg von deiner jetzigen Stellung aus, aber nicht immer den kürzesten.'
  },
  hintStep: {
    en: 'Roll to the ring. Tap again to do it.',
    nl: 'Rol naar de ring. Tik nog eens om het te doen.',
    fr: 'Roulez vers le cadre. Touchez encore pour le faire.',
    de: 'Rolle zum Rahmen. Tippe noch einmal, um es zu tun.'
  },
  pickLevelNewPuzzle: { en: 'Pick a board.', nl: 'Kies een bord.', fr: 'Choisissez un plateau.', de: 'Wähle ein Brett.' },
  triangles: { en: '{n} triangles', nl: '{n} driehoeken', fr: '{n} triangles', de: '{n} Dreiecke' },
  four: { en: 'Four faces', nl: 'Vier vlakken', fr: 'Quatre faces', de: 'Vier Flächen' },
  aboutFour: { en: 'A pyramid on triangles', nl: 'Een piramide op driehoeken', fr: 'Une pyramide sur des triangles', de: 'Eine Pyramide auf Dreiecken' },
  eight: { en: 'Eight faces', nl: 'Acht vlakken', fr: 'Huit faces', de: 'Acht Flächen' },
  aboutEight: { en: 'A diamond on triangles', nl: 'Een diamant op driehoeken', fr: 'Un diamant sur des triangles', de: 'Ein Diamant auf Dreiecken' },
  twenty: { en: 'Twenty faces', nl: 'Twintig vlakken', fr: 'Vingt faces', de: 'Zwanzig Flächen' },
  aboutTwenty: {
    en: 'Almost a ball, and a lot of paint',
    nl: 'Bijna een bal, en veel verf',
    fr: 'Presque une boule, et beaucoup de peinture',
    de: 'Fast eine Kugel, und viel Farbe'
  }
};
