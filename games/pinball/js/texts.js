/*
  1560 Games Pinball, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.
  Never use the name of a real pinball machine here.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Pinball', nl: 'Flipperkast', fr: 'Flipper', de: 'Flipper' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'A new table every day, the same for everyone', nl: 'Elke dag een nieuwe kast, voor iedereen dezelfde', fr: 'Une nouvelle table chaque jour, la même pour tous', de: 'Jeden Tag ein neuer Tisch, für alle derselbe' },
  aboutClassic: { en: 'The owl table, with three balls', nl: 'De uilenkast, met drie ballen', fr: 'La table du hibou, avec trois billes', de: 'Der Eulentisch, mit drei Kugeln' },
  tables: { en: 'New tables', nl: 'Nieuwe kasten', fr: 'Nouvelles tables', de: 'Neue Tische' },
  aboutTables: { en: '999 tables, with three stars on each', nl: '999 kasten, met telkens drie sterren', fr: '999 tables, avec trois étoiles chacune', de: '999 Tische mit je drei Sternen' },
  tablesPick: { en: 'Which number? A number gives everyone the same table.', nl: 'Welk nummer? Een nummer geeft iedereen dezelfde kast.', fr: 'Quel numéro ? Un numéro donne la même table à tous.', de: 'Welche Nummer? Eine Nummer gibt allen denselben Tisch.' },
  tablesOther: { en: 'Other table', nl: 'Andere kast', fr: 'Autre table', de: 'Anderer Tisch' },
  tablesName: { en: 'Table {n}', nl: 'Kast {n}', fr: 'Table {n}', de: 'Tisch {n}' },
  friends: { en: 'With friends', nl: 'Met vrienden', fr: 'Entre amis', de: 'Mit Freunden' },
  aboutFriends: { en: 'Take turns on one phone', nl: 'Om de beurt op één telefoon', fr: 'Chacun son tour sur un téléphone', de: 'Abwechselnd auf einem Handy' },
  clock: { en: 'Two minutes', nl: 'Twee minuten', fr: 'Deux minutes', de: 'Zwei Minuten' },
  aboutClock: { en: 'As many balls as you need', nl: 'Zoveel ballen als je nodig hebt', fr: 'Autant de billes qu’il vous faut', de: 'So viele Kugeln, wie du brauchst' },
  single: { en: 'One ball', nl: 'Eén bal', fr: 'Une bille', de: 'Eine Kugel' },
  aboutSingle: { en: 'Lost is lost', nl: 'Weg is weg', fr: 'Perdue, c’est perdu', de: 'Weg ist weg' },
  twin: { en: 'Two at once', nl: 'Twee tegelijk', fr: 'Deux à la fois', de: 'Zwei auf einmal' },
  aboutTwin: { en: 'Always two balls on the table', nl: 'Altijd twee ballen in de kast', fr: 'Toujours deux billes sur la table', de: 'Immer zwei Kugeln auf dem Tisch' },
  mirror: { en: 'In the mirror', nl: 'In de spiegel', fr: 'Dans le miroir', de: 'Im Spiegel' },
  aboutMirror: { en: 'Left is right and right is left', nl: 'Links is rechts en rechts is links', fr: 'La gauche est à droite, et l’inverse', de: 'Links ist rechts und rechts ist links' },
  night: { en: 'Night', nl: 'Nacht', fr: 'Nuit', de: 'Nacht' },
  aboutNight: { en: 'You only see what is near the ball', nl: 'Je ziet alleen wat dicht bij de bal is', fr: 'Vous ne voyez qu’autour de la bille', de: 'Du siehst nur, was nah an der Kugel ist' },

  aboutEasy: { en: 'Slow ball, long flippers', nl: 'Trage bal, lange flippers', fr: 'Bille lente, longs batteurs', de: 'Langsame Kugel, lange Flipper' },
  aboutMedium: { en: 'Like a real table', nl: 'Zoals een echte kast', fr: 'Comme une vraie table', de: 'Wie ein echter Tisch' },
  aboutHard: { en: 'Steep, fast, and a wide gap', nl: 'Steil, snel en een groot gat', fr: 'Raide, rapide, avec un grand trou', de: 'Steil, schnell und mit großer Lücke' },
  two: { en: 'Two players', nl: 'Twee spelers', fr: 'Deux joueurs', de: 'Zwei Spieler' },
  three: { en: 'Three players', nl: 'Drie spelers', fr: 'Trois joueurs', de: 'Drei Spieler' },
  four: { en: 'Four players', nl: 'Vier spelers', fr: 'Quatre joueurs', de: 'Vier Spieler' },
  aboutPlayers: { en: 'Three balls each', nl: 'Elk drie ballen', fr: 'Trois billes chacun', de: 'Jeder drei Kugeln' },
  pickPlayers: { en: 'How many of you are playing?', nl: 'Met hoeveel spelen jullie?', fr: 'Combien de joueurs ?', de: 'Zu wievielt spielt ihr?' },
  otherPlayers: { en: 'Other number of players', nl: 'Ander aantal spelers', fr: 'Autre nombre de joueurs', de: 'Andere Spielerzahl' },

  // What can be on a table, for the pop-up with the numbers
  'part-orbit': { en: 'spinner', nl: 'draaipoortje', fr: 'tourniquet', de: 'Drehtor' },
  'part-bank': { en: 'drop targets', nl: 'valdoelen', fr: 'cibles tombantes', de: 'Fallziele' },
  'part-targets': { en: 'side targets', nl: 'doelen opzij', fr: 'cibles latérales', de: 'Ziele an der Seite' },
  'part-centre': { en: 'targets in the middle', nl: 'doelen in het midden', fr: 'cibles au milieu', de: 'Ziele in der Mitte' },
  'part-nest': { en: 'owl’s nest', nl: 'uilennest', fr: 'nid du hibou', de: 'Eulennest' },
  'part-rail': { en: 'rail', nl: 'rail', fr: 'rail', de: 'Schiene' },

  // While playing
  holdToLaunch: { en: 'Hold, and let go to launch', nl: 'Houd vast en laat los', fr: 'Maintenez, puis lâchez', de: 'Halten, dann loslassen' },
  nudge: { en: 'Nudge', nl: 'Duwtje', fr: 'Secouer', de: 'Schubsen' },
  ballOf: { en: 'Ball {n}/{all}', nl: 'Bal {n}/{all}', fr: 'Bille {n}/{all}', de: 'Kugel {n}/{all}' },
  lastBall: { en: 'Last ball', nl: 'Laatste bal', fr: 'Dernière bille', de: 'Letzte Kugel' },
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  bonus: { en: 'Bonus {n}', nl: 'Bonus {n}', fr: 'Bonus {n}', de: 'Bonus {n}' },
  skillShot: { en: 'Good aim!', nl: 'Goed gemikt!', fr: 'Bien visé !', de: 'Gut gezielt!' },
  ballSaved: { en: 'Ball saved', nl: 'Bal gered', fr: 'Bille sauvée', de: 'Kugel gerettet' },
  extraBall: { en: 'Extra ball!', nl: 'Extra bal!', fr: 'Bille gratuite !', de: 'Extrakugel!' },
  careful: { en: 'Careful!', nl: 'Voorzichtig!', fr: 'Doucement !', de: 'Vorsicht!' },
  tilt: { en: 'Tilt!', nl: 'Tilt!', fr: 'Tilt !', de: 'Tilt!' },
  tiltText: { en: 'You pushed too hard', nl: 'Je duwde te hard', fr: 'Vous avez trop secoué', de: 'Zu viel geschubst' },
  feast: { en: 'Owl feast!', nl: 'Uilenfeest!', fr: 'La fête du hibou !', de: 'Eulenfest!' },
  feastText: { en: 'More balls, double points', nl: 'Meer ballen, dubbele punten', fr: 'Plus de billes, points doublés', de: 'Mehr Kugeln, doppelte Punkte' },
  feastExtra: { en: 'Double points, and an extra ball', nl: 'Dubbele punten en een extra bal', fr: 'Points doublés et une bille gratuite', de: 'Doppelte Punkte und eine Extrakugel' },

  // How to play
  ruleOnline: {
    en: 'You take turns, a ball at a time, and you can watch each other’s balls. The most points wins.',
    nl: 'Jullie spelen om de beurt één bal, en kunnen naar elkaars ballen kijken. De meeste punten wint.',
    fr: 'Vous jouez une bille chacun à votre tour, et vous pouvez regarder les billes de l’autre. Le plus de points gagne.',
    de: 'Ihr spielt abwechselnd eine Kugel und könnt einander zusehen. Die meisten Punkte gewinnen.'
  },
  ruleFlip: {
    en: 'Tap the left half of the screen for the left flipper and the right half for the right one. Hold to keep a flipper up. On a keyboard, use the left and right arrow, or A and D.',
    nl: 'Tik op de linkerhelft van het scherm voor de linkerflipper en op de rechterhelft voor de rechterflipper. Houd vast om een flipper omhoog te houden. Op een toetsenbord gebruik je pijltje links en rechts, of A en D.',
    fr: 'Touchez la moitié gauche de l’écran pour le batteur gauche, la moitié droite pour le droit. Maintenez pour garder un batteur levé. Au clavier, utilisez les flèches gauche et droite, ou A et D.',
    de: 'Tippe auf die linke Hälfte des Bildschirms für den linken Flipper und auf die rechte für den rechten. Halte gedrückt, damit ein Flipper oben bleibt. Auf der Tastatur nimmst du Pfeil links und rechts oder A und D.'
  },
  ruleLaunch: {
    en: 'Hold your finger on the screen to pull the plunger, and let go to launch the ball. On a keyboard, hold the down arrow. Try to get the ball into the blinking lane at the top for extra points.',
    nl: 'Houd je vinger op het scherm om de veer aan te trekken en laat los om de bal te lanceren. Op een toetsenbord houd je pijltje omlaag vast. Mik bovenaan op de knipperende baan voor extra punten.',
    fr: 'Gardez le doigt sur l’écran pour tirer le lanceur, puis lâchez pour lancer la bille. Au clavier, maintenez la flèche du bas. Visez le couloir qui clignote en haut pour des points en plus.',
    de: 'Halte den Finger auf dem Bildschirm, um die Feder zu spannen, und lass los, um die Kugel abzuschießen. Auf der Tastatur hältst du Pfeil nach unten. Ziele oben auf die blinkende Bahn, das gibt Extrapunkte.'
  },
  ruleLights: {
    en: 'Every part of the table has a light of its own colour around the owl. Drop all targets, turn the spinner, take the rail, visit the owl in its nest: the ring around the light shows how far you are.',
    nl: 'Elk onderdeel van de kast heeft een lampje in zijn eigen kleur rond de uil. Raak alle doelen, draai het poortje rond, neem de rail, bezoek de uil in haar nest: de ring rond het lampje toont hoever je bent.',
    fr: 'Chaque élément de la table a sa lampe, de la même couleur, autour du hibou. Touchez toutes les cibles, faites tourner le tourniquet, prenez le rail, passez au nid : l’anneau autour de la lampe montre où vous en êtes.',
    de: 'Jeder Teil des Tisches hat rund um die Eule ein Licht in seiner Farbe. Triff alle Ziele, dreh das Tor, nimm die Schiene, besuch die Eule im Nest: Der Ring um das Licht zeigt, wie weit du bist.'
  },
  ruleFeast: {
    en: 'When all lights are on, the owl feast begins: two more balls, and double points as long as you keep more than one ball in play. The first time you also get an extra ball for later. After that the lights ask for a little more.',
    nl: 'Branden alle lampjes, dan begint het uilenfeest: twee ballen erbij, en dubbele punten zolang je meer dan één bal in het spel houdt. De eerste keer krijg je ook een extra bal voor later. Daarna vragen de lampjes wat meer.',
    fr: 'Quand toutes les lampes brillent, la fête commence : deux billes de plus, et les points comptent double tant que plusieurs billes sont en jeu. La première fois, vous gagnez aussi une bille gratuite pour plus tard. Ensuite, les lampes en demandent un peu plus.',
    de: 'Leuchten alle Lichter, beginnt das Eulenfest: zwei Kugeln dazu und doppelte Punkte, solange mehr als eine Kugel im Spiel ist. Beim ersten Mal bekommst du auch eine Extrakugel für später. Danach verlangen die Lichter etwas mehr.'
  },
  ruleBonus: {
    en: 'All lanes at the top lit? Then the bonus at the end of this ball counts one time more, up to five times. A flipper moves the lit lanes along.',
    nl: 'Alle banen bovenaan verlicht? Dan telt de bonus aan het einde van deze bal een keer extra, tot vijf keer. Met een flipper schuif je de verlichte banen op.',
    fr: 'Tous les couloirs du haut sont allumés ? Le bonus à la fin de cette bille compte une fois de plus, jusqu’à cinq fois. Un batteur décale les couloirs allumés.',
    de: 'Leuchten oben alle Bahnen? Dann zählt der Bonus am Ende dieser Kugel einmal mehr, bis zu fünfmal. Mit einem Flipper verschiebst du die beleuchteten Bahnen.'
  },
  ruleNudge: {
    en: 'The Nudge button (up arrow) pushes the ball up and to the middle. Too often in a short time and the table tilts: the flippers stop and this ball brings no bonus.',
    nl: 'De knop Duwtje (pijltje omhoog) duwt de bal omhoog en naar het midden. Te vaak kort na elkaar en de kast slaat op tilt: de flippers vallen stil en deze bal brengt geen bonus op.',
    fr: 'Le bouton Secouer (flèche du haut) pousse la bille vers le haut et vers le milieu. Trop souvent en peu de temps, et c’est le tilt : les batteurs s’arrêtent et cette bille ne rapporte pas de bonus.',
    de: 'Der Knopf Schubsen (Pfeil nach oben) stößt die Kugel nach oben und zur Mitte. Zu oft in kurzer Zeit, und es gibt einen Tilt: Die Flipper bleiben stehen, und diese Kugel bringt keinen Bonus.'
  },
  ruleSave: {
    en: 'As long as the green light between the flippers is on, a lost ball comes back.',
    nl: 'Zolang het groene lampje tussen de flippers brandt, komt een verloren bal terug.',
    fr: 'Tant que la lampe verte entre les batteurs est allumée, une bille perdue revient.',
    de: 'Solange das grüne Licht zwischen den Flippern brennt, kommt eine verlorene Kugel zurück.'
  },
  ruleTables: {
    en: 'The game builds these tables itself, from building blocks. The same number is the same table for everyone, so you can try the one of a friend. The first twenty are gentle. Every table has three stars, for three scores.',
    nl: 'Het spel bouwt deze kasten zelf, uit bouwblokken. Hetzelfde nummer is voor iedereen dezelfde kast, dus je kunt die van een vriend proberen. De eerste twintig zijn rustig. Elke kast heeft drie sterren, voor drie scores.',
    fr: 'Le jeu construit ces tables lui-même, à partir d’éléments. Le même numéro donne la même table à tous, vous pouvez donc essayer celle d’un ami. Les vingt premières sont faciles. Chaque table a trois étoiles, pour trois scores.',
    de: 'Das Spiel baut diese Tische selbst, aus Bausteinen. Dieselbe Nummer ist für alle derselbe Tisch, du kannst also den eines Freundes ausprobieren. Die ersten zwanzig sind leicht. Jeder Tisch hat drei Sterne für drei Punktzahlen.'
  },
  ruleClock: {
    en: 'The clock only runs while a ball is in play.',
    nl: 'De klok loopt alleen terwijl er een bal in het spel is.',
    fr: 'Le temps ne passe que lorsqu’une bille est en jeu.',
    de: 'Die Uhr läuft nur, solange eine Kugel im Spiel ist.'
  },

  // The pop-up at the end
  gameOver: { en: 'Well played', nl: 'Goed gespeeld', fr: 'Bien joué', de: 'Gut gespielt' },
  nextStar: { en: 'The next star is at {n}.', nl: 'De volgende ster krijg je bij {n}.', fr: 'La prochaine étoile est à {n}.', de: 'Den nächsten Stern gibt es bei {n}.' },
  playerWins: { en: 'Player {n} wins!', nl: 'Speler {n} wint!', fr: 'Le joueur {n} gagne !', de: 'Spieler {n} gewinnt!' },
  shared: { en: 'Shared by {names}', nl: 'Gedeeld door {names}', fr: 'Égalité entre {names}', de: 'Gleichstand: {names}' },

  // The statistics page. The columns are narrow, so keep it short.
  statAllLights: { en: 'Owl feasts', nl: 'Uilenfeesten', fr: 'Fêtes du hibou', de: 'Eulenfeste' }
};
