/*
  Signpost, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Signpost', nl: 'Wegwijzers', fr: 'Jeu de piste', de: 'Wegweiser' },
  aboutClassic: { en: 'One route past every square', nl: 'Eén route langs elk vakje', fr: 'Une seule route par toutes les cases', de: 'Ein Weg über alle Felder' },
  legend: {
    en: 'Drag from a square to the next one, or tap them one after the other.',
    nl: 'Sleep van een vakje naar het volgende, of tik ze na elkaar aan.',
    fr: 'Glissez d’une case à la suivante, ou touchez-les l’une après l’autre.',
    de: 'Ziehe von einem Feld zum nächsten, oder tippe sie nacheinander an.'
  },
  rule1: {
    en: 'Make one route past all squares, from 1 to the star.',
    nl: 'Maak één route langs alle vakjes, van 1 tot de ster.',
    fr: 'Tracez une seule route par toutes les cases, du 1 jusqu’à l’étoile.',
    de: 'Finde einen Weg über alle Felder, von der 1 bis zum Stern.'
  },
  rule2: {
    en: 'The next square lies in the direction of the arrow. It can be any distance away.',
    nl: 'Het volgende vakje ligt in de richting van de pijl. Hoe ver, dat maakt niet uit.',
    fr: 'La case suivante est dans la direction de la flèche, à n’importe quelle distance.',
    de: 'Das nächste Feld liegt in Pfeilrichtung, egal wie weit weg.'
  },
  rule3: {
    en: 'The numbers that are given stand at the right place in the route.',
    nl: 'De cijfers die er al staan, geven hun plaats in de route aan.',
    fr: 'Les nombres donnés indiquent leur place sur la route.',
    de: 'Die Zahlen, die schon dastehen, nennen ihren Platz auf dem Weg.'
  },
  rule4: {
    en: 'A dot means that no other square leads here yet. A piece of route without a number gets a letter and a colour.',
    nl: 'Een stip betekent dat er nog geen ander vakje naartoe leidt. Een stuk route zonder nummer krijgt een letter en een kleur.',
    fr: 'Un point signifie qu’aucune case ne mène encore ici. Un bout de route sans nombre reçoit une lettre et une couleur.',
    de: 'Ein Punkt bedeutet, dass noch kein Feld hierher führt. Ein Stück Weg ohne Zahl bekommt einen Buchstaben und eine Farbe.'
  },
  touchRule: {
    en: 'Drag a square off the board to undo its links. Hold a square a moment and then drag, to choose the square that comes before it.',
    nl: 'Sleep een vakje van het bord om het los te maken. Hou een vakje even vast en sleep dan, om het vakje te kiezen dat ervoor komt.',
    fr: 'Faites glisser une case hors de la grille pour défaire ses liens. Appuyez un instant puis glissez, pour choisir la case qui la précède.',
    de: 'Ziehe ein Feld vom Spielfeld, um es zu lösen. Halte ein Feld kurz gedrückt und ziehe dann, um das Feld davor zu wählen.'
  },
  freeStart: { en: 'Free start', nl: 'Vrije start', fr: 'Départ libre', de: 'Freier Start' },
  aboutFreeStart: { en: '1 and the star can be on any square', nl: '1 en de ster staan op een willekeurig vakje', fr: 'Le 1 et l’étoile sont n’importe où', de: 'Die 1 und der Stern liegen irgendwo' }
};
