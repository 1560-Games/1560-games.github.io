/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  card-match-texts.js: the words that go with card-match.js and card-match-screen.js, in four languages.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
Object.assign(TEXTS, {
  // The pop-up for a new game
  against: { en: 'Play against', nl: 'Spelen tegen', fr: 'Jouer contre', de: 'Spielen gegen' },
  computers: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  friends: { en: 'Friends', nl: 'Vrienden', fr: 'Des amis', de: 'Freunde' },
  howMany: { en: 'Players', nl: 'Spelers', fr: 'Joueurs', de: 'Spieler' },
  howLong: { en: 'Play until', nl: 'Spelen tot', fr: 'Jouer jusqu’à', de: 'Spielen bis' },
  oneRound: { en: 'One round', nl: 'Eén ronde', fr: 'Une manche', de: 'Eine Runde' },
  withFriends: { en: 'With friends', nl: 'Met vrienden', fr: 'Entre amis', de: 'Mit Freunden' },
  friendsInfo: { en: 'You pass this phone around. The cards stay hidden in between.', nl: 'Je geeft deze telefoon door. Tussendoor blijven de kaarten verborgen.', fr: 'Vous vous passez ce téléphone. Entre les tours, les cartes restent cachées.', de: 'Ihr reicht dieses Handy herum. Dazwischen bleiben die Karten verdeckt.' },
  start: { en: 'Start', nl: 'Beginnen', fr: 'Commencer', de: 'Beginnen' },
  easyInfo: { en: 'Plays the first card that comes to mind', nl: 'Speelt de eerste kaart die hem invalt', fr: 'Joue la première carte qui lui vient', de: 'Spielt die erstbeste Karte' },
  mediumInfo: { en: 'Looks well at its own cards', nl: 'Kijkt goed naar de eigen kaarten', fr: 'Regarde bien ses propres cartes', de: 'Achtet gut auf die eigenen Karten' },
  hardInfo: { en: 'Also thinks about what the others may hold', nl: 'Denkt ook na over wat de anderen kunnen hebben', fr: 'Réfléchit aussi au jeu des autres', de: 'Überlegt auch, was die anderen haben könnten' },
  fairPlay: { en: 'The computer never looks at your cards.', nl: 'De computer kijkt nooit in jouw kaarten.', fr: 'L’ordinateur ne regarde jamais vos cartes.', de: 'Der Computer schaut nie in deine Karten.' },

  // While you play
  table: { en: 'Table', nl: 'Tafel', fr: 'Table', de: 'Tisch' },
  scoreOf: { en: '{name}: {n} / {goal}', nl: '{name}: {n} / {goal}', fr: '{name} : {n} / {goal}', de: '{name}: {n} / {goal}' },
  hisTurn: { en: '{name} is playing', nl: '{name} is aan de beurt', fr: 'C’est à {name}', de: '{name} ist dran' },
  doIt: { en: 'Do it', nl: 'Doe maar', fr: 'Jouer', de: 'Mach es' },

  // The end of a round and of the game
  youWinRound: { en: 'You win this round!', nl: 'Jij wint deze ronde!', fr: 'Vous gagnez cette manche !', de: 'Du gewinnst diese Runde!' },
  someoneWinsRound: { en: '{name} wins this round', nl: '{name} wint deze ronde', fr: '{name} gagne cette manche', de: '{name} gewinnt diese Runde' },
  nobodyWinsRound: { en: 'Nobody wins this round', nl: 'Niemand wint deze ronde', fr: 'Personne ne gagne cette manche', de: 'Niemand gewinnt diese Runde' },
  youWinGame: { en: 'You won!', nl: 'Gewonnen!', fr: 'Gagné !', de: 'Gewonnen!' },
  someoneWinsGame: { en: '{name} won', nl: '{name} heeft gewonnen', fr: '{name} a gagné', de: '{name} hat gewonnen' },
  nextRound: { en: 'Next round', nl: 'Volgende ronde', fr: 'Manche suivante', de: 'Nächste Runde' },
  goOn: { en: 'Go on', nl: 'Verder', fr: 'Continuer', de: 'Weiter' },
  lookAtTable: { en: 'Look at the table', nl: 'Bekijk de tafel', fr: 'Voir la table', de: 'Tisch ansehen' },
  newCardsTomorrow: { en: 'New cards are ready tomorrow.', nl: 'Morgen liggen er nieuwe kaarten klaar.', fr: 'De nouvelles cartes vous attendent demain.', de: 'Morgen liegen neue Karten bereit.' },
  dailyWon: { en: 'Won, next one tomorrow', nl: 'Gewonnen, morgen een nieuw', fr: 'Gagné, la suite demain', de: 'Gewonnen, morgen gibt es ein neues' },
  dailyLost: { en: 'Lost, next one tomorrow', nl: 'Verloren, morgen een nieuw', fr: 'Perdu, la suite demain', de: 'Verloren, morgen gibt es ein neues' },

  // Options
  fourColours: { en: 'A colour for every suit', nl: 'Elke soort een eigen kleur', fr: 'Une couleur par enseigne', de: 'Jede Kartenfarbe in eigener Farbe' },
  fourColoursInfo: { en: 'Clubs green, diamonds blue', nl: 'Klaveren groen, ruiten blauw', fr: 'Trèfle vert, carreau bleu', de: 'Kreuz grün, Karo blau' },
  showFits: { en: 'Show which cards you can play', nl: 'Toon welke kaarten je kunt spelen', fr: 'Montrer les cartes jouables', de: 'Zeigen, welche Karten passen' },
  showFitsInfo: { en: 'The other cards become darker', nl: 'De andere kaarten worden donkerder', fr: 'Les autres cartes s’assombrissent', de: 'Die anderen Karten werden dunkler' },
  fast: { en: 'Quick computer players', nl: 'Snelle computerspelers', fr: 'Ordinateurs rapides', de: 'Schnelle Computerspieler' },
  fastInfo: { en: 'They wait less long between their moves', nl: 'Ze wachten minder lang tussen hun beurten', fr: 'Ils attendent moins entre leurs coups', de: 'Sie warten weniger lange zwischen ihren Zügen' }
});
