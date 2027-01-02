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

  onlineFriends: { en: ['Play with {n} friend', 'Play with {n} friends'], nl: ['Speel met {n} vriend', 'Speel met {n} vrienden'], fr: ['Jouer avec {n} ami', 'Jouer avec {n} amis'], de: ['Spiel mit {n} Freund', 'Spiel mit {n} Freunden'] },

  // Your friends, with the game that you play together
  onlineList: { en: 'Your friends online', nl: 'Je vrienden online', fr: 'Vos amis en ligne', de: 'Deine Freunde online' },
  onlineRemove: { en: 'Remove {name}', nl: '{name} weghalen', fr: 'Retirer {name}', de: '{name} entfernen' },
  onlineRemoveSure: { en: 'Tap again: all games and results with this friend go away', nl: 'Tik nog eens: alle spellen en resultaten met deze vriend gaan weg', fr: 'Touchez encore : toutes les parties et tous les résultats avec cet ami disparaissent', de: 'Noch einmal tippen: Alle Spiele und Ergebnisse mit diesem Freund verschwinden' },
  onlineOpen: { en: 'Play with {name}', nl: 'Speel met {name}', fr: 'Jouer avec {name}', de: 'Mit {name} spielen' },
  onlineInvite: { en: 'Invite a friend', nl: 'Nodig een vriend uit', fr: 'Inviter un ami', de: 'Freund einladen' },
  onlineNotYet: { en: 'You have not played this game together yet', nl: 'Dit spel speelden jullie nog niet samen', fr: 'Vous n’avez pas encore joué à ce jeu ensemble', de: 'Dieses Spiel habt ihr noch nicht zusammen gespielt' },
  onlineClose: { en: 'Close', nl: 'Sluiten', fr: 'Fermer', de: 'Schließen' },
  onlineMaking: { en: 'Connecting', nl: 'Verbinding maken', fr: 'Connexion en cours', de: 'Verbindung wird hergestellt' },

  // Inviting
  onlineInviteTitle: { en: 'Invite your friend', nl: 'Nodig je vriend uit', fr: 'Invitez votre ami', de: 'Lade deinen Freund ein' },
  onlineInviteAbout: {
    en: 'Send this link to one friend. Whoever opens it first plays against you. You need it only once: after this game you can start the next one right here. And you don’t have to wait, you can both play whenever it suits you.',
    nl: 'Stuur deze link naar één vriend. Wie hem als eerste opent, speelt tegen jou. Je hebt hem maar één keer nodig: na dit spel begin je hier gewoon aan het volgende. En je hoeft niet te wachten, jullie spelen allebei wanneer het past.',
    fr: 'Envoyez ce lien à un seul ami. La première personne qui l’ouvre joue contre vous. Il ne sert qu’une fois : après cette partie, vous commencez la suivante ici même. Et inutile d’attendre, chacun joue quand il veut.',
    de: 'Schicke diesen Link an einen Freund. Wer ihn zuerst öffnet, spielt gegen dich. Du brauchst ihn nur einmal: Nach diesem Spiel beginnst du das nächste gleich hier. Und du musst nicht warten, ihr spielt beide, wann es euch passt.'
  },
  onlineInviteText: { en: 'Play {game} against me:', nl: 'Speel {game} tegen mij:', fr: 'Jouez à {game} contre moi :', de: 'Spiel {game} gegen mich:' },
  onlineSend: { en: 'Send the link', nl: 'Stuur de link', fr: 'Envoyer le lien', de: 'Link senden' },
  onlineCopied: { en: 'Copied, paste it anywhere', nl: 'Gekopieerd, plak het waar je wilt', fr: 'Copié, à coller où vous voulez', de: 'Kopiert, füge es ein, wo du willst' },
  onlineInvited: { en: 'A friend invites you', nl: 'Een vriend nodigt je uit', fr: 'Un ami vous invite', de: 'Ein Freund lädt dich ein' },
  onlineAccept: { en: 'Play', nl: 'Spelen', fr: 'Jouer', de: 'Spielen' },
  onlineTryAgain: { en: 'Try again', nl: 'Probeer opnieuw', fr: 'Réessayer', de: 'Noch einmal versuchen' },

  // During the game
  onlineFriend: { en: 'Friend', nl: 'Vriend', fr: 'Ami', de: 'Freund' },
  onlineNow: { en: 'online now', nl: 'nu online', fr: 'en ligne', de: 'jetzt online' },
  onlineHere: { en: '{name}, online now', nl: '{name}, nu online', fr: '{name}, en ligne', de: '{name}, jetzt online' },
  onlineFriendName: { en: 'Your friend’s name', nl: 'Naam van je vriend', fr: 'Nom de votre ami', de: 'Name deines Freundes' },
  onlineFriendNameAbout: { en: 'Only for you, the names stay on this device', nl: 'Alleen voor jou, de namen blijven op dit toestel', fr: 'Pour vous seul, les noms restent sur cet appareil', de: 'Nur für dich, die Namen bleiben auf diesem Gerät' },
  onlineTurnFriend: { en: '{name} is to move', nl: '{name} is aan zet', fr: 'À {name} de jouer', de: '{name} ist am Zug' },
  onlineWaiting: { en: 'Your friend has not opened the link yet', nl: 'Je vriend heeft de link nog niet geopend', fr: 'Votre ami n’a pas encore ouvert le lien', de: 'Dein Freund hat den Link noch nicht geöffnet' },
  onlineAgain: { en: '{name} started a new game', nl: '{name} begon een nieuw spel', fr: '{name} a commencé une nouvelle partie', de: '{name} hat ein neues Spiel begonnen' },
  onlineWins: { en: '{name} wins', nl: '{name} wint', fr: '{name} gagne', de: '{name} gewinnt' },

  onlineKind: { en: 'Way to play', nl: 'Speelwijze', fr: 'Façon de jouer', de: 'Spielart' },
  onlineYourTurn: { en: 'your turn', nl: 'jij bent aan de beurt', fr: 'à vous de jouer', de: 'du bist dran' },
  onlineYouStart: { en: 'You start', nl: 'Jij begint', fr: 'Vous commencez', de: 'Du beginnst' },
  onlineFriendStarts: { en: 'Your friend starts', nl: 'Je vriend begint', fr: 'Votre ami commence', de: 'Dein Freund beginnt' },
  onlineGiveUp: { en: 'Give up', nl: 'Opgeven', fr: 'Abandonner', de: 'Aufgeben' },
  onlineGiveUpSure: { en: 'Tap again to end the game', nl: 'Tik nog eens om te stoppen', fr: 'Touchez encore pour terminer', de: 'Zum Beenden noch einmal tippen' },
  onlineYouGaveUp: { en: 'You gave up', nl: 'Jij gaf op', fr: 'Vous avez abandonné', de: 'Du hast aufgegeben' },
  onlineFriendGaveUp: { en: 'The other side gave up', nl: 'De andere kant gaf op', fr: 'L’autre camp a abandonné', de: 'Die andere Seite hat aufgegeben' },

  // The results between the two of you. "Drawn" also counts for games where nobody wins.
  onlineScore: { en: 'Our score', nl: 'Onze stand', fr: 'Notre score', de: 'Unser Stand' },
  onlineTogether: { en: 'You and {name}', nl: 'Jij en {name}', fr: 'Vous et {name}', de: 'Du und {name}' },
  onlineCount: { en: '{won} won, {drawn} drawn, {lost} lost', nl: '{won} gewonnen, {drawn} gelijk, {lost} verloren', fr: '{won} gagnées, {drawn} nulles, {lost} perdues', de: '{won} gewonnen, {drawn} unentschieden, {lost} verloren' },
  onlineAgainst: { en: 'You against {name}: {score}', nl: 'Jij tegen {name}: {score}', fr: 'Vous contre {name} : {score}', de: 'Du gegen {name}: {score}' },
  onlineAllGames: { en: 'In all games together: {score}', nl: 'In alle spellen samen: {score}', fr: 'Tous les jeux ensemble : {score}', de: 'In allen Spielen zusammen: {score}' },
  onlineYouWon: { en: 'You won', nl: 'Jij won', fr: 'Vous avez gagné', de: 'Du hast gewonnen' },
  onlineFriendWon: { en: '{name} won', nl: '{name} won', fr: '{name} a gagné', de: '{name} hat gewonnen' },
  onlineDrawn: { en: 'Drawn', nl: 'Gelijk', fr: 'Nulle', de: 'Unentschieden' },
  onlinePlayed: { en: 'Games', nl: 'Gespeeld', fr: 'Parties', de: 'Gespielt' },
  onlineStreak: { en: 'Your wins in a row now', nl: 'Jouw winst op rij nu', fr: 'Vos victoires de suite', de: 'Deine Siege in Folge' },
  onlineBestStreak: { en: 'Your most in a row', nl: 'Jouw langste reeks', fr: 'Votre meilleure série', de: 'Deine längste Serie' },
  onlineLast: { en: 'Last games', nl: 'Laatste spellen', fr: 'Dernières parties', de: 'Letzte Spiele' },
  onlineResultsAbout: { en: 'Every finished game that you two played here counts. The results stay on this device.', nl: 'Elk afgemaakt spel dat jullie hier speelden, telt mee. De resultaten blijven op dit toestel.', fr: 'Chaque partie que vous avez terminée ici compte. Les résultats restent sur cet appareil.', de: 'Jedes Spiel, das ihr hier beendet habt, zählt. Die Ergebnisse bleiben auf diesem Gerät.' },

  // Names
  onlineNames: { en: 'Names', nl: 'Namen', fr: 'Noms', de: 'Namen' },
  onlineRename: { en: 'Rename {name}', nl: '{name} een andere naam geven', fr: 'Renommer {name}', de: '{name} umbenennen' },
  onlineGameName: { en: 'Another title above your games', nl: 'Een andere titel boven jullie spellen', fr: 'Un autre titre pour vos parties', de: 'Ein anderer Titel über euren Spielen' },
  onlineSave: { en: 'Save', nl: 'Bewaren', fr: 'Enregistrer', de: 'Speichern' },

  // Notifications. The ones with {name} are the notification itself.
  pushMe: { en: 'Notify me', nl: 'Meldingen aan', fr: 'M’avertir', de: 'Mitteilungen an' },
  pushOption: { en: 'Notifications', nl: 'Meldingen', fr: 'Notifications', de: 'Mitteilungen' },
  pushOptionAbout: { en: 'When your friend has moved and you are not in the game', nl: 'Als je vriend een zet deed en jij niet in het spel zit', fr: 'Quand votre ami a joué et que vous n’êtes pas dans la partie', de: 'Wenn dein Freund gezogen hat und du nicht im Spiel bist' },
  pushIPhone: {
    en: 'On an iPhone or iPad, notifications only work when this game is on your home screen. Your games in the browser do not move along.',
    nl: 'Op een iPhone of iPad werken meldingen alleen als dit spel op je beginscherm staat. Je spellen in de browser gaan niet mee.',
    fr: 'Sur un iPhone ou un iPad, les notifications ne marchent que si ce jeu est sur votre écran d’accueil. Vos parties du navigateur ne suivent pas.',
    de: 'Auf einem iPhone oder iPad funktionieren Mitteilungen nur, wenn dieses Spiel auf deinem Home-Bildschirm ist. Deine Spiele im Browser ziehen nicht mit um.'
  },
  pushIsOn: { en: 'Notifications are on', nl: 'Meldingen staan aan', fr: 'Les notifications sont activées', de: 'Mitteilungen sind an' },
  pushRefused: { en: 'Your browser does not allow notifications. You can change that in its settings for this website.', nl: 'Je browser laat geen meldingen toe. Dat kun je veranderen in zijn instellingen voor deze website.', fr: 'Votre navigateur n’autorise pas les notifications. Vous pouvez le changer dans ses réglages pour ce site.', de: 'Dein Browser erlaubt keine Mitteilungen. Das kannst du in seinen Einstellungen für diese Website ändern.' },
  pushFailed: { en: 'That did not work. Check your internet, or try again later.', nl: 'Dat is niet gelukt. Kijk je internet na of probeer het later opnieuw.', fr: 'Cela n’a pas marché. Vérifiez votre connexion internet ou réessayez plus tard.', de: 'Das hat nicht geklappt. Prüfe deine Internetverbindung oder versuche es später noch einmal.' },
  pushTurn: { en: '{name} has moved. It is your turn.', nl: '{name} heeft gespeeld. Jij bent aan de beurt.', fr: '{name} a joué. À vous !', de: '{name} hat gezogen. Du bist dran.' },
  pushOffer: { en: '{name} offers a draw', nl: '{name} stelt remise voor', fr: '{name} propose la nulle', de: '{name} bietet Remis an' },
  pushOver: { en: 'The game is over', nl: 'Het spel is afgelopen', fr: 'La partie est terminée', de: 'Das Spiel ist zu Ende' },
  pushJoined: { en: '{name} opened your invitation', nl: '{name} heeft je uitnodiging geopend', fr: '{name} a ouvert votre invitation', de: '{name} hat deine Einladung geöffnet' },

  // Problems
  onlineLost: { en: 'No connection, trying again', nl: 'Geen verbinding, we proberen opnieuw', fr: 'Pas de connexion, nouvel essai', de: 'Keine Verbindung, neuer Versuch' },
  onlineUnsent: { en: 'No connection. Your move is sent later.', nl: 'Geen verbinding. Je zet wordt later verstuurd.', fr: 'Pas de connexion. Votre coup sera envoyé plus tard.', de: 'Keine Verbindung. Dein Zug wird später gesendet.' },
  onlineNoConnection: {
    en: 'There is no connection with the game server. Check your internet, or try again later.',
    nl: 'Er is geen verbinding met de spelserver. Kijk je internet na of probeer het later opnieuw.',
    fr: 'Pas de connexion avec le serveur de jeu. Vérifiez votre connexion internet ou réessayez plus tard.',
    de: 'Keine Verbindung zum Spielserver. Prüfe deine Internetverbindung oder versuche es später noch einmal.'
  },
  onlineBusy: { en: 'Too many games were started today. Try again tomorrow.', nl: 'Er zijn vandaag te veel spellen gestart. Probeer het morgen opnieuw.', fr: 'Trop de parties ont été lancées aujourd’hui. Réessayez demain.', de: 'Heute wurden zu viele Spiele gestartet. Versuche es morgen noch einmal.' },
  onlineFull: { en: 'Somebody else already opened this invitation. Ask your friend for a new link.', nl: 'Iemand anders heeft deze uitnodiging al geopend. Vraag je vriend om een nieuwe link.', fr: 'Quelqu’un a déjà ouvert cette invitation. Demandez un nouveau lien à votre ami.', de: 'Jemand anderes hat diese Einladung schon geöffnet. Bitte deinen Freund um einen neuen Link.' },
  onlineGone: { en: 'This invitation no longer exists on the server. Send a new one.', nl: 'Deze uitnodiging bestaat niet meer op de server. Stuur een nieuwe.', fr: 'Cette invitation n’existe plus sur le serveur. Envoyez-en une nouvelle.', de: 'Diese Einladung gibt es auf dem Server nicht mehr. Schicke eine neue.' },

  // For the options, instead of the usual promise
  onlinePromise: {
    en: 'Free and open source (GPL-3.0). No ads, no purchases, no tracking. An online game passes through our server at Cloudflare: only the moves, no names. With notifications on, also the address that your browser makes for them. It is deleted there a year after the last move.',
    nl: 'Gratis en open source (GPL-3.0). Geen reclame, geen aankopen, geen tracking. Een online spel loopt via onze server bij Cloudflare: alleen de zetten, geen namen. Met meldingen aan ook het adres dat je browser daarvoor maakt. Een jaar na de laatste zet wordt alles daar gewist.',
    fr: 'Gratuit et open source (GPL-3.0). Sans publicité, sans achats, sans pistage. Une partie en ligne passe par notre serveur chez Cloudflare : seulement les coups, sans noms. Si les notifications sont activées, il y a aussi l’adresse que votre navigateur crée pour elles. Tout y est effacé un an après le dernier coup.',
    de: 'Kostenlos und Open Source (GPL-3.0). Keine Werbung, keine Käufe, kein Tracking. Ein Online-Spiel läuft über unseren Server bei Cloudflare: nur die Züge, keine Namen. Sind Mitteilungen an, auch die Adresse, die dein Browser dafür anlegt. Ein Jahr nach dem letzten Zug wird dort alles gelöscht.'
  }
});
