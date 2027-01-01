/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  online-group-texts.js: the words for playing online with three or more people, see online-group.js.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/check-texts.js --copy". Load it after online-texts.js: a few words here take the place of those.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

Object.assign(TEXTS, {
  // Instead of the words for one friend
  online: { en: 'Friends online', nl: 'Vrienden online', fr: 'Amis en ligne', de: 'Freunde online' },
  onlineFriends: { en: ['Play with {n} friend or group', 'Play with {n} friends and groups'], nl: ['Speel met {n} vriend of groep', 'Speel met {n} vrienden en groepen'], fr: ['Jouer avec {n} ami ou groupe', 'Jouer avec {n} amis et groupes'], de: ['Spiel mit {n} Freund oder Gruppe', 'Spiel mit {n} Freunden und Gruppen'] },
  onlineInvite: { en: 'Invite friends', nl: 'Nodig vrienden uit', fr: 'Inviter des amis', de: 'Freunde einladen' },

  // The pop-up for a new game
  groupPeople: { en: 'People, each on their own phone', nl: 'Mensen, elk op hun eigen toestel', fr: 'Personnes, chacune sur son appareil', de: 'Personen, jede am eigenen Gerät' },
  groupLevel: { en: 'Computer players', nl: 'Computerspelers', fr: 'Joueurs ordinateur', de: 'Computerspieler' },
  groupPartner: { en: 'Your partner', nl: 'Jouw partner', fr: 'Votre partenaire', de: 'Dein Partner' },
  groupMyName: { en: 'Your name for the others', nl: 'Jouw naam voor de anderen', fr: 'Votre nom pour les autres', de: 'Dein Name für die anderen' },
  groupMyNameAbout: {
    en: 'A nickname is fine, or leave it empty. Everybody in this group sees it. It is on our server until a year after the last move.',
    nl: 'Een bijnaam mag, of laat het leeg. Iedereen in deze groep ziet hem. Hij staat op onze server tot een jaar na de laatste zet.',
    fr: 'Un surnom suffit, ou laissez vide. Tout le groupe le voit. Il reste sur notre serveur jusqu’à un an après le dernier coup.',
    de: 'Ein Spitzname reicht, oder lass es leer. Alle in dieser Gruppe sehen ihn. Er steht bis ein Jahr nach dem letzten Zug auf unserem Server.'
  },
  groupOf: { en: 'Group of {n}', nl: 'Groep van {n}', fr: 'Groupe de {n}', de: 'Gruppe mit {n}' },
  groupPlayers: { en: '{n} players', nl: '{n} spelers', fr: '{n} joueurs', de: '{n} Spieler' },
  groupComputerLevel: { en: 'computer: {level}', nl: 'computer: {level}', fr: 'ordinateur : {level}', de: 'Computer: {level}' },

  // Inviting
  groupInviteTitle: { en: 'Invite your friends', nl: 'Nodig je vrienden uit', fr: 'Invitez vos amis', de: 'Lade deine Freunde ein' },
  groupInviteAbout: {
    en: 'Send this link to everybody who plays along, for example in a group chat. It is the same link for all, and you need it only once. If somebody does not come, the computer can take that seat.',
    nl: 'Stuur deze link naar iedereen die meespeelt, bijvoorbeeld in een groepschat. Het is voor iedereen dezelfde link, en je hebt hem maar één keer nodig. Komt er iemand niet, dan kan de computer die plaats innemen.',
    fr: 'Envoyez ce lien à tous ceux qui jouent, par exemple dans un groupe de discussion. C’est le même lien pour tous, et il ne sert qu’une fois. Si quelqu’un ne vient pas, l’ordinateur peut prendre sa place.',
    de: 'Schicke diesen Link an alle, die mitspielen, zum Beispiel in einen Gruppenchat. Es ist für alle derselbe Link, und du brauchst ihn nur einmal. Wenn jemand nicht kommt, kann der Computer den Platz übernehmen.'
  },
  groupInviteText: { en: 'Play {game} with us:', nl: 'Speel {game} met ons mee:', fr: 'Jouez à {game} avec nous :', de: 'Spiel {game} mit uns:' },
  groupAlready: { en: 'Already here: {names}', nl: 'Al binnen: {names}', fr: 'Déjà là : {names}', de: 'Schon da: {names}' },

  // The waiting room
  groupWaiting: { en: '{n} of {all} players are here', nl: '{n} van {all} spelers zijn er', fr: '{n} joueurs sur {all} sont là', de: '{n} von {all} Spielern sind da' },
  groupFree: { en: 'Free seat', nl: 'Vrije plaats', fr: 'Place libre', de: 'Freier Platz' },
  groupStart: { en: 'Start, with the computer on the free seats', nl: 'Begin, met de computer op de vrije plaatsen', fr: 'Commencer, l’ordinateur prend les places libres', de: 'Starten, der Computer nimmt die freien Plätze' },
  groupStartWait: { en: 'The game starts when everybody is here, or when {name} starts it.', nl: 'Het spel begint als iedereen er is, of als {name} het start.', fr: 'La partie commence quand tout le monde est là, ou quand {name} la lance.', de: 'Das Spiel beginnt, wenn alle da sind oder wenn {name} es startet.' },
  groupStartLate: { en: 'Whoever opens the link later takes over from the computer.', nl: 'Wie de link later opent, neemt het over van de computer.', fr: 'Qui ouvre le lien plus tard remplace l’ordinateur.', de: 'Wer den Link später öffnet, löst den Computer ab.' },
  groupTeams: { en: '{one} against {two}', nl: '{one} tegen {two}', fr: '{one} contre {two}', de: '{one} gegen {two}' },
  groupOtherTeams: { en: 'Other teams', nl: 'Andere teams', fr: 'Autres équipes', de: 'Andere Teams' },

  // Next to the names
  groupComputer: { en: 'computer', nl: 'computer', fr: 'ordinateur', de: 'Computer' },
  groupAwayUntil: { en: 'back {date}', nl: 'terug {date}', fr: 'retour {date}', de: 'zurück {date}' },

  // Somebody who no longer plays
  groupSilent: { en: '{name} has not played for a day.', nl: '{name} heeft al een dag niet gespeeld.', fr: '{name} n’a pas joué depuis un jour.', de: '{name} hat seit einem Tag nicht gespielt.' },
  groupVoteStart: { en: 'Vote: the computer takes over', nl: 'Stem: de computer neemt over', fr: 'Voter : l’ordinateur prend la place', de: 'Abstimmen: Computer übernimmt' },
  groupVoteAbout: { en: 'Does the computer take over from {name}? {yes} yes, {no} no. The vote ends {when}, unless {name} plays before that.', nl: 'Neemt de computer het over van {name}? {yes} ja, {no} nee. De stemming eindigt {when}, tenzij {name} voor die tijd speelt.', fr: 'L’ordinateur remplace-t-il {name} ? {yes} oui, {no} non. Le vote se termine {when}, sauf si {name} joue avant.', de: 'Übernimmt der Computer für {name}? {yes} ja, {no} nein. Die Abstimmung endet {when}, außer {name} spielt vorher.' },
  groupYes: { en: 'Yes, computer', nl: 'Ja, computer', fr: 'Oui, l’ordinateur', de: 'Ja, Computer' },
  groupNo: { en: 'No, wait', nl: 'Nee, wachten', fr: 'Non, attendre', de: 'Nein, warten' },
  groupVoteYou: { en: 'The others are voting if the computer takes over from you. Play before {when}, and the vote stops.', nl: 'De anderen stemmen of de computer het van je overneemt. Speel voor {when}, dan stopt de stemming.', fr: 'Les autres votent pour vous remplacer par l’ordinateur. Jouez avant {when} et le vote s’arrête.', de: 'Die anderen stimmen ab, ob der Computer für dich übernimmt. Spiel vor {when}, dann endet die Abstimmung.' },
  groupOut: { en: 'The computer plays for you now, because the others voted for that.', nl: 'De computer speelt nu voor jou, want daar stemden de anderen voor.', fr: 'L’ordinateur joue pour vous : les autres ont voté pour.', de: 'Der Computer spielt jetzt für dich, denn dafür haben die anderen gestimmt.' },
  groupOutForGood: { en: 'The computer finishes this game for you. You can take part again in the next one.', nl: 'De computer maakt dit spel voor je af. In het volgende doe je weer mee.', fr: 'L’ordinateur finit cette partie pour vous. Vous rejouez à la suivante.', de: 'Der Computer spielt dieses Spiel für dich zu Ende. Beim nächsten bist du wieder dabei.' },
  groupBack: { en: 'Take my seat back', nl: 'Ik speel weer zelf', fr: 'Reprendre ma place', de: 'Ich spiele wieder selbst' },
  groupLeft: { en: 'You gave up. The computer plays on for you.', nl: 'Jij gaf op. De computer speelt voor je verder.', fr: 'Vous avez abandonné. L’ordinateur continue pour vous.', de: 'Du hast aufgegeben. Der Computer spielt für dich weiter.' },
  groupGiveUpSure: { en: 'Tap again: the computer plays on for you', nl: 'Tik nog eens: de computer speelt voor je verder', fr: 'Touchez encore : l’ordinateur continue pour vous', de: 'Noch einmal tippen: Der Computer spielt für dich weiter' },

  // Being away
  groupAway: { en: 'I will be away', nl: 'Ik ben even weg', fr: 'Je serai absent', de: 'Ich bin eine Weile weg' },
  groupAwayAbout: { en: 'The game waits for you, and nobody can vote about you in that time. You can do this once in a game.', nl: 'Het spel wacht op je, en in die tijd kan niemand over je stemmen. Je kunt dit één keer per spel doen.', fr: 'La partie vous attend et personne ne peut voter à votre sujet pendant ce temps. Possible une fois par partie.', de: 'Das Spiel wartet auf dich, und in der Zeit kann niemand über dich abstimmen. Das geht einmal pro Spiel.' },
  groupDays: { en: ['{n} day', '{n} days'], nl: ['{n} dag', '{n} dagen'], fr: ['{n} jour', '{n} jours'], de: ['{n} Tag', '{n} Tage'] },

  // Results
  groupNobody: { en: 'Nobody is playing any more.', nl: 'Niemand speelt nog mee.', fr: 'Plus personne ne joue.', de: 'Niemand spielt mehr mit.' },
  groupCount: { en: ['{n} game, you won {won}', '{n} games, you won {won}'], nl: ['{n} spel, jij won er {won}', '{n} spellen, jij won er {won}'], fr: ['{n} partie, dont {won} gagnée par vous', '{n} parties, dont {won} gagnées par vous'], de: ['{n} Spiel, du hast {won} gewonnen', '{n} Spiele, du hast {won} gewonnen'] },
  groupWon: { en: 'Won', nl: 'Gewonnen', fr: 'Gagné', de: 'Gewonnen' },
  groupPlayed: { en: 'Played', nl: 'Gespeeld', fr: 'Joué', de: 'Gespielt' },
  groupUnfinished: { en: 'Not finished', nl: 'Niet af', fr: 'Pas fini', de: 'Nicht beendet' },
  groupStanding: { en: 'Games won: {list}', nl: 'Gewonnen spellen: {list}', fr: 'Parties gagnées : {list}', de: 'Gewonnene Spiele: {list}' },
  groupYouTogether: { en: 'You won, with {name}', nl: 'Jij won, met {name}', fr: 'Vous avez gagné, avec {name}', de: 'Du hast gewonnen, mit {name}' },
  groupComputerWon: { en: 'The computer won', nl: 'De computer won', fr: 'L’ordinateur a gagné', de: 'Der Computer hat gewonnen' },
  groupResultsAbout: {
    en: 'Whoever won most is on top. In teams, both partners win. A game that the computer finished for you after a vote does not count. The results stay on this device.',
    nl: 'Wie het meest won, staat bovenaan. In teams winnen beide partners. Een spel dat de computer na een stemming voor je afmaakte, telt niet mee. De resultaten blijven op dit toestel.',
    fr: 'Le meilleur est en haut. En équipe, les deux partenaires gagnent. Une partie finie par l’ordinateur après un vote ne compte pas. Les résultats restent sur cet appareil.',
    de: 'Wer am meisten gewonnen hat, steht oben. Im Team gewinnen beide Partner. Ein Spiel, das der Computer nach einer Abstimmung für dich beendet hat, zählt nicht. Die Ergebnisse bleiben auf diesem Gerät.'
  },
  groupRemoveSure: { en: 'Tap again: all games and results with this group go away', nl: 'Tik nog eens: alle spellen en resultaten met deze groep gaan weg', fr: 'Touchez encore : toutes les parties et tous les résultats avec ce groupe disparaissent', de: 'Noch einmal tippen: Alle Spiele und Ergebnisse mit dieser Gruppe verschwinden' },

  // Notifications
  groupPushTurn: { en: 'It is your turn', nl: 'Jij bent aan de beurt', fr: 'À vous de jouer', de: 'Du bist dran' },
  groupPushAgain: { en: 'A new game has started', nl: 'Er is een nieuw spel begonnen', fr: 'Une nouvelle partie a commencé', de: 'Ein neues Spiel hat begonnen' },
  groupPushJoined: { en: 'Somebody opened your invitation', nl: 'Iemand heeft je uitnodiging geopend', fr: 'Quelqu’un a ouvert votre invitation', de: 'Jemand hat deine Einladung geöffnet' },
  groupPushVote: { en: 'The others are waiting for you. Play within a day, or the computer may take over.', nl: 'De anderen wachten op je. Speel binnen een dag, of misschien neemt de computer het over.', fr: 'Les autres vous attendent. Jouez dans les 24 heures, sinon l’ordinateur peut prendre votre place.', de: 'Die anderen warten auf dich. Spiel innerhalb eines Tages, sonst übernimmt vielleicht der Computer.' },
  groupPushPoll: { en: 'Somebody has not played for a day. Vote: does the computer take over?', nl: 'Iemand speelde al een dag niet. Stem mee: neemt de computer het over?', fr: 'Quelqu’un n’a pas joué depuis un jour. Votez : l’ordinateur prend-il sa place ?', de: 'Jemand hat seit einem Tag nicht gespielt. Stimm ab: Übernimmt der Computer?' },

  // For the options, instead of the promise for two
  groupPromise: {
    en: 'Free and open source (GPL-3.0). No ads, no purchases, no tracking. An online game passes through our server at Cloudflare: the moves, and in a group the name that you typed. With notifications on, also the address that your browser makes for them. It is deleted there a year after the last move.',
    nl: 'Gratis en open source (GPL-3.0). Geen reclame, geen aankopen, geen tracking. Een online spel loopt via onze server bij Cloudflare: de zetten, en in een groep de naam die je intypte. Met meldingen aan ook het adres dat je browser daarvoor maakt. Een jaar na de laatste zet wordt alles daar gewist.',
    fr: 'Gratuit et open source (GPL-3.0). Sans publicité, sans achats, sans pistage. Une partie en ligne passe par notre serveur chez Cloudflare : les coups et, dans un groupe, le nom que vous avez tapé. Si les notifications sont activées, il y a aussi l’adresse que votre navigateur crée pour elles. Tout y est effacé un an après le dernier coup.',
    de: 'Kostenlos und Open Source (GPL-3.0). Keine Werbung, keine Käufe, kein Tracking. Ein Online-Spiel läuft über unseren Server bei Cloudflare: die Züge und in einer Gruppe der Name, den du eingetippt hast. Sind Mitteilungen an, auch die Adresse, die dein Browser dafür anlegt. Ein Jahr nach dem letzten Zug wird dort alles gelöscht.'
  }
});
