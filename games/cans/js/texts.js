/*
  1560 Games Tumbling Cans, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Tumbling Cans', nl: 'Blikken om', fr: 'Chamboule-tout', de: 'Dosenwerfen' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same five stands for everyone', nl: 'Voor iedereen dezelfde vijf kramen', fr: 'Les cinq mêmes stands pour tous', de: 'Für alle die gleichen fünf Buden' },
  fair: { en: 'Fair', nl: 'Kermis', fr: 'Fête foraine', de: 'Jahrmarkt' },
  aboutFair: { en: 'Eight stands, in as few balls as you can', nl: 'Acht kramen, met zo weinig mogelijk ballen', fr: 'Huit stands, avec le moins de balles possible', de: 'Acht Buden, mit möglichst wenigen Kugeln' },
  endless: { en: 'Endless', nl: 'Eindeloos', fr: 'Sans fin', de: 'Endlos' },
  aboutEndless: { en: 'New stands until your balls are gone', nl: 'Nieuwe kramen tot je ballen op zijn', fr: 'Nouveaux stands tant qu’il reste des balles', de: 'Neue Buden, bis die Kugeln aus sind' },
  friends: { en: 'With friends', nl: 'Met vrienden', fr: 'Entre amis', de: 'Mit Freunden' },
  aboutFriends: { en: 'Two to four players, one phone', nl: 'Twee tot vier spelers, één telefoon', fr: 'De deux à quatre joueurs, un téléphone', de: 'Zwei bis vier Spieler, ein Handy' },
  single: { en: 'One ball', nl: 'Eén bal', fr: 'Une balle', de: 'Eine Kugel' },
  aboutSingle: { en: 'Ten stands, one ball each. How many cans?', nl: 'Tien kramen, elk één bal. Hoeveel blikken?', fr: 'Dix stands, une balle chacun. Combien de boîtes ?', de: 'Zehn Buden, je eine Kugel. Wie viele Dosen?' },
  windy: { en: 'Windy', nl: 'Wind', fr: 'Vent', de: 'Wind' },
  aboutWindy: { en: 'The wind pushes the ball, and turns every time', nl: 'De wind duwt de bal weg en draait elke keer', fr: 'Le vent pousse la balle et tourne à chaque fois', de: 'Der Wind schiebt die Kugel und dreht jedes Mal' },
  moon: { en: 'On the moon', nl: 'Op de maan', fr: 'Sur la lune', de: 'Auf dem Mond' },
  aboutMoon: { en: 'Everything falls slowly', nl: 'Alles valt traag', fr: 'Tout tombe lentement', de: 'Alles fällt langsam' },
  big: { en: 'Big ball', nl: 'Grote bal', fr: 'Grosse balle', de: 'Große Kugel' },
  aboutBig: { en: 'Big and very heavy', nl: 'Groot en erg zwaar', fr: 'Grosse et très lourde', de: 'Groß und sehr schwer' },

  aboutEasy: { en: 'You see far ahead', nl: 'Je ziet ver vooruit', fr: 'Vous voyez loin', de: 'Du siehst weit voraus' },
  aboutMedium: { en: 'You see half the way', nl: 'Je ziet de halve weg', fr: 'Vous voyez la moitié du trajet', de: 'Du siehst den halben Weg' },
  aboutHard: { en: 'You only see the start', nl: 'Je ziet alleen het begin', fr: 'Vous ne voyez que le départ', de: 'Du siehst nur den Anfang' },
  two: { en: 'Two players', nl: 'Twee spelers', fr: 'Deux joueurs', de: 'Zwei Spieler' },
  three: { en: 'Three players', nl: 'Drie spelers', fr: 'Trois joueurs', de: 'Drei Spieler' },
  four: { en: 'Four players', nl: 'Vier spelers', fr: 'Quatre joueurs', de: 'Vier Spieler' },
  aboutPlayers: { en: 'Four new stands', nl: 'Vier nieuwe kramen', fr: 'Quatre nouveaux stands', de: 'Vier neue Buden' },
  pickPlayers: { en: 'How many of you are playing?', nl: 'Met hoeveel spelen jullie?', fr: 'Combien de joueurs ?', de: 'Zu wievielt spielt ihr?' },
  otherPlayers: { en: 'Other number of players', nl: 'Ander aantal spelers', fr: 'Autre nombre de joueurs', de: 'Andere Spielerzahl' },

  // While playing
  dragToShoot: { en: 'Pull back and let go', nl: 'Trek naar achter en laat los', fr: 'Tirez en arrière et lâchez', de: 'Zieh zurück und lass los' },
  standOf: { en: 'Stand {n}/{all}', nl: 'Kraam {n}/{all}', fr: 'Stand {n}/{all}', de: 'Bude {n}/{all}' },
  stand: { en: 'Stand {n}', nl: 'Kraam {n}', fr: 'Stand {n}', de: 'Bude {n}' },
  par: { en: 'Goal {n}', nl: 'Doel {n}', fr: 'Objectif {n}', de: 'Ziel {n}' },
  cansLeft: { en: ['{n} can', '{n} cans'], nl: ['{n} blik', '{n} blikken'], fr: ['{n} boîte', '{n} boîtes'], de: ['{n} Dose', '{n} Dosen'] },
  cans: { en: ['{n} can', '{n} cans'], nl: ['{n} blik', '{n} blikken'], fr: ['{n} boîte', '{n} boîtes'], de: ['{n} Dose', '{n} Dosen'] },
  balls: { en: ['{n} ball', '{n} balls'], nl: ['{n} bal', '{n} ballen'], fr: ['{n} balle', '{n} balles'], de: ['{n} Kugel', '{n} Kugeln'] },
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  oneBall: { en: 'All in one!', nl: 'Alles in één keer!', fr: 'Tout d’un coup !', de: 'Alles auf einmal!' },
  allDown: { en: 'All down!', nl: 'Alles om!', fr: 'Tout est tombé !', de: 'Alles umgeworfen!' },
  moreBalls: { en: '{n} extra balls', nl: '{n} ballen erbij', fr: '{n} balles de plus', de: '{n} Kugeln dazu' },
  nextOne: { en: 'On to the next one', nl: 'Op naar de volgende', fr: 'On passe au suivant', de: 'Weiter zur nächsten' },

  // How to play
  ruleShoot: {
    en: 'Put your finger anywhere, pull back and let go. The ball goes the other way. Further back is harder, and close to the edge of the screen a short pull is enough. Changed your mind? Go back to where you began. On a computer, arrow keys and Enter work too.',
    nl: 'Zet je vinger om het even waar, trek naar achter en laat los. De bal gaat de andere kant op. Verder naar achter is harder, en dicht bij de rand van het scherm volstaat een korte trek. Bedenk je je? Ga terug naar waar je begon. Op een computer werken de pijltjes en Enter ook.',
    fr: 'Posez le doigt n’importe où, tirez en arrière et lâchez. La balle part dans l’autre sens. Plus vous tirez, plus c’est fort, et près du bord de l’écran un petit geste suffit. Vous changez d’avis ? Revenez au point de départ. Sur ordinateur, les flèches et Entrée marchent aussi.',
    de: 'Setz den Finger irgendwo hin, zieh zurück und lass los. Die Kugel fliegt in die andere Richtung. Weiter zurück ist stärker, und nah am Bildschirmrand reicht ein kurzer Zug. Doch nicht? Geh zurück zum Anfang. Am Computer gehen auch Pfeiltasten und Enter.'
  },
  ruleGoal: {
    en: 'Knock over all cans. A can also counts when it falls down, is pushed off its place or ends up leaning against something.',
    nl: 'Gooi alle blikken om. Een blik telt ook als het naar beneden valt, van zijn plaats wordt geduwd of schuin tegen iets blijft staan.',
    fr: 'Renversez toutes les boîtes. Une boîte compte aussi si elle tombe, est poussée hors de sa place ou reste penchée contre quelque chose.',
    de: 'Wirf alle Dosen um. Eine Dose zählt auch, wenn sie herunterfällt, von ihrem Platz geschoben wird oder schräg an etwas lehnt.'
  },
  ruleFewest: {
    en: 'Use as few balls as you can. After six balls you write down seven and go on.',
    nl: 'Gebruik zo weinig mogelijk ballen. Na zes ballen noteer je er zeven en ga je verder.',
    fr: 'Utilisez le moins de balles possible. Après six balles, vous en notez sept et vous continuez.',
    de: 'Nimm möglichst wenige Kugeln. Nach sechs Kugeln schreibst du sieben auf und spielst weiter.'
  },
  ruleEndless: {
    en: 'The number at the top is how many balls you have left. Every stand you clear gives two more, up to eight.',
    nl: 'Het getal bovenaan is hoeveel ballen je nog hebt. Elke kraam die je leegmaakt, geeft er twee bij, tot acht.',
    fr: 'Le nombre en haut indique les balles qui restent. Chaque stand vidé en donne deux de plus, jusqu’à huit.',
    de: 'Die Zahl oben zeigt, wie viele Kugeln du noch hast. Jede geschaffte Bude gibt zwei dazu, bis zu acht.'
  },
  ruleThings: {
    en: 'Wood is light, and breaks after a hard hit or a few softer ones: the cracks show how close it is. Stone is heavy. Glass breaks when you hit it hard. Dark steel with bolts never moves.',
    nl: 'Hout is licht en breekt na één harde of enkele zachtere treffers: aan de barsten zie je hoe ver het is. Steen is zwaar. Glas breekt als je het hard raakt. Donker staal met bouten beweegt nooit.',
    fr: 'Le bois est léger et casse après un coup fort ou quelques coups plus faibles : les fissures montrent où il en est. La pierre est lourde. Le verre casse si vous le frappez fort. L’acier foncé à boulons ne bouge jamais.',
    de: 'Holz ist leicht und bricht nach einem harten oder ein paar schwächeren Treffern: Die Risse zeigen, wie weit es ist. Stein ist schwer. Glas zerbricht, wenn du es hart triffst. Dunkler Stahl mit Bolzen bewegt sich nie.'
  },
  ruleWind: {
    en: 'The green arrow shows the wind for the next ball. The dots already count with it.',
    nl: 'De groene pijl toont de wind voor de volgende bal. De stippen houden er al rekening mee.',
    fr: 'La flèche verte montre le vent pour la prochaine balle. Les points en tiennent déjà compte.',
    de: 'Der grüne Pfeil zeigt den Wind für die nächste Kugel. Die Punkte rechnen ihn schon ein.'
  },
  ruleFriends: {
    en: 'Each player clears the stand, and then passes the phone on. The fewest balls in all wins.',
    nl: 'Elke speler maakt de kraam leeg en geeft dan de telefoon door. Wie in totaal de minste ballen gebruikt, wint.',
    fr: 'Chaque joueur vide le stand, puis passe le téléphone. Le moins de balles au total gagne.',
    de: 'Jeder räumt die Bude ab und gibt dann das Handy weiter. Wer insgesamt die wenigsten Kugeln braucht, gewinnt.'
  },
  ruleOnline: {
    en: 'You take turns: one clears the stand, then the other. The fewest balls in all wins.',
    nl: 'Jullie spelen om de beurt: de ene maakt de kraam leeg, dan de andere. Wie in totaal de minste ballen gebruikt, wint.',
    fr: 'Chacun son tour : l’un vide le stand, puis l’autre. Le moins de balles au total gagne.',
    de: 'Ihr spielt abwechselnd: Erst räumt einer die Bude ab, dann der andere. Wer insgesamt die wenigsten Kugeln braucht, gewinnt.'
  },

  // The pop-up at the end
  fairDone: { en: 'That was the fair', nl: 'Dat was de kermis', fr: 'La fête est finie', de: 'Das war der Jahrmarkt' },
  ballsGone: { en: 'No balls left', nl: 'De ballen zijn op', fr: 'Plus de balles', de: 'Keine Kugeln mehr' },
  standsDone: { en: ['{n} stand', '{n} stands'], nl: ['{n} kraam', '{n} kramen'], fr: ['{n} stand', '{n} stands'], de: ['{n} Bude', '{n} Buden'] },
  playerWins: { en: 'Player {n} wins!', nl: 'Speler {n} wint!', fr: 'Le joueur {n} gagne !', de: 'Spieler {n} gewinnt!' },
  shared: { en: 'Shared by players {names}', nl: 'Gedeeld door spelers {names}', fr: 'Égalité entre {names}', de: 'Gleichstand: Spieler {names}' },
  fewestOnline: { en: 'The fewest balls wins', nl: 'De minste ballen winnen', fr: 'Le moins de balles gagne', de: 'Die wenigsten Kugeln gewinnen' },
  fewestWins: { en: 'From player 1 on. The fewest balls wins.', nl: 'Vanaf speler 1. De minste ballen winnen.', fr: 'À partir du joueur 1. Le moins de balles gagne.', de: 'Ab Spieler 1. Die wenigsten Kugeln gewinnen.' },

  // The statistics page
  statCans: { en: 'Cans', nl: 'Blikken', fr: 'Boîtes', de: 'Dosen' },
  statAces: { en: 'With one ball', nl: 'Met één bal', fr: 'En une balle', de: 'Mit einer Kugel' }
};
