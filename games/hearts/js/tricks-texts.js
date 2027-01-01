/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  tricks-texts.js: the words that all trick-taking games share, in four languages.
  This file is the same in every trick-taking game. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  // The levels, in the pop-up for a new game
  easyAbout: { en: 'The others often make mistakes', nl: 'De anderen maken vaak fouten', fr: 'Les autres se trompent souvent', de: 'Die anderen machen oft Fehler' },
  mediumAbout: { en: 'They play by simple rules of thumb', nl: 'Ze spelen met eenvoudige vuistregels', fr: 'Ils suivent des règles simples', de: 'Sie spielen nach einfachen Faustregeln' },
  hardAbout: { en: 'They think ahead', nl: 'Ze denken vooruit', fr: 'Ils réfléchissent à l’avance', de: 'Sie denken voraus' },
  expertAbout: { en: 'They think ahead as well as they can', nl: 'Ze denken zo goed mogelijk vooruit', fr: 'Ils réfléchissent le mieux possible', de: 'Sie denken so gut wie möglich voraus' },
  gameLength: { en: 'Length', nl: 'Duur', fr: 'Durée', de: 'Länge' },
  toPoints: { en: 'To {n} points', nl: 'Tot {n} punten', fr: '{n} points', de: 'Bis {n} Punkte' },

  start: { en: 'Start', nl: 'Beginnen', fr: 'Commencer', de: 'Starten' },

  // On the table
  table: { en: 'Table', nl: 'Tafel', fr: 'Table', de: 'Tisch' },
  yourTurn: { en: 'Your turn: play a card.', nl: 'Jouw beurt: speel een kaart.', fr: 'À vous : jouez une carte.', de: 'Du bist dran: Spiel eine Karte.' },
  yourLead: { en: 'You start this trick.', nl: 'Jij begint deze slag.', fr: 'Vous entamez ce pli.', de: 'Du beginnst diesen Stich.' },
  waitFor: { en: '{name} is thinking...', nl: '{name} denkt na...', fr: '{name} réfléchit...', de: '{name} überlegt...' },
  playersTurn: { en: 'Waiting for {name}.', nl: 'Wachten op {name}.', fr: 'On attend {name}.', de: 'Warten auf {name}.' },
  youTake: { en: 'You take the trick.', nl: 'Jij wint de slag.', fr: 'Vous remportez le pli.', de: 'Du gewinnst den Stich.' },
  takesTrick: { en: '{name} takes the trick.', nl: '{name} wint de slag.', fr: '{name} remporte le pli.', de: '{name} gewinnt den Stich.' },
  mustFollow: { en: 'You must play {suit} if you can.', nl: 'Je moet {suit} volgen als je kunt.', fr: 'Il faut fournir à {suit} si possible.', de: 'Du musst {suit} bedienen, wenn du kannst.' },
  notYourTurn: { en: 'Wait for your turn.', nl: 'Wacht op je beurt.', fr: 'Attendez votre tour.', de: 'Warte, bis du dran bist.' },
  hintCard: { en: 'Try {card}. Tap again to play it.', nl: 'Probeer {card}. Tik nog eens om die te spelen.', fr: 'Essayez : {card}. Touchez encore pour jouer.', de: 'Versuch {card}. Tippe noch einmal, um sie zu spielen.' },
  hintOther: { en: 'Try this. Tap Do it to choose it.', nl: 'Probeer dit. Tik op Doe maar om het te kiezen.', fr: 'Essayez ceci. Touchez Jouer pour choisir.', de: 'Versuch das. Tippe auf Machen, um es zu wählen.' },
  doIt: { en: 'Do it', nl: 'Doe maar', fr: 'Jouer', de: 'Machen' },
  finishRound: { en: 'Play the rest', nl: 'Speel de rest uit', fr: 'Terminer la manche', de: 'Rest ausspielen' },
  everybodyPassed: { en: 'Everybody passed. New cards!', nl: 'Iedereen paste. Nieuwe kaarten!', fr: 'Tout le monde a passé. Nouvelle donne !', de: 'Alle haben gepasst. Neue Karten!' },
  partner: { en: 'partner', nl: 'partner', fr: 'partenaire', de: 'Partner' },
  us: { en: 'We', nl: 'Wij', fr: 'Nous', de: 'Wir' },
  them: { en: 'They', nl: 'Zij', fr: 'Eux', de: 'Sie' },
  computer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  twoNames: { en: '{one} and {two}', nl: '{one} en {two}', fr: '{one} et {two}', de: '{one} und {two}' },
  tricksWon: { en: ['{n} trick', '{n} tricks'], nl: ['{n} slag', '{n} slagen'], fr: ['{n} pli', '{n} plis'], de: ['{n} Stich', '{n} Stiche'] },

  // The score sheet
  score: { en: 'Score', nl: 'Stand', fr: 'Score', de: 'Spielstand' },
  scoreTarget: { en: 'You play to {n} points.', nl: 'Je speelt tot {n} punten.', fr: 'La partie se joue en {n} points.', de: 'Ihr spielt bis {n} Punkte.' },
  noRounds: { en: 'No finished rounds yet.', nl: 'Nog geen ronde afgelopen.', fr: 'Aucune manche terminée.', de: 'Noch keine Runde beendet.' },
  nextRound: { en: 'Next round', nl: 'Volgende ronde', fr: 'Manche suivante', de: 'Nächste Runde' },
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous gagnez !', de: 'Du gewinnst!' },
  weWin: { en: 'You and {name} win!', nl: 'Jij en {name} winnen!', fr: 'Vous gagnez avec {name} !', de: 'Du und {name} gewinnt!' },
  theyWin: { en: 'The others win', nl: 'De anderen winnen', fr: 'Les autres gagnent', de: 'Die anderen gewinnen' },
  someoneWins: { en: '{name} wins', nl: '{name} wint', fr: '{name} gagne', de: '{name} gewinnt' },
  lookAtTable: { en: 'Look at the table', nl: 'Bekijk de tafel', fr: 'Voir la table', de: 'Tisch ansehen' },
  statPlace: { en: 'Place', nl: 'Plaats', fr: 'Place', de: 'Platz' },

  // Options and rules
  speed: { en: 'Speed', nl: 'Snelheid', fr: 'Vitesse', de: 'Tempo' },
  calm: { en: 'Calm', nl: 'Rustig', fr: 'Calme', de: 'Ruhig' },
  normal: { en: 'Normal', nl: 'Normaal', fr: 'Normale', de: 'Normal' },
  fast: { en: 'Fast', nl: 'Snel', fr: 'Rapide', de: 'Schnell' },
  fourColours: { en: 'A colour per suit', nl: 'Een kleur per soort', fr: 'Une couleur par enseigne', de: 'Eine Farbe pro Kartenfarbe' },
  fourColoursInfo: { en: 'Clubs green and diamonds blue', nl: 'Klaveren groen en ruiten blauw', fr: 'Trèfles verts et carreaux bleus', de: 'Kreuz grün und Karo blau' },
  helpTricks: {
    en: 'Everybody plays one card: together that is a trick. You must play the suit of the first card if you can. The highest card of that suit wins, and the ace is the highest.',
    nl: 'Iedereen speelt één kaart: samen is dat een slag. Je moet de soort van de eerste kaart volgen als je kunt. De hoogste kaart van die soort wint, en de aas is de hoogste.',
    fr: 'Chacun joue une carte : ensemble, elles forment un pli. Il faut fournir l’enseigne de la première carte si possible. La plus forte carte de cette enseigne gagne, et l’as est la plus forte.',
    de: 'Alle spielen eine Karte: Zusammen ist das ein Stich. Du musst die Farbe der ersten Karte bedienen, wenn du kannst. Die höchste Karte dieser Farbe gewinnt, und das Ass ist die höchste.'
  },
  helpFair: {
    en: 'The computer players never look at your cards. A hint and undo are free.',
    nl: 'De computerspelers kijken nooit in je kaarten. Een hint en ongedaan maken zijn gratis.',
    fr: 'Les joueurs de l’ordinateur ne regardent jamais vos cartes. Les indices et l’annulation sont gratuits.',
    de: 'Die Computerspieler schauen nie in deine Karten. Tipps und Zurücknehmen sind kostenlos.'
  }
});
