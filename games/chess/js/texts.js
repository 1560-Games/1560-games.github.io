/*
  1560 Games Chess, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses, such as
  Undo and Easy, are in language.js. How it works is explained there too.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Chess', nl: 'Schaken', fr: 'Échecs', de: 'Schach' },

  // Start screen
  againstComputer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  againstComputerAbout: { en: 'Five levels, from beginner to expert', nl: 'Vijf niveaus, van beginner tot expert', fr: 'Cinq niveaux, de débutant à expert', de: 'Fünf Stufen, vom Anfänger bis zum Experten' },
  againstFriend: { en: 'Two players', nl: 'Twee spelers', fr: 'Deux joueurs', de: 'Zwei Spieler' },
  againstFriendAbout: { en: 'With a friend, on this phone', nl: 'Met een vriend, op dit toestel', fr: 'Avec un ami, sur cet appareil', de: 'Mit einem Freund, auf diesem Gerät' },
  shuffled: { en: 'Shuffled start', nl: 'Gehusselde start', fr: 'Départ mélangé', de: 'Gemischter Start' },
  shuffledAbout: { en: 'The pieces stand in a random order', nl: 'De stukken staan door elkaar', fr: 'Les pièces sont dans le désordre', de: 'Die Figuren stehen durcheinander' },
  endgame: { en: 'Endgame practice', nl: 'Eindspel oefenen', fr: 'Finales', de: 'Endspiel üben' },
  endgameAbout: { en: 'Give checkmate with a queen or a rook', nl: 'Geef mat met een dame of een toren', fr: 'Donnez mat avec une dame ou une tour', de: 'Setze matt mit Dame oder Turm' },
  antichess: { en: 'Antichess', nl: 'Weggeefschaak', fr: 'Qui perd gagne', de: 'Räuberschach' },
  antichessAbout: { en: 'Lose all your pieces to win', nl: 'Raak al je stukken kwijt en win', fr: 'Perdez toutes vos pièces pour gagner', de: 'Verliere alle Figuren und gewinne' },
  savedMoves: { en: ['{n} move played', '{n} moves played'], nl: ['{n} zet gespeeld', '{n} zetten gespeeld'], fr: ['{n} coup joué', '{n} coups joués'], de: ['{n} Zug gespielt', '{n} Züge gespielt'] },

  // Levels
  beginner: { en: 'Beginner', nl: 'Beginner', fr: 'Débutant', de: 'Anfänger' },
  beginnerAbout: { en: 'Often misses things', nl: 'Ziet vaak iets over het hoofd', fr: 'Oublie souvent quelque chose', de: 'Übersieht oft etwas' },
  easyAbout: { en: 'Makes mistakes you can use', nl: 'Maakt fouten waar je van kunt profiteren', fr: 'Fait des erreurs dont vous pouvez profiter', de: 'Macht Fehler, die du nutzen kannst' },
  mediumAbout: { en: 'Rarely gives a piece away', nl: 'Geeft zelden een stuk weg', fr: 'Donne rarement une pièce', de: 'Verschenkt selten eine Figur' },
  hardAbout: { en: 'For club players', nl: 'Voor clubspelers', fr: 'Pour les joueurs de club', de: 'Für Vereinsspieler' },
  expertAbout: { en: 'Thinks for two seconds and forgives little', nl: 'Denkt twee seconden na en vergeeft weinig', fr: 'Réfléchit deux secondes et pardonne peu', de: 'Denkt zwei Sekunden nach und verzeiht wenig' },
  queenEnding: { en: 'King and queen', nl: 'Koning en dame', fr: 'Roi et dame', de: 'König und Dame' },
  queenEndingAbout: { en: 'Against a lone king', nl: 'Tegen een koning alleen', fr: 'Contre un roi seul', de: 'Gegen einen einzelnen König' },
  rookEnding: { en: 'King and rook', nl: 'Koning en toren', fr: 'Roi et tour', de: 'König und Turm' },
  rookEndingAbout: { en: 'Against a lone king, a bit harder', nl: 'Tegen een koning alleen, iets moeilijker', fr: 'Contre un roi seul, un peu plus difficile', de: 'Gegen einen einzelnen König, etwas schwerer' },

  // New game
  youPlay: { en: 'You play', nl: 'Jij speelt', fr: 'Vous jouez', de: 'Du spielst' },
  white: { en: 'White', nl: 'Wit', fr: 'Blancs', de: 'Weiß' },
  black: { en: 'Black', nl: 'Zwart', fr: 'Noirs', de: 'Schwarz' },
  random: { en: 'Random', nl: 'Willekeurig', fr: 'Au hasard', de: 'Zufall' },
  clock: { en: 'Clock', nl: 'Klok', fr: 'Pendule', de: 'Uhr' },
  noClock: { en: 'Off', nl: 'Uit', fr: 'Sans', de: 'Aus' },
  clockAbout: { en: 'Minutes each, + seconds per move', nl: 'Minuten per speler, + seconden per zet', fr: 'Minutes chacun, + secondes par coup', de: 'Minuten pro Spieler, + Sekunden pro Zug' },
  start: { en: 'Start', nl: 'Beginnen', fr: 'Commencer', de: 'Starten' },

  rulesChoice: { en: 'Rules', nl: 'Regels', fr: 'Règles', de: 'Regeln' },
  normalRules: { en: 'Normal', nl: 'Gewoon', fr: 'Normales', de: 'Normal' },
  invitation: { en: 'You play {color}. Rules: {rules}.', nl: 'Jij speelt met {color}. Regels: {rules}.', fr: 'Vous jouez avec les {color}. Règles : {rules}.', de: 'Du spielst {color}. Regeln: {rules}.' },

  // During the game
  you: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  computerLevel: { en: 'Computer, {level}', nl: 'Computer, {level}', fr: 'Ordinateur, {level}', de: 'Computer, {level}' },
  yourTurn: { en: 'Your turn', nl: 'Jij bent aan zet', fr: 'À vous de jouer', de: 'Du bist am Zug' },
  clockStarts: { en: 'The clock starts after White’s first move', nl: 'De klok start na de eerste zet van wit', fr: 'La pendule démarre après le premier coup des blancs', de: 'Die Uhr startet nach dem ersten Zug von Weiß' },
  whiteTurn: { en: 'White to move', nl: 'Wit is aan zet', fr: 'Aux blancs de jouer', de: 'Weiß ist am Zug' },
  blackTurn: { en: 'Black to move', nl: 'Zwart is aan zet', fr: 'Aux noirs de jouer', de: 'Schwarz ist am Zug' },
  thinking: { en: 'The computer is thinking', nl: 'De computer denkt na', fr: 'L’ordinateur réfléchit', de: 'Der Computer denkt nach' },
  check: { en: 'Check! {turn}', nl: 'Schaak! {turn}', fr: 'Échec ! {turn}', de: 'Schach! {turn}' },
  mustCapture: { en: '{turn}. You must capture.', nl: '{turn}. Je moet slaan.', fr: '{turn}. Vous devez prendre.', de: '{turn}. Du musst schlagen.' },
  searchingHint: { en: 'Looking for a good move', nl: 'Een goede zet zoeken', fr: 'Recherche d’un bon coup', de: 'Guter Zug wird gesucht' },
  tryMove: { en: 'Try {move}', nl: 'Probeer {move}', fr: 'Essayez {move}', de: 'Versuch {move}' },
  doIt: { en: 'Do it', nl: 'Doe maar', fr: 'Jouer', de: 'Ausführen' },
  moves: { en: 'Moves', nl: 'Zetten', fr: 'Coups', de: 'Züge' },
  promoteTitle: { en: 'Your pawn becomes', nl: 'Je pion wordt een', fr: 'Votre pion devient', de: 'Dein Bauer wird' },

  // The letters of the pieces in the list of moves, from pawn to king. Each language has its own.
  pieceLetters: { en: ' PNBRQK', nl: ' OPLTDK', fr: ' PCFTDR', de: ' BSLTDK' },

  // The pieces, for screen readers and the choice of a new piece
  piece1: { en: 'pawn', nl: 'pion', fr: 'pion', de: 'Bauer' },
  piece2: { en: 'knight', nl: 'paard', fr: 'cavalier', de: 'Springer' },
  piece3: { en: 'bishop', nl: 'loper', fr: 'fou', de: 'Läufer' },
  piece4: { en: 'rook', nl: 'toren', fr: 'tour', de: 'Turm' },
  piece5: { en: 'queen', nl: 'dame', fr: 'dame', de: 'Dame' },
  piece6: { en: 'king', nl: 'koning', fr: 'roi', de: 'König' },
  squareLabel: { en: '{square}, {content}', nl: '{square}, {content}', fr: '{square}, {content}', de: '{square}, {content}' },
  pieceOf: { en: '{color}: {piece}', nl: '{color}: {piece}', fr: '{color} : {piece}', de: '{color}: {piece}' },
  canGoHere: { en: 'possible move', nl: 'mogelijke zet', fr: 'coup possible', de: 'möglicher Zug' },
  selected: { en: 'selected', nl: 'gekozen', fr: 'sélectionné', de: 'ausgewählt' },

  // The end
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous avez gagné !', de: 'Du gewinnst!' },
  computerWins: { en: 'The computer wins', nl: 'De computer wint', fr: 'L’ordinateur gagne', de: 'Der Computer gewinnt' },
  whiteWins: { en: 'White wins', nl: 'Wit wint', fr: 'Les blancs gagnent', de: 'Weiß gewinnt' },
  blackWins: { en: 'Black wins', nl: 'Zwart wint', fr: 'Les noirs gagnent', de: 'Schwarz gewinnt' },
  draw: { en: 'Draw', nl: 'Remise', fr: 'Partie nulle', de: 'Remis' },
  checkmate: { en: 'Checkmate after {n} moves.', nl: 'Schaakmat na {n} zetten.', fr: 'Échec et mat après {n} coups.', de: 'Schachmatt nach {n} Zügen.' },
  gaveAll: { en: 'All pieces are gone after {n} moves.', nl: 'Alle stukken zijn weg na {n} zetten.', fr: 'Toutes les pièces sont parties après {n} coups.', de: 'Alle Figuren sind nach {n} Zügen weg.' },
  noMoves: { en: 'No move is possible, and in antichess that wins.', nl: 'Er is geen zet mogelijk, en bij weggeefschaak win je dan.', fr: 'Aucun coup n’est possible, et à qui perd gagne, cela fait gagner.', de: 'Kein Zug ist möglich, und beim Räuberschach gewinnt man damit.' },
  resign: { en: 'The other side gave up.', nl: 'De andere kant gaf op.', fr: 'L’autre camp a abandonné.', de: 'Die andere Seite hat aufgegeben.' },
  youGaveUp: { en: 'You gave up. Better luck next time!', nl: 'Je gaf op. Volgende keer beter!', fr: 'Vous avez abandonné. La prochaine sera la bonne !', de: 'Du hast aufgegeben. Beim nächsten Mal klappt es!' },
  agreed: { en: 'You agreed on a draw.', nl: 'Jullie spraken remise af.', fr: 'Vous avez convenu d’une partie nulle.', de: 'Ihr habt euch auf Remis geeinigt.' },
  time: { en: 'The time is up.', nl: 'De tijd is om.', fr: 'Le temps est écoulé.', de: 'Die Zeit ist abgelaufen.' },
  timeDraw: { en: 'The time is up, but only a king is left on the other side.', nl: 'De tijd is om, maar de andere kant heeft alleen nog een koning.', fr: 'Le temps est écoulé, mais l’autre camp n’a plus que son roi.', de: 'Die Zeit ist abgelaufen, aber die andere Seite hat nur noch den König.' },
  scoreLevel: { en: '{level}: {won} won, {drawn} drawn, {lost} lost', nl: '{level}: {won} gewonnen, {drawn} remise, {lost} verloren', fr: '{level} : {won} gagnées, {drawn} nulles, {lost} perdues', de: '{level}: {won} gewonnen, {drawn} remis, {lost} verloren' },
  scoreFriends: { en: 'White {won}, draws {drawn}, Black {lost}', nl: 'Wit {won}, remise {drawn}, zwart {lost}', fr: 'Blancs {won}, nulles {drawn}, noirs {lost}', de: 'Weiß {won}, Remis {drawn}, Schwarz {lost}' },
  stalemate: { en: 'Stalemate: no move is possible, but there is no check.', nl: 'Pat: er is geen zet mogelijk, maar het is geen schaak.', fr: 'Pat : aucun coup n’est possible, mais il n’y a pas échec.', de: 'Patt: Kein Zug ist möglich, aber es ist kein Schach.' },
  pieces: { en: 'There are too few pieces left for checkmate.', nl: 'Er zijn te weinig stukken over voor schaakmat.', fr: 'Il reste trop peu de pièces pour un mat.', de: 'Es sind zu wenige Figuren für ein Matt übrig.' },
  repeat: { en: 'The same position came up three times.', nl: 'Dezelfde stelling kwam drie keer voor.', fr: 'La même position est apparue trois fois.', de: 'Dieselbe Stellung kam dreimal vor.' },
  fifty: { en: 'Fifty moves without a capture or a pawn move.', nl: 'Vijftig zetten zonder slaan of pionzet.', fr: 'Cinquante coups sans prise ni coup de pion.', de: 'Fünfzig Züge ohne Schlagen oder Bauernzug.' },
  playAnother: { en: 'Play another', nl: 'Nog een spelen', fr: 'Rejouer', de: 'Noch eine spielen' },
  lookAtBoard: { en: 'Look at the board', nl: 'Bekijk het bord', fr: 'Voir l’échiquier', de: 'Brett ansehen' },
  board: { en: 'Chessboard', nl: 'Schaakbord', fr: 'Échiquier', de: 'Schachbrett' },

  // Statistics
  statistics: { en: 'Statistics', nl: 'Statistieken', fr: 'Statistiques', de: 'Statistik' },
  rating: { en: 'Estimated rating', nl: 'Geschatte rating', fr: 'Classement estimé', de: 'Geschätzte Wertung' },
  ratingNow: { en: 'Estimated rating: {rating}', nl: 'Geschatte rating: {rating}', fr: 'Classement estimé : {rating}', de: 'Geschätzte Wertung: {rating}' },
  ratingMissing: {
    en: ['Finish {n} more game against the computer without undo or hints to see it.', 'Finish {n} more games against the computer without undo or hints to see it.'],
    nl: ['Speel nog {n} partij tegen de computer zonder ongedaan maken of hints om hem te zien.', 'Speel nog {n} partijen tegen de computer zonder ongedaan maken of hints om hem te zien.'],
    fr: ['Terminez encore {n} partie contre l’ordinateur, sans annulation ni indice, pour le voir.', 'Terminez encore {n} parties contre l’ordinateur, sans annulation ni indice, pour le voir.'],
    de: ['Beende noch {n} Partie gegen den Computer ohne Zurück und Tipps, um sie zu sehen.', 'Beende noch {n} Partien gegen den Computer ohne Zurück und Tipps, um sie zu sehen.']
  },
  ratingAbout: {
    en: 'A rough guess from your games against the computer without help. Not comparable with an official rating.',
    nl: 'Een ruwe schatting uit je partijen tegen de computer zonder hulp. Niet te vergelijken met een officiële rating.',
    fr: 'Une estimation grossière d’après vos parties sans aide contre l’ordinateur. Non comparable à un classement officiel.',
    de: 'Eine grobe Schätzung aus deinen Partien gegen den Computer ohne Hilfe. Nicht mit einer offiziellen Wertung vergleichbar.'
  },
  allTimes: { en: 'All', nl: 'Alles', fr: 'Tout', de: 'Alle' },
  withClock: { en: 'With clock', nl: 'Met klok', fr: 'Avec pendule', de: 'Mit Uhr' },
  withoutClock: { en: 'No clock', nl: 'Zonder klok', fr: 'Sans pendule', de: 'Ohne Uhr' },
  played: { en: 'Games', nl: 'Gespeeld', fr: 'Parties', de: 'Gespielt' },
  games: { en: 'Games', nl: 'Partijen', fr: 'Parties', de: 'Partien' },
  wonPart: { en: 'Won', nl: 'Gewonnen', fr: 'Gagnées', de: 'Gewonnen' },
  streak: { en: 'Wins in a row now', nl: 'Winst op rij nu', fr: 'Victoires de suite', de: 'Siege in Folge' },
  bestStreak: { en: 'Most in a row', nl: 'Langste reeks', fr: 'Meilleure série', de: 'Längste Serie' },
  withoutHelp: { en: 'Won without help', nl: 'Gewonnen zonder hulp', fr: 'Gagnées sans aide', de: 'Ohne Hilfe gewonnen' },
  fastest: { en: 'Moves in fastest win', nl: 'Zetten in snelste winst', fr: 'Coups, victoire la plus rapide', de: 'Züge im schnellsten Sieg' },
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

  // Options and rules
  showMoves: { en: 'Show possible moves', nl: 'Toon mogelijke zetten', fr: 'Montrer les coups possibles', de: 'Mögliche Züge zeigen' },
  showMovesAbout: { en: 'Dots where the chosen piece can go', nl: 'Stippen waar het gekozen stuk heen kan', fr: 'Des points là où la pièce choisie peut aller', de: 'Punkte, wohin die gewählte Figur ziehen kann' },
  warnCheck: { en: 'Warn me at check', nl: 'Waarschuw me bij schaak', fr: 'M’avertir en cas d’échec', de: 'Bei Schach warnen' },
  warnCheckAbout: { en: 'A red flash and a strong buzz', nl: 'Een rode flits en een sterke trilling', fr: 'Un éclair rouge et une forte vibration', de: 'Ein roter Blitz und kräftiges Vibrieren' },
  pushCheck: { en: 'CHECK! {name} attacks your king.', nl: 'SCHAAK! {name} valt je koning aan.', fr: 'ÉCHEC ! {name} attaque votre roi.', de: 'SCHACH! {name} greift deinen König an.' },
  turnBoard: { en: 'Turn the board after each move', nl: 'Draai het bord na elke zet', fr: 'Tourner l’échiquier après chaque coup', de: 'Brett nach jedem Zug drehen' },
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
  rulesGoal: {
    en: 'Attack the enemy king so that it cannot escape: that is checkmate, and you win. Tap a piece to see where it can go, then tap a square. Dragging works too.',
    nl: 'Val de vijandelijke koning aan zodat hij niet meer weg kan: dat is schaakmat, en dan win je. Tik op een stuk om te zien waar het heen kan, en tik dan op een veld. Slepen kan ook.',
    fr: 'Attaquez le roi adverse de sorte qu’il ne puisse plus s’échapper : c’est l’échec et mat, et vous gagnez. Touchez une pièce pour voir où elle peut aller, puis touchez une case. Vous pouvez aussi la faire glisser.',
    de: 'Greife den gegnerischen König so an, dass er nicht mehr entkommen kann: Das ist Schachmatt, und du gewinnst. Tippe auf eine Figur, um zu sehen, wohin sie ziehen kann, und dann auf ein Feld. Ziehen geht auch.'
  },
  rulesShuffled: {
    en: 'The pieces behind the pawns start in a random order, the same for both sides. There is no castling. Everything else is normal chess.',
    nl: 'De stukken achter de pionnen beginnen in een willekeurige volgorde, voor beide kanten dezelfde. Rokeren kan niet. Al de rest is gewoon schaken.',
    fr: 'Les pièces derrière les pions commencent dans un ordre aléatoire, le même pour les deux camps. On ne peut pas roquer. Tout le reste est normal.',
    de: 'Die Figuren hinter den Bauern beginnen in zufälliger Reihenfolge, für beide Seiten gleich. Es gibt keine Rochade. Alles andere ist normales Schach.'
  },
  rulesAntichess: {
    en: 'Get rid of all your pieces: then you win. You also win when you cannot move. If you can capture, you must, but you may choose which piece takes. The king is a piece like the others: there is no check, and it can be captured. A pawn may become a king too. There is no castling.',
    nl: 'Raak al je stukken kwijt: dan win je. Je wint ook als je geen zet meer hebt. Kun je slaan, dan moet dat, maar je kiest zelf waarmee. De koning is een gewoon stuk: schaak bestaat niet en hij mag geslagen worden. Een pion mag ook een koning worden. Rokeren kan niet.',
    fr: 'Débarrassez-vous de toutes vos pièces : alors vous gagnez. Vous gagnez aussi si vous ne pouvez plus jouer. Si vous pouvez prendre, vous le devez, mais vous choisissez avec quelle pièce. Le roi est une pièce comme les autres : il n’y a pas d’échec et il peut être pris. Un pion peut aussi devenir roi. On ne peut pas roquer.',
    de: 'Werde alle deine Figuren los: Dann gewinnst du. Du gewinnst auch, wenn du nicht mehr ziehen kannst. Wenn du schlagen kannst, musst du es tun, aber du wählst, womit. Der König ist eine Figur wie die anderen: Es gibt kein Schach, und er darf geschlagen werden. Ein Bauer darf auch ein König werden. Es gibt keine Rochade.'
  },
  queenEndingRule: {
    en: 'Give checkmate with your king and queen. Use the queen to make the space of the enemy king smaller, bring your own king close, and give checkmate at the edge. Watch out: if the king is not in check but cannot move, it is a draw.',
    nl: 'Zet mat met je koning en dame. Maak met de dame de ruimte van de vijandelijke koning kleiner, breng je eigen koning dichtbij en geef mat aan de rand. Let op: staat de koning niet schaak maar kan hij niet bewegen, dan is het remise.',
    fr: 'Donnez mat avec votre roi et votre dame. Réduisez l’espace du roi adverse avec la dame, approchez votre roi et donnez mat au bord. Attention : si le roi n’est pas en échec mais ne peut pas bouger, la partie est nulle.',
    de: 'Setze mit König und Dame matt. Mach mit der Dame den Raum des gegnerischen Königs kleiner, bring deinen König heran und setze am Rand matt. Achtung: Steht der König nicht im Schach, kann aber nicht ziehen, ist es remis.'
  },
  rookEndingRule: {
    en: 'Give checkmate with your king and rook. The rook cuts off a row, and your king pushes the enemy king to the edge. When the kings face each other, check with the rook from the side. After fifty moves without checkmate it is a draw.',
    nl: 'Zet mat met je koning en toren. De toren sluit een rij af en je koning duwt de vijandelijke koning naar de rand. Staan de koningen recht tegenover elkaar, geef dan schaak met de toren van opzij. Na vijftig zetten zonder mat is het remise.',
    fr: 'Donnez mat avec votre roi et votre tour. La tour coupe une rangée, et votre roi pousse le roi adverse vers le bord. Quand les rois sont face à face, donnez échec de côté avec la tour. Après cinquante coups sans mat, la partie est nulle.',
    de: 'Setze mit König und Turm matt. Der Turm sperrt eine Reihe ab, und dein König drängt den gegnerischen König an den Rand. Stehen sich die Könige gegenüber, gib mit dem Turm von der Seite Schach. Nach fünfzig Zügen ohne Matt ist es remis.'
  },
  rulesVariant: {
    en: 'Variants do not count in the statistics or the estimated rating.',
    nl: 'Varianten tellen niet mee in de statistieken of de geschatte rating.',
    fr: 'Les variantes ne comptent ni dans les statistiques ni dans le classement estimé.',
    de: 'Varianten zählen weder in der Statistik noch in der geschätzten Wertung.'
  },
  rulesCastling: {
    en: 'Castling: move the king two squares towards a rook. It works when neither has moved, nothing stands between them, and the king is not in check and does not pass an attacked square.',
    nl: 'Rokeren: zet de koning twee velden richting een toren. Dat kan als beide nog niet bewogen hebben, er niets tussen staat, en de koning niet schaak staat en niet over een aangevallen veld gaat.',
    fr: 'Roquer : déplacez le roi de deux cases vers une tour. C’est possible si aucun des deux n’a bougé, si rien ne les sépare, si le roi n’est pas en échec et s’il ne passe pas par une case attaquée.',
    de: 'Rochade: Ziehe den König zwei Felder auf einen Turm zu. Das geht, wenn beide noch nicht gezogen haben, nichts dazwischen steht, der König nicht im Schach steht und kein angegriffenes Feld überquert.'
  },
  rulesPassant: {
    en: 'En passant: when a pawn moves two squares and lands next to your pawn, you may capture it right away as if it had moved one.',
    nl: 'En passant: gaat een pion twee velden vooruit en komt hij naast jouw pion, dan mag je hem meteen slaan alsof hij één veld ging.',
    fr: 'En passant : si un pion avance de deux cases et arrive à côté du vôtre, vous pouvez le prendre aussitôt comme s’il n’avait avancé que d’une.',
    de: 'En passant: Zieht ein Bauer zwei Felder und landet neben deinem Bauern, darfst du ihn sofort schlagen, als wäre er nur ein Feld gezogen.'
  },
  rulesClock: {
    en: 'With a clock you cannot undo or ask for a hint. When your time is up, you lose. The clock stops while a menu is open or when you leave the game.',
    nl: 'Met een klok kun je geen zet ongedaan maken en geen hint vragen. Is je tijd om, dan verlies je. De klok staat stil als een menu open is of als je het spel verlaat.',
    fr: 'Avec la pendule, pas d’annulation ni d’indice. Quand votre temps est écoulé, vous perdez. La pendule s’arrête quand un menu est ouvert ou quand vous quittez la partie.',
    de: 'Mit Uhr gibt es kein Zurück und keine Tipps. Ist deine Zeit abgelaufen, verlierst du. Die Uhr steht still, wenn ein Menü offen ist oder du das Spiel verlässt.'
  },
  credits: {
    en: 'Drawings of the pieces: Colin M.L. Burnett (GPL).',
    nl: 'Tekeningen van de stukken: Colin M.L. Burnett (GPL).',
    fr: 'Dessins des pièces : Colin M.L. Burnett (GPL).',
    de: 'Zeichnungen der Figuren: Colin M.L. Burnett (GPL).'
  }
};
