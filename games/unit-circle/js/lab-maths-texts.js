/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  lab-maths-texts.js: the words that the maths games for school share, in four languages. The physics games for
  school have their own rules, in lab-texts.js. This file is the same in every maths game. Change it only in
  games/shared/, and then run "node shared/check-texts.js --copy". Load it after lab-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  ruleMathsLevels: {
    en: 'Easy, Medium and Hard follow what you learn at school between 16 and 18. Expert goes further.',
    nl: 'Makkelijk, Gemiddeld en Moeilijk volgen wat je in de derde graad leert. Expert gaat verder.',
    fr: 'Facile, Moyen et Difficile suivent le programme scolaire de 16 à 18 ans. Expert va plus loin.',
    de: 'Leicht, Mittel und Schwer folgen dem Schulstoff von 16 bis 18 Jahren. Experte geht weiter.'
  },
  ruleMathsPaper: {
    en: 'Paper is a good idea and a calculator is allowed. Numbers that you type may be rounded: up to 2% off is right.',
    nl: 'Papier is een goed idee en een rekenmachine mag. Getallen die je typt mag je afronden: tot 2% ernaast is juist.',
    fr: 'Prenez du papier ; la calculatrice est permise. Les nombres que vous entrez peuvent être arrondis : un écart de 2 % est accepté.',
    de: 'Papier ist eine gute Idee, ein Taschenrechner ist erlaubt. Getippte Zahlen darfst du runden: Bis zu 2 % Abweichung gilt als richtig.'
  },
  mixedUp: { en: 'The right numbers, but put the smallest first.', nl: 'De juiste getallen, maar zet het kleinste eerst.', fr: 'Les bons nombres, mais le plus petit d’abord.', de: 'Die richtigen Zahlen, aber die kleinste zuerst.' },
  first: { en: 'first', nl: 'eerste', fr: 'premier', de: 'ersten' },
  second: { en: 'second', nl: 'tweede', fr: 'deuxième', de: 'zweiten' },
  third: { en: 'third', nl: 'derde', fr: 'troisième', de: 'dritten' },
  fourth: { en: 'fourth', nl: 'vierde', fr: 'quatrième', de: 'vierten' },
  area: { en: 'Area', nl: 'Oppervlakte', fr: 'Aire', de: 'Fläche' }
});
