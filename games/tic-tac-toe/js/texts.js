/*
  1560 Games Tic-tac-toe, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses, such as
  Undo and Easy, are in language.js. How it works is explained there too.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Tic-tac-toe', nl: 'OXO', fr: 'Morpion', de: 'Tic-Tac-Toe' },

  // Start screen
  againstComputer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  againstComputerAbout: { en: 'Three levels, seven ways to play', nl: 'Drie niveaus, zeven varianten', fr: 'Trois niveaux, sept variantes', de: 'Drei Stufen, sieben Varianten' },
  againstFriend: { en: 'Two players', nl: 'Twee spelers', fr: 'Deux joueurs', de: 'Zwei Spieler' },
  againstFriendAbout: { en: 'With a friend, on this phone', nl: 'Met een vriend, op dit toestel', fr: 'Avec un ami, sur cet appareil', de: 'Mit einem Freund, auf diesem Gerät' },

  // The variants. The names are the ids from VARIANTS in rules.js, `classic` is in language.js.
  // The text that ends in About explains the rule, in the pop-ups for a new game and for the options.
  classicAbout: {
    en: 'Three in a row wins.',
    nl: 'Drie op een rij wint.',
    fr: 'Trois à la suite gagnent.',
    de: 'Drei in einer Reihe gewinnen.'
  },
  vanish: { en: 'Vanishing', nl: 'Verdwijnen', fr: 'Éphémère', de: 'Verschwinden' },
  vanishAbout: {
    en: 'Three in a row wins, but you never have more than three marks. With your fourth, your oldest one vanishes.',
    nl: 'Drie op een rij wint, maar je hebt nooit meer dan drie tekens. Bij je vierde verdwijnt je oudste.',
    fr: 'Trois à la suite gagnent, mais vous n’avez jamais plus de trois signes. Au quatrième, le plus ancien disparaît.',
    de: 'Drei in einer Reihe gewinnen, aber du hast nie mehr als drei Zeichen. Beim vierten verschwindet dein ältestes.'
  },
  big: { en: 'Big board', nl: 'Groot bord', fr: 'Grande grille', de: 'Großes Feld' },
  bigAbout: {
    en: 'Five by five squares. Four in a row wins.',
    nl: 'Vijf bij vijf vakjes. Vier op een rij wint.',
    fr: 'Cinq cases sur cinq. Quatre à la suite gagnent.',
    de: 'Fünf mal fünf Felder. Vier in einer Reihe gewinnen.'
  },
  ultimate: { en: 'Ultimate', nl: 'Ultimate', fr: 'Ultime', de: 'Ultimate' },
  ultimateAbout: {
    en: 'Nine small boards in one. Win three of them in a row. The square you pick decides which board the other plays in.',
    nl: 'Negen kleine borden in één. Win er drie op een rij. Het vakje dat je kiest, bepaalt in welk bord de ander speelt.',
    fr: 'Neuf petites grilles en une. Gagnez-en trois à la suite. La case choisie décide de la grille où l’autre joue.',
    de: 'Neun kleine Felder in einem. Gewinne drei davon in einer Reihe. Dein Kästchen bestimmt, in welchem Feld der andere spielt.'
  },
  reverse: { en: 'Reverse', nl: 'Omgekeerd', fr: 'À l’envers', de: 'Umgekehrt' },
  reverseAbout: {
    en: 'Whoever gets three in a row loses.',
    nl: 'Wie drie op een rij krijgt, verliest.',
    fr: 'Qui aligne trois signes perd.',
    de: 'Wer drei in einer Reihe hat, verliert.'
  },
  wild: { en: 'Free choice', nl: 'Vrije keuze', fr: 'Libre choix', de: 'Freie Wahl' },
  wildAbout: {
    en: 'Pick a cross or a nought every turn. Whoever completes three of the same in a row wins.',
    nl: 'Kies elke beurt een kruisje of een rondje. Wie drie dezelfde op een rij afmaakt, wint.',
    fr: 'Choisissez une croix ou un rond à chaque tour. Qui complète trois signes identiques à la suite gagne.',
    de: 'Wähle jedes Mal Kreuz oder Kreis. Wer drei gleiche in einer Reihe vollendet, gewinnt.'
  },
  crosses: { en: 'Only crosses', nl: 'Alleen kruisjes', fr: 'Que des croix', de: 'Nur Kreuze' },
  crossesAbout: {
    en: 'Everybody plays with crosses. Whoever completes three in a row loses.',
    nl: 'Iedereen speelt met kruisjes. Wie drie op een rij afmaakt, verliest.',
    fr: 'Tout le monde joue avec des croix. Qui en complète trois à la suite perd.',
    de: 'Alle spielen mit Kreuzen. Wer drei in einer Reihe vollendet, verliert.'
  },

  // New game
  variant: { en: 'Variant', nl: 'Variant', fr: 'Variante', de: 'Variante' },
  level: { en: 'Level', nl: 'Niveau', fr: 'Niveau', de: 'Stufe' },
  whoStarts: { en: 'Who starts', nl: 'Wie begint', fr: 'Qui commence', de: 'Wer beginnt' },
  turns: { en: 'Take turns', nl: 'Om de beurt', fr: 'À tour de rôle', de: 'Im Wechsel' },
  me: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  computer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  start: { en: 'Start', nl: 'Beginnen', fr: 'Commencer', de: 'Starten' },

  // During the game
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  drawn: { en: ['draw', 'draws'], nl: ['gelijk', 'gelijk'], fr: ['nul', 'nuls'], de: ['remis', 'remis'] },
  score: { en: '{name}, {n} won', nl: '{name}, {n} gewonnen', fr: '{name}, {n} gagnées', de: '{name}, {n} gewonnen' },
  yourTurn: { en: 'Your turn', nl: 'Jij bent aan de beurt', fr: 'À vous de jouer', de: 'Du bist dran' },
  playerTurn: { en: 'Player {n}, your turn', nl: 'Speler {n} is aan de beurt', fr: 'Au joueur {n} de jouer', de: 'Spieler {n} ist dran' },
  thinking: { en: 'The computer is thinking', nl: 'De computer denkt na', fr: 'L’ordinateur réfléchit', de: 'Der Computer denkt nach' },
  searchingHint: { en: 'Looking for a good move', nl: 'Een goede zet zoeken', fr: 'Recherche d’un bon coup', de: 'Guter Zug wird gesucht' },
  tryThis: { en: 'Try the marked square', nl: 'Probeer het gemarkeerde vakje', fr: 'Essayez la case marquée', de: 'Versuch das markierte Feld' },
  doIt: { en: 'Do it', nl: 'Doe maar', fr: 'Jouer', de: 'Ausführen' },
  anyBoard: { en: 'You may pick any open board', nl: 'Je mag elk open bord kiezen', fr: 'Vous pouvez choisir toute grille ouverte', de: 'Du darfst jedes offene Feld wählen' },
  avoidRow: { en: 'Avoid three in a row', nl: 'Vermijd drie op een rij', fr: 'Évitez d’en aligner trois', de: 'Vermeide drei in einer Reihe' },
  oldestGoes: { en: 'The faint one vanishes', nl: 'Het vage teken verdwijnt', fr: 'Le signe pâle disparaît', de: 'Das blasse Zeichen verschwindet' },

  // The end
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous avez gagné !', de: 'Du gewinnst!' },
  computerWins: { en: 'The computer wins', nl: 'De computer wint', fr: 'L’ordinateur gagne', de: 'Der Computer gewinnt' },
  playerWins: { en: 'Player {n} wins!', nl: 'Speler {n} wint!', fr: 'Le joueur {n} gagne !', de: 'Spieler {n} gewinnt!' },
  draw: { en: 'A draw', nl: 'Gelijkspel', fr: 'Match nul', de: 'Unentschieden' },
  repeated: { en: 'The same board came up three times', nl: 'Hetzelfde bord kwam drie keer terug', fr: 'La même grille est revenue trois fois', de: 'Dasselbe Bild kam dreimal vor' },
  notCounted: { en: 'Played with help, so it does not count', nl: 'Met hulp gespeeld, dus telt niet mee', fr: 'Partie avec aide, non comptée', de: 'Mit Hilfe gespielt, zählt also nicht' },
  otherGame: { en: 'Other game', nl: 'Ander spel', fr: 'Autre partie', de: 'Anderes Spiel' },

  // The squares, for screen readers
  cross: { en: 'cross', nl: 'kruisje', fr: 'croix', de: 'Kreuz' },
  nought: { en: 'nought', nl: 'rondje', fr: 'rond', de: 'Kreis' },
  ofPlayer: { en: '{mark} of player {n}', nl: '{mark} van speler {n}', fr: '{mark} du joueur {n}', de: '{mark} von Spieler {n}' },
  vanishesNext: { en: 'vanishes next', nl: 'verdwijnt nu', fr: 'disparaît ensuite', de: 'verschwindet als Nächstes' },
  suggested: { en: 'suggested', nl: 'voorgesteld', fr: 'conseillée', de: 'vorgeschlagen' },
  canPlayHere: { en: 'you can play here', nl: 'hier mag je spelen', fr: 'vous pouvez jouer ici', de: 'hier darfst du spielen' },
  chooseMark: { en: 'Your mark', nl: 'Jouw teken', fr: 'Votre signe', de: 'Dein Zeichen' },

  // Options and rules
  rulesTap: {
    en: 'Take turns and tap an empty square.',
    nl: 'Speel om de beurt en tik op een leeg vakje.',
    fr: 'Jouez chacun votre tour et touchez une case vide.',
    de: 'Spielt abwechselnd und tippt auf ein leeres Feld.'
  },
  rulesUltimate: {
    en: 'For example: pick the top right square of a small board, and the other must play in the top right board. If that board is won or full, they may choose. Boards where you can play are bright.',
    nl: 'Een voorbeeld: kies je in een klein bord het vakje rechtsboven, dan moet de ander in het bord rechtsboven spelen. Is dat bord gewonnen of vol, dan mag de ander kiezen. Borden waar je mag spelen zijn helder.',
    fr: 'Par exemple : si vous choisissez la case en haut à droite d’une petite grille, l’autre doit jouer dans la grille en haut à droite. Si elle est gagnée ou pleine, il choisit librement. Les grilles où vous pouvez jouer sont claires.',
    de: 'Ein Beispiel: Wählst du in einem kleinen Feld das Kästchen oben rechts, muss der andere im Feld oben rechts spielen. Ist es gewonnen oder voll, darf er frei wählen. Felder, in denen du spielen darfst, sind hell.'
  },
  rulesVanish: {
    en: 'You cannot play on your oldest mark while it is still there. When the same board comes up for the third time, it is a draw.',
    nl: 'Op je oudste teken kun je niet spelen zolang het er nog staat. Komt hetzelfde bord voor de derde keer terug, dan is het gelijkspel.',
    fr: 'Vous ne pouvez pas jouer sur votre signe le plus ancien tant qu’il est là. Si la même grille revient une troisième fois, c’est un match nul.',
    de: 'Auf dein ältestes Zeichen kannst du nicht spielen, solange es noch da ist. Kommt dasselbe Bild zum dritten Mal vor, ist es unentschieden.'
  },
  tipDraw: {
    en: 'Good to know: when nobody makes a mistake, this always ends in a draw. The Hard computer makes none.',
    nl: 'Goed om te weten: als niemand een fout maakt, wordt het altijd gelijkspel. De computer op Moeilijk maakt er geen.',
    fr: 'Bon à savoir : sans erreur, c’est toujours un match nul. En Difficile, l’ordinateur n’en fait aucune.',
    de: 'Gut zu wissen: Ohne Fehler endet es immer unentschieden. Der Computer auf Schwer macht keine.'
  },
  tipFirst: {
    en: 'Good to know: whoever starts can always win, with the right moves. So you can beat the Hard computer too.',
    nl: 'Goed om te weten: wie begint, kan met de juiste zetten altijd winnen. Je kunt dus ook de computer op Moeilijk verslaan.',
    fr: 'Bon à savoir : qui commence peut toujours gagner, avec les bons coups. Vous pouvez donc battre l’ordinateur même en Difficile.',
    de: 'Gut zu wissen: Wer beginnt, kann mit den richtigen Zügen immer gewinnen. Du kannst also auch den Computer auf Schwer schlagen.'
  },
  rulesScore: {
    en: 'Every variant and level keeps its own score. Against the computer, games with an undo or a hint do not count.',
    nl: 'Elke variant en elk niveau heeft een eigen score. Tegen de computer tellen spellen met een zet terug of een hint niet mee.',
    fr: 'Chaque variante et chaque niveau a son propre score. Contre l’ordinateur, les parties avec un coup annulé ou un indice ne comptent pas.',
    de: 'Jede Variante und jede Stufe hat ihren eigenen Punktestand. Gegen den Computer zählen Spiele mit Zurück oder Tipp nicht.'
  },
  clearScore: { en: 'Reset this score to zero', nl: 'Deze score op nul zetten', fr: 'Remettre ce score à zéro', de: 'Punktestand auf null setzen' },
  tapAgain: { en: 'Tap again to reset it', nl: 'Tik nog eens om te wissen', fr: 'Touchez encore pour effacer', de: 'Zum Löschen noch einmal tippen' },

  // The statistics page
  statAbout: {
    en: 'Only finished games count. Against the computer, games with an undo or a hint do not count. The numbers stay on this device.',
    nl: 'Alleen afgemaakte spellen tellen. Tegen de computer tellen spellen met een zet terug of een hint niet mee. De cijfers blijven op dit toestel.',
    fr: 'Seules les parties terminées comptent. Contre l’ordinateur, les parties avec un coup annulé ou un indice ne comptent pas. Les chiffres restent sur cet appareil.',
    de: 'Nur beendete Spiele zählen. Gegen den Computer zählen Spiele mit Zurück oder Tipp nicht. Die Zahlen bleiben auf diesem Gerät.'
  }
};
