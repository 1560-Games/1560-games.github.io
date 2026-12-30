/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-texts.js: the words for playing against a friend on another phone, see online.js.
  Load it after the game's own texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

Object.assign(TEXTS, {
  // The start screen
  online: { en: 'Friend online', nl: 'Vriend online', fr: 'Ami en ligne', de: 'Freund online' },
  onlineAbout: { en: 'Each on your own phone, with a link', nl: 'Elk op je eigen toestel, met een link', fr: 'Chacun sur son appareil, avec un lien', de: 'Jeder auf dem eigenen Gerät, per Link' },
  onlineGames: { en: ['{n} game going on', '{n} games going on'], nl: ['{n} spel bezig', '{n} spellen bezig'], fr: ['{n} partie en cours', '{n} parties en cours'], de: ['{n} laufendes Spiel', '{n} laufende Spiele'] },
  onlineYourTurns: { en: 'your turn in {n}', nl: 'jij bent aan de beurt in {n}', fr: 'à vous de jouer dans {n}', de: 'du bist dran in {n}' },

  // The list of games, and making a new one
  onlineList: { en: 'Your online games', nl: 'Je online spellen', fr: 'Vos parties en ligne', de: 'Deine Online-Spiele' },
  onlineRemove: { en: 'Remove', nl: 'Weghalen', fr: 'Retirer', de: 'Entfernen' },
  onlineMaking: { en: 'Connecting', nl: 'Verbinding maken', fr: 'Connexion en cours', de: 'Verbindung wird hergestellt' },

  // Inviting
  onlineInviteTitle: { en: 'Invite your friend', nl: 'Nodig je vriend uit', fr: 'Invitez votre ami', de: 'Lade deinen Freund ein' },
  onlineInviteAbout: {
    en: 'Send this link to one friend. Whoever opens it first plays against you. You don’t have to wait: you can both play whenever it suits you.',
    nl: 'Stuur deze link naar één vriend. Wie hem als eerste opent, speelt tegen jou. Je hoeft niet te wachten: jullie spelen allebei wanneer het past.',
    fr: 'Envoyez ce lien à un seul ami. La première personne qui l’ouvre joue contre vous. Inutile d’attendre : chacun joue quand il veut.',
    de: 'Schicke diesen Link an einen Freund. Wer ihn zuerst öffnet, spielt gegen dich. Du musst nicht warten: Ihr spielt beide, wann es euch passt.'
  },
  onlineInviteText: { en: 'Play {game} against me:', nl: 'Speel {game} tegen mij:', fr: 'Jouez à {game} contre moi :', de: 'Spiel {game} gegen mich:' },
  onlineSend: { en: 'Send the link', nl: 'Stuur de link', fr: 'Envoyer le lien', de: 'Link senden' },
  onlineCopied: { en: 'Copied, paste it anywhere', nl: 'Gekopieerd, plak het waar je wilt', fr: 'Copié, à coller où vous voulez', de: 'Kopiert, füge es ein, wo du willst' },
  onlineInvited: { en: 'A friend invites you', nl: 'Een vriend nodigt je uit', fr: 'Un ami vous invite', de: 'Ein Freund lädt dich ein' },
  onlineAccept: { en: 'Play', nl: 'Spelen', fr: 'Jouer', de: 'Spielen' },
  onlineTryAgain: { en: 'Try again', nl: 'Probeer opnieuw', fr: 'Réessayer', de: 'Noch einmal versuchen' },

  // During the game
  onlineFriend: { en: 'Friend', nl: 'Vriend', fr: 'Ami', de: 'Freund' },
  onlineHere: { en: '{name}, online now', nl: '{name}, nu online', fr: '{name}, en ligne', de: '{name}, jetzt online' },
  onlineFriendName: { en: 'Your friend’s name', nl: 'Naam van je vriend', fr: 'Nom de votre ami', de: 'Name deines Freundes' },
  onlineFriendNameAbout: { en: 'Only for you, it stays on this device', nl: 'Alleen voor jou, blijft op dit toestel', fr: 'Pour vous seul, reste sur cet appareil', de: 'Nur für dich, bleibt auf diesem Gerät' },
  onlineTurnFriend: { en: '{name} is to move', nl: '{name} is aan zet', fr: 'À {name} de jouer', de: '{name} ist am Zug' },
  onlineWaiting: { en: 'Your friend has not opened the link yet', nl: 'Je vriend heeft de link nog niet geopend', fr: 'Votre ami n’a pas encore ouvert le lien', de: 'Dein Freund hat den Link noch nicht geöffnet' },
  onlineAgain: { en: '{name} wants to play again', nl: '{name} wil nog een keer spelen', fr: '{name} veut rejouer', de: '{name} möchte noch einmal spielen' },
  onlineWins: { en: '{name} wins', nl: '{name} wint', fr: '{name} gagne', de: '{name} gewinnt' },

  // Problems
  onlineLost: { en: 'No connection, trying again', nl: 'Geen verbinding, we proberen opnieuw', fr: 'Pas de connexion, nouvel essai', de: 'Keine Verbindung, neuer Versuch' },
  onlineUnsent: { en: 'No connection. Your move is sent later.', nl: 'Geen verbinding. Je zet wordt later verstuurd.', fr: 'Pas de connexion. Votre coup sera envoyé plus tard.', de: 'Keine Verbindung. Dein Zug wird später gesendet.' },
  onlineNoConnection: {
    en: 'There is no connection with the game server. Check your internet, or try again later.',
    nl: 'Er is geen verbinding met de spelserver. Kijk je internet na of probeer het later opnieuw.',
    fr: 'Pas de connexion avec le serveur de jeu. Vérifiez votre internet ou réessayez plus tard.',
    de: 'Keine Verbindung zum Spielserver. Prüfe dein Internet oder versuche es später noch einmal.'
  },
  onlineBusy: { en: 'Too many games were started today. Try again tomorrow.', nl: 'Er zijn vandaag te veel spellen gestart. Probeer het morgen opnieuw.', fr: 'Trop de parties ont été lancées aujourd’hui. Réessayez demain.', de: 'Heute wurden zu viele Spiele gestartet. Versuche es morgen noch einmal.' },
  onlineFull: { en: 'Somebody else already opened this invitation. Ask your friend for a new link.', nl: 'Iemand anders heeft deze uitnodiging al geopend. Vraag je vriend om een nieuwe link.', fr: 'Quelqu’un a déjà ouvert cette invitation. Demandez un nouveau lien à votre ami.', de: 'Jemand anderes hat diese Einladung schon geöffnet. Bitte deinen Freund um einen neuen Link.' },
  onlineGone: { en: 'This game no longer exists on the server.', nl: 'Dit spel bestaat niet meer op de server.', fr: 'Cette partie n’existe plus sur le serveur.', de: 'Dieses Spiel gibt es auf dem Server nicht mehr.' },

  // For the options, instead of the usual promise
  onlinePromise: {
    en: 'Free and open source (GPL-3.0). No ads, no purchases, no tracking. An online game passes through our server at Cloudflare: only the moves, no names. It is deleted there two months after the last move.',
    nl: 'Gratis en open source (GPL-3.0). Geen reclame, geen aankopen, geen tracking. Een online spel loopt via onze server bij Cloudflare: alleen de zetten, geen namen. Twee maanden na de laatste zet wordt het daar gewist.',
    fr: 'Gratuit et open source (GPL-3.0). Sans publicité, sans achats, sans pistage. Une partie en ligne passe par notre serveur chez Cloudflare : seulement les coups, sans noms. Elle y est effacée deux mois après le dernier coup.',
    de: 'Kostenlos und Open Source (GPL-3.0). Keine Werbung, keine Käufe, kein Tracking. Ein Online-Spiel läuft über unseren Server bei Cloudflare: nur die Züge, keine Namen. Zwei Monate nach dem letzten Zug wird es dort gelöscht.'
  }
});
