/*
  Tents, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Tents', nl: 'Tenten', fr: 'Tentes', de: 'Zelte' },
  aboutClassic: { en: 'A tent next to every tree', nl: 'Een tent naast elke boom', fr: 'Une tente près de chaque arbre', de: 'Ein Zelt neben jedem Baum' },
  legend: {
    en: 'Tap for a tent, tap again for grass. Drag for more grass.',
    nl: 'Tik voor een tent, tik nog eens voor gras. Sleep voor meer gras.',
    fr: 'Touchez pour une tente, encore pour de l’herbe. Glissez pour plus d’herbe.',
    de: 'Tippe für ein Zelt, noch einmal für Gras. Ziehe für mehr Gras.'
  },
  rule1: {
    en: 'Every tree gets its own tent, right next to it: left, right, above or below.',
    nl: 'Elke boom krijgt een eigen tent, vlak ernaast: links, rechts, boven of onder.',
    fr: 'Chaque arbre a sa propre tente, juste à côté : à gauche, à droite, au-dessus ou en dessous.',
    de: 'Jeder Baum bekommt sein eigenes Zelt, direkt daneben: links, rechts, oben oder unten.'
  },
  rule2: {
    en: 'Tents never touch each other, not even at a corner.',
    nl: 'Tenten raken elkaar nooit, ook niet met een hoek.',
    fr: 'Les tentes ne se touchent jamais, même par un coin.',
    de: 'Zelte berühren sich nie, auch nicht an einer Ecke.'
  },
  rule3: {
    en: 'The numbers at the edge say how many tents stand in that row or column. A number gets a line through it when it has all its tents.',
    nl: 'De cijfers aan de rand zeggen hoeveel tenten er in die rij of kolom staan. Een cijfer wordt doorstreept als al zijn tenten er staan.',
    fr: 'Les chiffres au bord disent combien de tentes il y a dans cette ligne ou colonne. Un chiffre est barré quand toutes ses tentes sont là.',
    de: 'Die Zahlen am Rand sagen, wie viele Zelte in dieser Zeile oder Spalte stehen. Eine Zahl wird durchgestrichen, wenn alle ihre Zelte stehen.'
  },
  touchRule: {
    en: 'Grass means: no tent here. Tap a third time to clear a square.',
    nl: 'Gras betekent: hier staat geen tent. Tik een derde keer om een vakje leeg te maken.',
    fr: 'L’herbe veut dire : pas de tente ici. Touchez une troisième fois pour vider la case.',
    de: 'Gras heißt: Hier steht kein Zelt. Tippe ein drittes Mal, um das Feld zu leeren.'
  }
};
