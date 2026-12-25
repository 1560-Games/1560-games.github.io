/*
  Slant, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Slant', nl: 'Schuine strepen', fr: 'Diagonales', de: 'Schrägstriche' },
  aboutClassic: {
    en: 'A slanted line in every square, but no rings',
    nl: 'Een schuine streep in elk vakje, maar geen ringen',
    fr: 'Une diagonale dans chaque case, mais pas de boucle',
    de: 'Ein Schrägstrich in jedem Feld, aber kein Ring'
  },
  legend: {
    en: 'Tap: one way, the other way, empty.',
    nl: 'Tik: de ene kant op, de andere kant op, leeg.',
    fr: 'Touchez : un sens, l’autre sens, vide.',
    de: 'Tippe: in eine Richtung, in die andere, leer.'
  },
  rule1: {
    en: 'Draw a slanted line in every square, from corner to corner.',
    nl: 'Trek in elk vakje een schuine streep van hoek naar hoek.',
    fr: 'Tracez une diagonale dans chaque case, d’un coin à l’autre.',
    de: 'Ziehe in jedem Feld einen Schrägstrich von Ecke zu Ecke.'
  },
  rule2: {
    en: 'A number says how many lines meet at that point.',
    nl: 'Een getal zegt hoeveel strepen op dat punt samenkomen.',
    fr: 'Un nombre indique combien de diagonales se rejoignent en ce point.',
    de: 'Eine Zahl sagt, wie viele Striche sich an diesem Punkt treffen.'
  },
  rule3: {
    en: 'The lines never form a closed ring.',
    nl: 'De strepen vormen nooit een gesloten ring.',
    fr: 'Les diagonales ne forment jamais une boucle fermée.',
    de: 'Die Striche bilden nie einen geschlossenen Ring.'
  },
  touchRule: {
    en: 'Hold a square to start with the other direction. A number that cannot be right turns red, and so does a ring.',
    nl: 'Hou een vakje ingedrukt om met de andere richting te beginnen. Een getal dat niet kan kloppen wordt rood, en een ring ook.',
    fr: 'Appui long : commencer par l’autre sens. Un nombre impossible devient rouge, une boucle aussi.',
    de: 'Halte ein Feld gedrückt, um mit der anderen Richtung zu beginnen. Eine Zahl, die nicht stimmen kann, wird rot, ein Ring auch.'
  }
};
