/*
  Magnets, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Magnets', nl: 'Magneten', fr: 'Aimants', de: 'Magnete' },
  aboutClassic: { en: 'Equal poles never touch', nl: 'Gelijke polen raken elkaar nooit', fr: 'Les pôles identiques ne se touchent pas', de: 'Gleiche Pole berühren sich nie' },
  legend: {
    en: 'Tap: plus, minus, empty. Hold: no magnet, or a question mark.',
    nl: 'Tik: plus, min, leeg. Ingedrukt houden: geen magneet, of vraagteken.',
    fr: 'Toucher : plus, moins, vide. Appui long : pas d’aimant, ou point d’interrogation.',
    de: 'Tippen: plus, minus, leer. Halten: kein Magnet, oder Fragezeichen.'
  },
  rule1: {
    en: 'Every domino is a magnet, with a plus and a minus, or it is no magnet at all.',
    nl: 'Elke dominosteen is een magneet, met een plus en een min, of helemaal geen magneet.',
    fr: 'Chaque domino est un aimant, avec un plus et un moins, ou n’en est pas un du tout.',
    de: 'Jeder Dominostein ist ein Magnet mit Plus und Minus, oder er ist gar kein Magnet.'
  },
  rule2: {
    en: 'Two pluses never touch at a side, and two minuses neither.',
    nl: 'Twee plussen raken elkaar nooit met een zijde, en twee minnen ook niet.',
    fr: 'Deux plus ne se touchent jamais par un côté, et deux moins non plus.',
    de: 'Zwei Plus berühren sich nie an einer Seite, zwei Minus auch nicht.'
  },
  rule3: {
    en: 'The numbers at the top and left say how many pluses are in that column or row. At the bottom and right they count the minuses.',
    nl: 'De getallen boven en links zeggen hoeveel plussen er in die kolom of rij staan. Onder en rechts tellen ze de minnen.',
    fr: 'Les nombres en haut et à gauche donnent le nombre de plus dans la colonne ou la ligne. En bas et à droite, ils comptent les moins.',
    de: 'Die Zahlen oben und links sagen, wie viele Plus in der Spalte oder Zeile stehen. Unten und rechts zählen sie die Minus.'
  },
  touchRule: {
    en: 'A question mark means: this is a magnet, but you do not know which way round yet. Tap a number to mark it as ready. A number that is right gets a line through it by itself.',
    nl: 'Een vraagteken betekent: dit is een magneet, maar je weet nog niet hoe hij ligt. Tik op een getal om het als klaar te markeren. Een cijfer dat klopt, wordt vanzelf doorstreept.',
    fr: 'Un point d’interrogation signifie : c’est un aimant, mais vous ne savez pas encore dans quel sens. Touchez un nombre pour le marquer comme fini. Un nombre respecté est barré tout seul.',
    de: 'Ein Fragezeichen heißt: Das ist ein Magnet, aber du weißt noch nicht, wie herum. Tippe auf eine Zahl, um sie als fertig zu markieren. Eine Zahl, die stimmt, wird von selbst durchgestrichen.'
  },
  fewer: { en: 'Fewer numbers', nl: 'Minder getallen', fr: 'Moins de nombres', de: 'Weniger Zahlen' },
  aboutFewer: { en: 'Some of the numbers are missing', nl: 'Een deel van de getallen ontbreekt', fr: 'Une partie des nombres manque', de: 'Ein Teil der Zahlen fehlt' },
  ruleFewer: {
    en: 'A missing number can be anything, also zero.',
    nl: 'Een getal dat ontbreekt kan alles zijn, ook nul.',
    fr: 'Un nombre absent peut être n’importe lequel, même zéro.',
    de: 'Eine fehlende Zahl kann alles sein, auch null.'
  }
};
