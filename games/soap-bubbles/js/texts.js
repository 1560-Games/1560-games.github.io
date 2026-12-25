/*
  1560 Games Soap Bubbles, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Soap Bubbles', nl: 'Zeepbellen', fr: 'Bulles de savon', de: 'Seifenblasen' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'One board, the same for everyone', nl: 'Eén bord, voor iedereen hetzelfde', fr: 'Une grille, la même pour tous', de: 'Ein Feld, für alle gleich' },
  aboutClassic: { en: 'Empty the board, and the next one is fuller', nl: 'Maak het bord leeg, het volgende is voller', fr: 'Videz la grille, la suivante est plus pleine', de: 'Räum das Feld leer, das nächste ist voller' },
  endless: { en: 'Endless', nl: 'Eindeloos', fr: 'Sans fin', de: 'Endlos' },
  aboutEndless: { en: 'New rows keep coming', nl: 'Er komen altijd nieuwe rijen bij', fr: 'De nouvelles rangées arrivent toujours', de: 'Es kommen immer neue Reihen' },
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  aboutFriend: { en: 'Take turns on one board, most points wins', nl: 'Om de beurt op één bord, de meeste punten wint', fr: 'Chacun son tour, le plus de points gagne', de: 'Abwechselnd auf einem Feld, die meisten Punkte gewinnen' },
  rush: { en: 'Two minutes', nl: 'Twee minuten', fr: 'Deux minutes', de: 'Zwei Minuten' },
  aboutRush: { en: 'As many points as you can', nl: 'Zoveel mogelijk punten', fr: 'Le plus de points possible', de: 'So viele Punkte wie möglich' },
  few: { en: 'Few shots', nl: 'Weinig schoten', fr: 'Peu de tirs', de: 'Wenige Schüsse' },
  aboutFew: { en: 'No new rows, but your shots are counted', nl: 'Geen nieuwe rijen, maar je schoten zijn geteld', fr: 'Pas de nouvelles rangées, mais vos tirs sont comptés', de: 'Keine neuen Reihen, aber deine Schüsse sind gezählt' },
  stones: { en: 'Stones', nl: 'Stenen', fr: 'Pierres', de: 'Steine' },
  aboutStones: { en: 'Stones never pop, they can only fall', nl: 'Stenen knappen nooit, ze kunnen alleen vallen', fr: 'Les pierres n’éclatent pas, elles tombent seulement', de: 'Steine platzen nie, sie können nur fallen' },
  open: { en: 'No walls', nl: 'Geen muren', fr: 'Sans murs', de: 'Ohne Wände' },
  aboutOpen: { en: 'Out on one side, back in on the other', nl: 'Aan de ene kant eruit, aan de andere weer erin', fr: 'Sortez d’un côté, rentrez de l’autre', de: 'Auf einer Seite hinaus, auf der anderen herein' },

  aboutEasy: { en: 'Four colours, you see where it lands', nl: 'Vier kleuren, je ziet waar hij landt', fr: 'Quatre couleurs, vous voyez où elle arrive', de: 'Vier Farben, du siehst, wo sie landet' },
  aboutMedium: { en: 'Five colours, a shorter line', nl: 'Vijf kleuren, een kortere lijn', fr: 'Cinq couleurs, une ligne plus courte', de: 'Fünf Farben, eine kürzere Linie' },
  aboutHard: { en: 'Six colours, a short line, a fuller board', nl: 'Zes kleuren, een korte lijn, een voller bord', fr: 'Six couleurs, ligne courte, grille plus pleine', de: 'Sechs Farben, eine kurze Linie, ein volleres Feld' },

  // While playing
  stage: { en: 'Board {n}', nl: 'Bord {n}', fr: 'Grille {n}', de: 'Feld {n}' },
  shotsLeft: { en: ['{n} shot', '{n} shots'], nl: ['{n} schot', '{n} schoten'], fr: ['{n} tir', '{n} tirs'], de: ['{n} Schuss', '{n} Schüsse'] },
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },

  // How to play
  ruleAim: {
    en: 'Slide your finger to aim, and let go to shoot. Changed your mind? Slide below the bubble and let go. Arrow keys work too: left and right to aim, up to shoot, down to swap.',
    nl: 'Schuif je vinger om te mikken en laat los om te schieten. Toch niet? Schuif onder de bel en laat los. Pijltjestoetsen werken ook: links en rechts om te mikken, omhoog om te schieten, omlaag om te wisselen.',
    fr: 'Glissez le doigt pour viser et relâchez pour tirer. Vous changez d’avis ? Glissez sous la bulle et relâchez. Les flèches marchent aussi : gauche et droite pour viser, haut pour tirer, bas pour échanger.',
    de: 'Schiebe den Finger zum Zielen und lass los, um zu schießen. Doch nicht? Schiebe unter die Blase und lass los. Pfeiltasten gehen auch: links und rechts zum Zielen, hoch zum Schießen, runter zum Tauschen.'
  },
  rulePop: {
    en: 'Three or more of one colour that touch pop: 10 points each. Bubbles that then hang loose fall: 20 points each.',
    nl: 'Drie of meer van één kleur die elkaar raken, knappen: 10 punten per bel. Bellen die daarna los hangen, vallen: 20 punten per bel.',
    fr: 'Trois bulles ou plus de la même couleur qui se touchent éclatent : 10 points chacune. Celles qui ne tiennent plus tombent : 20 points chacune.',
    de: 'Drei oder mehr einer Farbe, die sich berühren, platzen: je 10 Punkte. Blasen, die dann lose hängen, fallen: je 20 Punkte.'
  },
  ruleSwap: {
    en: 'The small bubble comes next. Tap the bubbles at the bottom to swap them.',
    nl: 'De kleine bel is hierna aan de beurt. Tik op de bellen onderaan om ze te wisselen.',
    fr: 'La petite bulle est la suivante. Touchez les bulles du bas pour les échanger.',
    de: 'Die kleine Blase kommt als Nächste. Tippe unten auf die Blasen, um sie zu tauschen.'
  },
  ruleRow: {
    en: 'The dots at the bottom count your shots without popping. When they are used up, a new row comes. Do not let the bubbles cross the line.',
    nl: 'De stippen onderaan tellen je schoten zonder knal. Zijn ze op, dan komt er een rij bij. Laat de bellen niet over de lijn komen.',
    fr: 'Les points du bas comptent vos tirs sans éclat. Quand il n’y en a plus, une rangée s’ajoute. Les bulles ne doivent pas dépasser la ligne.',
    de: 'Die Punkte unten zählen deine Schüsse ohne Platzen. Sind sie aufgebraucht, kommt eine neue Reihe. Lass die Blasen nicht über die Linie.'
  },
  ruleEndless: {
    en: 'The dots at the bottom count your shots. When they are used up, a new row comes, and that goes faster and faster. Do not let the bubbles cross the line.',
    nl: 'De stippen onderaan tellen je schoten. Zijn ze op, dan komt er een rij bij, en dat gaat steeds sneller. Laat de bellen niet over de lijn komen.',
    fr: 'Les points du bas comptent vos tirs. Quand il n’y en a plus, une rangée s’ajoute, et cela va de plus en plus vite. Les bulles ne doivent pas dépasser la ligne.',
    de: 'Die Punkte unten zählen deine Schüsse. Sind sie aufgebraucht, kommt eine neue Reihe, und das geht immer schneller. Lass die Blasen nicht über die Linie.'
  },
  ruleFew: {
    en: 'An empty board gives you new shots for the next one, and points for the shots you have left.',
    nl: 'Een leeg bord geeft je nieuwe schoten voor het volgende, en punten voor de schoten die je over hebt.',
    fr: 'Une grille vidée vous donne de nouveaux tirs pour la suivante, et des points pour les tirs restants.',
    de: 'Für ein leeres Feld bekommst du neue Schüsse für das nächste und Punkte für die übrigen Schüsse.'
  },
  ruleStones: {
    en: 'A stone falls when nothing holds it any more. The board is empty when only stones are left.',
    nl: 'Een steen valt als niets hem nog vasthoudt. Het bord is leeg als er alleen nog stenen over zijn.',
    fr: 'Une pierre tombe quand plus rien ne la retient. La grille est vide quand il ne reste que des pierres.',
    de: 'Ein Stein fällt, wenn ihn nichts mehr hält. Das Feld ist leer, wenn nur noch Steine übrig sind.'
  },
  ruleOpen: {
    en: 'There are no walls here. A bubble leaves on one side and comes back on the other.',
    nl: 'Hier zijn geen muren. Een bel gaat er aan de ene kant uit en komt er aan de andere weer in.',
    fr: 'Ici, pas de murs. Une bulle sort d’un côté et revient de l’autre.',
    de: 'Hier gibt es keine Wände. Eine Blase verschwindet auf einer Seite und kommt auf der anderen zurück.'
  },
  ruleFriend: {
    en: 'One shot each, in turn. The game ends when the board is empty or the bubbles cross the line. Emptying the board gives 200 points more.',
    nl: 'Om de beurt één schot. Het spel stopt als het bord leeg is of de bellen over de lijn komen. Wie het bord leegmaakt, krijgt 200 punten extra.',
    fr: 'Un tir chacun, à tour de rôle. La partie se termine quand la grille est vide ou que les bulles dépassent la ligne. Vider la grille rapporte 200 points de plus.',
    de: 'Abwechselnd je ein Schuss. Das Spiel endet, wenn das Feld leer ist oder die Blasen über die Linie kommen. Wer das Feld leer räumt, bekommt 200 Punkte extra.'
  },
  ruleDaily: {
    en: 'Everyone gets the same board today. The fewer shots you need to empty it, the more points. You can play as often as you like.',
    nl: 'Vandaag krijgt iedereen hetzelfde bord. Hoe minder schoten je nodig hebt om het leeg te maken, hoe meer punten. Je mag zo vaak spelen als je wilt.',
    fr: 'Aujourd’hui, tout le monde a la même grille. Moins il vous faut de tirs pour la vider, plus vous gagnez de points. Vous pouvez jouer autant que vous voulez.',
    de: 'Heute bekommen alle das gleiche Feld. Je weniger Schüsse du brauchst, um es zu leeren, desto mehr Punkte. Du kannst so oft spielen, wie du willst.'
  },

  // The pop-up at the end
  over_line: { en: 'Over the line', nl: 'Over de lijn', fr: 'La ligne est dépassée', de: 'Über die Linie' },
  over_cleared: { en: 'The board is empty!', nl: 'Het bord is leeg!', fr: 'La grille est vide !', de: 'Das Feld ist leer!' },
  over_time: { en: 'Time is up', nl: 'De tijd is om', fr: 'Temps écoulé', de: 'Die Zeit ist um' },
  over_empty: { en: 'Out of shots', nl: 'Geen schoten meer', fr: 'Plus de tirs', de: 'Keine Schüsse mehr' },
  playerWins: { en: 'Player {n} wins', nl: 'Speler {n} wint', fr: 'Le joueur {n} gagne', de: 'Spieler {n} gewinnt' },
  nobodyWins: { en: 'A draw', nl: 'Gelijkspel', fr: 'Match nul', de: 'Unentschieden' },

  // The statistics page
  statPopped: { en: 'Bubbles', nl: 'Bellen', fr: 'Bulles', de: 'Blasen' },
  statPerShot: { en: 'Per shot', nl: 'Per schot', fr: 'Par tir', de: 'Pro Schuss' }
};
