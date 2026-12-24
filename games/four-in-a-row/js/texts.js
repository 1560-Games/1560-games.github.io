/*
  1560 Games Four in a Row, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses, such as
  Undo and Easy, are in language.js. How it works is explained there too.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
  Do not use Connect 4, Puissance 4 or 4 gewinnt: those are names of a toy maker.
*/

const TEXTS = {
  gameName: { en: 'Four in a Row', nl: 'Vier op een rij', fr: 'Quatre en ligne', de: 'Vier in einer Reihe' },

  // Start screen
  againstComputer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  againstComputerAbout: { en: 'Five levels, from beginner to expert', nl: 'Vijf niveaus, van beginner tot expert', fr: 'Cinq niveaux, de débutant à expert', de: 'Fünf Stufen, vom Anfänger bis zum Experten' },
  againstFriend: { en: 'Two players', nl: 'Twee spelers', fr: 'Deux joueurs', de: 'Zwei Spieler' },
  againstFriendAbout: { en: 'With a friend, on this phone', nl: 'Met een vriend, op dit toestel', fr: 'Avec un ami, sur cet appareil', de: 'Mit einem Freund, auf diesem Gerät' },
  savedMoves: { en: ['{n} turn played', '{n} turns played'], nl: ['{n} beurt gespeeld', '{n} beurten gespeeld'], fr: ['{n} tour joué', '{n} tours joués'], de: ['{n} Zug gespielt', '{n} Züge gespielt'] },

  // Variants: the names, and one line about each
  variants: { en: 'Variants', nl: 'Varianten', fr: 'Variantes', de: 'Varianten' },
  variantNow: { en: 'Variant: {name}', nl: 'Variant: {name}', fr: 'Variante : {name}', de: 'Variante: {name}' },
  classicAbout: { en: 'Four in a row wins, on 7 by 6', nl: 'Vier op een rij wint, op 7 bij 6', fr: 'Quatre en ligne gagne, sur 7 par 6', de: 'Vier in einer Reihe gewinnt, auf 7 mal 6' },
  small: { en: 'Small board', nl: 'Klein bord', fr: 'Petite grille', de: 'Kleines Feld' },
  smallAbout: { en: 'A short game, on 6 by 5', nl: 'Een kort spel, op 6 bij 5', fr: 'Une partie courte, sur 6 par 5', de: 'Ein kurzes Spiel, auf 6 mal 5' },
  big: { en: 'Big board', nl: 'Groot bord', fr: 'Grande grille', de: 'Großes Feld' },
  bigAbout: { en: 'More room, on 9 by 7', nl: 'Meer ruimte, op 9 bij 7', fr: 'Plus de place, sur 9 par 7', de: 'Mehr Platz, auf 9 mal 7' },
  five: { en: 'Five in a row', nl: 'Vijf op een rij', fr: 'Cinq en ligne', de: 'Fünf in einer Reihe' },
  fiveAbout: { en: 'You need one more, on 9 by 7', nl: 'Je hebt er één meer nodig, op 9 bij 7', fr: 'Il en faut un de plus, sur 9 par 7', de: 'Du brauchst eine mehr, auf 9 mal 7' },
  round: { en: 'Joined edges', nl: 'Randen verbonden', fr: 'Bords reliés', de: 'Verbundene Ränder' },
  roundAbout: { en: 'A row may leave at one side and come back at the other', nl: 'Een rij mag aan de ene kant weggaan en aan de andere terugkomen', fr: 'Une ligne peut sortir d’un côté et revenir de l’autre', de: 'Eine Reihe darf auf einer Seite hinaus und auf der anderen wieder herein' },
  avoid: { en: 'Avoid four', nl: 'Vermijd vier', fr: 'Évitez quatre', de: 'Vier vermeiden' },
  avoidAbout: { en: 'Whoever makes four in a row loses', nl: 'Wie vier op een rij maakt, verliest', fr: 'Celui qui aligne quatre jetons perd', de: 'Wer vier in einer Reihe hat, verliert' },
  takeout: { en: 'Take one out', nl: 'Eentje eruit', fr: 'Un jeton en moins', de: 'Eine heraus' },
  takeoutAbout: { en: 'You may also take out your own disc at the bottom', nl: 'Je mag ook je eigen schijf onderaan weghalen', fr: 'Vous pouvez aussi retirer votre jeton du bas', de: 'Du darfst auch deine eigene Scheibe unten herausnehmen' },

  // Levels
  beginner: { en: 'Beginner', nl: 'Beginner', fr: 'Débutant', de: 'Anfänger' },
  beginnerAbout: { en: 'Often misses things', nl: 'Ziet vaak iets over het hoofd', fr: 'Oublie souvent quelque chose', de: 'Übersieht oft etwas' },
  easyAbout: { en: 'Sometimes misses a row of three', nl: 'Mist soms een rij van drie', fr: 'Manque parfois une ligne de trois', de: 'Übersieht manchmal eine Dreierreihe' },
  mediumAbout: { en: 'Looks a few turns ahead', nl: 'Kijkt een paar beurten vooruit', fr: 'Prévoit quelques tours', de: 'Denkt ein paar Züge voraus' },
  hardAbout: { en: 'Sets traps and sees yours', nl: 'Zet vallen en ziet die van jou', fr: 'Tend des pièges et voit les vôtres', de: 'Stellt Fallen und sieht deine' },
  expertAbout: { en: 'Forgives almost nothing', nl: 'Vergeeft bijna niets', fr: 'Ne pardonne presque rien', de: 'Verzeiht fast nichts' },

  // New game
  whoStarts: { en: 'Who starts?', nl: 'Wie begint?', fr: 'Qui commence ?', de: 'Wer beginnt?' },
  random: { en: 'Random', nl: 'Willekeurig', fr: 'Au hasard', de: 'Zufall' },
  takeTurns: { en: 'You take turns to start: this time {color}.', nl: 'Jullie beginnen om de beurt: deze keer {color}.', fr: 'Vous commencez chacun votre tour : cette fois {color}.', de: 'Ihr beginnt abwechselnd: diesmal {color}.' },
  start: { en: 'Start', nl: 'Beginnen', fr: 'Commencer', de: 'Starten' },

  // During the game
  you: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  yellow: { en: 'Yellow', nl: 'Geel', fr: 'Jaune', de: 'Gelb' },
  pink: { en: 'Pink', nl: 'Roze', fr: 'Rose', de: 'Rosa' },
  yourTurn: { en: 'Your turn', nl: 'Jij bent aan de beurt', fr: 'À vous de jouer', de: 'Du bist dran' },
  yellowTurn: { en: 'Yellow’s turn', nl: 'Geel is aan de beurt', fr: 'Au jaune de jouer', de: 'Gelb ist dran' },
  pinkTurn: { en: 'Pink’s turn', nl: 'Roze is aan de beurt', fr: 'Au rose de jouer', de: 'Rosa ist dran' },
  firstTurn: { en: 'Tap a column to drop your disc', nl: 'Tik op een kolom om je schijf te laten vallen', fr: 'Touchez une colonne pour y lâcher votre jeton', de: 'Tippe auf eine Spalte, um deine Scheibe fallen zu lassen' },
  thinking: { en: 'The computer is thinking', nl: 'De computer denkt na', fr: 'L’ordinateur réfléchit', de: 'Der Computer denkt nach' },
  searchingHint: { en: 'Looking for a good move', nl: 'Een goede zet zoeken', fr: 'Recherche d’un bon coup', de: 'Guter Zug wird gesucht' },
  tryDrop: { en: 'Try column {n}', nl: 'Probeer kolom {n}', fr: 'Essayez la colonne {n}', de: 'Versuch Spalte {n}' },
  tryTakeOut: { en: 'Try taking out the disc below column {n}', nl: 'Haal eens de onderste schijf uit kolom {n}', fr: 'Essayez de retirer le jeton du bas de la colonne {n}', de: 'Nimm die unterste Scheibe aus Spalte {n}' },
  doIt: { en: 'Do it', nl: 'Doe maar', fr: 'Jouer', de: 'Ausführen' },

  // For screen readers
  columnEmpty: { en: 'Column {n}, empty', nl: 'Kolom {n}, leeg', fr: 'Colonne {n}, vide', de: 'Spalte {n}, leer' },
  columnDiscs: { en: 'Column {n}, from the bottom: {discs}', nl: 'Kolom {n}, van onder: {discs}', fr: 'Colonne {n}, à partir du bas : {discs}', de: 'Spalte {n}, von unten: {discs}' },
  takeOutColumn: { en: 'Take out the bottom disc of column {n}', nl: 'Haal de onderste schijf uit kolom {n}', fr: 'Retirer le jeton du bas de la colonne {n}', de: 'Unterste Scheibe aus Spalte {n} nehmen' },

  // The end
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous avez gagné !', de: 'Du gewinnst!' },
  computerWins: { en: 'The computer wins', nl: 'De computer wint', fr: 'L’ordinateur gagne', de: 'Der Computer gewinnt' },
  yellowWins: { en: 'Yellow wins!', nl: 'Geel wint!', fr: 'Le jaune gagne !', de: 'Gelb gewinnt!' },
  pinkWins: { en: 'Pink wins!', nl: 'Roze wint!', fr: 'Le rose gagne !', de: 'Rosa gewinnt!' },
  draw: { en: 'A draw', nl: 'Gelijkspel', fr: 'Match nul', de: 'Unentschieden' },
  endRow: { en: '{goal} in a row after {n} turns.', nl: '{goal} op een rij na {n} beurten.', fr: '{goal} en ligne après {n} tours.', de: '{goal} in einer Reihe nach {n} Zügen.' },
  endAvoid: { en: 'The other side had to make four in a row.', nl: 'De andere kant maakte vier op een rij.', fr: 'L’autre camp a aligné quatre jetons.', de: 'Die andere Seite hat vier in einer Reihe.' },
  endAvoidYou: { en: 'You made four in a row.', nl: 'Je maakte vier op een rij.', fr: 'Vous avez aligné quatre jetons.', de: 'Du hast vier in einer Reihe.' },
  endFull: { en: 'The board is full.', nl: 'Het bord is vol.', fr: 'La grille est pleine.', de: 'Das Feld ist voll.' },
  endRepeat: { en: 'The same position came up three times.', nl: 'Dezelfde stand kwam drie keer voor.', fr: 'La même position est apparue trois fois.', de: 'Dieselbe Stellung kam dreimal vor.' },
  scoreLevel: { en: '{level}: {won} won, {drawn} drawn, {lost} lost', nl: '{level}: {won} gewonnen, {drawn} gelijk, {lost} verloren', fr: '{level} : {won} gagnées, {drawn} nulles, {lost} perdues', de: '{level}: {won} gewonnen, {drawn} unentschieden, {lost} verloren' },
  scoreFriends: { en: 'Yellow {won}, draws {drawn}, pink {lost}', nl: 'Geel {won}, gelijk {drawn}, roze {lost}', fr: 'Jaune {won}, nuls {drawn}, rose {lost}', de: 'Gelb {won}, unentschieden {drawn}, Rosa {lost}' },

  // Rules. The pop-up shows rulesGoal or the line about the variant, whichever fits the game.
  rulesDrop: {
    en: 'Tap a column. Your disc falls to the lowest free place. Then it is the other player’s turn.',
    nl: 'Tik op een kolom. Je schijf valt op de laagste vrije plaats. Daarna is de andere speler aan de beurt.',
    fr: 'Touchez une colonne. Votre jeton tombe à la place libre la plus basse. Ensuite, c’est à l’autre joueur.',
    de: 'Tippe auf eine Spalte. Deine Scheibe fällt auf den untersten freien Platz. Dann ist die andere Seite dran.'
  },
  rulesGoal: {
    en: 'The first with {goal} discs next to each other wins: sideways, upwards or diagonally. If the board is full, it is a draw.',
    nl: 'Wie het eerst {goal} schijven naast elkaar heeft, wint: opzij, omhoog of schuin. Is het bord vol, dan is het gelijkspel.',
    fr: 'Le premier qui aligne {goal} jetons gagne : en ligne, en colonne ou en diagonale. Si la grille est pleine, c’est un match nul.',
    de: 'Wer zuerst {goal} Scheiben nebeneinander hat, gewinnt: waagerecht, senkrecht oder schräg. Ist das Feld voll, ist es unentschieden.'
  },
  rulesAvoid: {
    en: 'Here it is the other way round: whoever gets four discs next to each other first, loses. If the board is full, it is a draw.',
    nl: 'Hier is het omgekeerd: wie het eerst vier schijven naast elkaar krijgt, verliest. Is het bord vol, dan is het gelijkspel.',
    fr: 'Ici, c’est l’inverse : le premier qui aligne quatre jetons perd. Si la grille est pleine, c’est un match nul.',
    de: 'Hier ist es umgekehrt: Wer zuerst vier Scheiben nebeneinander hat, verliert. Ist das Feld voll, ist es unentschieden.'
  },
  rulesRound: {
    en: 'The left and right edges are joined. A row that leaves the board on the right goes on in the first column.',
    nl: 'De linker- en de rechterrand zijn verbonden. Een rij die rechts van het bord gaat, loopt door in de eerste kolom.',
    fr: 'Les bords gauche et droit sont reliés. Une ligne qui sort à droite continue dans la première colonne.',
    de: 'Der linke und der rechte Rand sind verbunden. Eine Reihe, die rechts hinausgeht, läuft in der ersten Spalte weiter.'
  },
  rulesTakeout: {
    en: 'Instead of dropping a disc, you may take out one of your own discs from the bottom row, with the arrows below the board. Everything above it falls one place. If that makes a row for both players, the one who did it wins.',
    nl: 'In plaats van een schijf te laten vallen, mag je een eigen schijf uit de onderste rij halen, met de pijltjes onder het bord. Alles erboven zakt een plaats. Krijgen beide spelers zo een rij, dan wint wie het deed.',
    fr: 'Au lieu de lâcher un jeton, vous pouvez en retirer un à vous de la rangée du bas, avec les flèches sous la grille. Tout ce qui est au-dessus descend d’une place. Si les deux joueurs ont alors une ligne, celui qui a joué gagne.',
    de: 'Statt eine Scheibe fallen zu lassen, darfst du mit den Pfeilen unter dem Feld eine eigene Scheibe aus der untersten Reihe nehmen. Alles darüber rutscht einen Platz nach unten. Haben dann beide eine Reihe, gewinnt, wer gezogen hat.'
  }
};
