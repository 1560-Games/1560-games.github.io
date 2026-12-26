/*
  Test Tubes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Undo and Easy, are in language.js.
  {n}, {time} and so on are filled in by the game: keep them as they are.
  A pair [..., ...] is the text for one and the text for more.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Test Tubes', nl: 'Reageerbuisjes', fr: 'Éprouvettes', de: 'Reagenzgläser' },

  // The modes. The key is the mode's name in MODES (js/game.js). Daily and Classic are in language.js.
  mystery: { en: 'Mystery', nl: 'Mysterie', fr: 'Mystère', de: 'Geheimnis' },
  aboutClassic: { en: 'One colour in every tube', nl: 'Eén kleur in elk buisje', fr: 'Une seule couleur par tube', de: 'Eine Farbe in jedem Röhrchen' },
  aboutMystery: { en: 'You only see the top colours', nl: 'Je ziet alleen de bovenste kleuren', fr: 'Seules les couleurs du haut sont visibles', de: 'Du siehst nur die obersten Farben' },
  tall: { en: 'Tall tubes', nl: 'Hoge buisjes', fr: 'Grands tubes', de: 'Hohe Röhrchen' },
  spare: { en: 'One spare tube', nl: 'Eén leeg buisje', fr: 'Un seul tube vide', de: 'Ein leeres Röhrchen' },
  aboutTall: { en: 'Five or six layers instead of four', nl: 'Vijf of zes lagen in plaats van vier', fr: 'Cinq ou six couches au lieu de quatre', de: 'Fünf oder sechs Schichten statt vier' },
  aboutSpare: { en: 'You start with one empty tube, not two', nl: 'Je begint met één leeg buisje, niet twee', fr: 'Vous commencez avec un tube vide, pas deux', de: 'Du beginnst mit einem leeren Röhrchen, nicht zwei' },

  // One line about each level
  layersHigh: { en: ['{n} layer', '{n} layers'], nl: ['{n} laag', '{n} lagen'], fr: ['{n} couche', '{n} couches'], de: ['{n} Schicht', '{n} Schichten'] },
  aboutEasy: { en: '{n} colours, hard to go wrong', nl: '{n} kleuren, het gaat bijna vanzelf', fr: '{n} couleurs, presque sans piège', de: '{n} Farben, fast ohne Fallen' },
  aboutMedium: { en: '{n} colours, look a little ahead', nl: '{n} kleuren, kijk een beetje vooruit', fr: '{n} couleurs, anticipez un peu', de: '{n} Farben, denk ein wenig voraus' },
  aboutHard: { en: '{n} colours, save your empty tubes', nl: '{n} kleuren, wees zuinig op lege buisjes', fr: '{n} couleurs, gardez vos tubes vides', de: '{n} Farben, spare dir leere Röhrchen auf' },
  aboutExpert: { en: '{n} colours, plan every pour', nl: '{n} kleuren, plan elke keer gieten', fr: '{n} couleurs, planifiez chaque geste', de: '{n} Farben, plane jedes Umgießen' },

  // While playing
  pours: { en: ['{n} pour', '{n} pours'], nl: ['{n} stap', '{n} stappen'], fr: ['{n} coup', '{n} coups'], de: ['{n} Zug', '{n} Züge'] },
  fewestPours: { en: ['It can be done in {n} pour.', 'It can be done in {n} pours.'], nl: ['Het kan in {n} stap.', 'Het kan in {n} stappen.'], fr: ['C’est possible en {n} coup.', 'C’est possible en {n} coups.'], de: ['Es geht in {n} Zug.', 'Es geht in {n} Zügen.'] },
  fewestReached: { en: 'Fewer pours is not possible!', nl: 'Met minder stappen kan het niet!', fr: 'Impossible de faire mieux !', de: 'Mit weniger Zügen geht es nicht!' },
  tapFrom: { en: 'Tap a tube, then the tube to pour into.', nl: 'Tik op een buisje en dan op het buisje waarin je wilt gieten.', fr: 'Touchez un tube, puis celui dans lequel verser.', de: 'Tippe auf ein Röhrchen und dann auf das, in das du gießen willst.' },
  stuck: { en: 'You cannot pour any more. Take back a few pours.', nl: 'Je kunt niet meer gieten. Neem een paar stappen terug.', fr: 'Plus rien à verser. Annulez quelques coups.', de: 'Du kannst nichts mehr umgießen. Nimm ein paar Züge zurück.' },
  doIt: { en: 'Do it', nl: 'Doe het', fr: 'Appliquer', de: 'Ausführen' },

  // Hints
  hintFull: { en: 'This pour fills a tube with one colour.', nl: 'Zo wordt een buisje vol met één kleur.', fr: 'Ce tube sera plein d’une seule couleur.', de: 'So wird ein Röhrchen mit einer Farbe voll.' },
  hintEmpties: { en: 'This pour gives you an empty tube.', nl: 'Zo krijg je een leeg buisje.', fr: 'Vous obtenez ainsi un tube vide.', de: 'So bekommst du ein leeres Röhrchen.' },
  hintJoin: { en: 'Same colour, so these can go together.', nl: 'Dezelfde kleur, dus die mogen samen.', fr: 'Même couleur : elles vont ensemble.', de: 'Gleiche Farbe, also passt das zusammen.' },
  hintSpace: { en: 'Use the empty tube to reach the colour below.', nl: 'Gebruik het lege buisje om bij de kleur eronder te komen.', fr: 'Utilisez le tube vide pour atteindre la couleur du dessous.', de: 'Nutze das leere Röhrchen, um an die Farbe darunter zu kommen.' },
  hintBack: {
    en: ['I found no solution from here. Take back 1 pour first.', 'I found no solution from here. Take back {n} pours first.'],
    nl: ['Vanaf hier vind ik geen oplossing. Neem eerst 1 stap terug.', 'Vanaf hier vind ik geen oplossing. Neem eerst {n} stappen terug.'],
    fr: ['Je ne trouve pas de solution ici. Annulez d’abord 1 coup.', 'Je ne trouve pas de solution ici. Annulez d’abord {n} coups.'],
    de: ['Von hier finde ich keine Lösung. Nimm zuerst 1 Zug zurück.', 'Von hier finde ich keine Lösung. Nimm zuerst {n} Züge zurück.']
  },

  // For screen readers. A tube is read from the top to the bottom: "Tube 3: red, 2 blue, hidden"
  tube: { en: 'Tube {n}: {content}', nl: 'Buisje {n}: {content}', fr: 'Tube {n} : {content}', de: 'Röhrchen {n}: {content}' },
  hidden: { en: 'hidden', nl: 'verborgen', fr: 'cachée', de: 'verborgen' },
  complete: { en: 'done', nl: 'klaar', fr: 'terminé', de: 'fertig' },
  pourFrom: { en: 'the hint pours from here', nl: 'de hint giet hieruit', fr: 'l’indice verse d’ici', de: 'der Tipp gießt von hier' },
  pourInto: { en: 'the hint pours into this', nl: 'de hint giet hierin', fr: 'l’indice verse dans ce tube', de: 'der Tipp gießt hier hinein' },
  colour0: { en: 'blue', nl: 'blauw', fr: 'bleu', de: 'Blau' },
  colour1: { en: 'yellow', nl: 'geel', fr: 'jaune', de: 'Gelb' },
  colour2: { en: 'red', nl: 'rood', fr: 'rouge', de: 'Rot' },
  colour3: { en: 'green', nl: 'groen', fr: 'vert', de: 'Grün' },
  colour4: { en: 'pink', nl: 'roze', fr: 'rose', de: 'Rosa' },
  colour5: { en: 'white', nl: 'wit', fr: 'blanc', de: 'Weiß' },
  colour6: { en: 'orange', nl: 'oranje', fr: 'orange', de: 'Orange' },
  colour7: { en: 'light blue', nl: 'lichtblauw', fr: 'bleu clair', de: 'Hellblau' },
  colour8: { en: 'brown', nl: 'bruin', fr: 'brun', de: 'Braun' },
  colour9: { en: 'lime', nl: 'limoengroen', fr: 'vert citron', de: 'Hellgrün' },
  colour10: { en: 'magenta', nl: 'magenta', fr: 'magenta', de: 'Magenta' },
  colour11: { en: 'grey', nl: 'grijs', fr: 'gris', de: 'Grau' },

  // Options
  showSigns: { en: 'Show a shape on every colour', nl: 'Een vorm op elke kleur tonen', fr: 'Afficher une forme sur chaque couleur', de: 'Eine Form auf jeder Farbe zeigen' },
  showSignsInfo: { en: 'Helps if some colours look alike to you', nl: 'Handig als je sommige kleuren moeilijk uit elkaar houdt', fr: 'Utile si certaines couleurs se ressemblent pour vous', de: 'Hilft, wenn manche Farben für dich ähnlich aussehen' },
  restartSure: { en: 'Tap again to go back to the start', nl: 'Tik nog eens om opnieuw te beginnen', fr: 'Touchez encore pour recommencer', de: 'Zum Neubeginn noch einmal tippen' },

  // How to play
  mainRule: {
    en: 'Sort the water until every tube is empty or full of one colour.',
    nl: 'Sorteer het water tot elk buisje leeg is of vol zit met één kleur.',
    fr: 'Triez l’eau jusqu’à ce que chaque tube soit vide ou plein d’une seule couleur.',
    de: 'Sortiere das Wasser, bis jedes Röhrchen leer ist oder voll mit einer Farbe.'
  },
  pourRule: {
    en: 'You can pour into an empty tube, or onto the same colour if there is room. Layers of the same colour at the top move together.',
    nl: 'Je mag gieten in een leeg buisje, of op dezelfde kleur als er nog plaats is. Lagen van dezelfde kleur bovenaan gaan samen mee.',
    fr: 'Vous pouvez verser dans un tube vide, ou sur la même couleur s’il reste de la place. Les couches du haut de même couleur partent ensemble.',
    de: 'Du darfst in ein leeres Röhrchen gießen oder auf die gleiche Farbe, wenn noch Platz ist. Gleiche Schichten ganz oben fließen zusammen.'
  },
  mysteryRule: {
    en: 'A layer with a question mark shows its colour once it is at the top. After that it stays visible, also when you undo.',
    nl: 'Een laag met een vraagteken toont haar kleur zodra ze bovenaan staat. Daarna blijft ze zichtbaar, ook als je iets ongedaan maakt.',
    fr: 'Une couche avec un point d’interrogation montre sa couleur dès qu’elle est en haut. Elle reste ensuite visible, même si vous annulez.',
    de: 'Eine Schicht mit Fragezeichen zeigt ihre Farbe, sobald sie oben ist. Danach bleibt sie sichtbar, auch wenn du Züge zurücknimmst.'
  },
  hintRule: {
    en: 'Every puzzle can be solved, and you can undo as often as you like. A hint shows a good next pour. Tap it again to let it pour.',
    nl: 'Elke puzzel is oplosbaar, en je mag zo vaak je wilt iets ongedaan maken. Een hint toont een goede volgende stap. Tik er nog eens op om die te laten zetten.',
    fr: 'Chaque puzzle a une solution, et vous pouvez annuler autant que vous voulez. Un indice montre un bon coup. Touchez-le encore pour l’appliquer.',
    de: 'Jedes Rätsel ist lösbar, und du kannst beliebig oft zurücknehmen. Ein Tipp zeigt einen guten nächsten Zug. Tippe noch einmal darauf, um ihn auszuführen.'
  }
};
