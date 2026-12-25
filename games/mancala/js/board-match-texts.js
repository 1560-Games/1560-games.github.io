/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  board-match-texts.js: the words that go with board-match.js and board-match-screen.js, in four languages.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.
  A game can also have a text fairPlay, which stands below the levels.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  // Players
  you: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  computer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  playerNumber: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  twoNames: { en: '{one} and {two}', nl: '{one} en {two}', fr: '{one} et {two}', de: '{one} und {two}' },
  scoreOf: { en: '{n} of {goal}', nl: '{n} van {goal}', fr: '{n} sur {goal}', de: '{n} von {goal}' },

  // The pop-up for a new game
  against: { en: 'Play against', nl: 'Spelen tegen', fr: 'Jouer contre', de: 'Spielen gegen' },
  aFriend: { en: 'A friend', nl: 'Een vriend', fr: 'Un ami', de: 'Einen Freund' },
  howManyPeople: { en: 'People on this phone', nl: 'Mensen op dit toestel', fr: 'Personnes sur cet appareil', de: 'Personen an diesem Gerät' },
  howMany: { en: 'Players in all', nl: 'Spelers in totaal', fr: 'Joueurs en tout', de: 'Spieler insgesamt' },
  howLong: { en: 'Play until', nl: 'Spelen tot', fr: 'Jouer jusqu’à', de: 'Spielen bis' },
  whoStarts: { en: 'Who starts', nl: 'Wie begint', fr: 'Qui commence', de: 'Wer beginnt' },
  random: { en: 'Random', nl: 'Willekeurig', fr: 'Au hasard', de: 'Zufall' },
  oneRound: { en: 'One round', nl: 'Eén ronde', fr: 'Une manche', de: 'Eine Runde' },
  points: { en: ['{n} point', '{n} points'], nl: ['{n} punt', '{n} punten'], fr: ['{n} point', '{n} points'], de: ['{n} Punkt', '{n} Punkte'] },
  start: { en: 'Start', nl: 'Beginnen', fr: 'Commencer', de: 'Starten' },
  withFriends: { en: 'With friends', nl: 'Met vrienden', fr: 'Entre amis', de: 'Mit Freunden' },
  savedGame: { en: 'Your game: {what}', nl: 'Je spel: {what}', fr: 'Votre partie : {what}', de: 'Dein Spiel: {what}' },
  roundNumber: { en: 'Round {n}', nl: 'Ronde {n}', fr: 'Manche {n}', de: 'Runde {n}' },
  total: { en: 'Total', nl: 'Totaal', fr: 'Total', de: 'Gesamt' },

  // While you play
  thinking: { en: 'The computer is thinking', nl: 'De computer denkt na', fr: 'L’ordinateur réfléchit', de: 'Der Computer denkt nach' },
  hisTurn: { en: '{name} is playing', nl: '{name} is aan de beurt', fr: 'C’est au tour de : {name}', de: '{name} ist dran' },
  searchingHint: { en: 'Looking for a good move', nl: 'Een goede zet zoeken', fr: 'Recherche d’un bon coup', de: 'Guter Zug wird gesucht' },
  doIt: { en: 'Do it', nl: 'Doe maar', fr: 'Jouer', de: 'Mach es' },
  board: { en: 'Board', nl: 'Bord', fr: 'Plateau', de: 'Brett' },

  // Handing over the phone
  passPhone: { en: 'Pass the phone to {name}', nl: 'Geef het toestel aan {name}', fr: 'Passez l’appareil : {name}', de: 'Gib das Gerät weiter: {name}' },
  passPhoneInfo: { en: 'Everything stays hidden until you are ready.', nl: 'Alles blijft verborgen tot je klaar bent.', fr: 'Tout reste caché jusqu’à ce que vous soyez prêt.', de: 'Alles bleibt verdeckt, bis du so weit bist.' },
  passReady: { en: 'I am {name}', nl: 'Ik ben {name}', fr: 'Je suis {name}', de: 'Ich bin {name}' },

  // The end of a round and of the game
  youWinRound: { en: 'You win this round!', nl: 'Jij wint deze ronde!', fr: 'Vous gagnez cette manche !', de: 'Du gewinnst diese Runde!' },
  someoneWinsRound: { en: '{name} wins this round', nl: 'Deze ronde is voor {name}', fr: 'Manche gagnée : {name}', de: 'Diese Runde geht an {name}' },
  nobodyWinsRound: { en: 'Nobody wins this round', nl: 'Niemand wint deze ronde', fr: 'Personne ne gagne cette manche', de: 'Niemand gewinnt diese Runde' },
  youWinGame: { en: 'You won!', nl: 'Gewonnen!', fr: 'Gagné !', de: 'Gewonnen!' },
  someoneWinsGame: { en: '{name} won', nl: 'De winst is voor {name}', fr: 'Victoire : {name}', de: 'Der Sieg geht an {name}' },
  draw: { en: 'Draw', nl: 'Gelijkspel', fr: 'Égalité', de: 'Unentschieden' },
  nextRound: { en: 'Next round', nl: 'Volgende ronde', fr: 'Manche suivante', de: 'Nächste Runde' },
  playAnother: { en: 'Play another', nl: 'Nog een spelen', fr: 'Rejouer', de: 'Noch eins spielen' },
  lookAtBoard: { en: 'Look at the board', nl: 'Bekijk het bord', fr: 'Voir le plateau', de: 'Brett ansehen' },

  // Statistics
  statRow: { en: 'Most wins in a row', nl: 'Meeste winst op rij', fr: 'Victoires d’affilée', de: 'Meiste Siege in Folge' },

  // Options
  showMoves: { en: 'Show possible moves', nl: 'Toon mogelijke zetten', fr: 'Montrer les coups possibles', de: 'Mögliche Züge zeigen' },
  showMovesInfo: { en: 'Marks what you can tap', nl: 'Markeert waar je kunt tikken', fr: 'Marque ce que vous pouvez toucher', de: 'Markiert, worauf du tippen kannst' },
  faceEachOther: { en: 'The phone lies between you', nl: 'Het toestel ligt tussen jullie in', fr: 'L’appareil est posé entre vous', de: 'Das Gerät liegt zwischen euch' },
  faceEachOtherInfo: { en: 'The top name faces the other side', nl: 'De bovenste naam staat naar de overkant', fr: 'Le nom du haut est tourné vers l’autre côté', de: 'Der obere Name zeigt zur anderen Seite' },
  fast: { en: 'Quick computer players', nl: 'Snelle computerspelers', fr: 'Ordinateurs rapides', de: 'Schnelle Computerspieler' },
  fastInfo: { en: 'They wait less long between their moves', nl: 'Ze wachten minder lang tussen hun beurten', fr: 'Ils attendent moins entre leurs coups', de: 'Sie warten weniger lange zwischen ihren Zügen' }
});
