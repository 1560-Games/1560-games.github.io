/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  age-texts.js: the words of the age picker, in four languages. Every game with levels by age uses them.
  This file is the same in every such game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  age: { en: 'Age', nl: 'Leeftijd', fr: 'Âge', de: 'Alter' },
  ageInfo: {
    en: 'Sets how hard it is. Pick any age you like.',
    nl: 'Bepaalt hoe moeilijk het is. Kies gerust een andere leeftijd.',
    fr: 'Règle la difficulté. Choisissez l’âge que vous voulez.',
    de: 'Bestimmt, wie schwer es ist. Du darfst jedes Alter wählen.'
  },
  // The names of the levels, for example on the statistics page
  age8: { en: '8–9 years', nl: '8–9 jaar', fr: '8–9 ans', de: '8–9 Jahre' },
  age10: { en: '10–11 years', nl: '10–11 jaar', fr: '10–11 ans', de: '10–11 Jahre' },
  age12: { en: '12–13 years', nl: '12–13 jaar', fr: '12–13 ans', de: '12–13 Jahre' },
  age14: { en: '14–15 years', nl: '14–15 jaar', fr: '14–15 ans', de: '14–15 Jahre' },
  age16: { en: '16+ years', nl: '16+ jaar', fr: '16 ans et plus', de: 'ab 16 Jahren' }
});
