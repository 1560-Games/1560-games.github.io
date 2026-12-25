/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  games.js: the name of the app and the list of games.
  To add a game, add a line here and a picture in pictures/<id>.svg.
  build.sh reads this file too, so keep `id: '...'` in this form.
*/

// Shown on the start screen and under the icon on the phone.
const APP_NAME = '1560 Games';

// The headings on the start screen
const GROUPS = {
  puzzles: { en: 'Puzzles', nl: 'Puzzels', fr: 'Puzzles', de: 'Rätsel' },
  wordGames: { en: 'Word games', nl: 'Woordspellen', fr: 'Jeux de mots', de: 'Wortspiele' },
  cardGames: { en: 'Card games', nl: 'Kaartspellen', fr: 'Jeux de cartes', de: 'Kartenspiele' },
  boardGames: { en: 'Board games', nl: 'Bordspellen', fr: 'Jeux de société', de: 'Brettspiele' },
  action: { en: 'Action and arcade', nl: 'Actie en arcade', fr: 'Action et arcade', de: 'Action und Arcade' }
};

// id:    the name of the game's folder, and of its picture
// group: under which heading it stands, see GROUPS
// daily: the name under which the game saves its puzzle of the day, for the "Today" row. Leave it
//        out if the game has none. The saved game needs a date (such as 20261223) and finished.
// quick: true when a game takes about five minutes on a middle level. friend: true when two people
//        can play on one phone. The filters on the start screen use both.
// name, about: in four languages, see language.js. Keep about short: the cards are small.
//        \u00AD in a long word is an invisible place where it may be broken off with a hyphen.
// Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
// A game with trial: true is not finished. Only the test mode shows it, see test-mode.js.
const TEST_KEY = 'playfield.testMode';
const TEST_MODE = load(TEST_KEY) !== null;
const GAMES = [
  { id: 'sudoku', group: 'puzzles', daily: 'playfield.sudoku.daily',
    name: { en: 'Sudoku', nl: 'Sudoku', fr: 'Sudoku', de: 'Sudoku' },
    about: { en: 'Fill the grid, many ways to play', nl: 'Vul het bord, op veel manieren', fr: 'Remplissez la grille, de mille façons', de: 'Fülle das Gitter, in vielen Varianten' } },
  { id: 'block-puzzle', group: 'puzzles', daily: 'blockpuzzle.game.daily',
    name: { en: 'Block puzzle', nl: 'Blokpuzzel', fr: 'Puzzle de blocs', de: 'Blockpuzzle' },
    about: { en: 'Fit the shapes, clear the lines', nl: 'Pas de vormen, speel lijnen weg', fr: 'Placez les formes, effacez les lignes', de: 'Lege die Formen, räume die Reihen' } },
  { id: 'queens', group: 'puzzles', quick: true, daily: 'lonequeens.game.daily',
    name: { en: 'Lone Queens', nl: 'Lone Queens', fr: 'Lone Queens', de: 'Lone Queens' },
    about: { en: 'One queen per row, column and colour', nl: 'Eén dame per rij, kolom en kleur', fr: 'Une reine par ligne, colonne et couleur', de: 'Eine Dame pro Zeile, Spalte und Farbe' } },
  { id: '2048', group: 'puzzles', daily: 'game2048.game.daily',
    name: { en: '2048', nl: '2048', fr: '2048', de: '2048' },
    about: { en: 'Slide and double the numbers', nl: 'Schuif en verdubbel de getallen', fr: 'Glissez et doublez les nombres', de: 'Schiebe und verdopple die Zahlen' } },
  { id: 'minesweeper', group: 'puzzles', quick: true, daily: 'minesweeper.game.daily',
    name: { en: 'Mine\u00ADsweeper', nl: 'Mijnen\u00ADveger', fr: 'Démineur', de: 'Mine\u00ADsweeper' },
    about: { en: 'Clear the field, no guessing', nl: 'Maak het veld vrij, zonder gokken', fr: 'Dégagez le terrain, sans deviner', de: 'Räume das Feld, ohne zu raten' } },
  { id: 'water-sort', group: 'puzzles', quick: true, daily: 'watersort.game.daily',
    name: { en: 'Test Tubes', nl: 'Reageer\u00ADbuisjes', fr: 'Éprouvettes', de: 'Reagenz\u00ADgläser' },
    about: { en: 'One colour in every tube', nl: 'Eén kleur in elk buisje', fr: 'Une seule couleur par tube', de: 'Eine Farbe in jedem Röhrchen' } },
  { id: 'binary-puzzle', group: 'puzzles', daily: 'binarypuzzle.game.daily',
    name: { en: 'Binary puzzle', nl: 'Binaire puzzel', fr: 'Puzzle binaire', de: 'Binär\u00ADrätsel' },
    about: { en: 'Fill the grid with 0 and 1', nl: 'Vul het bord met 0 en 1', fr: 'Remplissez la grille de 0 et de 1', de: 'Fülle das Gitter mit 0 und 1' } },
  { id: 'arrow-puzzle', group: 'puzzles', quick: true, daily: 'arrowpuzzle.game.daily',
    name: { en: 'Arrow puzzle', nl: 'Pijlenpuzzel', fr: 'Puzzle de flèches', de: 'Pfeilpuzzle' },
    about: { en: 'Tap the arrows off the board', nl: 'Tik alle pijlen van het bord', fr: 'Faites sortir toutes les flèches', de: 'Tippe alle Pfeile vom Feld' } },
  { id: 'bridges', group: 'puzzles', quick: true, daily: 'bridges.game.daily',
    name: { en: 'Bridges', nl: 'Bruggen', fr: 'Ponts', de: 'Brücken' },
    about: { en: 'Connect the islands with bridges', nl: 'Verbind de eilanden met bruggen', fr: 'Reliez les îles par des ponts', de: 'Verbinde die Inseln mit Brücken' } },
  { id: 'light-up', group: 'puzzles', quick: true, daily: 'lightup.game.daily',
    name: { en: 'Light Up', nl: 'Licht aan', fr: 'Lumière', de: 'Licht an' },
    about: { en: 'Place lamps, light every square', nl: 'Zet lampen, verlicht elk vakje', fr: 'Placez des lampes, éclairez tout', de: 'Setze Lampen, beleuchte alles' } },
  { id: 'loop', group: 'puzzles', daily: 'loop.game.daily',
    name: { en: 'Loop', nl: 'Lus', fr: 'Boucle', de: 'Schleife' },
    about: { en: 'Draw one loop around the numbers', nl: 'Teken één lus rond de cijfers', fr: 'Une seule boucle autour des chiffres', de: 'Eine Schleife um die Zahlen' } },
  { id: 'tents', group: 'puzzles', quick: true, daily: 'tents.game.daily',
    name: { en: 'Tents', nl: 'Tenten', fr: 'Tentes', de: 'Zelte' },
    about: { en: 'Pitch a tent next to every tree', nl: 'Zet een tent naast elke boom', fr: 'Plantez une tente près de chaque arbre', de: 'Stelle ein Zelt neben jeden Baum' } },
  { id: 'towers', group: 'puzzles', quick: true, daily: 'towers.game.daily',
    name: { en: 'Towers', nl: 'Torens', fr: 'Tours', de: 'Türme' },
    about: { en: 'Which towers can you see?', nl: 'Welke torens zie je?', fr: 'Quelles tours voyez-vous ?', de: 'Welche Türme siehst du?' } },
  { id: 'fifteen', group: 'puzzles', quick: true, daily: 'fifteen.game.daily',
    name: { en: 'Fifteen', nl: 'Schuif\u00ADpuzzel', fr: 'Taquin', de: 'Schiebe\u00ADpuzzle' },
    about: { en: 'Slide the tiles in order', nl: 'Schuif de tegels op volgorde', fr: 'Remettez les pièces en ordre', de: 'Schiebe die Steine in Ordnung' } },
  { id: 'flip', group: 'puzzles', quick: true, daily: 'flip.game.daily',
    name: { en: 'Flip', nl: 'Omdraaien', fr: 'Retourner', de: 'Umdrehen' },
    about: { en: 'Turn squares until all are light', nl: 'Draai vakjes om tot alles licht is', fr: 'Retournez tout du côté clair', de: 'Drehe um, bis alles hell ist' } },
  { id: 'pegs', group: 'puzzles', quick: true, daily: 'pegs.game.daily',
    name: { en: 'Pegs', nl: 'Solitaire', fr: 'Solitaire', de: 'Solitär' },
    about: { en: 'Jump until one peg is left', nl: 'Spring tot er één pin over is', fr: 'Sautez jusqu’au dernier pion', de: 'Springe, bis ein Stift übrig ist' } },
  { id: 'same-game', group: 'puzzles', quick: true, daily: 'samegame.game.daily',
    name: { en: 'Same Game', nl: 'Zelfde kleur', fr: 'Même couleur', de: 'Gleiche Farbe' },
    about: { en: 'Clear groups of one colour', nl: 'Speel groepen van één kleur weg', fr: 'Videz les groupes d’une couleur', de: 'Räume Gruppen einer Farbe' } },
  { id: 'untangle', group: 'puzzles', quick: true, daily: 'untangle.game.daily',
    name: { en: 'Untangle', nl: 'Ontwarren', fr: 'Démêler', de: 'Entwirren' },
    about: { en: 'Drag until no lines cross', nl: 'Sleep tot er geen lijnen kruisen', fr: 'Déplacez, plus rien ne se croise', de: 'Ziehe, bis sich nichts kreuzt' } },
  { id: 'ribbons', group: 'puzzles', quick: true, daily: 'ribbons.game.daily',
    name: { en: 'Ribbons', nl: 'Linten', fr: 'Rubans', de: 'Bänder' },
    about: { en: 'Connect the dots, fill the board', nl: 'Verbind de stippen, vul het bord', fr: 'Reliez les points, remplissez tout', de: 'Verbinde die Punkte, fülle das Feld' } },
  { id: 'sliding-blocks', group: 'puzzles', quick: true, daily: 'slidingblocks.game.daily',
    name: { en: 'Sliding blocks', nl: 'Schuif\u00ADblokken', fr: 'Blocs coulissants', de: 'Schiebe\u00ADblöcke' },
    about: { en: 'Bring the red block to the exit', nl: 'Breng het rode blok naar buiten', fr: 'Faites sortir le bloc rouge', de: 'Bring den roten Block hinaus' } },
  { id: 'nonogram', group: 'puzzles', daily: 'nonogram.game.daily',
    name: { en: 'Nonogram', nl: 'Nonogram', fr: 'Nono\u00ADgramme', de: 'Nono\u00ADgramm' },
    about: { en: 'The numbers hide a picture', nl: 'De getallen verbergen een tekening', fr: 'Les nombres cachent un dessin', de: 'Die Zahlen verbergen ein Bild' } },
  { id: 'mahjong', group: 'puzzles', daily: 'mahjong.game.daily',
    name: { en: 'Mahjong', nl: 'Mahjong', fr: 'Mahjong', de: 'Mahjong' },
    about: { en: 'Take away pairs of free tiles', nl: 'Neem paren vrije stenen weg', fr: 'Retirez les paires de tuiles libres', de: 'Nimm Paare freier Steine weg' } },
  { id: 'physics', group: 'puzzles', quick: true, daily: 'physics.game.daily',
    name: { en: 'Physics lab', nl: 'Fysicalab', fr: 'Labo de physique', de: 'Physik\u00ADlabor' },
    about: { en: 'Work it out, then test it', nl: 'Bereken het en test het', fr: 'Calculez, puis testez', de: 'Berechne es und teste es' } },
  { id: 'target-number', group: 'puzzles', quick: true, daily: 'targetnumber.game.daily',
    name: { en: 'Target number', nl: 'Doelgetal', fr: 'Nombre cible', de: 'Zielzahl' },
    about: { en: 'Reach the target, for every age', nl: 'Reken naar het doel, voor elke leeftijd', fr: 'Atteignez la cible, à tout âge', de: 'Rechne zum Ziel, für jedes Alter' } },
  { id: 'secret-word', group: 'wordGames', quick: true, daily: 'secretword.game.daily',
    name: { en: 'Secret word', nl: 'Geheim woord', fr: 'Mot secret', de: 'Geheim\u00ADwort' },
    about: { en: 'One word a day, seven guesses', nl: 'Eén woord per dag, zeven pogingen', fr: 'Un mot par jour, sept essais', de: 'Ein Wort am Tag, sieben Versuche' } },
  { id: 'word-search', group: 'wordGames', quick: true, daily: 'wordsearch.game.daily',
    name: { en: 'Word search', nl: 'Woord\u00ADzoeker', fr: 'Mots mêlés', de: 'Wortsuche' },
    about: { en: 'Find the words between the letters', nl: 'Zoek de woorden tussen de letters', fr: 'Trouvez les mots dans la grille', de: 'Finde die Wörter im Gitter' } },
  { id: 'hangman', group: 'wordGames', quick: true, friend: true, daily: 'hangman.game.daily',
    name: { en: 'Hangman', nl: 'Galgje', fr: 'Le pendu', de: 'Galgen\u00ADraten' },
    about: { en: 'Guess the word, save the balloons', nl: 'Raad het woord, spaar de ballonnen', fr: 'Devinez le mot, sauvez les ballons', de: 'Errate das Wort, rette die Ballons' } },
  { id: 'word-scramble', group: 'wordGames', quick: true, daily: 'wordscramble.game.daily',
    name: { en: 'Word scramble', nl: 'Woord\u00ADhussel', fr: 'Ana\u00ADgrammes', de: 'Wortsalat' },
    about: { en: 'Put the letters in the right order', nl: 'Zet de letters op volgorde', fr: 'Remettez les lettres dans l’ordre', de: 'Bring die Buchstaben in Ordnung' } },
  { id: 'klondike', group: 'cardGames', daily: 'klondike.game.daily',
    name: { en: 'Klondike', nl: 'Klondike', fr: 'Klondike', de: 'Klondike' },
    about: { en: 'The classic solitaire', nl: 'De klassieke patience', fr: 'La réussite classique', de: 'Die klassische Patience' } },
  { id: 'spider', group: 'cardGames', daily: 'spider.game.daily',
    name: { en: 'Spider', nl: 'Spider', fr: 'Spider', de: 'Spider' },
    about: { en: 'Build rows from king to ace', nl: 'Bouw rijen van heer tot aas', fr: 'Formez des suites du roi à l’as', de: 'Baue Reihen vom König bis zum Ass' } },
  { id: 'freecell', group: 'cardGames', daily: 'freecell.game.daily',
    name: { en: 'FreeCell', nl: 'FreeCell', fr: 'FreeCell', de: 'FreeCell' },
    about: { en: 'All cards open, so think ahead', nl: 'Alle kaarten open, dus denk vooruit', fr: 'Toutes les cartes sont visibles', de: 'Alle Karten offen, also denk voraus' } },
  { id: 'crazy-eights', group: 'cardGames', quick: true, friend: true, daily: 'crazyeights.game.daily',
    name: { en: 'Crazy Eights', nl: 'Gekke Achten', fr: 'Huit américain', de: 'Verrückte Achter' },
    about: { en: 'Match the suit or the rank', nl: 'Volg de soort of de waarde', fr: 'Suivez l’enseigne ou la valeur', de: 'Bediene Farbe oder Wert' } },
  { id: 'rummy', group: 'cardGames', friend: true, daily: 'rummy.game.daily',
    name: { en: 'Rummy', nl: 'Rummy', fr: 'Rami', de: 'Rommé' },
    about: { en: 'Make groups and empty your hand', nl: 'Maak groepjes, speel je hand leeg', fr: 'Formez des groupes, videz votre main', de: 'Bilde Gruppen, leere deine Hand' } },
  { id: 'hearts', group: 'cardGames',
    name: { en: 'Hearts', nl: 'Harten\u00ADjagen', fr: 'Dame de pique', de: 'Hearts' },
    about: { en: 'Avoid hearts and the queen of spades', nl: 'Ontwijk harten en schoppenvrouw', fr: 'Évitez les cœurs et la dame de pique', de: 'Meide Herz und die Pik-Dame' } },
  { id: 'spades', group: 'cardGames',
    name: { en: 'Spades', nl: 'Spades', fr: 'Spades', de: 'Spades' },
    about: { en: 'Bid your tricks, with a partner', nl: 'Voorspel je slagen, met een partner', fr: 'Annoncez vos plis, à deux contre deux', de: 'Sag deine Stiche an, mit Partner' } },
  { id: 'euchre', group: 'cardGames',
    name: { en: 'Euchre', nl: 'Euchre', fr: 'Euchre', de: 'Euchre' },
    about: { en: 'Choose trumps, win three of five', nl: 'Kies troef, win drie van de vijf', fr: 'Choisissez l’atout, trois plis sur cinq', de: 'Wähle Trumpf, gewinne drei von fünf' } },
  { id: 'chess', group: 'boardGames', friend: true,
    name: { en: 'Chess', nl: 'Schaken', fr: 'Échecs', de: 'Schach' },
    about: { en: 'Against the computer or a friend', nl: 'Tegen de computer of een vriend', fr: 'Contre l’ordinateur ou un ami', de: 'Gegen den Computer oder einen Freund' } },
  { id: 'checkers', group: 'boardGames', friend: true,
    name: { en: 'Checkers', nl: 'Dammen', fr: 'Jeu de dames', de: 'Dame' },
    about: { en: 'Five sets of rules, 10×10 and 8×8', nl: 'Vijf soorten regels, 10×10 en 8×8', fr: 'Cinq règles au choix, 10×10 et 8×8', de: 'Fünf Regelarten, 10×10 und 8×8' } },
  { id: 'four-in-a-row', group: 'boardGames', friend: true, quick: true,
    name: { en: 'Four in a Row', nl: 'Vier op een rij', fr: 'Quatre en ligne', de: 'Vier in einer Reihe' },
    about: { en: 'Drop your discs, seven ways to play', nl: 'Laat schijven vallen, zeven varianten', fr: 'Lâchez vos jetons, sept variantes', de: 'Lass Scheiben fallen, sieben Varianten' } },
  { id: 'tic-tac-toe', group: 'boardGames', friend: true, quick: true,
    name: { en: 'Tic-tac-toe', nl: 'OXO', fr: 'Morpion', de: 'Tic-Tac-Toe' },
    about: { en: 'Three in a row, in seven variants', nl: 'Drie op een rij, in zeven varianten', fr: 'Trois à la suite, en sept variantes', de: 'Drei in einer Reihe, in sieben Varianten' } },
  { id: 'reversi', group: 'boardGames', friend: true,
    name: { en: 'Reversi', nl: 'Reversi', fr: 'Reversi', de: 'Reversi' },
    about: { en: 'Close in discs and turn them', nl: 'Sluit schijven in en draai ze om', fr: 'Encadrez les pions et retournez-les', de: 'Steine einschließen und umdrehen' } },
  { id: 'morris', group: 'boardGames', friend: true, quick: true,
    name: { en: 'Nine Men’s Morris', nl: 'Molenspel', fr: 'Jeu du moulin', de: 'Mühle' },
    about: { en: 'Three in a row takes a piece', nl: 'Drie op een rij pakt een steen', fr: 'Trois alignés prennent un pion', de: 'Drei in einer Reihe nehmen einen Stein' } },
  { id: 'mancala', group: 'boardGames', friend: true, quick: true,
    name: { en: 'Mancala', nl: 'Mancala', fr: 'Mancala', de: 'Mancala' },
    about: { en: 'Sow your seeds and collect the most', nl: 'Zaai je zaden en verzamel de meeste', fr: 'Semez vos graines, récoltez-en le plus', de: 'Säe deine Samen und sammle die meisten' } },
  { id: 'ludo', group: 'boardGames', friend: true,
    name: { en: 'Ludo', nl: 'Ludo', fr: 'Ludo', de: 'Ludo' },
    about: { en: 'Throw the die and bring everyone home', nl: 'Gooi de dobbelsteen en breng iedereen thuis', fr: 'Lancez le dé et ramenez tous vos pions', de: 'Würfle und bring alle Figuren ins Ziel' } },
  { id: 'dominoes', group: 'boardGames', friend: true, quick: true,
    name: { en: 'Dominoes', nl: 'Domino', fr: 'Dominos', de: 'Domino' },
    about: { en: 'Lay your tiles and be the first to run out', nl: 'Leg je stenen en wees als eerste alles kwijt', fr: 'Posez tous vos dominos en premier', de: 'Leg deine Steine und werde sie als Erster los' } },
  { id: 'army', group: 'boardGames', friend: true, daily: 'army.game.daily',
    name: { en: 'Pike and Powder', nl: 'Piek en kruit', fr: 'Piques et poudre', de: 'Pike und Pulver' },
    about: { en: 'Build an army, capture the flag', nl: 'Bouw een leger, verover de vlag', fr: 'Formez une armée, prenez le drapeau', de: 'Baue eine Armee, erobere die Fahne' } },
  { id: 'action-game', group: 'action', trial: true,
    name: { en: 'Loose Ends', nl: 'Loose Ends', fr: 'Loose Ends', de: 'Loose Ends' },
    about: { en: 'Clear the old town, night after night', nl: 'Ruim de oude stad op, nacht na nacht', fr: 'Nettoyez la vieille ville, nuit après nuit', de: 'Räum die Altstadt auf, Nacht für Nacht' } },
  { id: 'snake', group: 'action', quick: true, daily: 'snake.game.daily',
    name: { en: 'Snake', nl: 'Snake', fr: 'Snake', de: 'Snake' },
    about: { en: 'Eat apples and grow', nl: 'Eet appels en groei', fr: 'Mangez des pommes et grandissez', de: 'Friss Äpfel und wachse' } },
  { id: 'rebound', group: 'action', quick: true, friend: true,
    name: { en: 'Rebound', nl: 'Stuiter', fr: 'Rebond', de: 'Abprall' },
    about: { en: 'Two bats, one ball, first to seven', nl: 'Twee batjes, één bal, tot zeven', fr: 'Deux raquettes, une balle, en sept points', de: 'Zwei Schläger, ein Ball, bis sieben' } },
  { id: 'knife-wheel', group: 'action', quick: true, friend: true, daily: 'knifewheel.game.daily',
    name: { en: 'Knife Wheel', nl: 'Messenrad', fr: 'Roue aux couteaux', de: 'Messerrad' },
    about: { en: 'Throw, but never hit a knife', nl: 'Gooi, maar raak geen mes', fr: 'Lancez sans toucher un couteau', de: 'Wirf, aber triff kein Messer' } },
  { id: 'jellyfish', group: 'action', quick: true, friend: true, daily: 'jellyfish.game.daily',
    name: { en: 'Space Jellyfish', nl: 'Ruimtekwallen', fr: 'Méduses de l’espace', de: 'Weltraum\u00ADquallen' },
    about: { en: 'Shoot the swarm before it lands', nl: 'Schiet de zwerm weg voor hij landt', fr: 'Abattez l’essaim avant qu’il se pose', de: 'Schieß den Schwarm ab, bevor er landet' } },
  { id: 'gravel', group: 'action', quick: true, friend: true, daily: 'gravel.game.daily',
    name: { en: 'Space Gravel', nl: 'Ruimtegruis', fr: 'Gravier de l’espace', de: 'Weltraumkies' },
    about: { en: 'Shoot drifting rocks to bits', nl: 'Schiet zwevende rotsen tot gruis', fr: 'Réduisez les rochers en miettes', de: 'Schieß treibende Felsen klein' } },
  { id: 'soap-bubbles', group: 'action', quick: true, friend: true, daily: 'soapbubbles.game.daily',
    name: { en: 'Soap Bubbles', nl: 'Zeepbellen', fr: 'Bulles de savon', de: 'Seifenblasen' },
    about: { en: 'Aim, shoot, and pop three of a colour', nl: 'Mik, schiet en laat drie van een kleur knappen', fr: 'Visez, tirez et éclatez trois bulles d’une couleur', de: 'Zielen, schießen, drei einer Farbe platzen lassen' } },
  { id: 'hedgehog', group: 'action', quick: true, daily: 'hedgehog.game.daily',
    name: { en: 'Hedgehog Walk', nl: 'Egel op stap', fr: 'Hérisson en route', de: 'Igel unterwegs' },
    about: { en: 'Across the road and the river', nl: 'Over de weg en het water', fr: 'Traversez la route et la rivière', de: 'Über die Straße und den Fluss' } }
].filter(game => TEST_MODE || !game.trial);

