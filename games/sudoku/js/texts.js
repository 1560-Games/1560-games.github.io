/*
  Sudoku, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Undo and Easy, are in language.js.
  {n}, {time} and so on are filled in by the game: keep them as they are.
  A pair [..., ...] is the text for one and the text for more.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Sudoku', nl: 'Sudoku', fr: 'Sudoku', de: 'Sudoku' },

  // The ways to play. The key is the mode's name in MODES (js/game.js). Daily and Classic are in language.js.
  endless: { en: 'Endless', nl: 'Eindeloos', fr: 'Sans fin', de: 'Endlos' },
  timed: { en: 'Timed', nl: 'Op tijd', fr: 'Chrono', de: 'Auf Zeit' },

  // The sizes and extra rules. The keys are the names in SIZES and RULES (js/generator.js).
  four: { en: '4x4', nl: '4x4', fr: '4x4', de: '4x4' },
  five: { en: '5x5', nl: '5x5', fr: '5x5', de: '5x5' },
  six: { en: '6x6', nl: '6x6', fr: '6x6', de: '6x6' },
  seven: { en: '7x7', nl: '7x7', fr: '7x7', de: '7x7' },
  eight: { en: '8x8', nl: '8x8', fr: '8x8', de: '8x8' },
  nine: { en: '9x9', nl: '9x9', fr: '9x9', de: '9x9' },
  ten: { en: '10x10', nl: '10x10', fr: '10x10', de: '10x10' },
  twelve: { en: '12x12', nl: '12x12', fr: '12x12', de: '12x12' },
  fifteen: { en: '15x15', nl: '15x15', fr: '15x15', de: '15x15' },
  sixteen: { en: '16x16', nl: '16x16', fr: '16x16', de: '16x16' },
  none: { en: 'None', nl: 'Geen', fr: 'Aucune', de: 'Keine' },
  chaos: { en: 'Chaos', nl: 'Chaos', fr: 'Chaos', de: 'Chaos' },
  diagonal: { en: 'Diagonal', nl: 'Diagonaal', fr: 'Diagonale', de: 'Diagonal' },
  windows: { en: 'Windows', nl: 'Vensters', fr: 'Fenêtres', de: 'Fenster' },
  evenodd: { en: 'Even/odd', nl: 'Even/oneven', fr: 'Pair/impair', de: 'Gerade' },
  knight: { en: 'Knight', nl: 'Paard', fr: 'Cavalier', de: 'Springer' },
  king: { en: 'King', nl: 'Koning', fr: 'Roi', de: 'König' },
  dots: { en: 'Dots', nl: 'Stippen', fr: 'Points', de: 'Punkte' },
  greater: { en: 'Greater than', nl: 'Groter dan', fr: 'Plus grand', de: 'Größer als' },
  killer: { en: 'Killer', nl: 'Killer', fr: 'Killer', de: 'Killer' },
  thermo: { en: 'Thermo', nl: 'Thermo', fr: 'Thermo', de: 'Thermo' },

  // One line about each mode, on the start screen, and about each rule, in the New game pop-up
  aboutClassic: { en: 'One puzzle at your own pace', nl: 'Eén puzzel op je eigen tempo', fr: 'Une grille à votre rythme', de: 'Ein Rätsel in deinem Tempo' },
  aboutEndless: { en: 'Harder every time, 5 lives', nl: 'Steeds moeilijker, 5 levens', fr: 'Toujours plus dur, 5 vies', de: 'Immer schwerer, 5 Leben' },
  aboutTimed: { en: 'Win time with every digit', nl: 'Win tijd met elk cijfer', fr: 'Chaque chiffre fait gagner du temps', de: 'Jede Ziffer bringt Zeit' },
  aboutVariants: { en: 'Other sizes and extra rules', nl: 'Andere groottes en extra regels', fr: 'Autres tailles et règles en plus', de: 'Andere Größen und Zusatzregeln' },
  aboutNone: { en: 'Plain sudoku', nl: 'Gewone sudoku', fr: 'Sudoku normal', de: 'Normales Sudoku' },
  aboutChaos: { en: 'Boxes in random shapes', nl: 'Blokken in grillige vormen', fr: 'Des blocs aux formes irrégulières', de: 'Blöcke in zufälligen Formen' },
  aboutDiagonal: { en: 'Both diagonals count too', nl: 'Beide diagonalen tellen mee', fr: 'Les deux diagonales comptent aussi', de: 'Beide Diagonalen zählen mit' },
  aboutWindows: { en: 'Four extra boxes', nl: 'Vier extra blokken', fr: 'Quatre blocs en plus', de: 'Vier zusätzliche Blöcke' },
  aboutEvenodd: { en: 'Shaded squares are even', nl: 'Grijze vakjes zijn even', fr: 'Les cases grisées sont paires', de: 'Graue Felder sind gerade' },
  aboutKnight: { en: 'No equal digits a chess knight’s jump apart', nl: 'Nooit gelijke cijfers op een paardensprong', fr: 'Pas de chiffres égaux à un saut de cavalier', de: 'Keine gleichen Ziffern im Springerabstand' },
  aboutKing: { en: 'No equal digits touching at a corner', nl: 'Nooit gelijke cijfers die elkaar bij een hoek raken', fr: 'Pas de chiffres égaux qui se touchent par un coin', de: 'Keine gleichen Ziffern, die sich an einer Ecke berühren' },
  aboutDots: { en: 'White dot: 1 apart. Black dot: double', nl: 'Witte stip: verschil 1. Zwarte stip: dubbel', fr: 'Point blanc : écart de 1. Noir : le double', de: 'Weißer Punkt: Abstand 1. Schwarzer: doppelt' },
  aboutGreater: { en: 'The signs point to the smaller digit', nl: 'De tekens wijzen naar het kleinste cijfer', fr: 'Les signes pointent vers le plus petit chiffre', de: 'Die Zeichen zeigen auf die kleinere Ziffer' },
  aboutKiller: { en: 'Groups of squares add up to a total', nl: 'Groepen vakjes hebben samen een totaal', fr: 'Des groupes de cases ont un total', de: 'Gruppen von Feldern ergeben eine Summe' },
  aboutThermo: { en: 'Digits rise along the lines', nl: 'Cijfers lopen op langs de lijnen', fr: 'Les chiffres montent le long des lignes', de: 'Ziffern steigen entlang der Linien' },

  // The pop-up for a new game. {where} is for example "Medium, 3:12".
  sizeLabel: { en: 'Size', nl: 'Grootte', fr: 'Taille', de: 'Größe' },
  ruleLabel: { en: 'Extra rule', nl: 'Extra regel', fr: 'Règle en plus', de: 'Zusatzregel' },
  explainRule: { en: 'Explain this rule', nl: 'Leg deze regel uit', fr: 'Expliquer cette règle', de: 'Diese Regel erklären' },
  levelLabel: { en: 'Level', nl: 'Niveau', fr: 'Niveau', de: 'Stufe' },
  goOnWith: { en: 'Continue: {where}', nl: 'Verder: {where}', fr: 'Continuer : {where}', de: 'Weiter: {where}' },
  orStartNew: { en: 'Or start a new game. It replaces this one.', nl: 'Of begin een nieuw spel. Dat vervangt dit spel.', fr: 'Ou commencez une partie, qui remplacera celle-ci.', de: 'Oder starte ein neues Spiel. Es ersetzt dieses.' },

  // One line about each level
  manyDigits: { en: 'Plenty of digits to start from', nl: 'Veel cijfers om mee te beginnen', fr: 'Beaucoup de chiffres au départ', de: 'Viele Ziffern zum Start' },
  digitsAndSigns: { en: 'Many signs and a good number of digits', nl: 'Veel tekens en flink wat cijfers', fr: 'Beaucoup de signes et pas mal de chiffres', de: 'Viele Zeichen und etliche Ziffern' },
  someDigits: { en: 'A good number of digits to start from', nl: 'Flink wat cijfers om mee te beginnen', fr: 'Pas mal de chiffres au départ', de: 'Etliche Ziffern zum Start' },
  halfFilled: { en: 'Half the grid is filled in', nl: 'De helft is al ingevuld', fr: 'La moitié de la grille est remplie', de: 'Das halbe Gitter ist ausgefüllt' },
  fewerDigits: { en: 'Fewer digits, same simple logic', nl: 'Minder cijfers, zelfde simpele logica', fr: 'Moins de chiffres, même logique simple', de: 'Weniger Ziffern, gleiche einfache Logik' },
  needsPairs: { en: 'Needs pairs, so notes help', nl: 'Je hebt paren nodig, dus notities helpen', fr: 'Cherchez les paires, les notes aident', de: 'Du brauchst Paare, Notizen helfen' },
  needsPatterns: { en: 'Needs advanced patterns', nl: 'Je hebt lastige patronen nodig', fr: 'Demande des techniques avancées', de: 'Du brauchst schwierige Muster' },

  // The start screen: where you were
  bestRun: { en: 'Best run: {n} solved', nl: 'Beste reeks: {n} opgelost', fr: ['Meilleure série : {n} résolue', 'Meilleure série : {n} résolues'], de: 'Beste Serie: {n} gelöst' },
  puzzleNumber: { en: 'Puzzle {n}', nl: 'Puzzel {n}', fr: 'Grille {n}', de: 'Rätsel {n}' },
  timeLeft: { en: '{time} left', nl: 'nog {time}', fr: 'reste {time}', de: 'noch {time}' },
  lives: { en: ['{n} life', '{n} lives'], nl: ['{n} leven', '{n} levens'], fr: ['{n} vie', '{n} vies'], de: ['{n} Leben', '{n} Leben'] },
  dropRun: { en: 'Drop run?', nl: 'Reeks stoppen?', fr: 'Abandonner ?', de: 'Serie beenden?' },

  // While playing
  board: { en: 'Sudoku board', nl: 'Sudokubord', fr: 'Grille de sudoku', de: 'Sudoku-Gitter' },
  digitKeys: { en: 'Digits', nl: 'Cijfers', fr: 'Chiffres', de: 'Ziffern' },
  notes: { en: 'Notes', nl: 'Notities', fr: 'Notes', de: 'Notizen' },
  erase: { en: 'Erase', nl: 'Wissen', fr: 'Effacer', de: 'Löschen' },
  pause: { en: 'Pause', nl: 'Pauze', fr: 'Pause', de: 'Pause' },
  paused: { en: 'Paused', nl: 'Gepauzeerd', fr: 'En pause', de: 'Pausiert' },
  resume: { en: 'Resume', nl: 'Verder spelen', fr: 'Reprendre', de: 'Weiterspielen' },
  zoom: { en: 'Enlarge the board', nl: 'Bord vergroten', fr: 'Agrandir la grille', de: 'Gitter vergrößern' },
  next: { en: 'Next', nl: 'Volgende', fr: 'Suivante', de: 'Weiter' },
  newRun: { en: 'New run', nl: 'Nieuwe reeks', fr: 'Nouvelle série', de: 'Neue Serie' },
  digitLeft: { en: '{n} left', nl: 'nog {n}', fr: 'reste {n}', de: 'noch {n}' },
  digitDone: { en: 'done', nl: 'klaar', fr: 'fini', de: 'fertig' },
  solvedCount: { en: '{n} solved', nl: '{n} opgelost', fr: ['{n} résolue', '{n} résolues'], de: '{n} gelöst' },
  mistakes: { en: ['{n} mistake', '{n} mistakes'], nl: ['{n} fout', '{n} fouten'], fr: ['{n} erreur', '{n} erreurs'], de: ['{n} Fehler', '{n} Fehler'] },

  // Short messages above the keys
  zoomTip: { en: 'One finger moves, two fingers zoom.', nl: 'Eén vinger verschuift het bord, twee zoomen.', fr: 'Un doigt déplace, deux doigts zooment.', de: 'Ein Finger verschiebt, zwei Finger zoomen.' },
  partOfPuzzle: { en: 'That digit is part of the puzzle.', nl: 'Dat cijfer hoort bij de puzzel.', fr: 'Ce chiffre fait partie de la grille.', de: 'Diese Ziffer gehört zum Rätsel.' },
  wrongLivesLeft: { en: 'Wrong digit. {lives} left.', nl: 'Fout cijfer. Nog {lives}.', fr: 'Mauvais chiffre. Reste {lives}.', de: 'Falsche Ziffer. Noch {lives}.' },
  wrongTimeLost: { en: 'Wrong digit. {n} seconds lost.', nl: 'Fout cijfer. {n} seconden kwijt.', fr: 'Mauvais chiffre. {n} secondes perdues.', de: 'Falsche Ziffer. {n} Sekunden verloren.' },
  timeWon: { en: '+{n} seconds', nl: '+{n} seconden', fr: '+{n} secondes', de: '+{n} Sekunden' },
  eraseFirst: { en: 'Erase the digit first to make notes here.', nl: 'Wis eerst het cijfer om hier te noteren.', fr: 'Effacez d’abord le chiffre pour noter ici.', de: 'Lösche zuerst die Ziffer für Notizen.' },
  fullButWrong: {
    en: ['The board is full, but {n} digit is wrong.', 'The board is full, but {n} digits are wrong.'],
    nl: ['Het bord is vol, maar {n} cijfer is fout.', 'Het bord is vol, maar {n} cijfers zijn fout.'],
    fr: ['Grille pleine, mais {n} chiffre est faux.', 'Grille pleine, mais {n} chiffres sont faux.'],
    de: ['Alles voll, aber {n} Ziffer ist falsch.', 'Alles voll, aber {n} Ziffern sind falsch.']
  },
  noHintsLeft: { en: 'No hints left in this run.', nl: 'Geen hints meer in deze reeks.', fr: 'Plus d’indices dans cette série.', de: 'Keine Tipps mehr in dieser Serie.' },
  alreadyRight: { en: 'This square is already right. Pick another one for a hint.', nl: 'Dit vakje klopt al. Kies een ander voor een hint.', fr: 'Cette case est déjà juste. Choisissez-en une autre.', de: 'Dieses Feld stimmt schon. Wähle ein anderes.' },

  // For screen readers
  given: { en: 'given', nl: 'gegeven', fr: 'donné', de: 'vorgegeben' },
  wrong: { en: 'wrong', nl: 'fout', fr: 'faux', de: 'falsch' },
  shaded: { en: 'shaded', nl: 'grijs', fr: 'grisée', de: 'grau' },
  // {side} is one of the four sides below
  blackSign: { en: 'black dot {side}', nl: 'zwarte stip {side}', fr: 'point noir {side}', de: 'schwarzer Punkt {side}' },
  whiteSign: { en: 'white dot {side}', nl: 'witte stip {side}', fr: 'point blanc {side}', de: 'weißer Punkt {side}' },
  moreSign: { en: 'greater than the one {side}', nl: 'groter dan het vakje {side}', fr: 'plus grand que la case {side}', de: 'größer als das Feld {side}' },
  lessSign: { en: 'less than the one {side}', nl: 'kleiner dan het vakje {side}', fr: 'plus petit que la case {side}', de: 'kleiner als das Feld {side}' },
  inCage: { en: 'in a group of {n} with total {total}', nl: 'in een groep van {n} met totaal {total}', fr: 'dans un groupe de {n} avec total {total}', de: 'in einer Gruppe von {n} mit Summe {total}' },
  onLine: { en: 'step {n} of {total} on a line', nl: 'stap {n} van {total} op een lijn', fr: 'pas {n} sur {total} d’une ligne', de: 'Schritt {n} von {total} auf einer Linie' },
  rightSide: { en: 'on the right', nl: 'rechts', fr: 'à droite', de: 'rechts' },
  leftSide: { en: 'on the left', nl: 'links', fr: 'à gauche', de: 'links' },
  aboveSide: { en: 'above', nl: 'erboven', fr: 'au-dessus', de: 'darüber' },
  belowSide: { en: 'below', nl: 'eronder', fr: 'en dessous', de: 'darunter' },
  notesList: { en: 'notes {digits}', nl: 'notities {digits}', fr: 'notes {digits}', de: 'Notizen {digits}' },
  livesOf: { en: '{n} of {total} lives left', nl: 'nog {n} van {total} levens', fr: 'reste {n} vies sur {total}', de: 'noch {n} von {total} Leben' },
  timeLeftLong: { en: 'Time left {time}', nl: 'Resterende tijd {time}', fr: 'Temps restant {time}', de: 'Restzeit {time}' },

  // Options
  showMistakes: { en: 'Show mistakes right away', nl: 'Fouten meteen tonen', fr: 'Montrer les erreurs tout de suite', de: 'Fehler sofort zeigen' },
  showMistakesInfo: { en: 'Wrong digits turn red and are counted', nl: 'Foute cijfers worden rood en tellen mee', fr: 'Les chiffres faux passent au rouge et sont comptés', de: 'Falsche Ziffern werden rot und gezählt' },
  highlightSame: { en: 'Highlight matching digits', nl: 'Gelijke cijfers markeren', fr: 'Surligner les chiffres identiques', de: 'Gleiche Ziffern hervorheben' },
  highlightSameInfo: { en: 'Marks every copy of the selected digit', nl: 'Markeert alle cijfers die gelijk zijn aan het gekozen cijfer', fr: 'Marque tous les chiffres égaux au chiffre choisi', de: 'Markiert alle Ziffern, die der gewählten gleichen' },
  endRun: { en: 'End this run', nl: 'Deze reeks stoppen', fr: 'Terminer cette série', de: 'Diese Serie beenden' },
  endRunSure: { en: 'Tap again to end your run', nl: 'Tik nog eens om te stoppen', fr: 'Touchez encore pour terminer', de: 'Zum Beenden noch einmal tippen' },
  clearSure: { en: 'Tap again to clear your work', nl: 'Tik nog eens om alles te wissen', fr: 'Touchez encore pour tout effacer', de: 'Zum Löschen noch einmal tippen' },

  // How to play. {box} is one of the two texts below the main rule.
  mainRuleTitle: { en: 'The basics', nl: 'De basis', fr: 'Les bases', de: 'Die Grundregel' },
  gotIt: { en: 'Got it', nl: 'Begrepen', fr: 'Compris', de: 'Verstanden' },
  mainRule: {
    en: 'Fill every square so that each row, each column and each {box} holds the digits 1 to {size} once.',
    nl: 'Vul alle vakjes in, zodat elke rij, elke kolom en elk {box} de cijfers 1 tot {size} één keer bevat.',
    fr: 'Remplissez toutes les cases : chaque ligne, chaque colonne et chaque {box} contient une fois les chiffres de 1 à {size}.',
    de: 'Fülle alle Felder so aus, dass jede Zeile, jede Spalte und jeder {box} die Ziffern 1 bis {size} genau einmal enthält.'
  },
  // For 5x5 and 7x7, which have no boxes
  mainRuleNoBox: {
    en: 'Fill every square so that each row and each column holds the digits 1 to {size} once. This size has no boxes.',
    nl: 'Vul alle vakjes in, zodat elke rij en elke kolom de cijfers 1 tot {size} één keer bevat. Op dit formaat zijn er geen blokken.',
    fr: 'Remplissez toutes les cases : chaque ligne et chaque colonne contient une fois les chiffres de 1 à {size}. Cette taille n’a pas de blocs.',
    de: 'Fülle alle Felder so aus, dass jede Zeile und jede Spalte die Ziffern 1 bis {size} genau einmal enthält. Diese Größe hat keine Blöcke.'
  },
  boxNormal: { en: '{rows} by {columns} box', nl: 'blok van {rows} bij {columns}', fr: 'bloc de {rows} sur {columns}', de: '{rows}-mal-{columns}-Block' },
  boxOutlined: { en: 'outlined box', nl: 'omlijnd blok', fr: 'bloc entouré', de: 'umrandete Block' },
  oneSolution: {
    en: 'Every puzzle has exactly one solution, and you never need to guess.',
    nl: 'Elke puzzel heeft precies één oplossing en je hoeft nooit te gokken.',
    fr: 'Chaque grille a une seule solution, et vous n’avez jamais besoin de deviner.',
    de: 'Jedes Rätsel hat genau eine Lösung, und du musst nie raten.'
  },
  ruleChaos: {
    en: 'The boxes have irregular shapes. Each one has a thick outline and its own colour.',
    nl: 'De blokken hebben grillige vormen. Elk blok heeft een dikke rand en een eigen kleur.',
    fr: 'Les blocs ont des formes irrégulières. Chacun a un contour épais et sa propre couleur.',
    de: 'Die Blöcke haben unregelmäßige Formen. Jeder hat einen dicken Rand und eine eigene Farbe.'
  },
  ruleDiagonal: {
    en: 'Both coloured diagonals must also hold 1 to {size} once.',
    nl: 'Ook op de twee gekleurde diagonalen staat elk cijfer van 1 tot {size} één keer.',
    fr: 'Les deux diagonales colorées contiennent aussi une fois les chiffres de 1 à {size}.',
    de: 'Auch die beiden farbigen Diagonalen enthalten 1 bis {size} genau einmal.'
  },
  ruleWindows: {
    en: 'The four coloured boxes inside the grid must also hold 1 to 9 once.',
    nl: 'Ook de vier gekleurde blokken in het bord bevatten elk cijfer van 1 tot 9 één keer.',
    fr: 'Les quatre blocs colorés dans la grille contiennent aussi une fois les chiffres de 1 à 9.',
    de: 'Auch die vier farbigen Blöcke im Gitter enthalten 1 bis 9 genau einmal.'
  },
  ruleEvenodd: {
    en: 'Shaded squares only take even digits ({even}). The other squares can take any digit, odd or even.',
    nl: 'In grijze vakjes passen alleen even cijfers ({even}). In de andere vakjes kan elk cijfer staan, even of oneven.',
    fr: 'Les cases grisées n’acceptent que les chiffres pairs ({even}). Les autres acceptent tous les chiffres, pairs ou impairs.',
    de: 'In graue Felder passen nur gerade Ziffern ({even}). In den anderen kann jede Ziffer stehen, gerade oder ungerade.'
  },
  ruleKnight: {
    en: 'Two squares that are a chess knight’s jump apart (two steps one way and one step sideways) never hold the same digit.',
    nl: 'Twee vakjes op een paardensprong van elkaar (twee stappen recht en één opzij, zoals bij schaken) bevatten nooit hetzelfde cijfer.',
    fr: 'Deux cases à un saut de cavalier l’une de l’autre (deux pas tout droit et un de côté, comme aux échecs) ne contiennent jamais le même chiffre.',
    de: 'Zwei Felder im Springerabstand (zwei Schritte geradeaus und einer zur Seite, wie beim Schach) enthalten nie dieselbe Ziffer.'
  },
  ruleKing: {
    en: 'Two squares that touch at a corner never hold the same digit.',
    nl: 'Twee vakjes die elkaar bij een hoek raken, bevatten nooit hetzelfde cijfer.',
    fr: 'Deux cases qui se touchent par un coin ne contiennent jamais le même chiffre.',
    de: 'Zwei Felder, die sich an einer Ecke berühren, enthalten nie dieselbe Ziffer.'
  },
  ruleDots: {
    en: 'With a white dot between two squares, the digits differ by 1. With a black dot, one digit is double the other. Between 1 and 2 the dot is always black. All dots are shown, so no dot means neither of the two.',
    nl: 'Bij een witte stip tussen twee vakjes verschillen de cijfers 1. Bij een zwarte stip is het ene cijfer het dubbele van het andere. Tussen 1 en 2 is de stip altijd zwart. Alle stippen staan er, dus geen stip betekent geen van beide.',
    fr: 'Un point blanc entre deux cases : les chiffres ont un écart de 1. Un point noir : l’un est le double de l’autre. Entre 1 et 2, le point est toujours noir. Tous les points sont indiqués : sans point, ce n’est ni l’un ni l’autre.',
    de: 'Bei einem weißen Punkt zwischen zwei Feldern unterscheiden sich die Ziffern um 1. Bei einem schwarzen ist eine doppelt so groß wie die andere. Zwischen 1 und 2 ist der Punkt immer schwarz. Alle Punkte sind eingezeichnet: Kein Punkt heißt, dass beides nicht gilt.'
  },
  ruleGreater: {
    en: 'The signs between squares in the same box point to the smaller digit.',
    nl: 'De tekens tussen vakjes in hetzelfde blok wijzen naar het kleinste cijfer.',
    fr: 'Les signes entre les cases d’un même bloc pointent vers le plus petit chiffre.',
    de: 'Die Zeichen zwischen den Feldern eines Blocks zeigen auf die kleinere Ziffer.'
  },
  ruleGreaterNoBox: {
    en: 'The signs between the squares point to the smaller digit.',
    nl: 'De tekens tussen de vakjes wijzen naar het kleinste cijfer.',
    fr: 'Les signes entre les cases pointent vers le plus petit chiffre.',
    de: 'Die Zeichen zwischen den Feldern zeigen auf die kleinere Ziffer.'
  },
  ruleKiller: {
    en: 'The digits in a dashed group add up to the small number in its corner. A digit never appears twice in one group. A handy trick: every row and every column adds up to {sum}.',
    nl: 'De cijfers in een groep met een stippellijn zijn samen het kleine getal in de hoek. In één groep staat nooit twee keer hetzelfde cijfer. Een handige truc: elke rij en elke kolom is samen {sum}.',
    fr: 'Les chiffres d’un groupe en pointillés ont pour somme le petit nombre dans le coin. Un chiffre n’apparaît jamais deux fois dans un groupe. Une astuce : chaque ligne et chaque colonne a pour somme {sum}.',
    de: 'Die Ziffern in einer gestrichelten Gruppe ergeben zusammen die kleine Zahl in der Ecke. In einer Gruppe steht nie zweimal dieselbe Ziffer. Ein nützlicher Trick: Jede Zeile und jede Spalte ergibt zusammen {sum}.'
  },
  ruleThermo: {
    en: 'The digits on a line rise with every step, starting from the round end. They do not have to follow each other: 2, 5, 6 is fine.',
    nl: 'De cijfers op een lijn worden bij elke stap hoger, vanaf het ronde uiteinde. Ze hoeven niet op elkaar te volgen: 2, 5, 6 mag.',
    fr: 'Les chiffres sur une ligne augmentent à chaque pas, à partir du bout rond. Ils ne doivent pas forcément se suivre : 2, 5, 6 est permis.',
    de: 'Die Ziffern auf einer Linie werden mit jedem Schritt höher, vom runden Ende aus. Sie müssen nicht direkt aufeinander folgen: 2, 5, 6 ist erlaubt.'
  },
  notesRule: {
    en: 'Notes are small reminders of the digits that could still fit.',
    nl: 'Notities zijn kleine geheugensteuntjes: de cijfers die nog kunnen passen.',
    fr: 'Les notes sont de petits rappels des chiffres encore possibles.',
    de: 'Notizen sind kleine Merkhilfen für die Ziffern, die noch passen könnten.'
  },
  timedRules: {
    en: 'In Timed, a correct digit adds 10 seconds and a wrong one costs 10. Each square pays only once, and hints add no time. Solve a puzzle and the next, harder one follows on the same clock.',
    nl: 'Bij Op tijd levert een juist cijfer 10 seconden op en kost een fout cijfer er 10. Elk vakje telt maar één keer en hints geven geen tijd. Los je een puzzel op, dan volgt een moeilijkere op dezelfde klok.',
    fr: 'En mode Chrono, un chiffre juste ajoute 10 secondes et un chiffre faux en coûte 10. Chaque case ne compte qu’une fois et les indices n’ajoutent pas de temps. Après chaque grille, une plus difficile suit sur le même chrono.',
    de: 'Bei „Auf Zeit“ bringt eine richtige Ziffer 10 Sekunden, eine falsche kostet 10. Jedes Feld zählt nur einmal, und Tipps bringen keine Zeit. Nach jedem Rätsel folgt ein schwereres auf derselben Uhr.'
  },
  endlessRules: {
    en: 'In Endless, every wrong digit costs a life, also if you undo it. Lives and hints carry over to the next puzzle. The run ends when your lives are gone.',
    nl: 'Bij Eindeloos kost elk fout cijfer een leven, ook als je het ongedaan maakt. Levens en hints gaan mee naar de volgende puzzel. De reeks stopt als je levens op zijn.',
    fr: 'En mode Sans fin, chaque chiffre faux coûte une vie, même si vous l’annulez. Les vies et les indices restants passent à la grille suivante. La série se termine quand vous n’avez plus de vies.',
    de: 'Bei „Endlos“ kostet jede falsche Ziffer ein Leben, auch wenn du sie zurücknimmst. Leben und Tipps nimmst du ins nächste Rätsel mit. Die Serie endet, wenn alle Leben weg sind.'
  },

  // The pop-up at the end
  timeIsUp: { en: 'Time is up', nl: 'De tijd is om', fr: 'Temps écoulé', de: 'Die Zeit ist um' },
  runOver: { en: 'Run over', nl: 'Einde van de reeks', fr: 'Fin de la série', de: 'Serie beendet' },
  runResult: {
    en: ['You solved {n} puzzle in {time}.', 'You solved {n} puzzles in {time}.'],
    nl: ['Je hebt {n} puzzel opgelost in {time}.', 'Je hebt {n} puzzels opgelost in {time}.'],
    fr: ['Vous avez résolu {n} grille en {time}.', 'Vous avez résolu {n} grilles en {time}.'],
    de: ['Du hast {n} Rätsel in {time} gelöst.', 'Du hast {n} Rätsel in {time} gelöst.']
  },
  isBestRun: { en: 'That is your best run.', nl: 'Dat is je beste reeks.', fr: 'C’est votre meilleure série.', de: 'Das ist deine beste Serie.' },
  yourBestRun: { en: 'Your best run is {n}.', nl: 'Je beste reeks is {n}.', fr: 'Votre meilleure série est de {n}.', de: 'Deine beste Serie ist {n}.' },
  puzzleSolved: { en: 'Puzzle {n} solved!', nl: 'Puzzel {n} opgelost!', fr: 'Grille {n} résolue !', de: 'Rätsel {n} gelöst!' },
  clockAndHints: { en: '{time} on the clock and {hints} left.', nl: 'Nog {time} op de klok en {hints}.', fr: 'Il reste {time} au chrono et {hints}.', de: 'Noch {time} auf der Uhr und {hints}.' },
  livesAndHints: { en: '{lives} and {hints} left.', nl: 'Nog {lives} en {hints}.', fr: 'Il reste {lives} et {hints}.', de: 'Noch {lives} und {hints}.' },
  nextIsHarder: { en: 'The next one is a little harder.', nl: 'De volgende is iets moeilijker.', fr: 'La suivante est un peu plus difficile.', de: 'Das nächste ist etwas schwerer.' },
  hardestReached: { en: 'It does not get harder than this. Keep going!', nl: 'Moeilijker dan dit wordt het niet. Ga zo door!', fr: 'Cela ne devient pas plus difficile. Continuez !', de: 'Schwerer wird es nicht. Weiter so!' },
  nextPuzzle: { en: 'Next puzzle', nl: 'Volgende puzzel', fr: 'Grille suivante', de: 'Nächstes Rätsel' },

  // The statistics page
  statRuns: { en: 'Runs', nl: 'Reeksen', fr: 'Séries', de: 'Serien' },
  statMostSolved: { en: 'Most solved', nl: 'Meest opgelost', fr: 'Record de grilles', de: 'Meiste gelöst' }
};
