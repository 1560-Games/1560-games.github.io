/*
  Corner to Corner, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Players in all" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Corner to Corner', nl: 'Hoek aan hoek', fr: 'De coin en coin', de: 'Ecke an Ecke' },

  // Ways to play
  classicAbout: { en: 'The big board, for two to four players', nl: 'Het grote bord, voor twee tot vier spelers', fr: 'Le grand plateau, de deux à quatre joueurs', de: 'Das große Brett, für zwei bis vier Spieler' },
  duel: { en: 'Duel', nl: 'Duel', fr: 'Duel', de: 'Duell' },
  duelAbout: { en: 'A smaller board for two, about ten minutes', nl: 'Een kleiner bord voor twee, ongeveer tien minuten', fr: 'Un plateau plus petit pour deux, dix minutes environ', de: 'Ein kleineres Brett für zwei, etwa zehn Minuten' },
  small: { en: 'Small', nl: 'Klein', fr: 'Petit', de: 'Klein' },
  smallAbout: { en: 'Nine small pieces, good for learning', nl: 'Negen kleine stukken, goed om te leren', fr: 'Neuf petites pièces, idéal pour apprendre', de: 'Neun kleine Teile, gut zum Lernen' },
  stones: { en: 'Stones', nl: 'Stenen', fr: 'Pierres', de: 'Steine' },
  stonesAbout: { en: 'A duel around ten blocked squares', nl: 'Een duel rond tien versperde vakjes', fr: 'Un duel autour de dix cases bloquées', de: 'Ein Duell um zehn gesperrte Felder' },
  anywhere: { en: 'Start anywhere', nl: 'Vrije start', fr: 'Départ libre', de: 'Freier Start' },
  anywhereAbout: { en: 'A duel without starting points', nl: 'Een duel zonder startpunten', fr: 'Un duel sans points de départ', de: 'Ein Duell ohne Startpunkte' },
  partners: { en: 'Partners', nl: 'Partners', fr: 'Partenaires', de: 'Partner' },
  partnersAbout: { en: 'Two against two on the big board', nl: 'Twee tegen twee op het grote bord', fr: 'Deux contre deux sur le grand plateau', de: 'Zwei gegen zwei auf dem großen Brett' },

  // Levels
  easyInfo: { en: 'Puts a piece wherever it fits', nl: 'Legt een stuk waar het toevallig past', fr: 'Pose une pièce là où elle rentre', de: 'Legt ein Teil dahin, wo es gerade passt' },
  mediumInfo: { en: 'Looks for room, but misses chances', nl: 'Zoekt ruimte, maar mist kansen', fr: 'Cherche de la place, mais rate des occasions', de: 'Sucht Platz, übersieht aber Chancen' },
  hardInfo: { en: 'Keeps its corners open and closes yours', nl: 'Houdt zijn hoeken open en sluit die van jou', fr: 'Garde ses coins ouverts et ferme les vôtres', de: 'Hält seine Ecken offen und schließt deine' },
  expertInfo: { en: 'Also plays its ideas a few turns ahead', nl: 'Speelt zijn ideeën ook een paar beurten vooruit', fr: 'Teste aussi ses idées quelques tours à l’avance', de: 'Spielt seine Ideen auch ein paar Züge voraus' },

  // The colours
  coral: { en: 'Red', nl: 'Rood', fr: 'Rouge', de: 'Rot' },
  teal: { en: 'Green', nl: 'Groen', fr: 'Vert', de: 'Grün' },
  amber: { en: 'Yellow', nl: 'Geel', fr: 'Jaune', de: 'Gelb' },
  violet: { en: 'Purple', nl: 'Paars', fr: 'Violet', de: 'Lila' },

  // During the game
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  pickFirst: { en: 'Pick a piece that covers a ring', nl: 'Kies een stuk dat een ring bedekt', fr: 'Choisissez une pièce qui couvre un anneau', de: 'Wähle ein Teil, das einen Ring bedeckt' },
  pickAnywhere: { en: 'Pick a piece, you may start anywhere', nl: 'Kies een stuk, je mag overal beginnen', fr: 'Choisissez une pièce, départ où vous voulez', de: 'Wähle ein Teil, du darfst überall beginnen' },
  pickPiece: { en: 'Pick a piece for one of your corners', nl: 'Kies een stuk voor een van jouw hoeken', fr: 'Choisissez une pièce pour un de vos coins', de: 'Wähle ein Teil für eine deiner Ecken' },
  putDown: { en: 'It fits here. Put it down, or drag it on.', nl: 'Het past hier. Leg het neer of sleep verder.', fr: 'Elle va ici. Posez-la, ou déplacez-la encore.', de: 'Es passt hier. Leg es hin oder zieh weiter.' },
  dragIt: { en: 'It does not fit here. Drag or turn it.', nl: 'Hier past het niet. Sleep het of draai het.', fr: 'Elle ne va pas ici. Déplacez-la ou tournez-la.', de: 'Hier passt es nicht. Zieh oder dreh es.' },
  turnIt: { en: 'Turn', nl: 'Draaien', fr: 'Tourner', de: 'Drehen' },
  mirrorIt: { en: 'Mirror', nl: 'Spiegelen', fr: 'Retourner', de: 'Spiegeln' },
  putIt: { en: 'Put down', nl: 'Neerleggen', fr: 'Poser', de: 'Hinlegen' },
  tryPlace: { en: 'Try this piece here', nl: 'Probeer dit stuk hier', fr: 'Essayez cette pièce ici', de: 'Versuch dieses Teil hier' },

  // For screen readers
  tray: { en: 'Pieces that are left', nl: 'Stukken die over zijn', fr: 'Pièces restantes', de: 'Übrige Teile' },
  pieceLabel: { en: 'Piece of {size}, squares per row: {shape}', nl: 'Stuk van {size}, vakjes per rij: {shape}', fr: 'Pièce de {size}, cases par ligne : {shape}', de: 'Teil aus {size}, Felder pro Reihe: {shape}' },

  // The end
  endScore: { en: 'Nobody can go on. {list}.', nl: 'Niemand kan nog verder. {list}.', fr: 'Plus personne ne peut jouer. {list}.', de: 'Niemand kann mehr weiter. {list}.' },

  // Statistics
  statMost: { en: 'Most points', nl: 'Meeste punten', fr: 'Record de points', de: 'Meiste Punkte' },
  statFull: { en: 'All pieces down', nl: 'Alles neergelegd', fr: 'Tout posé', de: 'Alles gelegt' },

  // Rules
  ruleTouch: {
    en: 'Each new piece must touch a piece of the same colour, but only with a corner. Along the sides, pieces of one colour may never touch. Other colours do not matter.',
    nl: 'Elk nieuw stuk moet een stuk van dezelfde kleur raken, maar alleen met een hoek. Met hun zijkanten mogen stukken van één kleur elkaar nooit raken. Andere kleuren maken niet uit.',
    fr: 'Chaque nouvelle pièce doit toucher une pièce de la même couleur, mais seulement par un coin. Les pièces d’une couleur ne se touchent jamais par un côté. Les autres couleurs ne comptent pas.',
    de: 'Jedes neue Teil muss ein Teil derselben Farbe berühren, aber nur mit einer Ecke. An den Seiten dürfen sich Teile einer Farbe nie berühren. Andere Farben spielen keine Rolle.'
  },
  ruleStartCorner: {
    en: 'The first piece of every colour covers a free corner of the board.',
    nl: 'Het eerste stuk van elke kleur bedekt een vrije hoek van het bord.',
    fr: 'La première pièce de chaque couleur couvre un coin libre du plateau.',
    de: 'Das erste Teil jeder Farbe bedeckt eine freie Ecke des Bretts.'
  },
  ruleStartDot: {
    en: 'The first piece of every colour covers one of the two rings.',
    nl: 'Het eerste stuk van elke kleur bedekt een van de twee ringen.',
    fr: 'La première pièce de chaque couleur couvre un des deux anneaux.',
    de: 'Das erste Teil jeder Farbe bedeckt einen der zwei Ringe.'
  },
  ruleAnywhere: {
    en: 'The first piece of every colour may lie anywhere.',
    nl: 'Het eerste stuk van elke kleur mag overal liggen.',
    fr: 'La première pièce de chaque couleur se pose où vous voulez.',
    de: 'Das erste Teil jeder Farbe darf überall liegen.'
  },
  ruleStones: {
    en: 'Nobody can use the dark squares. They lie somewhere else every time, but always the same for both sides.',
    nl: 'De donkere vakjes kan niemand gebruiken. Ze liggen elke keer ergens anders, maar altijd gelijk voor beide kanten.',
    fr: 'Personne ne peut utiliser les cases sombres. Elles changent à chaque fois, mais restent identiques pour les deux côtés.',
    de: 'Die dunklen Felder kann niemand benutzen. Sie liegen jedes Mal woanders, aber immer gleich für beide Seiten.'
  },
  ruleSmall: {
    en: 'You only get the nine pieces of one to four squares.',
    nl: 'Je krijgt alleen de negen stukken van één tot vier vakjes.',
    fr: 'Vous n’avez que les neuf pièces d’une à quatre cases.',
    de: 'Du bekommst nur die neun Teile aus einem bis vier Feldern.'
  },
  rulePartners: {
    en: 'Players 1 and 3 play together, and so do players 2 and 4. The points of both partners are added up.',
    nl: 'Speler 1 en 3 spelen samen, en speler 2 en 4 ook. De punten van beide partners worden opgeteld.',
    fr: 'Les joueurs 1 et 3 jouent ensemble, les joueurs 2 et 4 aussi. Les points des deux partenaires s’additionnent.',
    de: 'Spieler 1 und 3 spielen zusammen, ebenso Spieler 2 und 4. Die Punkte beider Partner werden addiert.'
  },
  ruleTwo: {
    en: 'With two players, each of you has two colours, in turns. Their points are added up.',
    nl: 'Met twee spelers heeft ieder twee kleuren, om de beurt. De punten ervan worden opgeteld.',
    fr: 'À deux, chacun a deux couleurs, à tour de rôle. Leurs points s’additionnent.',
    de: 'Zu zweit hat jeder zwei Farben, abwechselnd. Ihre Punkte werden addiert.'
  },
  ruleThree: {
    en: 'With three players, you take turns to play the fourth colour. It counts for nobody.',
    nl: 'Met drie spelers spelen jullie om de beurt met de vierde kleur. Die telt voor niemand.',
    fr: 'À trois, vous jouez la quatrième couleur à tour de rôle. Elle ne compte pour personne.',
    de: 'Zu dritt spielt ihr die vierte Farbe abwechselnd. Sie zählt für niemanden.'
  },
  ruleSkip: {
    en: 'A colour that cannot go on is skipped. The game ends when nobody can go on.',
    nl: 'Een kleur die niet verder kan, wordt overgeslagen. Het spel eindigt als niemand nog verder kan.',
    fr: 'Une couleur qui ne peut plus jouer est sautée. La partie finit quand plus personne ne peut jouer.',
    de: 'Eine Farbe, die nicht weiterkann, wird übersprungen. Das Spiel endet, wenn niemand mehr weiterkann.'
  },
  ruleScore: {
    en: 'You get a point for every square you cover. If all pieces of a colour are on the board, you get 15 more, and another 5 if the single square was the last one.',
    nl: 'Je krijgt een punt voor elk vakje dat je bedekt. Liggen alle stukken van een kleur op het bord, dan krijg je er 15 bij, en nog 5 als het losse vakje het laatste was.',
    fr: 'Vous marquez un point par case couverte. Si toutes les pièces d’une couleur sont posées, vous en gagnez 15 de plus, et encore 5 si la case seule était la dernière.',
    de: 'Du bekommst einen Punkt für jedes bedeckte Feld. Liegen alle Teile einer Farbe auf dem Brett, gibt es 15 dazu, und noch 5, wenn das einzelne Feld das letzte war.'
  },
  ruleHow: {
    en: 'Tap a piece, drag it over the board, turn or mirror it, and put it down. A piece that is almost right moves to the right place by itself.',
    nl: 'Tik op een stuk, sleep het over het bord, draai of spiegel het en leg het neer. Een stuk dat bijna goed ligt, schuift vanzelf op zijn plaats.',
    fr: 'Touchez une pièce, faites-la glisser sur le plateau, tournez-la ou retournez-la, puis posez-la. Une pièce presque bien placée se met en place toute seule.',
    de: 'Tippe auf ein Teil, zieh es über das Brett, dreh oder spiegle es und leg es hin. Ein Teil, das fast richtig liegt, rutscht von selbst an seinen Platz.'
  },
  ruleTip: {
    en: 'Tip: play the large pieces first and go to the middle. Keep many free corners, and block those of the others.',
    nl: 'Tip: speel eerst de grote stukken en ga naar het midden. Hou veel vrije hoeken over, en sluit die van de anderen af.',
    fr: 'Astuce : jouez d’abord les grandes pièces et allez vers le centre. Gardez beaucoup de coins libres et bloquez ceux des autres.',
    de: 'Tipp: Spiel zuerst die großen Teile und geh zur Mitte. Halte viele Ecken frei und versperr die der anderen.'
  }
};
