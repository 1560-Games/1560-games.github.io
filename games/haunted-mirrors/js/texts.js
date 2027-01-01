/*
  Haunted mirrors, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Haunted mirrors', nl: 'Spookspiegels', fr: 'Miroirs hantés', de: 'Spukspiegel' },
  aboutClassic: {
    en: 'Who hides between the mirrors?',
    nl: 'Wie zit er tussen de spiegels?',
    fr: 'Qui se cache entre les miroirs ?',
    de: 'Wer steckt zwischen den Spiegeln?'
  },
  legend: {
    en: 'Tap a square and then a monster.',
    nl: 'Tik op een vakje en dan op een monster.',
    fr: 'Touchez une case, puis un monstre.',
    de: 'Tippe auf ein Feld und dann auf ein Monster.'
  },
  rule1: {
    en: 'Put a ghost, a vampire or a zombie in every empty square. Above the board you see how many there are of each.',
    nl: 'Zet in elk leeg vakje een spook, een vampier of een zombie. Boven het bord zie je hoeveel er van elk zijn.',
    fr: 'Placez un fantôme, un vampire ou un zombie dans chaque case vide. Leur nombre est indiqué au-dessus de la grille.',
    de: 'Setze in jedes leere Feld einen Geist, einen Vampir oder einen Zombie. Über dem Spielfeld steht, wie viele es von jedem gibt.'
  },
  rule2: {
    en: 'A number at the edge says how many monsters you see from there. Your view goes straight on, and turns at every mirror.',
    nl: 'Een getal aan de rand zegt hoeveel monsters je van daar ziet. Je kijkt rechtdoor en draait mee bij elke spiegel.',
    fr: 'Un nombre au bord indique combien de monstres on voit de là. Le regard va tout droit et tourne à chaque miroir.',
    de: 'Eine Zahl am Rand sagt, wie viele Monster man von dort sieht. Der Blick geht geradeaus und biegt an jedem Spiegel ab.'
  },
  rule3: {
    en: 'A vampire is only seen directly, before the first mirror. A ghost is only seen in a mirror, so after at least one. A zombie is always seen.',
    nl: 'Een vampier zie je alleen rechtstreeks, vóór de eerste spiegel. Een spook zie je alleen via een spiegel, dus na minstens één. Een zombie zie je altijd.',
    fr: 'On voit un vampire seulement directement, avant le premier miroir. Un fantôme se voit seulement dans un miroir, donc après au moins un. Un zombie se voit toujours.',
    de: 'Einen Vampir sieht man nur direkt, vor dem ersten Spiegel. Einen Geist sieht man nur im Spiegel, also nach mindestens einem. Einen Zombie sieht man immer.'
  },
  touchRule: {
    en: 'Tap Notes to keep several monsters in one square, as a reminder. Tap a number at the edge to mark it as ready. A number that is right gets a line through it by itself.',
    nl: 'Tik op Notities om meer monsters in één vakje te onthouden. Tik op een getal aan de rand om het als klaar te markeren. Een cijfer dat klopt, wordt vanzelf doorstreept.',
    fr: 'Touchez Notes pour garder plusieurs monstres possibles dans une case. Touchez un nombre au bord pour le marquer comme fini. Un chiffre respecté est barré tout seul.',
    de: 'Tippe auf Notizen, um dir mehrere Monster in einem Feld zu merken. Tippe auf eine Zahl am Rand, um sie als fertig zu markieren. Eine Zahl, die stimmt, wird von selbst durchgestrichen.'
  },
  ghost: { en: 'Ghost', nl: 'Spook', fr: 'Fantôme', de: 'Geist' },
  vampire: { en: 'Vampire', nl: 'Vampier', fr: 'Vampire', de: 'Vampir' },
  zombie: { en: 'Zombie', nl: 'Zombie', fr: 'Zombie', de: 'Zombie' }
};
