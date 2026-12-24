/*
  1560 Games Spades, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only Spades uses, in four languages. The words of all trick-taking games are in
  tricks-texts.js, those of all games with other players in card-table-texts.js, the names of the cards in
  card-texts.js, and words such as Undo in language.js. {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Spades', nl: 'Spades', fr: 'Spades', de: 'Spades' },
  classicAbout: {
    en: 'With a partner: bid your tricks, spades are trumps',
    nl: 'Met een partner: voorspel je slagen, schoppen is troef',
    fr: 'À deux contre deux : annoncez vos plis, pique est atout',
    de: 'Mit Partner: Sag deine Stiche an, Pik ist Trumpf'
  },

  // The variants. A name has the same key as in VARIANTS in rules.js.
  solo: { en: 'No partners', nl: 'Ieder voor zich', fr: 'Chacun pour soi', de: 'Jeder für sich' },
  soloAbout: { en: 'Four players, everybody for themselves', nl: 'Vier spelers zonder partners', fr: 'Quatre joueurs sans partenaire', de: 'Vier Spieler ohne Partner' },
  three: { en: 'Three players', nl: 'Drie spelers', fr: 'Trois joueurs', de: 'Drei Spieler' },
  threeAbout: { en: '17 cards each, without partners', nl: 'Elk 17 kaarten, zonder partners', fr: '17 cartes chacun, sans partenaire', de: 'Je 17 Karten, ohne Partner' },
  suicide: { en: 'One bids nil', nl: 'Eén biedt nil', fr: 'Un nil par équipe', de: 'Einer sagt Nil' },
  suicideAbout: { en: 'One of each pair must win no tricks at all', nl: 'Eén van elk paar mag geen enkele slag winnen', fr: 'Dans chaque équipe, l’un ne doit gagner aucun pli', de: 'In jedem Paar darf einer keinen Stich gewinnen' },
  whiz: { en: 'Whiz', nl: 'Whiz', fr: 'Whiz', de: 'Whiz' },
  whizAbout: { en: 'Bid the number of your spades, or nil', nl: 'Bied het aantal schoppen in je hand, of nil', fr: 'Annoncez le nombre de vos piques, ou nil', de: 'Sag die Zahl deiner Pikkarten an, oder Nil' },
  mirror: { en: 'Mirror', nl: 'Spiegel', fr: 'Miroir', de: 'Spiegel' },
  mirrorAbout: { en: 'Your bid is the number of your spades', nl: 'Je bod is het aantal schoppen in je hand', fr: 'Votre annonce est le nombre de vos piques', de: 'Deine Ansage ist die Zahl deiner Pikkarten' },

  // On the table
  nil: { en: 'nil', nl: 'nil', fr: 'nil', de: 'Nil' },
  wonOfBid: { en: '{won} of {bid}', nl: '{won} van {bid}', fr: '{won} sur {bid}', de: '{won} von {bid}' },
  yourBid: { en: 'You: {text}', nl: 'Jij: {text}', fr: 'Vous : {text}', de: 'Du: {text}' },
  bags: { en: ['{n} bag', '{n} bags'], nl: ['{n} te veel', '{n} te veel'], fr: ['{n} en trop', '{n} en trop'], de: ['{n} zu viel', '{n} zu viel'] },
  askBid: { en: 'How many tricks will you win?', nl: 'Hoeveel slagen ga je winnen?', fr: 'Combien de plis gagnerez-vous ?', de: 'Wie viele Stiche gewinnst du?' },
  askSuicide: { en: 'Bid nil, or at least 4.', nl: 'Bied nil, of minstens 4.', fr: 'Annoncez nil, ou au moins 4.', de: 'Sag Nil an, oder mindestens 4.' },
  askHigh: {
    en: 'Your partner bids nil, so you bid at least 4.',
    nl: 'Je partner biedt nil, dus jij biedt minstens 4.',
    fr: 'Votre partenaire annonce nil : annoncez au moins 4.',
    de: 'Dein Partner sagt Nil an, also sagst du mindestens 4 an.'
  },
  askNil: {
    en: 'Your partner did not bid nil, so you must.',
    nl: 'Je partner bood geen nil, dus jij moet het doen.',
    fr: 'Votre partenaire n’a pas annoncé nil : c’est à vous.',
    de: 'Dein Partner hat nicht Nil angesagt, also musst du es tun.'
  },
  askWhiz: { en: 'Bid the number of your spades, or nil.', nl: 'Bied het aantal schoppen in je hand, of nil.', fr: 'Annoncez le nombre de vos piques, ou nil.', de: 'Sag die Zahl deiner Pikkarten an, oder Nil.' },
  askMirror: { en: 'You bid the number of your spades.', nl: 'Je biedt het aantal schoppen in je hand.', fr: 'Vous annoncez le nombre de vos piques.', de: 'Du sagst die Zahl deiner Pikkarten an.' },
  bidsNil: { en: '{name} bids nil.', nl: '{name} biedt nil.', fr: '{name} annonce nil.', de: '{name} sagt Nil an.' },
  bidsTricks: { en: '{name} bids {n}.', nl: '{name} biedt {n}.', fr: '{name} annonce {n}.', de: '{name} sagt {n} an.' },
  notBroken: {
    en: 'You can start with spades once a spade has been played.',
    nl: 'Je mag pas met schoppen beginnen als er al schoppen gespeeld is.',
    fr: 'On peut entamer à pique dès qu’un pique a été joué.',
    de: 'Mit Pik darfst du erst beginnen, wenn schon Pik gespielt wurde.'
  },

  // The score sheet
  didMake: { en: '{name}: bid {bid}, won {won}. Made it!', nl: '{name}: {bid} geboden, {won} gewonnen. Gehaald!', fr: '{name} : {bid} annoncés, {won} gagnés. Réussi !', de: '{name}: {bid} angesagt, {won} gewonnen. Geschafft!' },
  didFail: { en: '{name}: bid {bid}, won {won}. Not enough.', nl: '{name}: {bid} geboden, {won} gewonnen. Te weinig.', fr: '{name} : {bid} annoncés, {won} gagnés. Pas assez.', de: '{name}: {bid} angesagt, {won} gewonnen. Zu wenig.' },
  newBags: { en: ['{n} trick too many.', '{n} tricks too many.'], nl: ['{n} slag te veel.', '{n} slagen te veel.'], fr: ['{n} pli en trop.', '{n} plis en trop.'], de: ['{n} Stich zu viel.', '{n} Stiche zu viel.'] },
  bagPenalty: { en: '{name}: ten tricks too many, 100 points off.', nl: '{name}: tien slagen te veel, 100 punten eraf.', fr: '{name} : dix plis en trop, 100 points de moins.', de: '{name}: zehn Stiche zu viel, 100 Punkte Abzug.' },
  nilWorked: { en: '{name}: nil worked, 100 points.', nl: '{name}: nil gelukt, 100 punten.', fr: '{name} : nil réussi, 100 points.', de: '{name}: Nil geschafft, 100 Punkte.' },
  nilFailed: { en: '{name}: nil failed, 100 points off.', nl: '{name}: nil mislukt, 100 punten eraf.', fr: '{name} : nil raté, 100 points de moins.', de: '{name}: Nil misslungen, 100 Punkte Abzug.' },
  statNils: { en: 'Nil worked', nl: 'Nil gelukt', fr: 'Nil réussis', de: 'Nil geschafft' },

  // The rules
  helpSpades: {
    en: 'Spades are always trumps: a spade beats every other suit.',
    nl: 'Schoppen is altijd troef: een schoppen wint van elke andere soort.',
    fr: 'Pique est toujours atout : un pique bat toutes les autres enseignes.',
    de: 'Pik ist immer Trumpf: Eine Pikkarte schlägt jede andere Farbe.'
  },
  helpBid: {
    en: 'Before each round everybody bids how many tricks they will win. Your bid and that of your partner across the table count together. If you make it, you get 10 points per trick you bid. If not, you lose as many.',
    nl: 'Voor elke ronde biedt iedereen hoeveel slagen hij gaat winnen. Jouw bod en dat van je partner aan de overkant tellen samen. Haal je het, dan krijg je 10 punten per geboden slag. Anders gaan er zoveel punten af.',
    fr: 'Avant chaque manche, chacun annonce combien de plis il gagnera. Votre annonce et celle de votre partenaire en face s’additionnent. Réussi : 10 points par pli annoncé. Raté : autant de points en moins.',
    de: 'Vor jeder Runde sagen alle an, wie viele Stiche sie gewinnen. Deine Ansage und die deines Partners gegenüber zählen zusammen. Geschafft: 10 Punkte pro angesagtem Stich. Sonst verliert ihr so viele.'
  },
  helpBidSolo: {
    en: 'Before each round everybody bids how many tricks they will win. If you make it, you get 10 points per trick you bid. If not, you lose as many.',
    nl: 'Voor elke ronde biedt iedereen hoeveel slagen hij gaat winnen. Haal je het, dan krijg je 10 punten per geboden slag. Anders gaan er zoveel punten af.',
    fr: 'Avant chaque manche, chacun annonce combien de plis il gagnera. Réussi : 10 points par pli annoncé. Raté : autant de points en moins.',
    de: 'Vor jeder Runde sagen alle an, wie viele Stiche sie gewinnen. Geschafft: 10 Punkte pro angesagtem Stich. Sonst verlierst du so viele.'
  },
  helpNil: {
    en: 'Nil means that you win no trick at all. That gives {n} points if it works, and costs {n} if it does not.',
    nl: 'Nil betekent dat je geen enkele slag wint. Dat geeft {n} punten als het lukt, en kost er {n} als het mislukt.',
    fr: 'Nil signifie que vous ne gagnez aucun pli : {n} points si c’est réussi, {n} de moins sinon.',
    de: 'Nil heißt, dass du keinen einzigen Stich gewinnst. Das bringt {n} Punkte, wenn es klappt, und kostet sonst {n}.'
  },
  helpBags: {
    en: 'A trick more than you bid is called a bag. It is worth 1 point, but every tenth one costs 100.',
    nl: 'Een slag meer dan je bood geeft 1 punt, maar elke tiende kost er 100.',
    fr: 'Un pli de plus que l’annonce vaut 1 point, mais chaque dixième en coûte 100.',
    de: 'Ein Stich mehr als angesagt bringt 1 Punkt, aber jeder zehnte kostet 100.'
  },
  helpBroken: {
    en: 'You may only start a trick with spades once a spade has been played, or if you have nothing else.',
    nl: 'Je mag pas met schoppen beginnen als er al schoppen gespeeld is, of als je niets anders hebt.',
    fr: 'On ne peut entamer à pique que si un pique a déjà été joué, ou si l’on n’a rien d’autre.',
    de: 'Mit Pik darfst du erst beginnen, wenn schon Pik gespielt wurde, oder wenn du nichts anderes hast.'
  },
  helpSuicide: {
    en: 'In this variant one of each pair bids nil, and the other bids at least 4.',
    nl: 'In deze variant biedt één van elk paar nil, en de ander minstens 4.',
    fr: 'Dans cette variante, l’un des partenaires annonce nil et l’autre au moins 4.',
    de: 'In dieser Variante sagt einer aus jedem Paar Nil an, und der andere mindestens 4.'
  },
  helpWhiz: {
    en: 'In this variant you bid exactly the number of spades in your hand, or nil.',
    nl: 'In deze variant bied je precies het aantal schoppen in je hand, of nil.',
    fr: 'Dans cette variante, vous annoncez exactement le nombre de vos piques, ou nil.',
    de: 'In dieser Variante sagst du genau die Zahl deiner Pikkarten an, oder Nil.'
  },
  helpMirror: {
    en: 'In this variant you bid exactly the number of spades in your hand. Without spades that is nil.',
    nl: 'In deze variant bied je precies het aantal schoppen in je hand. Zonder schoppen is dat nil.',
    fr: 'Dans cette variante, vous annoncez exactement le nombre de vos piques. Sans pique, c’est nil.',
    de: 'In dieser Variante sagst du genau die Zahl deiner Pikkarten an. Ohne Pik ist das Nil.'
  },
  helpEnd: {
    en: 'The game also ends when somebody drops to {n} points.',
    nl: 'Het spel stopt ook als iemand zakt tot {n} punten.',
    fr: 'La partie s’arrête aussi si quelqu’un descend à {n} points.',
    de: 'Das Spiel endet auch, wenn jemand auf {n} Punkte fällt.'
  }
};
