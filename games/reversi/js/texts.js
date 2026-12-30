/*
  1560 Games Reversi, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses, such as
  Undo and Easy, are in language.js. How it works is explained there too.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Reversi', nl: 'Reversi', fr: 'Reversi', de: 'Reversi' },

  // Start screen
  againstComputer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  againstComputerAbout: { en: 'Five levels, from beginner to expert', nl: 'Vijf niveaus, van beginner tot expert', fr: 'Cinq niveaux, de débutant à expert', de: 'Fünf Stufen, vom Anfänger bis zum Experten' },
  againstFriend: { en: 'Two players', nl: 'Twee spelers', fr: 'Deux joueurs', de: 'Zwei Spieler' },
  againstFriendAbout: { en: 'With a friend, on this phone', nl: 'Met een vriend, op dit toestel', fr: 'Avec un ami, sur cet appareil', de: 'Mit einem Freund, auf diesem Gerät' },
  savedMoves: { en: ['{n} move played', '{n} moves played'], nl: ['{n} zet gespeeld', '{n} zetten gespeeld'], fr: ['{n} coup joué', '{n} coups joués'], de: ['{n} Zug gespielt', '{n} Züge gespielt'] },

  // Levels
  beginner: { en: 'Beginner', nl: 'Beginner', fr: 'Débutant', de: 'Anfänger' },
  beginnerAbout: { en: 'Just grabs discs', nl: 'Pakt gewoon schijven', fr: 'Prend simplement des pions', de: 'Nimmt einfach Steine' },
  easyAbout: { en: 'Knows that corners matter', nl: 'Weet dat hoeken belangrijk zijn', fr: 'Sait que les coins comptent', de: 'Weiß, dass Ecken wichtig sind' },
  mediumAbout: { en: 'Thinks about your answer', nl: 'Denkt aan jouw antwoord', fr: 'Pense à votre réponse', de: 'Denkt an deine Antwort' },
  hardAbout: { en: 'Rarely gives a corner away', nl: 'Geeft zelden een hoek weg', fr: 'Donne rarement un coin', de: 'Verschenkt selten eine Ecke' },
  expertAbout: { en: 'Looks far ahead, forgives little', nl: 'Kijkt ver vooruit en vergeeft weinig', fr: 'Voit loin et pardonne peu', de: 'Schaut weit voraus und verzeiht wenig' },

  // New game
  youPlay: { en: 'You play (Black starts)', nl: 'Jij speelt (zwart begint)', fr: 'Vous jouez (les noirs commencent)', de: 'Du spielst (Schwarz beginnt)' },
  black: { en: 'Black', nl: 'Zwart', fr: 'Noirs', de: 'Schwarz' },
  white: { en: 'White', nl: 'Wit', fr: 'Blancs', de: 'Weiß' },
  random: { en: 'Random', nl: 'Willekeurig', fr: 'Au hasard', de: 'Zufall' },
  start: { en: 'Start', nl: 'Beginnen', fr: 'Commencer', de: 'Starten' },

  // Variants. The names of the choices start with the name of the variant, see VARIANTS in game.js.
  variants: { en: 'Variants', nl: 'Varianten', fr: 'Variantes', de: 'Varianten' },
  normalGame: { en: 'Normal game', nl: 'Gewoon spel', fr: 'Partie normale', de: 'Normales Spiel' },
  boardSize: { en: 'Board', nl: 'Bord', fr: 'Plateau', de: 'Brett' },
  goal: { en: 'Who wins', nl: 'Wie wint', fr: 'Qui gagne', de: 'Wer gewinnt' },
  goal_most: { en: 'Most discs', nl: 'Meeste schijven', fr: 'Le plus de pions', de: 'Meiste Steine' },
  goal_fewest: { en: 'Fewest discs', nl: 'Minste schijven', fr: 'Le moins de pions', de: 'Wenigste Steine' },
  startDiscs: { en: 'First four discs', nl: 'Eerste vier schijven', fr: 'Les quatre premiers pions', de: 'Die ersten vier Steine' },
  start_classic: { en: 'Ready', nl: 'Liggen klaar', fr: 'Déjà placés', de: 'Liegen bereit' },
  start_free: { en: 'Place them', nl: 'Zelf leggen', fr: 'À placer', de: 'Selbst legen' },
  holes: { en: 'Holes in the board', nl: 'Gaten in het bord', fr: 'Trous dans le plateau', de: 'Löcher im Brett' },
  holes_none: { en: 'None', nl: 'Geen', fr: 'Aucun', de: 'Keine' },
  holes_some: { en: 'A few', nl: 'Enkele', fr: 'Quelques-uns', de: 'Einige' },
  // The same, short, for a line such as "10×10, fewest discs wins, with holes"
  fewestWins: { en: 'fewest discs wins', nl: 'minste schijven wint', fr: 'le moins de pions gagne', de: 'wenigste Steine gewinnen' },
  ownStart: { en: 'own start', nl: 'eigen begin', fr: 'début libre', de: 'freier Start' },
  withHoles: { en: 'with holes', nl: 'met gaten', fr: 'avec trous', de: 'mit Löchern' },

  // During the game
  you: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  computerLevel: { en: 'Computer, {level}', nl: 'Computer, {level}', fr: 'Ordinateur, {level}', de: 'Computer, {level}' },
  discs: { en: ['{n} disc', '{n} discs'], nl: ['{n} schijf', '{n} schijven'], fr: ['{n} pion', '{n} pions'], de: ['{n} Stein', '{n} Steine'] },
  yourTurn: { en: 'Your turn', nl: 'Jij bent aan zet', fr: 'À vous de jouer', de: 'Du bist am Zug' },
  blackTurn: { en: 'Black to move', nl: 'Zwart is aan zet', fr: 'Aux noirs de jouer', de: 'Schwarz ist am Zug' },
  whiteTurn: { en: 'White to move', nl: 'Wit is aan zet', fr: 'Aux blancs de jouer', de: 'Weiß ist am Zug' },
  placeMiddle: { en: '{turn}: place a disc in the middle', nl: '{turn}: leg een schijf in het midden', fr: '{turn} : placez un pion au centre', de: '{turn}: Lege einen Stein in die Mitte' },
  thinking: { en: 'The computer is thinking', nl: 'De computer denkt na', fr: 'L’ordinateur réfléchit', de: 'Der Computer denkt nach' },
  youSkip: { en: 'You cannot move, so the computer plays again', nl: 'Je kunt niet spelen, dus de computer is nog eens', fr: 'Vous ne pouvez pas jouer, l’ordinateur rejoue', de: 'Du kannst nicht ziehen, der Computer ist noch einmal dran' },
  computerSkips: { en: 'The computer cannot move. Your turn again', nl: 'De computer kan niet spelen. Jij bent nog eens', fr: 'L’ordinateur ne peut pas jouer. Encore à vous', de: 'Der Computer kann nicht ziehen. Du bist noch einmal dran' },
  youSkipFriend: { en: 'You cannot move, so {name} plays again', nl: 'Je kunt niet spelen, dus {name} is nog eens', fr: 'Vous ne pouvez pas jouer, {name} rejoue', de: 'Du kannst nicht ziehen, {name} ist noch einmal dran' },
  friendSkips: { en: '{name} cannot move. Your turn again', nl: '{name} kan niet spelen. Jij bent nog eens', fr: '{name} ne peut pas jouer. Encore à vous', de: '{name} kann nicht ziehen. Du bist noch einmal dran' },
  blackSkips: { en: 'Black cannot move, so White plays again', nl: 'Zwart kan niet spelen, dus wit is nog eens', fr: 'Les noirs ne peuvent pas jouer, les blancs rejouent', de: 'Schwarz kann nicht ziehen, Weiß ist noch einmal dran' },
  whiteSkips: { en: 'White cannot move, so Black plays again', nl: 'Wit kan niet spelen, dus zwart is nog eens', fr: 'Les blancs ne peuvent pas jouer, les noirs rejouent', de: 'Weiß kann nicht ziehen, Schwarz ist noch einmal dran' },
  searchingHint: { en: 'Looking for a good move', nl: 'Een goede zet zoeken', fr: 'Recherche d’un bon coup', de: 'Guter Zug wird gesucht' },
  tryMove: { en: 'Try the marked square', nl: 'Probeer het gemarkeerde vakje', fr: 'Essayez la case marquée', de: 'Versuch das markierte Feld' },
  doIt: { en: 'Do it', nl: 'Doe maar', fr: 'Jouer', de: 'Ausführen' },

  // The board, for screen readers
  board: { en: 'Board', nl: 'Bord', fr: 'Plateau', de: 'Brett' },
  squareLabel: { en: '{square}, {content}', nl: '{square}, {content}', fr: '{square}, {content}', de: '{square}, {content}' },
  blackDisc: { en: 'black', nl: 'zwart', fr: 'noir', de: 'schwarz' },
  whiteDisc: { en: 'white', nl: 'wit', fr: 'blanc', de: 'weiß' },
  hole: { en: 'hole', nl: 'gat', fr: 'trou', de: 'Loch' },
  canGoHere: { en: 'possible move', nl: 'mogelijke zet', fr: 'coup possible', de: 'möglicher Zug' },

  // The end
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous avez gagné !', de: 'Du gewinnst!' },
  computerWins: { en: 'The computer wins', nl: 'De computer wint', fr: 'L’ordinateur gagne', de: 'Der Computer gewinnt' },
  blackWins: { en: 'Black wins', nl: 'Zwart wint', fr: 'Les noirs gagnent', de: 'Schwarz gewinnt' },
  whiteWins: { en: 'White wins', nl: 'Wit wint', fr: 'Les blancs gagnent', de: 'Weiß gewinnt' },
  draw: { en: 'Draw', nl: 'Gelijkspel', fr: 'Égalité', de: 'Unentschieden' },
  count: { en: 'Black {black}, White {white}.', nl: 'Zwart {black}, wit {white}.', fr: 'Noirs {black}, blancs {white}.', de: 'Schwarz {black}, Weiß {white}.' },
  countFewest: { en: 'Black {black}, White {white}. Whoever has the fewest discs wins.', nl: 'Zwart {black}, wit {white}. Wie de minste schijven heeft, wint.', fr: 'Noirs {black}, blancs {white}. Celui qui en a le moins gagne.', de: 'Schwarz {black}, Weiß {white}. Wer die wenigsten Steine hat, gewinnt.' },
  resign: { en: 'The other side gave up.', nl: 'De andere kant gaf op.', fr: 'L’autre camp a abandonné.', de: 'Die andere Seite hat aufgegeben.' },
  youGaveUp: { en: 'You gave up. Better luck next time!', nl: 'Je gaf op. Volgende keer beter!', fr: 'Vous avez abandonné. La prochaine sera la bonne !', de: 'Du hast aufgegeben. Beim nächsten Mal klappt es!' },
  scoreLevel: { en: '{level}: {won} won, {drawn} drawn, {lost} lost', nl: '{level}: {won} gewonnen, {drawn} gelijk, {lost} verloren', fr: '{level} : {won} gagnées, {drawn} nulles, {lost} perdues', de: '{level}: {won} gewonnen, {drawn} unentschieden, {lost} verloren' },
  scoreFriends: { en: 'Black {won}, draws {drawn}, White {lost}', nl: 'Zwart {won}, gelijk {drawn}, wit {lost}', fr: 'Noirs {won}, nulles {drawn}, blancs {lost}', de: 'Schwarz {won}, unentschieden {drawn}, Weiß {lost}' },
  playAnother: { en: 'Play another', nl: 'Nog een spelen', fr: 'Rejouer', de: 'Noch eine spielen' },
  lookAtBoard: { en: 'Look at the board', nl: 'Bekijk het bord', fr: 'Voir le plateau', de: 'Brett ansehen' },

  // Statistics
  statistics: { en: 'Statistics', nl: 'Statistieken', fr: 'Statistiques', de: 'Statistik' },
  allGamesPlayed: { en: 'All', nl: 'Alles', fr: 'Tout', de: 'Alle' },
  normalOnly: { en: 'Normal', nl: 'Gewoon', fr: 'Normales', de: 'Normal' },
  played: { en: 'Games', nl: 'Gespeeld', fr: 'Parties', de: 'Gespielt' },
  games: { en: 'Games', nl: 'Partijen', fr: 'Parties', de: 'Partien' },
  wonPart: { en: 'Won', nl: 'Gewonnen', fr: 'Gagnées', de: 'Gewonnen' },
  withoutHelp: { en: 'Won without help', nl: 'Gewonnen zonder hulp', fr: 'Gagnées sans aide', de: 'Ohne Hilfe gewonnen' },
  won: { en: 'Won', nl: 'Winst', fr: 'Gagné', de: 'Sieg' },
  drawn: { en: 'Draw', nl: 'Gelijk', fr: 'Nulle', de: 'Gleich' },
  lost: { en: 'Lost', nl: 'Verlies', fr: 'Perdu', de: 'Verlust' },
  statisticsAbout: {
    en: 'Only finished games count. Help means an undo or a hint. The numbers stay on this device.',
    nl: 'Alleen afgemaakte partijen tellen. Hulp is een zet ongedaan maken of een hint. De cijfers blijven op dit toestel.',
    fr: 'Seules les parties terminées comptent. Une aide est une annulation ou un indice. Les chiffres restent sur cet appareil.',
    de: 'Nur beendete Partien zählen. Hilfe heißt: Zug zurück oder Tipp. Die Zahlen bleiben auf diesem Gerät.'
  },
  close: { en: 'Close', nl: 'Sluiten', fr: 'Fermer', de: 'Schließen' },
  clearStatistics: { en: 'Clear the statistics', nl: 'Statistieken wissen', fr: 'Effacer les statistiques', de: 'Statistik löschen' },
  tapAgainClear: { en: 'Tap again to clear everything', nl: 'Tik nog eens om alles te wissen', fr: 'Touchez encore pour tout effacer', de: 'Zum Löschen noch einmal tippen' },

  // Options and rules
  showMoves: { en: 'Show possible moves', nl: 'Toon mogelijke zetten', fr: 'Montrer les coups possibles', de: 'Mögliche Züge zeigen' },
  showMovesAbout: { en: 'A ring on every square you can play', nl: 'Een ring op elk vakje waar je kunt spelen', fr: 'Un cercle sur chaque case jouable', de: 'Ein Ring auf jedem Feld, das du spielen kannst' },
  faceEachOther: { en: 'The phone lies between you', nl: 'Het toestel ligt tussen jullie in', fr: 'L’appareil est posé entre vous', de: 'Das Gerät liegt zwischen euch' },
  faceEachOtherAbout: { en: 'White’s name and score face the other side', nl: 'De naam en score van wit staan naar de overkant', fr: 'Le nom et le score des blancs sont tournés vers l’autre côté', de: 'Name und Stand von Weiß zeigen zur anderen Seite' },
  giveUp: { en: 'Give up', nl: 'Opgeven', fr: 'Abandonner', de: 'Aufgeben' },
  blackGivesUp: { en: 'Black gives up', nl: 'Zwart geeft op', fr: 'Les noirs abandonnent', de: 'Schwarz gibt auf' },
  whiteGivesUp: { en: 'White gives up', nl: 'Wit geeft op', fr: 'Les blancs abandonnent', de: 'Weiß gibt auf' },
  tapAgain: { en: 'Tap again to end the game', nl: 'Tik nog eens om te stoppen', fr: 'Touchez encore pour terminer', de: 'Zum Beenden noch einmal tippen' },
  rulesMove: {
    en: 'Place a disc so that you close in one or more discs of the other side, in a straight or slanted line between two of yours. All of those turn to your colour. A move must turn at least one disc.',
    nl: 'Leg een schijf zo dat je een of meer schijven van de ander insluit, in een rechte of schuine lijn tussen twee van jou. Die krijgen allemaal jouw kleur. Een zet moet minstens één schijf omdraaien.',
    fr: 'Placez un pion de façon à encadrer un ou plusieurs pions adverses, en ligne droite ou en diagonale, entre deux des vôtres. Ils prennent tous votre couleur. Un coup doit retourner au moins un pion.',
    de: 'Lege einen Stein so, dass du einen oder mehrere gegnerische Steine einschließt, in gerader oder schräger Linie zwischen zwei von deinen. Sie bekommen alle deine Farbe. Ein Zug muss mindestens einen Stein umdrehen.'
  },
  rulesEnd: {
    en: 'If you cannot move, your turn is skipped. When nobody can move, the game is over and whoever has the most discs wins.',
    nl: 'Kun je niet spelen, dan sla je een beurt over. Kan niemand meer spelen, dan is het spel afgelopen en wint wie de meeste schijven heeft.',
    fr: 'Si vous ne pouvez pas jouer, votre tour est passé. Quand personne ne peut plus jouer, la partie est finie et celui qui a le plus de pions gagne.',
    de: 'Kannst du nicht ziehen, setzt du aus. Kann niemand mehr ziehen, ist das Spiel vorbei, und wer die meisten Steine hat, gewinnt.'
  },
  rulesTip: {
    en: 'Tip: a disc in a corner can never be turned. Be careful with the squares next to an empty corner, and do not try to get many discs early on.',
    nl: 'Tip: een schijf in een hoek kan nooit meer omgedraaid worden. Let op met de vakjes naast een lege hoek, en probeer niet meteen veel schijven te hebben.',
    fr: 'Astuce : un pion placé dans un coin ne peut plus être retourné. Méfiez-vous des cases voisines d’un coin vide, et ne cherchez pas à avoir beaucoup de pions trop tôt.',
    de: 'Tipp: Ein Stein in einer Ecke kann nie mehr umgedreht werden. Vorsicht bei den Feldern neben einer leeren Ecke, und versuche nicht gleich viele Steine zu haben.'
  },
  rulesVariants: {
    en: 'Variants: “Fewest discs” turns the goal around. “Place them” lets you take turns to place the first four discs in the middle, without turning any. Nobody can play on a hole, and a line of discs stops there.',
    nl: 'Varianten: bij “Minste schijven” is het doel omgekeerd. Bij “Zelf leggen” leg je om de beurt de eerste vier schijven in het midden, zonder om te draaien. Op een gat kan niemand spelen, en een lijn schijven stopt daar.',
    fr: 'Variantes : avec « Le moins de pions », le but est inversé. Avec « À placer », vous placez tour à tour les quatre premiers pions au centre, sans rien retourner. Personne ne peut jouer sur un trou, et une ligne de pions s’y arrête.',
    de: 'Varianten: Bei „Wenigste Steine“ ist das Ziel umgekehrt. Bei „Selbst legen“ legt ihr abwechselnd die ersten vier Steine in die Mitte, ohne etwas umzudrehen. Auf ein Loch kann niemand legen, und eine Reihe endet dort.'
  }
};
