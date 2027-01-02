/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  calculator-texts.js: the words of the calculator, in four languages. Load it after the game's own texts.js.
  The games load this file from games/shared/, so a change here works in all of them.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  calculator: { en: 'Calculator', nl: 'Rekenmachine', fr: 'Calculatrice', de: 'Taschenrechner' },
  calculatorRule: {
    en: 'You can open a calculator with the button at the top.',
    nl: 'Met de knop bovenaan open je een rekenmachine.',
    fr: 'Le bouton en haut ouvre une calculatrice.',
    de: 'Mit dem Knopf oben öffnest du einen Taschenrechner.'
  },
  calculatorUse: { en: 'Use as answer', nl: 'Gebruik als antwoord', fr: 'Utiliser comme réponse', de: 'Als Antwort nehmen' },
  calculatorUnfinished: { en: 'This sum is not finished', nl: 'Deze som is nog niet af', fr: 'Ce calcul n’est pas terminé', de: 'Die Rechnung ist noch nicht fertig' },
  calculatorImpossible: { en: 'This has no answer', nl: 'Dit heeft geen uitkomst', fr: 'Ce calcul n’a pas de résultat', de: 'Das hat kein Ergebnis' },
  angleUnit: { en: 'Unit for angles', nl: 'Eenheid voor hoeken', fr: 'Unité des angles', de: 'Einheit für Winkel' },
  inDegrees: { en: 'Degrees', nl: 'Graden', fr: 'Degrés', de: 'Grad' },
  inRadians: { en: 'Radians', nl: 'Radialen', fr: 'Radians', de: 'Bogenmaß' },

  // For screen readers: the keys that show only a sign
  keyInverse: { en: 'Inverse functions', nl: 'Omgekeerde functies', fr: 'Fonctions réciproques', de: 'Umkehrfunktionen' },
  keyClear: { en: 'Clear everything', nl: 'Alles wissen', fr: 'Tout effacer', de: 'Alles löschen' },
  keyErase: { en: 'Erase', nl: 'Wissen', fr: 'Effacer', de: 'Löschen' },
  keyRoot: { en: 'Square root', nl: 'Vierkantswortel', fr: 'Racine carrée', de: 'Quadratwurzel' },
  keyCubeRoot: { en: 'Cube root', nl: 'Derdemachtswortel', fr: 'Racine cubique', de: 'Kubikwurzel' },
  keySquare: { en: 'Squared', nl: 'Kwadraat', fr: 'Au carré', de: 'Quadrat' },
  keyPower: { en: 'To the power of', nl: 'Tot de macht', fr: 'Puissance', de: 'Hoch' },
  keyExponent: { en: 'Times ten to the power of', nl: 'Maal tien tot de macht', fr: 'Fois dix puissance', de: 'Mal zehn hoch' },
  keyAnswer: { en: 'Last result', nl: 'Vorige uitkomst', fr: 'Dernier résultat', de: 'Letztes Ergebnis' },
  keyPlus: { en: 'Plus', nl: 'Plus', fr: 'Plus', de: 'Plus' },
  keyMinus: { en: 'Minus', nl: 'Min', fr: 'Moins', de: 'Minus' },
  keyTimes: { en: 'Times', nl: 'Maal', fr: 'Fois', de: 'Mal' },
  keyDivide: { en: 'Divided by', nl: 'Gedeeld door', fr: 'Divisé par', de: 'Geteilt durch' },
  keyEquals: { en: 'Equals', nl: 'Is gelijk aan', fr: 'Égale', de: 'Ist gleich' }
});
