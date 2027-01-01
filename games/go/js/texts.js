/*
  Go, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Who starts" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Go', nl: 'Go', fr: 'Go', de: 'Go' },

  // Ways to play
  nine: { en: '9 × 9', nl: '9 × 9', fr: '9 × 9', de: '9 × 9' },
  nineAbout: { en: 'A small board, the best way to start', nl: 'Een klein bord, de beste manier om te beginnen', fr: 'Un petit plateau, idéal pour débuter', de: 'Ein kleines Brett, der beste Einstieg' },
  thirteen: { en: '13 × 13', nl: '13 × 13', fr: '13 × 13', de: '13 × 13' },
  thirteenAbout: { en: 'More room, about half an hour', nl: 'Meer ruimte, ongeveer een halfuur', fr: 'Plus d’espace, environ une demi-heure', de: 'Mehr Platz, etwa eine halbe Stunde' },
  nineteen: { en: '19 × 19', nl: '19 × 19', fr: '19 × 19', de: '19 × 19' },
  nineteenAbout: { en: 'The full board, for a long evening', nl: 'Het volle bord, voor een lange avond', fr: 'Le grand plateau, pour une longue soirée', de: 'Das volle Brett, für einen langen Abend' },
  capture: { en: 'First capture', nl: 'Eerste vangst', fr: 'Première prise', de: 'Erster Fang' },
  captureAbout: { en: 'Whoever takes a stone first, wins', nl: 'Wie als eerste een steen pakt, wint', fr: 'Le premier qui prend une pierre gagne', de: 'Wer zuerst einen Stein fängt, gewinnt' },
  headStart: { en: 'Head start', nl: 'Voorsprong', fr: 'Avance', de: 'Vorsprung' },
  headStartAbout: { en: 'Start with three stones on the board', nl: 'Begin met drie stenen op het bord', fr: 'Commencer avec trois pierres posées', de: 'Beginne mit drei Steinen auf dem Brett' },
  surprise: { en: 'Surprise', nl: 'Verrassing', fr: 'Surprise', de: 'Überraschung' },
  surpriseAbout: { en: 'Six stones lie ready, different every time', nl: 'Er liggen zes stenen klaar, elke keer anders', fr: 'Six pierres déjà posées, jamais les mêmes', de: 'Sechs Steine liegen bereit, jedes Mal anders' },
  oneColour: { en: 'One colour', nl: 'Eén kleur', fr: 'Une seule couleur', de: 'Eine Farbe' },
  oneColourAbout: { en: 'All stones look the same: remember which are yours', nl: 'Alle stenen zien er hetzelfde uit: onthoud welke van jou zijn', fr: 'Toutes les pierres se ressemblent : retenez les vôtres', de: 'Alle Steine sehen gleich aus: Merk dir deine' },
  endless: { en: 'Without edges', nl: 'Zonder rand', fr: 'Sans bords', de: 'Ohne Rand' },
  endlessAbout: { en: 'The board goes on at the other side', nl: 'Het bord loopt aan de overkant door', fr: 'Le plateau continue de l’autre côté', de: 'Das Brett geht auf der anderen Seite weiter' },

  // Levels
  easyInfo: { en: 'Often puts a stone just anywhere', nl: 'Legt vaak zomaar ergens een steen', fr: 'Pose souvent une pierre au hasard', de: 'Setzt oft einfach irgendwohin einen Stein' },
  mediumInfo: { en: 'Knows the basics, but overlooks things', nl: 'Kent de basis, maar ziet dingen over het hoofd', fr: 'Connaît les bases, mais oublie des choses', de: 'Kennt die Grundlagen, übersieht aber manches' },
  hardInfo: { en: 'Plays without silly mistakes', nl: 'Speelt zonder domme fouten', fr: 'Joue sans erreurs bêtes', de: 'Spielt ohne dumme Fehler' },
  expertInfo: { en: 'Thinks longer and reads further ahead', nl: 'Denkt langer na en leest verder vooruit', fr: 'Réfléchit plus longtemps et voit plus loin', de: 'Denkt länger nach und liest weiter voraus' },

  // During the game
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  tapPoint: { en: 'Tap where two lines cross to put down a stone', nl: 'Tik op een kruispunt om een steen te leggen', fr: 'Touchez un croisement pour poser une pierre', de: 'Tippe auf eine Kreuzung, um einen Stein zu setzen' },
  tapFirst: { en: 'Surround a stone before you are surrounded', nl: 'Omsingel een steen voor je zelf omsingeld wordt', fr: 'Encerclez une pierre avant d’être encerclé', de: 'Umzingle einen Stein, bevor es dir passiert' },
  tapAgain: { en: 'Tap once more to put the stone here', nl: 'Tik nog eens om de steen hier te leggen', fr: 'Touchez encore pour poser la pierre ici', de: 'Tippe noch einmal, um den Stein hier zu setzen' },
  placeHere: { en: 'Put it here', nl: 'Leg hier', fr: 'Poser ici', de: 'Hier setzen' },
  otherPassed: { en: 'The other player passed. If you pass too, we count.', nl: 'De ander heeft gepast. Pas jij ook, dan tellen we.', fr: 'L’adversaire a passé. Si vous passez aussi, on compte.', de: 'Der andere hat gepasst. Passt du auch, wird gezählt.' },
  hasPassed: { en: '{name}: pass', nl: '{name}: pas', fr: '{name} : passe', de: '{name}: gepasst' },
  pass: { en: 'Pass', nl: 'Passen', fr: 'Passer', de: 'Passen' },
  noAir: { en: 'Not here: the stone would have no free point', nl: 'Niet hier: de steen zou geen vrij punt hebben', fr: 'Pas ici : la pierre n’aurait aucune liberté', de: 'Nicht hier: Der Stein hätte keinen freien Punkt' },
  koNow: { en: 'Not yet: the same board may not come back. Play elsewhere first.', nl: 'Nog niet: hetzelfde bord mag niet terugkomen. Speel eerst ergens anders.', fr: 'Pas encore : la même position ne peut pas revenir. Jouez d’abord ailleurs.', de: 'Noch nicht: Dasselbe Brett darf nicht wiederkommen. Spiel erst woanders.' },
  tryPoint: { en: 'Try the marked point', nl: 'Probeer het gemarkeerde punt', fr: 'Essayez le point marqué', de: 'Versuch den markierten Punkt' },
  tryPass: { en: 'There is nothing left to win: pass', nl: 'Er valt niets meer te winnen: pas', fr: 'Il n’y a plus rien à gagner : passez', de: 'Es gibt nichts mehr zu holen: Passe' },
  takenShort: { en: '+{n}', nl: '+{n}', fr: '+{n}', de: '+{n}' },
  takenCount: { en: 'Stones taken: {n}', nl: 'Stenen gepakt: {n}', fr: 'Pierres prises : {n}', de: 'Steine gefangen: {n}' },

  // An invitation with a head start
  youAhead: { en: 'You get the three stones', nl: 'Jij krijgt de drie stenen', fr: 'Les trois pierres sont à vous', de: 'Du bekommst die drei Steine' },
  friendAhead: { en: 'Your friend gets the three stones', nl: 'Je vriend krijgt de drie stenen', fr: 'Votre ami reçoit les trois pierres', de: 'Dein Freund bekommt die drei Steine' },

  // Counting
  checkCount: { en: '{score}. Is a pale stone not dead? Then play on.', nl: '{score}. Is een bleke steen niet dood? Speel dan verder.', fr: '{score}. Une pierre pâle n’est pas morte ? Continuez.', de: '{score}. Ist ein blasser Stein nicht tot? Dann spiel weiter.' },
  checkTogether: { en: '{score}. Tap stones that are dead, or alive after all.', nl: '{score}. Tik op stenen die dood zijn, of toch nog leven.', fr: '{score}. Touchez les pierres mortes, ou vivantes finalement.', de: '{score}. Tippe auf Steine, die tot sind oder doch leben.' },
  friendAgrees: { en: '{score}. {name} agrees. Do you?', nl: '{score}. {name} gaat akkoord. Jij ook?', fr: '{score}. {name} est d’accord. Et vous ?', de: '{score}. {name} ist einverstanden. Du auch?' },
  friendChecks: { en: '{score}. Now {name} checks the count.', nl: '{score}. Nu kijkt {name} de telling na.', fr: '{score}. {name} vérifie maintenant le compte.', de: '{score}. Jetzt prüft {name} die Zählung.' },
  playOn: { en: 'Play on', nl: 'Verder spelen', fr: 'Continuer', de: 'Weiterspielen' },
  agree: { en: 'That is right', nl: 'Klopt', fr: 'C’est juste', de: 'Stimmt' },

  // The board, for screen readers
  black: { en: 'black', nl: 'zwart', fr: 'noir', de: 'Schwarz' },
  white: { en: 'white', nl: 'wit', fr: 'blanc', de: 'Weiß' },
  aStone: { en: 'a stone', nl: 'een steen', fr: 'une pierre', de: 'ein Stein' },
  dead: { en: 'dead', nl: 'dood', fr: 'morte', de: 'tot' },

  // The end
  endTaken: { en: 'The first stone is taken.', nl: 'De eerste steen is gepakt.', fr: 'La première pierre est prise.', de: 'Der erste Stein ist gefangen.' },
  endStuck: { en: 'There was no point left to play.', nl: 'Er was geen punt meer om te spelen.', fr: 'Il ne restait aucun point à jouer.', de: 'Es gab keinen Punkt mehr zum Spielen.' },
  endKomi: { en: 'That includes {n} points for white, because black started.', nl: 'Daarin zitten {n} punten voor wit, omdat zwart begon.', fr: 'Cela comprend {n} points pour blanc, car noir a commencé.', de: 'Darin sind {n} Punkte für Weiß, weil Schwarz begonnen hat.' },

  // Statistics
  statTaken: { en: 'Stones taken', nl: 'Stenen gepakt', fr: 'Pierres prises', de: 'Steine gefangen' },
  statAhead: { en: 'Biggest lead', nl: 'Grootste voorsprong', fr: 'Plus grand écart', de: 'Größter Vorsprung' },

  // Options
  askFirst: { en: 'Tap twice on a big board', nl: 'Twee keer tikken op een groot bord', fr: 'Toucher deux fois sur un grand plateau', de: 'Auf großen Brettern zweimal tippen' },
  askFirstInfo: { en: 'The first tap shows where the stone will be', nl: 'De eerste tik toont waar de steen komt', fr: 'Le premier appui montre où sera la pierre', de: 'Der erste Tipp zeigt, wo der Stein liegen wird' },

  // Rules
  ruleStart: {
    en: 'Take turns to put a stone where two lines cross. Black starts. Stones never move. The goal is to surround more points than the other player.',
    nl: 'Leg om de beurt een steen op een kruispunt van lijnen. Zwart begint. Stenen verschuiven nooit. Het doel is meer punten omsingelen dan de ander.',
    fr: 'Posez à tour de rôle une pierre à un croisement. Noir commence. Les pierres ne bougent jamais. Le but est d’entourer plus de points que l’adversaire.',
    de: 'Setzt abwechselnd einen Stein auf eine Kreuzung. Schwarz beginnt. Steine werden nie verschoben. Ziel ist es, mehr Punkte zu umschließen als der andere.'
  },
  ruleFirst: {
    en: 'Take turns to put a stone where two lines cross. Whoever takes a stone of the other player first, wins. You may not pass.',
    nl: 'Leg om de beurt een steen op een kruispunt van lijnen. Wie als eerste een steen van de ander pakt, wint. Passen mag niet.',
    fr: 'Posez à tour de rôle une pierre à un croisement. Le premier qui prend une pierre adverse gagne. On ne peut pas passer.',
    de: 'Setzt abwechselnd einen Stein auf eine Kreuzung. Wer zuerst einen fremden Stein fängt, gewinnt. Passen ist nicht erlaubt.'
  },
  ruleAir: {
    en: 'A stone needs a free point beside it, along the lines. Stones of one colour that touch each other share their free points. When the last free point is gone, all of them are taken off the board.',
    nl: 'Een steen heeft een vrij punt naast zich nodig, langs de lijnen. Stenen van één kleur die elkaar raken, delen hun vrije punten. Is het laatste vrije punt weg, dan gaan ze allemaal van het bord.',
    fr: 'Une pierre a besoin d’un point libre à côté d’elle, le long des lignes. Les pierres d’une couleur qui se touchent partagent leurs points libres. Quand le dernier disparaît, elles sont toutes prises.',
    de: 'Ein Stein braucht einen freien Punkt neben sich, entlang der Linien. Steine einer Farbe, die sich berühren, teilen ihre freien Punkte. Ist der letzte freie Punkt weg, werden alle vom Brett genommen.'
  },
  ruleSuicide: {
    en: 'You may not put a stone where it has no free point, unless it takes stones there. So a group with two separate holes inside can never be taken.',
    nl: 'Je mag geen steen leggen waar hij geen vrij punt heeft, behalve als hij daar stenen pakt. Een groep met twee aparte gaten erin kan dus nooit gepakt worden.',
    fr: 'Vous ne pouvez pas poser une pierre sans point libre, sauf si elle prend des pierres. Un groupe avec deux trous séparés ne peut donc jamais être pris.',
    de: 'Du darfst keinen Stein setzen, der keinen freien Punkt hat, außer er fängt dort Steine. Eine Gruppe mit zwei getrennten Löchern kann also nie gefangen werden.'
  },
  ruleKo: {
    en: 'The board may not become the same as it just was. So you cannot take back a single stone right away: first play somewhere else.',
    nl: 'Het bord mag niet opnieuw worden zoals het net was. Je kunt één steen dus niet meteen terugpakken: speel eerst ergens anders.',
    fr: 'Le plateau ne peut pas redevenir comme il vient d’être. Vous ne pouvez donc pas reprendre aussitôt une pierre seule : jouez d’abord ailleurs.',
    de: 'Das Brett darf nicht wieder so werden, wie es gerade war. Einen einzelnen Stein kannst du also nicht sofort zurückfangen: Spiel erst woanders.'
  },
  ruleEnd: {
    en: 'Nothing left to win? Then pass. After two passes in a row we count: your stones on the board, and the empty points that only you surround. Stones that cannot be saved are dead and count for the other player.',
    nl: 'Valt er niets meer te winnen? Pas dan. Na twee keer passen na elkaar tellen we: jouw stenen op het bord en de lege punten die alleen jij omsingelt. Stenen die niet meer te redden zijn, zijn dood en tellen voor de ander.',
    fr: 'Plus rien à gagner ? Passez. Après deux passes de suite, on compte : vos pierres sur le plateau et les points vides que vous seul entourez. Les pierres impossibles à sauver sont mortes et comptent pour l’adversaire.',
    de: 'Nichts mehr zu holen? Dann passe. Nach zweimal Passen hintereinander wird gezählt: deine Steine auf dem Brett und die leeren Punkte, die nur du umschließt. Steine, die nicht zu retten sind, sind tot und zählen für den anderen.'
  },
  ruleKomi: {
    en: 'White gets {n} extra points, because black has the first move.',
    nl: 'Wit krijgt {n} punten extra, omdat zwart de eerste zet heeft.',
    fr: 'Blanc reçoit {n} points de plus, car noir joue en premier.',
    de: 'Weiß bekommt {n} Punkte extra, weil Schwarz den ersten Zug hat.'
  },
  ruleKomiAhead: {
    en: 'White gets {n} point, only so that there is never a draw.',
    nl: 'Wit krijgt {n} punt, alleen zodat het nooit gelijk kan worden.',
    fr: 'Blanc reçoit {n} point, seulement pour éviter l’égalité.',
    de: 'Weiß bekommt {n} Punkt, nur damit es nie unentschieden ausgeht.'
  },
  ruleAhead: {
    en: 'You (or player 1) play black and already have three stones on the board. White starts. A good way to play against someone stronger.',
    nl: 'Jij (of speler 1) speelt met zwart en hebt al drie stenen op het bord. Wit begint. Een goede manier om tegen een sterkere speler te spelen.',
    fr: 'Vous (ou le joueur 1) jouez les noirs et avez déjà trois pierres posées. Blanc commence. Idéal contre un joueur plus fort.',
    de: 'Du (oder Spieler 1) spielst Schwarz und hast schon drei Steine auf dem Brett. Weiß beginnt. Gut, um gegen Stärkere zu spielen.'
  },
  ruleAheadOnline: {
    en: 'Black already has three stones on the board, and White starts. In the next game the other player gets them.',
    nl: 'Zwart heeft al drie stenen op het bord, en wit begint. In het volgende spel krijgt de ander ze.',
    fr: 'Noir a déjà trois pierres posées, et Blanc commence. À la partie suivante, elles sont pour l’autre joueur.',
    de: 'Schwarz hat schon drei Steine auf dem Brett, und Weiß beginnt. Im nächsten Spiel bekommt sie der andere.'
  },
  ruleSurprise: {
    en: 'Here three stones of each colour already lie on the board, always across from each other.',
    nl: 'Hier liggen al drie stenen van elke kleur op het bord, altijd recht tegenover elkaar.',
    fr: 'Ici, trois pierres de chaque couleur sont déjà posées, toujours face à face.',
    de: 'Hier liegen schon drei Steine jeder Farbe auf dem Brett, immer einander gegenüber.'
  },
  ruleOneColour: {
    en: 'Here all stones have the same colour. You must remember whose they are. The real colours come back when we count.',
    nl: 'Hier hebben alle stenen dezelfde kleur. Je moet onthouden van wie ze zijn. Bij het tellen komen de echte kleuren terug.',
    fr: 'Ici, toutes les pierres ont la même couleur. À vous de retenir à qui elles sont. Les vraies couleurs reviennent au moment de compter.',
    de: 'Hier haben alle Steine dieselbe Farbe. Du musst dir merken, wem sie gehören. Beim Zählen kommen die echten Farben zurück.'
  },
  ruleEndless: {
    en: 'Here the board has no edges: whoever leaves it on the right, comes back on the left, and the same from top to bottom. The pale stones around the board show what lies on the other side.',
    nl: 'Hier heeft het bord geen rand: wie er rechts af gaat, komt links terug, en van boven naar onder net zo. De bleke stenen rond het bord tonen wat er aan de andere kant ligt.',
    fr: 'Ici, le plateau n’a pas de bords : qui sort à droite revient à gauche, et de même de haut en bas. Les pierres pâles autour montrent ce qui se trouve de l’autre côté.',
    de: 'Hier hat das Brett keinen Rand: Wer es rechts verlässt, kommt links zurück, und genauso von oben nach unten. Die blassen Steine ringsum zeigen, was auf der anderen Seite liegt.'
  },
  ruleTip: {
    en: 'Tip: start near the corners, there you need the fewest stones to surround something. Then come the sides, and the middle last.',
    nl: 'Tip: begin bij de hoeken, daar heb je de minste stenen nodig om iets te omsingelen. Daarna komen de zijkanten, en het midden het laatst.',
    fr: 'Astuce : commencez près des coins, c’est là qu’il faut le moins de pierres. Viennent ensuite les côtés, et le centre en dernier.',
    de: 'Tipp: Beginne bei den Ecken, dort brauchst du die wenigsten Steine. Dann kommen die Seiten, und die Mitte zuletzt.'
  },
  ruleTipFirst: {
    en: 'Tip: a stone with only one free point left is in danger. Look for those first, yours and those of the other player.',
    nl: 'Tip: een steen met nog maar één vrij punt is in gevaar. Zoek die eerst, bij jezelf en bij de ander.',
    fr: 'Astuce : une pierre qui n’a plus qu’un point libre est en danger. Cherchez-les d’abord, chez vous et chez l’adversaire.',
    de: 'Tipp: Ein Stein mit nur noch einem freien Punkt ist in Gefahr. Such diese zuerst, bei dir und beim anderen.'
  },
  ruleComputer: {
    en: 'The computer player is GNU Go, a free program that people have worked on since 1999.',
    nl: 'De computerspeler is GNU Go, een vrij programma waar mensen al sinds 1999 aan werkten.',
    fr: 'L’ordinateur joue avec GNU Go, un programme libre commencé en 1999.',
    de: 'Der Computerspieler ist GNU Go, ein freies Programm, das 1999 begonnen wurde.'
  }
};
