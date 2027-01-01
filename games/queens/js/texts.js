/*
  Lone Queens, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Undo and Easy, are in language.js.
  {n}, {time} and so on are filled in by the game: keep them as they are.
  A pair [..., ...] is the text for one and the text for more.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Lone Queens', nl: 'Lone Queens', fr: 'Lone Queens', de: 'Lone Queens' },   // a name, so the same everywhere

  // The modes. The key is the mode's name in MODES (js/game.js). Daily and Classic are in language.js.
  chess: { en: 'Chess rules', nl: 'Schaakregels', fr: 'Échecs', de: 'Schachregeln' },
  aboutClassic: { en: 'Queens may not touch', nl: 'Dames mogen elkaar niet raken', fr: 'Les reines ne se touchent pas', de: 'Damen dürfen sich nicht berühren' },
  aboutChess: { en: 'Queens guard whole diagonals', nl: 'Dames bewaken hele diagonalen', fr: 'Les reines gardent les diagonales', de: 'Damen decken ganze Diagonalen' },

  knight: { en: 'Knight queens', nl: 'Paarddames', fr: 'Reines-cavaliers', de: 'Springerdamen' },
  two: { en: 'Two queens', nl: 'Twee dames', fr: 'Deux reines', de: 'Zwei Damen' },
  aboutKnight: { en: 'Queens also guard a knight’s jump', nl: 'Dames bewaken ook een paardensprong', fr: 'Les reines gardent aussi le saut du cavalier', de: 'Damen decken auch einen Springerzug' },
  aboutTwo: { en: 'Two in every row, column and area', nl: 'Twee in elke rij, kolom en zone', fr: 'Deux par ligne, colonne et zone', de: 'Zwei in jeder Zeile, Spalte und Zone' },

  // One line about each level. {size} is "6 by 6", from the text below.
  sizeBy: { en: '{n} by {n}', nl: '{n} bij {n}', fr: '{n} sur {n}', de: '{n} mal {n}' },
  oneStep: { en: '{size}, one step at a time', nl: '{size}, stap voor stap', fr: '{size}, pas à pas', de: '{size}, Schritt für Schritt' },
  oneAhead: { en: '{size}, look one move ahead', nl: '{size}, kijk één zet vooruit', fr: '{size}, un coup d’avance', de: '{size}, denk einen Zug voraus' },
  twoAreas: { en: '{size}, compare two areas at once', nl: '{size}, vergelijk twee zones tegelijk', fr: '{size}, comparez deux zones à la fois', de: '{size}, vergleiche zwei Zonen zugleich' },
  threeAreas: { en: '{size}, compare three areas or more', nl: '{size}, vergelijk drie zones of meer', fr: '{size}, comparez trois zones ou plus', de: '{size}, vergleiche drei Zonen oder mehr' },

  // While playing
  queensOf: { en: '{n} of {total} queens', nl: '{n} van {total} dames', fr: '{n} sur {total} reines', de: '{n} von {total} Damen' },
  tapOnce: { en: 'Tap once', nl: '1x tikken', fr: 'Touchez 1x', de: '1x tippen' },
  tapTwice: { en: 'Tap twice', nl: '2x tikken', fr: 'Touchez 2x', de: '2x tippen' },
  dragMore: { en: 'Drag for more', nl: 'Sleep voor meer', fr: 'Glissez pour plusieurs', de: 'Ziehen für mehr' },
  doIt: { en: 'Do it', nl: 'Doe het', fr: 'Appliquer', de: 'Ausführen' },
  guardEachOther: { en: 'These queens guard each other.', nl: 'Deze dames bedreigen elkaar.', fr: 'Ces reines se menacent.', de: 'Diese Damen bedrohen sich.' },
  allPlacedClash: { en: 'All queens are placed, but some guard each other.', nl: 'Alle dames staan er, maar sommige bedreigen elkaar.', fr: 'Toutes les reines sont placées, mais certaines se menacent.', de: 'Alle Damen stehen, aber einige bedrohen sich.' },

  // Hints. {kind} and {into} are one of row, column and area; {kinds} and {intos} are the plurals.
  row: { en: 'row', nl: 'rij', fr: 'ligne', de: 'Zeile' },
  column: { en: 'column', nl: 'kolom', fr: 'colonne', de: 'Spalte' },
  area: { en: 'area', nl: 'zone', fr: 'zone', de: 'Zone' },
  rowMany: { en: 'rows', nl: 'rijen', fr: 'lignes', de: 'Zeilen' },
  columnMany: { en: 'columns', nl: 'kolommen', fr: 'colonnes', de: 'Spalten' },
  areaMany: { en: 'areas', nl: 'zones', fr: 'zones', de: 'Zonen' },
  count2: { en: 'two', nl: 'twee', fr: 'deux', de: 'zwei' },
  count3: { en: 'three', nl: 'drie', fr: 'trois', de: 'drei' },
  count4: { en: 'four', nl: 'vier', fr: 'quatre', de: 'vier' },
  wrongQueen: { en: 'This queen cannot stay here.', nl: 'Deze dame kan hier niet blijven.', fr: 'Cette reine ne peut pas rester ici.', de: 'Diese Dame kann hier nicht bleiben.' },
  wrongCross: { en: 'This cross is wrong. A queen can still stand here.', nl: 'Dit kruisje klopt niet. Hier kan nog een dame staan.', fr: 'Cette croix est fausse. Une reine peut encore aller ici.', de: 'Dieses Kreuz ist falsch. Hier kann noch eine Dame stehen.' },
  queenHere: { en: 'A queen goes here.', nl: 'Hier komt een dame.', fr: 'Une reine va ici.', de: 'Hier gehört eine Dame hin.' },
  hintOnly: {
    en: 'This {kind} has only one free square left, so its queen goes here.',
    nl: 'Deze {kind} heeft nog maar één vrij vakje, dus daar komt de dame.',
    fr: 'Cette {kind} n’a plus qu’une case libre, donc sa reine va ici.',
    de: 'Diese {kind} hat nur noch ein freies Feld, also steht ihre Dame hier.'
  },
  hintBlocks: {      // {n} is the number of marked squares
    en: ['A queen on the marked square would leave no room in the dashed {kind}.', 'A queen on a marked square would leave no room in the dashed {kind}.'],
    nl: ['Met een dame op het gemarkeerde vakje is er geen plaats meer in de gestippelde {kind}.', 'Met een dame op een gemarkeerd vakje is er geen plaats meer in de gestippelde {kind}.'],
    fr: ['Une reine sur la case marquée ne laisserait plus de place dans la {kind} en pointillés.', 'Une reine sur une case marquée ne laisserait plus de place dans la {kind} en pointillés.'],
    de: ['Mit einer Dame auf dem markierten Feld bliebe in der gestrichelten {kind} kein Platz.', 'Mit einer Dame auf einem markierten Feld bliebe in der gestrichelten {kind} kein Platz.']
  },
  hintInside: {
    en: ['The queen of the dashed {kind} must stand in this {into}, so the marked square is out.', 'The queen of the dashed {kind} must stand in this {into}, so the marked squares are out.'],
    nl: ['De dame van de gestippelde {kind} moet in deze {into} staan, dus het gemarkeerde vakje valt af.', 'De dame van de gestippelde {kind} moet in deze {into} staan, dus de gemarkeerde vakjes vallen af.'],
    fr: ['La reine de la {kind} en pointillés est dans cette {into}, donc la case marquée est exclue.', 'La reine de la {kind} en pointillés est dans cette {into}, donc les cases marquées sont exclues.'],
    de: ['Die Dame der gestrichelten {kind} muss in dieser {into} stehen, also fällt das markierte Feld weg.', 'Die Dame der gestrichelten {kind} muss in dieser {into} stehen, also fallen die markierten Felder weg.']
  },
  hintGroups: {
    en: ['The queens of these {count} {kinds} fill {count} {intos}, so the marked square is out.', 'The queens of these {count} {kinds} fill {count} {intos}, so the marked squares are out.'],
    nl: ['De dames van deze {count} {kinds} vullen {count} {intos}, dus het gemarkeerde vakje valt af.', 'De dames van deze {count} {kinds} vullen {count} {intos}, dus de gemarkeerde vakjes vallen af.'],
    fr: ['Les reines de ces {count} {kinds} occupent {count} {intos}, donc la case marquée est exclue.', 'Les reines de ces {count} {kinds} occupent {count} {intos}, donc les cases marquées sont exclues.'],
    de: ['Die Damen dieser {count} {kinds} füllen {count} {intos}, also fällt das markierte Feld weg.', 'Die Damen dieser {count} {kinds} füllen {count} {intos}, also fallen die markierten Felder weg.']
  },
  // The same hints for Two queens. {n} is the number of queens in the first text, and of marked squares in the others.
  hintOnlyTwo: {
    en: ['This {kind} needs one more queen and has one free square left, so she goes here.', 'This {kind} needs two queens and has two free squares left, so they go here.'],
    nl: ['Deze {kind} heeft nog één dame nodig en nog één vrij vakje, dus daar komt ze.', 'Deze {kind} heeft twee dames nodig en nog twee vrije vakjes, dus daar komen ze.'],
    fr: ['Il manque une reine à cette {kind}, qui n’a plus qu’une case libre, donc elle va ici.', 'Il manque deux reines à cette {kind}, qui n’a plus que deux cases libres, donc elles vont ici.'],
    de: ['Diese {kind} braucht noch eine Dame und hat noch ein freies Feld, also steht sie hier.', 'Diese {kind} braucht zwei Damen und hat noch zwei freie Felder, also stehen sie hier.']
  },
  hintBlocksTwo: {
    en: ['A queen on the marked square would leave too little room in the dashed {kind}.', 'A queen on a marked square would leave too little room in the dashed {kind}.'],
    nl: ['Met een dame op het gemarkeerde vakje is er te weinig plaats in de gestippelde {kind}.', 'Met een dame op een gemarkeerd vakje is er te weinig plaats in de gestippelde {kind}.'],
    fr: ['Une reine sur la case marquée laisserait trop peu de place dans la {kind} en pointillés.', 'Une reine sur une case marquée laisserait trop peu de place dans la {kind} en pointillés.'],
    de: ['Mit einer Dame auf dem markierten Feld bliebe in der gestrichelten {kind} zu wenig Platz.', 'Mit einer Dame auf einem markierten Feld bliebe in der gestrichelten {kind} zu wenig Platz.']
  },
  hintFill: {
    en: ['All queens this {into} still needs must stand on dashed squares, so the marked square is out.', 'All queens this {into} still needs must stand on dashed squares, so the marked squares are out.'],
    nl: ['Alle dames die deze {into} nog nodig heeft staan op gestippelde vakjes, dus het gemarkeerde vakje valt af.', 'Alle dames die deze {into} nog nodig heeft staan op gestippelde vakjes, dus de gemarkeerde vakjes vallen af.'],
    fr: ['Toutes les reines qui manquent à cette {into} vont sur des cases en pointillés, donc la case marquée est exclue.', 'Toutes les reines qui manquent à cette {into} vont sur des cases en pointillés, donc les cases marquées sont exclues.'],
    de: ['Alle Damen, die dieser {into} noch fehlen, stehen auf gestrichelten Feldern, also fällt das markierte Feld weg.', 'Alle Damen, die dieser {into} noch fehlen, stehen auf gestrichelten Feldern, also fallen die markierten Felder weg.']
  },
  hintFillMany: {
    en: ['All queens these {intos} still need must stand on dashed squares, so the marked square is out.', 'All queens these {intos} still need must stand on dashed squares, so the marked squares are out.'],
    nl: ['Alle dames die deze {intos} nog nodig hebben staan op gestippelde vakjes, dus het gemarkeerde vakje valt af.', 'Alle dames die deze {intos} nog nodig hebben staan op gestippelde vakjes, dus de gemarkeerde vakjes vallen af.'],
    fr: ['Toutes les reines qui manquent à ces {intos} vont sur des cases en pointillés, donc la case marquée est exclue.', 'Toutes les reines qui manquent à ces {intos} vont sur des cases en pointillés, donc les cases marquées sont exclues.'],
    de: ['Alle Damen, die diesen {intos} noch fehlen, stehen auf gestrichelten Feldern, also fällt das markierte Feld weg.', 'Alle Damen, die diesen {intos} noch fehlen, stehen auf gestrichelten Feldern, also fallen die markierten Felder weg.']
  },

  // For screen readers
  areaNumber: { en: 'area {n}', nl: 'zone {n}', fr: 'zone {n}', de: 'Zone {n}' },
  queen: { en: 'queen', nl: 'dame', fr: 'reine', de: 'Dame' },
  cross: { en: 'cross', nl: 'kruisje', fr: 'croix', de: 'Kreuz' },
  guarded: { en: 'guarded', nl: 'bewaakt', fr: 'gardée', de: 'gedeckt' },
  clashes: { en: 'clashes with another queen', nl: 'bedreigd door een andere dame', fr: 'menacée par une autre reine', de: 'von einer anderen Dame bedroht' },
  markedByHint: { en: 'marked by the hint', nl: 'gemarkeerd door de hint', fr: 'marquée par l’indice', de: 'vom Tipp markiert' },

  // Options
  showGuarded: { en: 'Show guarded squares', nl: 'Bewaakte vakjes tonen', fr: 'Montrer les cases gardées', de: 'Gedeckte Felder zeigen' },
  showGuardedInfo: { en: 'A dot where your queens leave no room', nl: 'Een stip waar geen dame meer kan staan', fr: 'Un point là où aucune reine ne peut aller', de: 'Ein Punkt, wo keine Dame mehr stehen kann' },
  showClashes: { en: 'Show clashes right away', nl: 'Botsingen meteen tonen', fr: 'Montrer les conflits tout de suite', de: 'Konflikte sofort zeigen' },
  showClashesInfo: { en: 'Queens that guard each other turn red', nl: 'Dames die elkaar bedreigen worden rood', fr: 'Les reines qui se menacent passent au rouge', de: 'Damen, die sich bedrohen, werden rot' },
  clearSure: { en: 'Tap again to clear the board', nl: 'Tik nog eens om het bord te wissen', fr: 'Touchez encore pour tout effacer', de: 'Zum Löschen noch einmal tippen' },

  // How to play
  mainRule: {
    en: 'Place one queen in every row, every column and every coloured area.',
    nl: 'Zet één dame in elke rij, elke kolom en elke gekleurde zone.',
    fr: 'Placez une reine dans chaque ligne, chaque colonne et chaque zone colorée.',
    de: 'Setze eine Dame in jede Zeile, jede Spalte und jede farbige Zone.'
  },
  mainRuleTwo: {
    en: 'Place two queens in every row, every column and every coloured area.',
    nl: 'Zet twee dames in elke rij, elke kolom en elke gekleurde zone.',
    fr: 'Placez deux reines dans chaque ligne, chaque colonne et chaque zone colorée.',
    de: 'Setze zwei Damen in jede Zeile, jede Spalte und jede farbige Zone.'
  },
  touchRule: {
    en: 'Two queens may never touch, not even at a corner. Further away on a diagonal is fine.',
    nl: 'Twee dames mogen elkaar nooit raken, ook niet met een hoek. Verder weg op een diagonaal mag wel.',
    fr: 'Deux reines ne se touchent jamais, même par un coin. Plus loin sur une diagonale, c’est permis.',
    de: 'Zwei Damen dürfen sich nie berühren, auch nicht an einer Ecke. Weiter weg auf einer Diagonale ist erlaubt.'
  },
  chessRule: {
    en: 'A queen guards her whole row, column and both diagonals, as in chess. No two queens may guard each other.',
    nl: 'Een dame bewaakt haar hele rij, kolom en beide diagonalen, zoals bij schaken. Geen twee dames mogen elkaar bedreigen.',
    fr: 'Une reine garde toute sa ligne, sa colonne et ses deux diagonales, comme aux échecs. Deux reines ne peuvent pas se menacer.',
    de: 'Eine Dame deckt ihre ganze Zeile, Spalte und beide Diagonalen, wie beim Schach. Keine zwei Damen dürfen sich bedrohen.'
  },
  knightRule: {
    en: 'Two queens may never touch, not even at a corner. They may not be a knight’s jump apart either: two squares straight and one to the side.',
    nl: 'Twee dames mogen elkaar nooit raken, ook niet met een hoek. Ze mogen ook niet op een paardensprong van elkaar staan: twee vakjes rechtdoor en één opzij.',
    fr: 'Deux reines ne se touchent jamais, même par un coin. Elles ne peuvent pas non plus être à un saut de cavalier : deux cases tout droit et une sur le côté.',
    de: 'Zwei Damen dürfen sich nie berühren, auch nicht an einer Ecke. Sie dürfen auch keinen Springerzug voneinander entfernt stehen: zwei Felder geradeaus und eins zur Seite.'
  },
  tapRule: {
    en: 'Tap a square for a cross, which means “no queen here”. Tap again for a queen, and once more to clear it. Drag over the board to place many crosses.',
    nl: 'Tik op een vakje voor een kruisje. Dat betekent: hier staat geen dame. Tik nog eens voor een dame, en nog eens om het vakje leeg te maken. Sleep over het bord om veel kruisjes te zetten.',
    fr: 'Touchez une case pour une croix, qui veut dire : pas de reine ici. Touchez encore pour une reine, et une fois de plus pour vider la case. Glissez sur la grille pour poser plusieurs croix.',
    de: 'Tippe auf ein Feld für ein Kreuz. Das heißt: Hier steht keine Dame. Tippe noch einmal für eine Dame und ein drittes Mal, um das Feld zu leeren. Ziehe über das Spielfeld, um viele Kreuze zu setzen.'
  },
  hintRule: {
    en: 'Every puzzle has exactly one solution, and you never need to guess. A hint explains the next step. Tap it again to let it do that step.',
    nl: 'Elke puzzel heeft precies één oplossing en je hoeft nooit te gokken. Een hint legt de volgende stap uit. Tik er nog eens op om die stap te laten zetten.',
    fr: 'Chaque grille a une seule solution, et vous n’avez jamais besoin de deviner. Un indice explique l’étape suivante. Touchez-le encore pour appliquer cette étape.',
    de: 'Jedes Rätsel hat genau eine Lösung, und du musst nie raten. Ein Tipp erklärt den nächsten Schritt. Tippe noch einmal darauf, um ihn auszuführen.'
  }
};
