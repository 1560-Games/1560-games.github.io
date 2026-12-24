/*
  Pegs, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js. A word that is in both comes from here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Pegs', nl: 'Solitaire', fr: 'Solitaire', de: 'Solitär' },
  aboutClassic: { en: 'Jump until one peg is left', nl: 'Spring tot er één pin over is', fr: 'Sautez jusqu’au dernier pion', de: 'Springe, bis ein Stift übrig ist' },
  legend: {
    en: 'Tap a peg and then the hole it jumps to, or drag it there.',
    nl: 'Tik op een pin en dan op het gat waar hij heen springt, of sleep hem erheen.',
    fr: 'Touchez un pion, puis le trou où il saute, ou faites-le glisser.',
    de: 'Tippe einen Stift an und dann das Loch, in das er springt, oder ziehe ihn dorthin.'
  },
  rule1: {
    en: 'A peg jumps over the peg next to it, into the hole behind that.',
    nl: 'Een pin springt over de pin ernaast, in het gat daarachter.',
    fr: 'Un pion saute par-dessus son voisin, dans le trou juste derrière.',
    de: 'Ein Stift springt über den Stift daneben in das Loch dahinter.'
  },
  rule2: {
    en: 'The peg it jumped over leaves the board.',
    nl: 'De pin waar hij over sprong gaat van het bord.',
    fr: 'Le pion sauté quitte le plateau.',
    de: 'Der übersprungene Stift kommt vom Brett.'
  },
  rule3: {
    en: 'Jumps go left, right, up or down, never diagonally.',
    nl: 'Springen kan naar links, rechts, boven en onder, nooit schuin.',
    fr: 'On saute à gauche, à droite, en haut ou en bas, jamais en diagonale.',
    de: 'Gesprungen wird nach links, rechts, oben oder unten, nie schräg.'
  },
  rule4: {
    en: 'You win when one peg is left. It does not matter where.',
    nl: 'Je wint als er één pin over is. Waar die staat maakt niet uit.',
    fr: 'Vous gagnez quand il reste un seul pion, peu importe où.',
    de: 'Du gewinnst, wenn ein Stift übrig ist. Wo er steht, ist egal.'
  },
  touchRule: {
    en: 'Pegs at the edge are hard to reach later on, so do not leave them behind.',
    nl: 'Pinnen aan de rand zijn later moeilijk te bereiken, dus laat ze niet achter.',
    fr: 'Les pions du bord sont difficiles à atteindre plus tard, ne les oubliez pas.',
    de: 'Stifte am Rand sind später schwer zu erreichen, also lass sie nicht zurück.'
  },
  hintRule: {
    en: 'Every board can be solved. A hint shows the next jump. If it finds no way to one peg any more, it takes you back to the last board where it does.',
    nl: 'Elk bord is op te lossen. Een hint toont de volgende sprong. Vindt hij geen weg meer naar één pin, dan brengt hij je terug naar het laatste bord waar dat wel kan.',
    fr: 'Chaque plateau a une solution. Un indice montre le saut suivant. S’il ne trouve plus de chemin vers un seul pion, il vous ramène au dernier plateau où c’est possible.',
    de: 'Jedes Brett ist lösbar. Ein Tipp zeigt den nächsten Sprung. Findet er keinen Weg mehr zu einem Stift, bringt er dich zum letzten Brett zurück, auf dem es noch geht.'
  },
  pickLevelNewPuzzle: { en: 'Pick a board.', nl: 'Kies een bord.', fr: 'Choisissez un plateau.', de: 'Wähle ein Brett.' },
  aboutEasy: { en: 'a small board', nl: 'een klein bord', fr: 'un petit plateau', de: 'ein kleines Brett' },
  aboutMedium: { en: 'the usual size', nl: 'de gewone maat', fr: 'la taille habituelle', de: 'die übliche Größe' },
  aboutHard: { en: 'more pegs', nl: 'meer pinnen', fr: 'plus de pions', de: 'mehr Stifte' },
  aboutExpert: { en: 'think far ahead', nl: 'denk ver vooruit', fr: 'réfléchissez loin à l’avance', de: 'denk weit voraus' },
  surprise: { en: 'Surprise boards', nl: 'Verrassingsborden', fr: 'Plateaux surprise', de: 'Überraschung' },
  aboutSurprise: { en: 'A new shape every time', nl: 'Elke keer een nieuwe vorm', fr: 'Une nouvelle forme à chaque fois', de: 'Jedes Mal eine neue Form' },
  figures: { en: 'Figures', nl: 'Figuren', fr: 'Figures', de: 'Figuren' },
  aboutFigures: { en: 'Fewer pegs, in a shape', nl: 'Minder pinnen, in een vorm', fr: 'Moins de pions, en forme de dessin', de: 'Weniger Stifte, als Figur' },
  pegs: { en: ['{n} peg', '{n} pegs'], nl: ['{n} pin', '{n} pinnen'], fr: ['{n} pion', '{n} pions'], de: ['{n} Stift', '{n} Stifte'] },
  pegsLeft: { en: 'Pegs: {n}', nl: 'Pinnen: {n}', fr: 'Pions : {n}', de: 'Stifte: {n}' },
  stuckAbout: {
    en: 'No peg can jump any more. Take a move back, or ask for a hint: it goes back to a board that can still be solved.',
    nl: 'Geen enkele pin kan nog springen. Neem een zet terug, of vraag een hint: die gaat terug naar een bord dat nog op te lossen is.',
    fr: 'Aucun pion ne peut plus sauter. Annulez un coup ou demandez un indice : il revient à un plateau encore possible.',
    de: 'Kein Stift kann mehr springen. Nimm einen Zug zurück oder hol dir einen Tipp: Er geht zu einem Brett zurück, das noch lösbar ist.'
  },
  cross: { en: 'Cross', nl: 'Kruis', fr: 'Croix', de: 'Kreuz' },
  plus: { en: 'Plus', nl: 'Plus', fr: 'Plus', de: 'Plus' },
  fireplace: { en: 'Fireplace', nl: 'Open haard', fr: 'Cheminée', de: 'Kamin' },
  pyramid: { en: 'Pyramid', nl: 'Piramide', fr: 'Pyramide', de: 'Pyramide' },
  arrow: { en: 'Arrow', nl: 'Pijl', fr: 'Flèche', de: 'Pfeil' },
  diamond: { en: 'Diamond', nl: 'Ruit', fr: 'Losange', de: 'Raute' }
};
