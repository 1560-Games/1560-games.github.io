/*
  Pearl loop, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only this puzzle uses, in four languages. The words that all logic puzzles share are
  in logic-texts.js, and the ones of all games in language.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Pearl loop', nl: 'Parelsnoer', fr: 'Boucle de perles', de: 'Perlenschleife' },
  aboutClassic: {
    en: 'One loop through all the pearls',
    nl: 'Eén lus door alle parels',
    fr: 'Une seule boucle par toutes les perles',
    de: 'Eine Schleife durch alle Perlen'
  },
  legend: {
    en: 'Drag to draw. Tap an edge: a line. Hold it: a cross.',
    nl: 'Sleep om te tekenen. Tik op een rand: lijn. Ingedrukt houden: kruisje.',
    fr: 'Glissez pour tracer. Bord touché : un trait. Appui long : une croix.',
    de: 'Ziehe, um zu zeichnen. Rand antippen: Linie. Halten: Kreuz.'
  },
  rule1: {
    en: 'Draw one closed loop through all the pearls. It never crosses or touches itself, and some squares may stay empty.',
    nl: 'Teken één gesloten lus door alle parels. Ze kruist of raakt zichzelf nergens, en er mogen vakjes leeg blijven.',
    fr: 'Tracez une seule boucle fermée par toutes les perles. Elle ne se croise ni ne se touche, et des cases peuvent rester vides.',
    de: 'Zeichne eine geschlossene Schleife durch alle Perlen. Sie kreuzt oder berührt sich nie, und Felder dürfen leer bleiben.'
  },
  rule2: {
    en: 'At a dark pearl the loop turns, and it goes straight on in the squares just before and after.',
    nl: 'Bij een donkere parel maakt de lus een bocht, en in de vakjes net ervoor en erna gaat ze rechtdoor.',
    fr: 'Sur une perle sombre, la boucle tourne, et elle va tout droit dans les cases juste avant et après.',
    de: 'Bei einer dunklen Perle biegt die Schleife ab, und in den Feldern direkt davor und danach geht sie geradeaus.'
  },
  rule3: {
    en: 'At a light pearl the loop goes straight on, and it turns in at least one of the squares just before and after.',
    nl: 'Bij een lichte parel gaat de lus rechtdoor, en ze maakt een bocht in minstens één van de vakjes net ervoor en erna.',
    fr: 'Sur une perle claire, la boucle va tout droit, et elle tourne dans au moins une des cases juste avant et après.',
    de: 'Bei einer hellen Perle geht die Schleife geradeaus, und sie biegt in mindestens einem der Felder direkt davor und danach ab.'
  },
  touchRule: {
    en: 'Drag over a line again to take it away. A cross means: the loop does not go here.',
    nl: 'Sleep nog eens over een lijn om ze weg te halen. Een kruisje betekent: hier loopt de lus niet.',
    fr: 'Repassez sur un trait pour l’effacer. Une croix signifie : la boucle ne passe pas ici.',
    de: 'Ziehe noch einmal über eine Linie, um sie zu löschen. Ein Kreuz heißt: Hier geht die Schleife nicht durch.'
  }
};