// The other words on the start screen. language.js expects them under the name TEXTS.
const TEXTS = {
  gameName: { en: APP_NAME, nl: APP_NAME, fr: APP_NAME, de: APP_NAME },
  // {n} is the number of games in GAMES
  slogan: {
    en: '{n} games. Free, offline and open source. No ads, no tracking.',
    nl: '{n} spellen. Gratis, offline en open source. Geen reclame, geen tracking.',
    fr: '{n} jeux. Gratuits, hors ligne et open source. Sans publicité, sans pistage.',
    de: '{n} Spiele. Kostenlos, offline und Open Source. Keine Werbung, kein Tracking.'
  },
  continuePlaying: { en: 'Continue playing', nl: 'Verder spelen', fr: 'Continuer', de: 'Weiterspielen' },
  todaysPuzzles: { en: 'Today', nl: 'Vandaag', fr: 'Aujourd’hui', de: 'Heute' },
  finishedToday: { en: 'finished', nl: 'klaar', fr: 'terminé', de: 'fertig' },
  // The filters
  showOnly: { en: 'Show only', nl: 'Alleen tonen', fr: 'Afficher seulement', de: 'Nur anzeigen' },
  allOfThem: { en: 'All', nl: 'Alles', fr: 'Tous', de: 'Alle' },
  quick: { en: 'About 5 minutes', nl: 'Zo’n 5 minuten', fr: 'Environ 5 minutes', de: 'Etwa 5 Minuten' },
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  favourites: { en: 'Favourites', nl: 'Favorieten', fr: 'Favoris', de: 'Favoriten' },
  addFavourite: { en: 'Add {name} to your favourites', nl: '{name} bij je favorieten zetten', fr: 'Ajouter aux favoris : {name}', de: '{name} zu den Favoriten hinzufügen' },
  removeFavourite: { en: 'Remove {name} from your favourites', nl: '{name} uit je favorieten halen', fr: 'Retirer des favoris : {name}', de: '{name} aus den Favoriten entfernen' },

  // The pop-up for colours and fonts, see look.js
  look: { en: 'Colours and font', nl: 'Kleuren en lettertype', fr: 'Couleurs et police', de: 'Farben und Schrift' },
  lookAbout: { en: 'Your choice counts for all games.', nl: 'Je keuze geldt voor alle spellen.', fr: 'Votre choix vaut pour tous les jeux.', de: 'Deine Wahl gilt für alle Spiele.' },
  colors: { en: 'Colours', nl: 'Kleuren', fr: 'Couleurs', de: 'Farben' },
  violet: { en: 'Violet', nl: 'Paars', fr: 'Violet', de: 'Violett' },
  blue: { en: 'Blue', nl: 'Blauw', fr: 'Bleu', de: 'Blau' },
  green: { en: 'Green', nl: 'Groen', fr: 'Vert', de: 'Grün' },
  coffee: { en: 'Coffee', nl: 'Koffie', fr: 'Café', de: 'Kaffee' },
  graphite: { en: 'Grey', nl: 'Grijs', fr: 'Gris', de: 'Grau' },
  lightOrDark: { en: 'Light or dark', nl: 'Licht of donker', fr: 'Clair ou sombre', de: 'Hell oder dunkel' },
  phone: { en: 'As phone', nl: 'Als telefoon', fr: 'Auto', de: 'Wie Handy' },
  light: { en: 'Light', nl: 'Licht', fr: 'Clair', de: 'Hell' },
  dark: { en: 'Dark', nl: 'Donker', fr: 'Sombre', de: 'Dunkel' },
  font: { en: 'Font', nl: 'Lettertype', fr: 'Police', de: 'Schrift' },
  standard: { en: 'Standard', nl: 'Standaard', fr: 'Standard', de: 'Standard' },
  round: { en: 'Round', nl: 'Rond', fr: 'Ronde', de: 'Rund' },
  book: { en: 'Book', nl: 'Boek', fr: 'Livre', de: 'Buch' },
  clear: { en: 'Extra clear', nl: 'Extra duidelijk', fr: 'Très lisible', de: 'Extra klar' },
  done: { en: 'Done', nl: 'Klaar', fr: 'Terminé', de: 'Fertig' },

  // The pop-up to choose which games you see
  myGames: { en: 'My games', nl: 'Mijn spellen', fr: 'Mes jeux', de: 'Meine Spiele' },
  myGamesAbout: {
    en: 'Tick the games you want to see. The others stay in the app, and so do their saved games.',
    nl: 'Vink de spellen aan die je wilt zien. De andere blijven in de app, met hun bewaarde spellen.',
    fr: 'Cochez les jeux que vous voulez voir. Les autres restent dans l’appli, avec leurs parties.',
    de: 'Hake die Spiele an, die du sehen willst. Die anderen bleiben in der App, mit ihren Spielständen.'
  },
  showAll: { en: 'Tick all', nl: 'Alles aanvinken', fr: 'Tout cocher', de: 'Alle anhaken' },
  showNone: { en: 'Untick all', nl: 'Alles uitvinken', fr: 'Tout décocher', de: 'Alle abwählen' },
  noGames: { en: 'You have not ticked any games.', nl: 'Je hebt geen spellen aangevinkt.', fr: 'Vous n’avez coché aucun jeu.', de: 'Du hast keine Spiele angehakt.' },

  // The pop-up for a copy of all saved games, see backup.js
  backup: { en: 'Back up your progress', nl: 'Je voortgang bewaren', fr: 'Sauvegarder vos parties', de: 'Spielstände sichern' },
  backupAbout: {
    en: 'Save all your games, scores and settings in one file. With that file you can go on after a reset or on another phone.',
    nl: 'Bewaar al je spellen, scores en instellingen in één bestand. Daarmee speel je verder na een reset of op een andere telefoon.',
    fr: 'Enregistrez toutes vos parties, vos scores et vos réglages dans un fichier. Il vous permet de continuer après une réinitialisation ou sur un autre téléphone.',
    de: 'Sichere alle Spiele, Punkte und Einstellungen in einer Datei. Damit spielst du nach einem Zurücksetzen oder auf einem anderen Handy weiter.'
  },
  saveBackup: { en: 'Save to a file', nl: 'In een bestand bewaren', fr: 'Enregistrer dans un fichier', de: 'In einer Datei sichern' },
  openBackup: { en: 'Restore from a file', nl: 'Uit een bestand terugzetten', fr: 'Restaurer depuis un fichier', de: 'Aus einer Datei laden' },
  backupSaved: { en: 'Your progress is saved in the file.', nl: 'Je voortgang staat in het bestand.', fr: 'Vos parties sont dans le fichier.', de: 'Deine Spielstände sind in der Datei.' },
  backupFailed: { en: 'That did not work. Nothing has changed.', nl: 'Dat is niet gelukt. Er is niets veranderd.', fr: 'Cela n’a pas fonctionné. Rien n’a changé.', de: 'Das hat nicht geklappt. Es wurde nichts geändert.' },
  notABackup: { en: 'This file is not a copy of your progress. Nothing has changed.', nl: 'Dit bestand is geen kopie van je voortgang. Er is niets veranderd.', fr: 'Ce fichier n’est pas une copie de vos parties. Rien n’a changé.', de: 'Diese Datei ist keine Kopie deiner Spielstände. Es wurde nichts geändert.' },
  replaceSure: {
    en: 'This copy is from {date}. It replaces everything that is in the app now.',
    nl: 'Deze kopie is van {date}. Ze vervangt alles wat nu in de app staat.',
    fr: 'Cette copie date du {date}. Elle remplace tout ce qui se trouve dans l’appli.',
    de: 'Diese Kopie ist vom {date}. Sie ersetzt alles, was jetzt in der App ist.'
  },
  replace: { en: 'Replace', nl: 'Vervangen', fr: 'Remplacer', de: 'Ersetzen' },
  close: { en: 'Close', nl: 'Sluiten', fr: 'Fermer', de: 'Schließen' },

  promise: {
    en: 'Free and open source. No ads, no purchases, no tracking. Your games are saved only on this device.',
    nl: 'Gratis en open source. Geen reclame, geen aankopen, geen tracking. Je spellen worden alleen op dit toestel bewaard.',
    fr: 'Gratuit et open source. Sans publicité, sans achats, sans pistage. Vos parties sont enregistrées uniquement sur cet appareil.',
    de: 'Kostenlos und Open Source. Keine Werbung, keine Käufe, kein Tracking. Deine Spiele werden nur auf diesem Gerät gespeichert.'
  }
};
