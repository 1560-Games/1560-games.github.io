/*
  1560 Games Checkers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses, such as
  Undo and Easy, are in language.js. How it works is explained there too.

  An ordinary piece is a man, "schijf", "pion" or "Stein". A crowned one is a king, "dam", "dame" or "Dame".

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Checkers', nl: 'Dammen', fr: 'Jeu de dames', de: 'Dame' },

  // Start screen
  againstComputer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  againstComputerAbout: { en: 'Five levels, from beginner to expert', nl: 'Vijf niveaus, van beginner tot expert', fr: 'Cinq niveaux, de débutant à expert', de: 'Fünf Stufen, vom Anfänger bis zum Experten' },
  againstFriend: { en: 'Two players', nl: 'Twee spelers', fr: 'Deux joueurs', de: 'Zwei Spieler' },
  againstFriendAbout: { en: 'With a friend, on this phone', nl: 'Met een vriend, op dit toestel', fr: 'Avec un ami, sur cet appareil', de: 'Mit einem Freund, auf diesem Gerät' },
  savedMoves: { en: ['{n} move played', '{n} moves played'], nl: ['{n} zet gespeeld', '{n} zetten gespeeld'], fr: ['{n} coup joué', '{n} coups joués'], de: ['{n} Zug gespielt', '{n} Züge gespielt'] },

  // The rules per country: the name, and what is special about them
  rules: { en: 'Rules', nl: 'Regels', fr: 'Règles', de: 'Regeln' },
  international: { en: 'International, 10×10', nl: 'Internationaal, 10×10', fr: 'International, 10×10', de: 'International, 10×10' },
  internationalAbout: {
    en: 'As in Belgium, the Netherlands and France. You must capture as many pieces as you can.',
    nl: 'Zoals in België, Nederland en Frankrijk. Je moet zo veel mogelijk stukken slaan.',
    fr: 'Comme en Belgique, aux Pays-Bas et en France. Il faut prendre le plus de pièces possible.',
    de: 'Wie in Belgien, den Niederlanden und Frankreich. Du musst so viele Steine wie möglich schlagen.'
  },
  english: { en: 'English, 8×8', nl: 'Engels, 8×8', fr: 'Anglais, 8×8', de: 'Englisch, 8×8' },
  englishAbout: {
    en: 'As in Britain and America. Kings move one step, and men only capture forwards.',
    nl: 'Zoals in Groot-Brittannië en Amerika. Een dam gaat één stap ver, en een schijf slaat alleen vooruit.',
    fr: 'Comme en Grande-Bretagne et en Amérique. La dame avance d’une case, et le pion ne prend que vers l’avant.',
    de: 'Wie in Großbritannien und Amerika. Eine Dame zieht nur ein Feld, und ein Stein schlägt nur vorwärts.'
  },
  brazilian: { en: 'Brazilian, 8×8', nl: 'Braziliaans, 8×8', fr: 'Brésilien, 8×8', de: 'Brasilianisch, 8×8' },
  brazilianAbout: {
    en: 'The international rules on a smaller board.',
    nl: 'De internationale regels op een kleiner bord.',
    fr: 'Les règles internationales sur un plateau plus petit.',
    de: 'Die internationalen Regeln auf einem kleineren Brett.'
  },
  russian: { en: 'Russian, 8×8', nl: 'Russisch, 8×8', fr: 'Russe, 8×8', de: 'Russisch, 8×8' },
  russianAbout: {
    en: 'You choose which capture to make. A man can become a king during a capture and go on.',
    nl: 'Je kiest zelf hoe je slaat. Een schijf kan tijdens het slaan dam worden en verdergaan.',
    fr: 'Vous choisissez votre prise. Un pion peut devenir dame pendant une prise et continuer.',
    de: 'Du wählst selbst, wie du schlägst. Ein Stein kann beim Schlagen zur Dame werden und weiterschlagen.'
  },
  frisian: { en: 'Frisian, 10×10', nl: 'Fries, 10×10', fr: 'Frison, 10×10', de: 'Friesisch, 10×10' },
  frisianAbout: {
    en: 'Pieces also capture straight ahead, backwards and sideways.',
    nl: 'Stukken slaan ook recht vooruit, achteruit en opzij.',
    fr: 'Les pièces prennent aussi tout droit, en arrière et sur les côtés.',
    de: 'Steine schlagen auch gerade nach vorn, nach hinten und zur Seite.'
  },

  // What you play for
  goal: { en: 'Goal', nl: 'Doel', fr: 'But', de: 'Ziel' },
  normal: { en: 'Normal', nl: 'Normaal', fr: 'Normal', de: 'Normal' },
  giveaway: { en: 'Giveaway', nl: 'Weggeven', fr: 'Qui perd gagne', de: 'Schlagdame' },
  firstKing: { en: 'First king', nl: 'Eerste dam', fr: 'Première dame', de: 'Erste Dame' },
  normalGoal: {
    en: 'Capture all pieces of the other side, or lock them in.',
    nl: 'Sla alle stukken van de andere kant, of sluit ze in.',
    fr: 'Prenez toutes les pièces de l’adversaire, ou bloquez-les.',
    de: 'Schlage alle Steine der anderen Seite, oder sperre sie ein.'
  },
  giveawayGoal: {
    en: 'The other way round: lose all your pieces, or get stuck, and you win.',
    nl: 'Omgekeerd: raak al je stukken kwijt, of loop vast, en je wint.',
    fr: 'À l’envers : perdez toutes vos pièces, ou soyez bloqué, et vous gagnez.',
    de: 'Umgekehrt: Verliere alle deine Steine, oder sitze fest, und du gewinnst.'
  },
  firstKingGoal: {
    en: 'Whoever gets a king first, wins.',
    nl: 'Wie als eerste een dam haalt, wint.',
    fr: 'Le premier qui obtient une dame gagne.',
    de: 'Wer zuerst eine Dame bekommt, gewinnt.'
  },

  // Levels
  beginner: { en: 'Beginner', nl: 'Beginner', fr: 'Débutant', de: 'Anfänger' },
  beginnerAbout: { en: 'Often misses things', nl: 'Ziet vaak iets over het hoofd', fr: 'Oublie souvent quelque chose', de: 'Übersieht oft etwas' },
  easyAbout: { en: 'Sees one move ahead', nl: 'Kijkt één zet vooruit', fr: 'Voit un coup à l’avance', de: 'Sieht einen Zug voraus' },
  mediumAbout: { en: 'Makes a mistake now and then', nl: 'Maakt af en toe een fout', fr: 'Se trompe de temps en temps', de: 'Macht ab und zu einen Fehler' },
  hardAbout: { en: 'Sets traps of several moves', nl: 'Zet vallen van enkele zetten', fr: 'Tend des pièges en plusieurs coups', de: 'Stellt Fallen über mehrere Züge' },
  expertAbout: { en: 'Thinks ahead for two seconds', nl: 'Denkt twee seconden vooruit', fr: 'Réfléchit pendant deux secondes', de: 'Denkt zwei Sekunden voraus' },

  // New game
  youPlay: { en: 'You play', nl: 'Jij speelt', fr: 'Vous jouez', de: 'Du spielst' },
  white: { en: 'White', nl: 'Wit', fr: 'Blancs', de: 'Weiß' },
  black: { en: 'Black', nl: 'Zwart', fr: 'Noirs', de: 'Schwarz' },
  random: { en: 'Random', nl: 'Willekeurig', fr: 'Au hasard', de: 'Zufall' },
  whiteFirst: { en: 'White moves first.', nl: 'Wit begint.', fr: 'Les blancs commencent.', de: 'Weiß beginnt.' },
  blackFirst: { en: 'Black moves first.', nl: 'Zwart begint.', fr: 'Les noirs commencent.', de: 'Schwarz beginnt.' },
  start: { en: 'Start', nl: 'Beginnen', fr: 'Commencer', de: 'Starten' },

  // During the game
  you: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  computerLevel: { en: 'Computer, {level}', nl: 'Computer, {level}', fr: 'Ordinateur, {level}', de: 'Computer, {level}' },
  capturedCount: { en: '{n} captured', nl: '{n} geslagen', fr: '{n} prises', de: '{n} geschlagen' },
  yourTurn: { en: 'Your turn', nl: 'Jij bent aan zet', fr: 'À vous de jouer', de: 'Du bist am Zug' },
  whiteTurn: { en: 'White to move', nl: 'Wit is aan zet', fr: 'Aux blancs de jouer', de: 'Weiß ist am Zug' },
  blackTurn: { en: 'Black to move', nl: 'Zwart is aan zet', fr: 'Aux noirs de jouer', de: 'Schwarz ist am Zug' },
  hasToCapture: { en: '{turn}, a capture is required', nl: '{turn}, slaan is verplicht', fr: '{turn}, la prise est obligatoire', de: '{turn}, Schlagen ist Pflicht' },
  goOnCapturing: { en: 'Choose where to go on', nl: 'Kies hoe je verder slaat', fr: 'Choisissez la suite de la prise', de: 'Wähle, wie du weiterschlägst' },
  mustFree: { en: 'You must capture, with one of the marked pieces.', nl: 'Je moet slaan, met een van de gemarkeerde stukken.', fr: 'Il faut prendre, avec une des pièces marquées.', de: 'Du musst schlagen, mit einem der markierten Steine.' },
  mustMost: { en: 'You must make the capture that takes the most: use a marked piece.', nl: 'Je moet de grootste slag nemen: gebruik een gemarkeerd stuk.', fr: 'Il faut faire la prise la plus grande : utilisez une pièce marquée.', de: 'Du musst möglichst viele Steine schlagen: Benutze einen markierten Stein.' },
  kingRests: { en: 'This king moved three times in a row. Move another piece first.', nl: 'Deze dam ging drie keer na elkaar. Zet eerst een ander stuk.', fr: 'Cette dame a joué trois fois de suite. Jouez d’abord une autre pièce.', de: 'Diese Dame zog dreimal hintereinander. Zieh erst mit einem anderen Stein.' },
  isStuck: { en: 'This piece cannot move now.', nl: 'Dit stuk kan nu niet weg.', fr: 'Cette pièce ne peut pas bouger.', de: 'Dieser Stein kann jetzt nicht ziehen.' },
  thinking: { en: 'The computer is thinking', nl: 'De computer denkt na', fr: 'L’ordinateur réfléchit', de: 'Der Computer denkt nach' },
  searchingHint: { en: 'Looking for a good move', nl: 'Een goede zet zoeken', fr: 'Recherche d’un bon coup', de: 'Guter Zug wird gesucht' },
  tryMove: { en: 'Try {move}', nl: 'Probeer {move}', fr: 'Essayez {move}', de: 'Versuch {move}' },
  doIt: { en: 'Do it', nl: 'Doe maar', fr: 'Jouer', de: 'Ausführen' },
  moves: { en: 'Moves', nl: 'Zetten', fr: 'Coups', de: 'Züge' },

  // For screen readers
  piece1: { en: 'man', nl: 'schijf', fr: 'pion', de: 'Stein' },
  piece2: { en: 'king', nl: 'dam', fr: 'dame', de: 'Dame' },
  squareLabel: { en: '{square}, {content}', nl: '{square}, {content}', fr: '{square}, {content}', de: '{square}, {content}' },
  pieceOf: { en: '{color}: {piece}', nl: '{color}: {piece}', fr: '{color} : {piece}', de: '{color}: {piece}' },
  canGoHere: { en: 'possible move', nl: 'mogelijke zet', fr: 'coup possible', de: 'möglicher Zug' },
  canCapture: { en: 'can capture', nl: 'kan slaan', fr: 'peut prendre', de: 'kann schlagen' },
  selected: { en: 'selected', nl: 'gekozen', fr: 'sélectionné', de: 'ausgewählt' },
  board: { en: 'Checkerboard', nl: 'Dambord', fr: 'Damier', de: 'Damebrett' },

  // The end
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous avez gagné !', de: 'Du gewinnst!' },
  computerWins: { en: 'The computer wins', nl: 'De computer wint', fr: 'L’ordinateur gagne', de: 'Der Computer gewinnt' },
  whiteWins: { en: 'White wins', nl: 'Wit wint', fr: 'Les blancs gagnent', de: 'Weiß gewinnt' },
  blackWins: { en: 'Black wins', nl: 'Zwart wint', fr: 'Les noirs gagnent', de: 'Schwarz gewinnt' },
  draw: { en: 'Draw', nl: 'Remise', fr: 'Partie nulle', de: 'Remis' },
  whiteNoPieces: { en: 'White has no pieces left.', nl: 'Wit heeft geen stukken meer.', fr: 'Les blancs n’ont plus de pièces.', de: 'Weiß hat keine Steine mehr.' },
  blackNoPieces: { en: 'Black has no pieces left.', nl: 'Zwart heeft geen stukken meer.', fr: 'Les noirs n’ont plus de pièces.', de: 'Schwarz hat keine Steine mehr.' },
  whiteNoMoves: { en: 'White cannot move any more.', nl: 'Wit kan geen zet meer doen.', fr: 'Les blancs ne peuvent plus jouer.', de: 'Weiß kann nicht mehr ziehen.' },
  blackNoMoves: { en: 'Black cannot move any more.', nl: 'Zwart kan geen zet meer doen.', fr: 'Les noirs ne peuvent plus jouer.', de: 'Schwarz kann nicht mehr ziehen.' },
  whiteFirstKing: { en: 'White has the first king.', nl: 'Wit heeft de eerste dam.', fr: 'Les blancs ont la première dame.', de: 'Weiß hat die erste Dame.' },
  blackFirstKing: { en: 'Black has the first king.', nl: 'Zwart heeft de eerste dam.', fr: 'Les noirs ont la première dame.', de: 'Schwarz hat die erste Dame.' },
  repeat: { en: 'The same position came up three times.', nl: 'Dezelfde stand kwam drie keer voor.', fr: 'La même position est apparue trois fois.', de: 'Dieselbe Stellung kam dreimal vor.' },
  kingMoves: { en: '{n} moves with only kings, and nothing was captured.', nl: '{n} zetten met alleen dammen, en er werd niets geslagen.', fr: '{n} coups de dames seulement, sans aucune prise.', de: '{n} Züge nur mit Damen, und nichts wurde geschlagen.' },
  ending: { en: 'With so few pieces left, the game had to be won sooner.', nl: 'Met zo weinig stukken moest de partij eerder gewonnen zijn.', fr: 'Avec si peu de pièces, il fallait gagner plus tôt.', de: 'Mit so wenigen Steinen hätte schneller gewonnen werden müssen.' },
  resign: { en: 'The other side gave up.', nl: 'De andere kant gaf op.', fr: 'L’autre camp a abandonné.', de: 'Die andere Seite hat aufgegeben.' },
  youGaveUp: { en: 'You gave up. Better luck next time!', nl: 'Je gaf op. Volgende keer beter!', fr: 'Vous avez abandonné. La prochaine sera la bonne !', de: 'Du hast aufgegeben. Beim nächsten Mal klappt es!' },
  agreed: { en: 'You agreed on a draw.', nl: 'Jullie spraken remise af.', fr: 'Vous avez convenu d’une partie nulle.', de: 'Ihr habt euch auf Remis geeinigt.' },
  scoreLevel: { en: '{level}: {won} won, {drawn} drawn, {lost} lost', nl: '{level}: {won} gewonnen, {drawn} remise, {lost} verloren', fr: '{level} : {won} gagnées, {drawn} nulles, {lost} perdues', de: '{level}: {won} gewonnen, {drawn} remis, {lost} verloren' },
  scoreFriends: { en: 'White {won}, draws {drawn}, Black {lost}', nl: 'Wit {won}, remise {drawn}, zwart {lost}', fr: 'Blancs {won}, nulles {drawn}, noirs {lost}', de: 'Weiß {won}, Remis {drawn}, Schwarz {lost}' },
  playAnother: { en: 'Play another', nl: 'Nog een spelen', fr: 'Rejouer', de: 'Noch eine spielen' },
  lookAtBoard: { en: 'Look at the board', nl: 'Bekijk het bord', fr: 'Voir le damier', de: 'Brett ansehen' },

  // Statistics
  statistics: { en: 'Statistics', nl: 'Statistieken', fr: 'Statistiques', de: 'Statistik' },
  allRules: { en: 'All rules', nl: 'Alle regels', fr: 'Toutes les règles', de: 'Alle Regeln' },
  played: { en: 'Games', nl: 'Gespeeld', fr: 'Parties', de: 'Gespielt' },
  games: { en: 'Games', nl: 'Partijen', fr: 'Parties', de: 'Partien' },
  wonPart: { en: 'Won', nl: 'Gewonnen', fr: 'Gagnées', de: 'Gewonnen' },
  bestStreak: { en: 'Most wins in a row', nl: 'Meeste winst op rij', fr: 'Meilleure série de victoires', de: 'Meiste Siege in Folge' },
  withoutHelp: { en: 'Won without help', nl: 'Gewonnen zonder hulp', fr: 'Gagnées sans aide', de: 'Ohne Hilfe gewonnen' },
  won: { en: 'Won', nl: 'Winst', fr: 'Gagné', de: 'Sieg' },
  drawn: { en: 'Draw', nl: 'Remise', fr: 'Nulle', de: 'Remis' },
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

  // Options
  showMoves: { en: 'Show possible moves', nl: 'Toon mogelijke zetten', fr: 'Montrer les coups possibles', de: 'Mögliche Züge zeigen' },
  showMovesAbout: { en: 'Dots where a piece can go, rings around pieces that must capture', nl: 'Stippen waar een stuk heen kan, ringen om stukken die moeten slaan', fr: 'Des points là où une pièce peut aller, des anneaux autour de celles qui doivent prendre', de: 'Punkte, wohin ein Stein ziehen kann, Ringe um Steine, die schlagen müssen' },
  showNumbers: { en: 'Show the squares’ names', nl: 'Toon de namen van de velden', fr: 'Montrer le nom des cases', de: 'Namen der Felder zeigen' },
  showNumbersAbout: { en: 'As in the list of moves', nl: 'Zoals in de lijst met zetten', fr: 'Comme dans la liste des coups', de: 'Wie in der Liste der Züge' },
  turnBoard: { en: 'Turn the board after each move', nl: 'Draai het bord na elke zet', fr: 'Tourner le damier après chaque coup', de: 'Brett nach jedem Zug drehen' },
  turnBoardAbout: { en: 'Handy when you pass the phone. Otherwise, lay it between you.', nl: 'Handig als je het toestel doorgeeft. Leg het anders tussen jullie in.', fr: 'Pratique si vous vous passez l’appareil. Sinon, posez-le entre vous.', de: 'Praktisch, wenn ihr das Gerät weitergebt. Sonst legt es zwischen euch.' },
  giveUp: { en: 'Give up', nl: 'Opgeven', fr: 'Abandonner', de: 'Aufgeben' },
  whiteGivesUp: { en: 'White gives up', nl: 'Wit geeft op', fr: 'Les blancs abandonnent', de: 'Weiß gibt auf' },
  blackGivesUp: { en: 'Black gives up', nl: 'Zwart geeft op', fr: 'Les noirs abandonnent', de: 'Schwarz gibt auf' },
  agreeDraw: { en: 'Agree on a draw', nl: 'Remise afspreken', fr: 'Convenir d’une nulle', de: 'Remis vereinbaren' },
  offerDraw: { en: 'Offer a draw', nl: 'Remise voorstellen', fr: 'Proposer la nulle', de: 'Remis anbieten' },
  acceptDraw: { en: 'Accept the draw', nl: 'Remise aannemen', fr: 'Accepter la nulle', de: 'Remis annehmen' },
  youOffered: { en: 'You offered a draw. {turn}', nl: 'Je stelde remise voor. {turn}', fr: 'Vous avez proposé la nulle. {turn}', de: 'Du hast Remis angeboten. {turn}' },
  friendOffered: { en: '{name} offers a draw. {turn}', nl: '{name} stelt remise voor. {turn}', fr: '{name} propose la nulle. {turn}', de: '{name} bietet Remis an. {turn}' },
  tapAgain: { en: 'Tap again to end the game', nl: 'Tik nog eens om te stoppen', fr: 'Touchez encore pour terminer', de: 'Zum Beenden noch einmal tippen' },

  // How to play. drawRules() in screen.js picks the ones that belong to the chosen rules.
  howTap: {
    en: 'Tap a piece to see where it can go, then tap a square. Dragging works too.',
    nl: 'Tik op een stuk om te zien waar het heen kan, en tik dan op een veld. Slepen kan ook.',
    fr: 'Touchez une pièce pour voir où elle peut aller, puis touchez une case. Vous pouvez aussi la faire glisser.',
    de: 'Tippe auf einen Stein, um zu sehen, wohin er ziehen kann, und dann auf ein Feld. Ziehen geht auch.'
  },
  howMan: {
    en: 'A man moves one square forwards, diagonally. At the other side of the board it becomes a king.',
    nl: 'Een schijf gaat één veld schuin vooruit. Aan de overkant van het bord wordt ze een dam.',
    fr: 'Un pion avance d’une case en diagonale. De l’autre côté du damier, il devient une dame.',
    de: 'Ein Stein zieht ein Feld schräg vorwärts. Auf der anderen Seite des Bretts wird er zur Dame.'
  },
  howKingFar: {
    en: 'A king moves diagonally as far as it likes. It also captures from a distance.',
    nl: 'Een dam gaat schuin zo ver als je wilt. Ze slaat ook van op afstand.',
    fr: 'Une dame se déplace en diagonale aussi loin qu’elle veut. Elle prend aussi à distance.',
    de: 'Eine Dame zieht schräg so weit, wie du willst. Sie schlägt auch aus der Entfernung.'
  },
  howKingShort: {
    en: 'A king moves one square diagonally, forwards or backwards.',
    nl: 'Een dam gaat één veld schuin, vooruit of achteruit.',
    fr: 'Une dame se déplace d’une case en diagonale, en avant ou en arrière.',
    de: 'Eine Dame zieht ein Feld schräg, vorwärts oder rückwärts.'
  },
  howCapture: {
    en: 'You capture by jumping over a piece to the empty square behind it. If you can jump again from there, you must go on. Capturing is always required.',
    nl: 'Je slaat door over een stuk te springen naar het lege veld erachter. Kun je vandaar nog eens slaan, dan moet je doorgaan. Slaan is altijd verplicht.',
    fr: 'On prend en sautant par-dessus une pièce vers la case vide derrière elle. Si une autre prise est possible de là, il faut continuer. La prise est toujours obligatoire.',
    de: 'Du schlägst, indem du über einen Stein auf das leere Feld dahinter springst. Kannst du von dort weiterschlagen, musst du es tun. Schlagen ist immer Pflicht.'
  },
  howForward: {
    en: 'Men only capture forwards, kings in all directions.',
    nl: 'Schijven slaan alleen vooruit, dammen in alle richtingen.',
    fr: 'Les pions ne prennent que vers l’avant, les dames dans toutes les directions.',
    de: 'Steine schlagen nur vorwärts, Damen in alle Richtungen.'
  },
  howBackward: {
    en: 'Men also capture backwards.',
    nl: 'Schijven slaan ook achteruit.',
    fr: 'Les pions prennent aussi en arrière.',
    de: 'Steine schlagen auch rückwärts.'
  },
  howStraight: {
    en: 'All pieces capture diagonally, but also along rows and columns. Then they jump from dark square to dark square, over the light ones.',
    nl: 'Alle stukken slaan schuin, maar ook langs rijen en kolommen. Dan springen ze van donker veld naar donker veld, over de lichte heen.',
    fr: 'Toutes les pièces prennent en diagonale, mais aussi le long des lignes et des colonnes. Elles sautent alors de case foncée en case foncée, par-dessus les claires.',
    de: 'Alle Steine schlagen schräg, aber auch entlang der Reihen und Spalten. Dann springen sie von dunklem Feld zu dunklem Feld, über die hellen hinweg.'
  },
  howFree: {
    en: 'Can you capture in different ways? Then choose the one you like.',
    nl: 'Kun je op verschillende manieren slaan? Dan kies je zelf.',
    fr: 'Plusieurs prises sont possibles ? Choisissez celle que vous voulez.',
    de: 'Kannst du auf verschiedene Arten schlagen? Dann wählst du selbst.'
  },
  howCount: {
    en: 'Can you capture in different ways? Then you must take the most pieces. A king counts as one piece.',
    nl: 'Kun je op verschillende manieren slaan? Dan moet je de meeste stukken nemen. Een dam telt als één stuk.',
    fr: 'Plusieurs prises sont possibles ? Il faut prendre le plus grand nombre de pièces. Une dame compte pour une pièce.',
    de: 'Kannst du auf verschiedene Arten schlagen? Dann musst du die meisten Steine nehmen. Eine Dame zählt als ein Stein.'
  },
  howValue: {
    en: 'Can you capture in different ways? Then you must take the most valuable one. A king is worth a little less than two men. If it is equal, a king must do it.',
    nl: 'Kun je op verschillende manieren slaan? Dan moet je de waardevolste slag nemen. Een dam is iets minder waard dan twee schijven. Is het gelijk, dan moet een dam slaan.',
    fr: 'Plusieurs prises sont possibles ? Il faut choisir celle qui vaut le plus. Une dame vaut un peu moins que deux pions. À valeur égale, c’est une dame qui doit prendre.',
    de: 'Kannst du auf verschiedene Arten schlagen? Dann musst du den wertvollsten Schlag nehmen. Eine Dame ist etwas weniger wert als zwei Steine. Bei Gleichstand muss eine Dame schlagen.'
  },
  howCrownGoesOn: {
    en: 'A man that reaches the other side during a capture is a king at once, and goes on capturing as a king.',
    nl: 'Een schijf die tijdens het slaan de overkant haalt, is meteen dam en slaat verder als dam.',
    fr: 'Un pion qui atteint l’autre côté pendant une prise devient aussitôt une dame et continue comme telle.',
    de: 'Ein Stein, der beim Schlagen die andere Seite erreicht, ist sofort Dame und schlägt als Dame weiter.'
  },
  howCrownAtEnd: {
    en: 'A man that only passes the other side during a capture stays a man. It has to end there.',
    nl: 'Een schijf die tijdens het slaan alleen langs de overkant komt, blijft een schijf. Ze moet er eindigen.',
    fr: 'Un pion qui ne fait que passer de l’autre côté pendant une prise reste un pion. Il doit s’y arrêter.',
    de: 'Ein Stein, der beim Schlagen nur an der anderen Seite vorbeikommt, bleibt ein Stein. Er muss dort stehen bleiben.'
  },
  howKingRest: {
    en: 'The same king may not move more than three times in a row, unless it captures or you have only kings.',
    nl: 'Dezelfde dam mag niet meer dan drie keer na elkaar zetten, tenzij ze slaat of je alleen dammen hebt.',
    fr: 'La même dame ne peut pas jouer plus de trois fois de suite, sauf si elle prend ou si vous n’avez que des dames.',
    de: 'Dieselbe Dame darf nicht mehr als dreimal hintereinander ziehen, außer wenn sie schlägt oder du nur Damen hast.'
  }
};
