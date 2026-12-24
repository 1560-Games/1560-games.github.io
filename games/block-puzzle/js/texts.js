/*
  Block puzzle, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Undo and Easy, are in language.js.
  {n}, {time} and so on are filled in by the game: keep them as they are.
  A pair [..., ...] is the text for one and the text for more.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Block puzzle', nl: 'Blokpuzzel', fr: 'Puzzle de blocs', de: 'Blockpuzzle' },

  // The modes. The key is the mode's name in MODES (js/game.js). Daily and Classic are in language.js.
  turn: { en: 'Turn', nl: 'Draaien', fr: 'Tourner', de: 'Drehen' },     // also the button
  aboutDaily: { en: '60 shapes, the same for everyone', nl: '60 vormen, voor iedereen dezelfde', fr: '60 formes, les mêmes pour tous', de: '60 Formen, für alle gleich' },
  aboutClassic: { en: 'Keep going as long as you can', nl: 'Hou het zo lang mogelijk vol', fr: 'Tenez le plus longtemps possible', de: 'Halte so lange durch, wie du kannst' },
  timed: { en: 'Timed', nl: 'Op tijd', fr: 'Chrono', de: 'Auf Zeit' },
  aboutTimed: { en: 'Every line adds time', nl: 'Elke lijn geeft extra tijd', fr: 'Chaque ligne ajoute du temps', de: 'Jede Reihe bringt Zeit' },
  clear: { en: 'Clean-up', nl: 'Opruimen', fr: 'Nettoyage', de: 'Aufräumen' },
  aboutClear: { en: 'Empty the board with a few shapes', nl: 'Maak het bord leeg met enkele vormen', fr: 'Videz la grille avec quelques formes', de: 'Räum das Feld mit wenigen Formen leer' },
  dig: { en: 'Dig', nl: 'Graven', fr: 'Creuser', de: 'Graben' },
  aboutDig: { en: 'Free the locked squares, layer after layer', nl: 'Bevrijd de vakjes op slot, laag na laag', fr: 'Libérez les cases verrouillées, couche après couche', de: 'Befreie die gesperrten Felder, Schicht für Schicht' },
  boxes: { en: 'Boxes', nl: 'Blokken van 3x3', fr: 'Carrés de 3x3', de: '3x3-Blöcke' },
  aboutBoxes: { en: '9 by 9, and full 3 by 3 boxes clear too', nl: '9 bij 9, en volle blokken van 3 bij 3 verdwijnen ook', fr: '9 sur 9, les carrés pleins de 3 sur 3 partent aussi', de: '9 mal 9, auch volle 3-mal-3-Blöcke verschwinden' },
  odd: { en: 'Odd boards', nl: 'Vreemde borden', fr: 'Grilles insolites', de: 'Besondere Spielfelder' },
  aboutOdd: { en: 'A cross, a ring, a heart and more', nl: 'Een kruis, een ring, een hart en meer', fr: 'Une croix, un anneau, un cœur et plus', de: 'Kreuz, Ring, Herz und mehr' },

  // The odd boards. The key is the name of the board in ODD_BOARDS (js/shapes.js).
  pickBoard: { en: 'Pick a board.', nl: 'Kies een bord.', fr: 'Choisissez une grille.', de: 'Wähle ein Spielfeld.' },
  cross: { en: 'Cross', nl: 'Kruis', fr: 'Croix', de: 'Kreuz' },
  ring: { en: 'Ring', nl: 'Ring', fr: 'Anneau', de: 'Ring' },
  heart: { en: 'Heart', nl: 'Hart', fr: 'Cœur', de: 'Herz' },
  hourglass: { en: 'Hourglass', nl: 'Zandloper', fr: 'Sablier', de: 'Sanduhr' },
  diamond: { en: 'Diamond', nl: 'Ruit', fr: 'Losange', de: 'Raute' },

  // One line about each level
  shapeCount: { en: ['{n} shape', '{n} shapes'], nl: ['{n} vorm', '{n} vormen'], fr: ['{n} forme', '{n} formes'], de: ['{n} Form', '{n} Formen'] },
  manySmall: { en: 'Many small shapes', nl: 'Veel kleine vormen', fr: 'Beaucoup de petites formes', de: 'Viele kleine Formen' },
  mixedSizes: { en: 'A mix of all sizes', nl: 'Alle maten door elkaar', fr: 'Toutes les tailles', de: 'Alle Größen gemischt' },
  moreLarge: { en: 'More large and awkward shapes', nl: 'Meer grote en lastige vormen', fr: 'Plus de formes grandes et difficiles', de: 'Mehr große und sperrige Formen' },

  // The start screen: where you were
  placedOf: { en: '{n} of {total} shapes placed', nl: '{n} van {total} vormen geplaatst', fr: ['{n} forme placée sur {total}', '{n} formes placées sur {total}'], de: '{n} von {total} Formen gelegt' },
  playedToday: { en: 'Played, new shapes tomorrow', nl: 'Gespeeld, morgen nieuwe vormen', fr: 'Terminé, nouvelles formes demain', de: 'Gespielt, morgen neue Formen' },
  bestToday: { en: 'Best today: {n}', nl: 'Beste vandaag: {n}', fr: 'Record du jour : {n}', de: 'Bestwert heute: {n}' },
  bestScores: { en: 'Best: {scores}', nl: 'Beste: {scores}', fr: 'Record : {scores}', de: 'Bestwert: {scores}' },
  bestTurning: { en: 'With turning: {scores}', nl: 'Met draaien: {scores}', fr: 'Avec rotation : {scores}', de: 'Mit Drehen: {scores}' },
  solvedScores: { en: 'Solved: {scores}', nl: 'Opgelost: {scores}', fr: 'Résolus : {scores}', de: 'Gelöst: {scores}' },
  timeLeft: { en: '{time} left', nl: 'nog {time}', fr: 'reste {time}', de: 'noch {time}' },
  shapesLeft: { en: ['{n} shape left', '{n} shapes left'], nl: ['nog {n} vorm', 'nog {n} vormen'], fr: ['reste {n} forme', 'reste {n} formes'], de: ['noch {n} Form', 'noch {n} Formen'] },
  points: { en: ['{n} point', '{n} points'], nl: ['{n} punt', '{n} punten'], fr: ['{n} point', '{n} points'], de: ['{n} Punkt', '{n} Punkte'] },

  // While playing
  shapeOf: { en: 'Shape {n}/{total}', nl: 'Vorm {n}/{total}', fr: 'Forme {n}/{total}', de: 'Form {n}/{total}' },
  best: { en: 'Best {n}', nl: 'Beste {n}', fr: 'Record {n}', de: 'Rekord {n}' },
  solvedCount: { en: 'Solved {n}', nl: 'Opgelost {n}', fr: 'Résolus {n}', de: 'Gelöst {n}' },
  pause: { en: 'Pause', nl: 'Pauze', fr: 'Pause', de: 'Pause' },
  paused: { en: 'Paused', nl: 'Gepauzeerd', fr: 'En pause', de: 'Pausiert' },
  resume: { en: 'Resume', nl: 'Verder spelen', fr: 'Reprendre', de: 'Weiterspielen' },
  emptyTheBoard: { en: 'Use the shapes to empty the board.', nl: 'Maak het bord leeg met de vormen.', fr: 'Videz la grille avec les formes.', de: 'Räum das Feld mit den Formen leer.' },
  secondsWon: { en: '+{n} seconds', nl: '+{n} seconden', fr: '+{n} secondes', de: '+{n} Sekunden' },
  noWayFound: { en: 'I see no way from here. Undo a move.', nl: 'Ik zie geen oplossing meer. Neem een zet terug.', fr: 'Je ne vois plus de solution. Annulez un coup.', de: 'Ich sehe keinen Weg mehr. Nimm einen Zug zurück.' },
  shapes: { en: 'Shapes', nl: 'Vormen', fr: 'Formes', de: 'Formen' },
  dragAShape: { en: 'Drag a shape to the board.', nl: 'Sleep een vorm naar het bord.', fr: 'Faites glisser une forme sur la grille.', de: 'Zieh eine Form auf das Spielfeld.' },
  pickAShape: { en: 'Pick a shape first.', nl: 'Kies eerst een vorm.', fr: 'Choisissez d’abord une forme.', de: 'Wähle zuerst eine Form.' },
  doesNotFit: { en: 'This shape does not fit there.', nl: 'Deze vorm past daar niet.', fr: 'Cette forme ne tient pas ici.', de: 'Diese Form passt dort nicht.' },
  linesCleared: { en: ['{n} line cleared', '{n} lines cleared'], nl: ['{n} lijn weggespeeld', '{n} lijnen weggespeeld'], fr: ['{n} ligne effacée', '{n} lignes effacées'], de: ['{n} Reihe geräumt', '{n} Reihen geräumt'] },
  groupsCleared: { en: ['{n} group cleared', '{n} groups cleared'], nl: ['{n} groep weggespeeld', '{n} groepen weggespeeld'], fr: ['{n} groupe effacé', '{n} groupes effacés'], de: ['{n} Gruppe geräumt', '{n} Gruppen geräumt'] },
  layerLocks: { en: 'Layer {layer}: {n} left', nl: 'Laag {layer}: nog {n}', fr: 'Couche {layer} : reste {n}', de: 'Schicht {layer}: noch {n}' },
  newLayer: { en: 'All free! On to layer {n}', nl: 'Alles vrij! Op naar laag {n}', fr: 'Tout est libre ! Voici la couche {n}', de: 'Alles frei! Weiter zu Schicht {n}' },
  reachedLayer: { en: 'You reached layer {n}.', nl: 'Je haalde laag {n}.', fr: 'Vous avez atteint la couche {n}.', de: 'Du hast Schicht {n} erreicht.' },
  freeTheLocks: { en: 'Fill lines to open the locks.', nl: 'Vul lijnen om de sloten te openen.', fr: 'Remplissez des lignes pour tout libérer.', de: 'Fülle Reihen, um die Schlösser zu öffnen.' },

  // For screen readers
  landsHere: { en: 'the shape lands here', nl: 'hier komt de vorm', fr: 'la forme se pose ici', de: 'hier landet die Form' },
  filled: { en: 'filled', nl: 'gevuld', fr: 'remplie', de: 'belegt' },
  locked: { en: 'locked', nl: 'op slot', fr: 'verrouillée', de: 'gesperrt' },
  lockedTwice: { en: 'locked twice', nl: 'dubbel op slot', fr: 'verrouillée deux fois', de: 'doppelt gesperrt' },
  shapeUsed: { en: 'Shape {n}, used', nl: 'Vorm {n}, gebruikt', fr: 'Forme {n}, utilisée', de: 'Form {n}, benutzt' },
  shapeInfo: { en: 'Shape {number}, {squares}, {rows} by {columns}', nl: 'Vorm {number}, {squares}, {rows} bij {columns}', fr: 'Forme {number}, {squares}, {rows} sur {columns}', de: 'Form {number}, {squares}, {rows} mal {columns}' },
  noFit: { en: 'does not fit', nl: 'past niet', fr: 'ne tient pas', de: 'passt nicht' },
  squares: { en: ['{n} square', '{n} squares'], nl: ['{n} vakje', '{n} vakjes'], fr: ['{n} case', '{n} cases'], de: ['{n} Feld', '{n} Felder'] },
  rows: { en: ['{n} row', '{n} rows'], nl: ['{n} rij', '{n} rijen'], fr: ['{n} ligne', '{n} lignes'], de: ['{n} Zeile', '{n} Zeilen'] },
  columns: { en: ['{n} column', '{n} columns'], nl: ['{n} kolom', '{n} kolommen'], fr: ['{n} colonne', '{n} colonnes'], de: ['{n} Spalte', '{n} Spalten'] },

  // Options
  showClears: { en: 'Show lines that will clear', nl: 'Toon lijnen die verdwijnen', fr: 'Montrer les lignes qui vont s’effacer', de: 'Reihen zeigen, die verschwinden' },
  showClearsInfo: { en: 'They turn mint before you let go of the shape', nl: 'Ze worden mintgroen voor je de vorm loslaat', fr: 'Elles passent au vert menthe avant que vous lâchiez la forme', de: 'Sie werden mintgrün, bevor du die Form loslässt' },
  allowTurning: { en: 'Turning allowed', nl: 'Draaien mag', fr: 'Rotation autorisée', de: 'Drehen erlaubt' },
  allowTurningInfo: { en: 'Easier, with its own best scores', nl: 'Makkelijker, met eigen beste scores', fr: 'Plus facile, avec ses propres records', de: 'Leichter, mit eigenen Rekorden' },
  dropSure: { en: 'Tap again to drop this game', nl: 'Tik nog eens om dit spel te stoppen', fr: 'Touchez encore pour abandonner', de: 'Zum Abbrechen noch einmal tippen' },

  // How to play
  dragRule: {
    en: 'Drag a shape to a free spot on the board. Or tap the shape first, and then a square.',
    nl: 'Sleep een vorm naar een vrije plek op het bord. Of tik eerst op de vorm en dan op een vakje.',
    fr: 'Faites glisser une forme vers un endroit libre de la grille. Ou touchez d’abord la forme, puis une case.',
    de: 'Zieh eine Form auf eine freie Stelle. Oder tippe zuerst auf die Form und dann auf ein Feld.'
  },
  clearRule: {
    en: 'A full row or column disappears and makes room. When all three shapes are used, you get three new ones. The game ends when none of your shapes fit.',
    nl: 'Een volle rij of kolom verdwijnt en maakt plaats. Zijn alle drie de vormen gebruikt, dan krijg je drie nieuwe. Het spel stopt als geen van je vormen nog past.',
    fr: 'Une ligne ou une colonne pleine disparaît et libère de la place. Quand les trois formes sont utilisées, vous en recevez trois nouvelles. La partie se termine quand aucune forme ne tient plus.',
    de: 'Eine volle Zeile oder Spalte verschwindet und macht Platz. Sind alle drei Formen benutzt, bekommst du drei neue. Das Spiel endet, wenn keine deiner Formen mehr passt.'
  },
  digRule: {
    en: 'Squares with a padlock count as full. Clear a row or column with such a square in it, and the square is free. With two padlocks you need to do that twice. When all squares are free, you get bonus points and the next layer.',
    nl: 'Vakjes met een hangslot tellen als vol. Speel een rij of kolom met zo’n vakje weg en het is vrij. Met twee hangsloten moet dat twee keer. Zijn alle vakjes vrij, dan krijg je extra punten en de volgende laag.',
    fr: 'Les cases avec un cadenas comptent comme pleines. Effacez une ligne ou une colonne qui contient une telle case pour la libérer. Avec deux cadenas, il faut le faire deux fois. Quand tout est libre, vous recevez des points en plus et la couche suivante.',
    de: 'Felder mit einem Schloss zählen als voll. Räum eine Zeile oder Spalte mit so einem Feld, und es ist frei. Bei zwei Schlössern musst du das zweimal tun. Sind alle Felder frei, bekommst du Extrapunkte und die nächste Schicht.'
  },
  boxRule: {
    en: 'The board has 9 boxes of 3 by 3, half of them a little darker. A full box disappears too, just like a full row or column. A row, a column and a box each count as one line for the points.',
    nl: 'Het bord heeft 9 blokken van 3 bij 3, om en om iets donkerder. Een vol blok verdwijnt ook, net als een volle rij of kolom. Een rij, een kolom en een blok tellen elk als één lijn voor de punten.',
    fr: 'La grille a 9 carrés de 3 sur 3, un sur deux un peu plus foncé. Un carré plein disparaît aussi, comme une ligne ou une colonne pleine. Une ligne, une colonne et un carré comptent chacun comme une ligne pour les points.',
    de: 'Das Feld hat 9 Blöcke von 3 mal 3, jeder zweite etwas dunkler. Ein voller Block verschwindet auch, genau wie eine volle Zeile oder Spalte. Eine Zeile, eine Spalte und ein Block zählen für die Punkte jeweils als eine Reihe.'
  },
  oddRule: {
    en: 'This board is not a full square. A row or column stops at the edge of the board. A gap cuts it in two, and then each part can be cleared on its own.',
    nl: 'Dit bord is geen volledig vierkant. Een rij of kolom stopt aan de rand van het bord. Een gat verdeelt ze in twee, en dan kan elk deel apart verdwijnen.',
    fr: 'Cette grille n’est pas un carré complet. Une ligne ou une colonne s’arrête au bord de la grille. Un trou la coupe en deux, et chaque partie peut alors disparaître seule.',
    de: 'Dieses Feld ist kein volles Quadrat. Eine Zeile oder Spalte endet am Rand des Feldes. Eine Lücke teilt sie in zwei, und dann kann jeder Teil allein verschwinden.'
  },
  turnRule: {
    en: 'In this game you may turn the shapes. Tap a shape to select it, and tap it again to turn it.',
    nl: 'Hier mag je de vormen draaien. Tik op een vorm om die te kiezen en tik nog eens om te draaien.',
    fr: 'Dans cette partie, vous pouvez tourner les formes. Touchez une forme pour la choisir, puis encore une fois pour la tourner.',
    de: 'Hier darfst du die Formen drehen. Tippe auf eine Form, um sie zu wählen, und noch einmal, um sie zu drehen.'
  },
  fairRule: {
    en: 'The three shapes you get can always be placed, if you find the right order and spots.',
    nl: 'De drie vormen die je krijgt passen altijd, als je de juiste volgorde en plekken vindt.',
    fr: 'Les trois formes reçues peuvent toujours être placées, si vous trouvez le bon ordre et les bons endroits.',
    de: 'Die drei Formen passen immer, wenn du die richtige Reihenfolge und die richtigen Stellen findest.'
  },
  timedRule: {
    en: 'The clock starts at 2 minutes. 1 line adds 10 seconds, 2 lines at once add 30 and 3 add 60. The game ends when the time is up or when none of your shapes fit.',
    nl: 'De klok begint op 2 minuten. 1 lijn geeft 10 seconden extra, 2 lijnen tegelijk geven er 30 en 3 lijnen 60. Het spel stopt als de tijd om is of als geen van je vormen nog past.',
    fr: 'Le chrono démarre à 2 minutes. 1 ligne ajoute 10 secondes, 2 lignes à la fois 30 et 3 lignes 60. La partie se termine quand le temps est écoulé ou quand aucune forme ne tient plus.',
    de: 'Die Uhr startet bei 2 Minuten. 1 Reihe bringt 10 Sekunden, 2 auf einmal bringen 30 und 3 bringen 60. Das Spiel endet, wenn die Zeit um ist oder keine Form mehr passt.'
  },
  boardRule: {
    en: 'Empty the whole board with the shapes you get. Full rows and columns disappear, so the order matters. There is always a solution, and you can undo as often as you like.',
    nl: 'Maak het hele bord leeg met de vormen die je krijgt. Volle rijen en kolommen verdwijnen, dus de volgorde telt. Er is altijd een oplossing, en je mag zo vaak je wilt een zet terugnemen.',
    fr: 'Videz toute la grille avec les formes reçues. Les lignes et colonnes pleines disparaissent : l’ordre compte. Il y a toujours une solution, et vous pouvez annuler autant que vous voulez.',
    de: 'Räum das ganze Feld mit deinen Formen leer. Volle Zeilen und Spalten verschwinden, also zählt die Reihenfolge. Es gibt immer eine Lösung, und du kannst beliebig oft Züge zurücknehmen.'
  },
  hintRule: {
    en: 'A hint shows a good spot in mint. You have {n} hints per game.',
    nl: 'Een hint toont een goede plek in mintgroen. Je hebt {n} hints per spel.',
    fr: 'Un indice montre un bon endroit en vert menthe. Vous avez {n} indices par partie.',
    de: 'Ein Tipp zeigt eine gute Stelle in Mintgrün. Du hast {n} Tipps pro Spiel.'
  },
  dailyRule: {
    en: 'Everyone gets the same 60 shapes today. Not every set of three is sure to fit, so keep some room. You can start again as often as you like.',
    nl: 'Iedereen krijgt vandaag dezelfde 60 vormen. Niet elk drietal past zeker, dus hou wat plaats vrij. Je mag zo vaak opnieuw beginnen als je wilt.',
    fr: 'Tout le monde reçoit les mêmes 60 formes aujourd’hui. Il n’est pas sûr que chaque trio tienne : gardez un peu de place. Vous pouvez recommencer autant que vous voulez.',
    de: 'Heute bekommen alle die gleichen 60 Formen. Nicht jede Dreiergruppe passt sicher, also lass etwas Platz. Du kannst so oft neu beginnen, wie du willst.'
  },
  pointsRule: {
    en: 'Each square you place gives 1 point. Clearing 1 line gives 10 points, 2 lines at once give 30 and 3 give 60.',
    nl: 'Elk vakje dat je plaatst geeft 1 punt. Speel je 1 lijn weg, dan krijg je 10 punten. 2 lijnen tegelijk geven er 30 en 3 lijnen 60.',
    fr: 'Chaque case placée rapporte 1 point. Effacer 1 ligne rapporte 10 points, 2 lignes à la fois 30 et 3 lignes 60.',
    de: 'Jedes gelegte Feld bringt 1 Punkt. 1 geräumte Reihe bringt 10 Punkte, 2 auf einmal bringen 30 und 3 bringen 60.'
  },

  // The pop-up at the end
  allPlaced: { en: 'All {n} shapes placed!', nl: 'Alle {n} vormen geplaatst!', fr: 'Les {n} formes sont placées !', de: 'Alle {n} Formen gelegt!' },
  noRoom: { en: 'No room left', nl: 'Geen plaats meer', fr: 'Plus de place', de: 'Kein Platz mehr' },
  timeUp: { en: 'Time is up', nl: 'De tijd is om', fr: 'Temps écoulé', de: 'Die Zeit ist um' },
  notEmpty: { en: 'Not empty yet', nl: 'Nog niet leeg', fr: 'Pas encore vide', de: 'Noch nicht leer' },
  tryAgain: { en: 'Undo a move, or start this puzzle again.', nl: 'Neem een zet terug, of begin deze puzzel opnieuw.', fr: 'Annulez un coup ou recommencez.', de: 'Nimm einen Zug zurück oder beginne neu.' },
  solvedOnLevel: { en: ['{n} puzzle solved on {level}.', '{n} puzzles solved on {level}.'], nl: ['{n} puzzel opgelost op niveau {level}.', '{n} puzzels opgelost op niveau {level}.'], fr: ['{n} grille résolue au niveau {level}.', '{n} grilles résolues au niveau {level}.'], de: ['{n} Rätsel gelöst auf Stufe {level}.', '{n} Rätsel gelöst auf Stufe {level}.'] },
  nextPuzzle: { en: 'Next puzzle', nl: 'Volgende puzzel', fr: 'Grille suivante', de: 'Nächstes Rätsel' },
  shapesPlaced: { en: ['{n} shape placed', '{n} shapes placed'], nl: ['{n} vorm geplaatst', '{n} vormen geplaatst'], fr: ['{n} forme placée', '{n} formes placées'], de: ['{n} Form gelegt', '{n} Formen gelegt'] },
  isBestToday: { en: 'This is your best score today.', nl: 'Dit is je beste score van vandaag.', fr: 'C’est votre meilleur score du jour.', de: 'Das ist heute dein bestes Ergebnis.' },
  yourBestToday: { en: 'Your best is {n} today.', nl: 'Je beste score van vandaag is {n}.', fr: 'Votre meilleur score du jour est {n}.', de: 'Dein bestes Ergebnis heute ist {n}.' },
  isBestLevel: { en: 'This is your best score on {level}.', nl: 'Dit is je beste score op niveau {level}.', fr: 'C’est votre meilleur score au niveau {level}.', de: 'Das ist dein bestes Ergebnis auf Stufe {level}.' },
  yourBestLevel: { en: 'Your best is {n} on {level}.', nl: 'Je beste score op niveau {level} is {n}.', fr: 'Votre meilleur score au niveau {level} est {n}.', de: 'Dein bestes Ergebnis auf Stufe {level} ist {n}.' },
  todayAgain: { en: 'Play today’s shapes again', nl: 'Vormen van vandaag opnieuw', fr: 'Rejouer les formes du jour', de: 'Heutige Formen noch einmal' },
  undoLast: { en: 'Undo the last move', nl: 'Laatste zet ongedaan maken', fr: 'Annuler le dernier coup', de: 'Letzten Zug zurücknehmen' },

  // The statistics page
  statShapes: { en: 'Shapes placed', nl: 'Vormen geplaatst', fr: 'Formes posées', de: 'Formen gelegt' },
  statLines: { en: 'Lines cleared', nl: 'Lijnen gewist', fr: 'Lignes effacées', de: 'Reihen geräumt' },
  statTurning: { en: '{level}, turning', nl: '{level}, draaien', fr: '{level}, rotation', de: '{level}, Drehen' }
};
