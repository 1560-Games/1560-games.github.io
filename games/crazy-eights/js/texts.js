/*
  Crazy Eights, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only Crazy Eights uses, in four languages. How this works: ../shared/README.md.
  The names of the cards and the words around the table are in card-texts.js, card-table-texts.js and card-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Crazy Eights', nl: 'Gekke Achten', fr: 'Huit américain', de: 'Verrückte Achter' },

  // The ways to play
  classicAbout: { en: 'Get rid of your cards, eights fit on everything', nl: 'Speel je kaarten weg, achten passen overal op', fr: 'Débarrassez-vous de vos cartes, les huit vont partout', de: 'Werde deine Karten los, Achter passen immer' },
  actions: { en: 'Action cards', nl: 'Actiekaarten', fr: 'Cartes action', de: 'Aktionskarten' },
  actionsAbout: { en: 'Draw two, skip and turn around', nl: 'Twee pakken, overslaan en omkeren', fr: 'Piocher deux, passer et changer de sens', de: 'Zwei ziehen, aussetzen und umdrehen' },
  pesten: { en: 'Pesten', nl: 'Pesten', fr: 'Pesten', de: 'Pesten' },
  pestenAbout: { en: 'The Dutch game, with jokers and nasty cards', nl: 'Met jokers en pestkaarten', fr: 'Le jeu néerlandais, avec jokers et cartes pièges', de: 'Das niederländische Spiel, mit Jokern und fiesen Karten' },
  maumau: { en: 'Mau-Mau', nl: 'Mau-Mau', fr: 'Mau-Mau', de: 'Mau-Mau' },
  maumauAbout: { en: 'The German game, with 32 cards', nl: 'Het Duitse spel, met 32 kaarten', fr: 'Le jeu allemand, avec 32 cartes', de: 'Der Klassiker mit 32 Karten' },
  countdown: { en: 'Countdown', nl: 'Aftellen', fr: 'Compte à rebours', de: 'Countdown' },
  countdownAbout: { en: 'Empty your hand eight times, from 8 cards to 1', nl: 'Speel je hand acht keer leeg, van 8 kaarten tot 1', fr: 'Videz votre main huit fois, de 8 cartes à 1', de: 'Leere deine Hand achtmal, von 8 Karten bis 1' },
  drawOn: { en: 'Keep drawing', nl: 'Blijven pakken', fr: 'Piocher encore', de: 'Weiterziehen' },
  drawOnAbout: { en: 'Draw until you have a card that fits', nl: 'Pak kaarten tot er één past', fr: 'Piochez jusqu’à trouver une carte qui va', de: 'Ziehe, bis eine Karte passt' },

  // On the table
  stockName: { en: ['Draw pile, {n} card', 'Draw pile, {n} cards'], nl: ['Trekstapel, {n} kaart', 'Trekstapel, {n} kaarten'], fr: ['Pioche, {n} carte', 'Pioche, {n} cartes'], de: ['Nachziehstapel, {n} Karte', 'Nachziehstapel, {n} Karten'] },
  pileName: { en: 'Played: {card}', nl: 'Gespeeld: {card}', fr: 'Jouée : {card}', de: 'Gespielt: {card}' },
  asked: { en: 'Asked: {suit}', nl: 'Gevraagd: {suit}', fr: 'Demandé : {suit}', de: 'Gewünscht: {suit}' },
  toRight: { en: 'Play goes to the right', nl: 'Er wordt naar rechts gespeeld', fr: 'On joue vers la droite', de: 'Es geht rechts herum' },
  toLeft: { en: 'Play goes to the left', nl: 'Er wordt naar links gespeeld', fr: 'On joue vers la gauche', de: 'Es geht links herum' },
  wildNow: { en: 'Fits on everything: {rank}', nl: 'Past overal op: {rank}', fr: 'Va partout : {rank}', de: 'Passt immer: {rank}' },
  pass: { en: 'Pass', nl: 'Passen', fr: 'Passer', de: 'Passen' },
  pickSuit: { en: 'Which suit do you ask for?', nl: 'Welke soort vraag je?', fr: 'Quelle enseigne demandez-vous ?', de: 'Welche Farbe wünschst du dir?' },

  // What the others did
  noteDrew: { en: ['Drew {n} card', 'Drew {n} cards'], nl: ['Pakte {n} kaart', 'Pakte {n} kaarten'], fr: ['A pioché {n} carte', 'A pioché {n} cartes'], de: ['Zog {n} Karte', 'Zog {n} Karten'] },
  noteDrewPassed: { en: 'Drew and passed', nl: 'Pakte en paste', fr: 'A pioché et passé', de: 'Zog und passte' },
  notePassed: { en: 'Passed', nl: 'Paste', fr: 'A passé', de: 'Passte' },
  noteSkipped: { en: 'Missed a turn', nl: 'Sloeg een beurt over', fr: 'A passé son tour', de: 'Musste aussetzen' },
  noteNumber: { en: 'On to {n}', nl: 'Verder met {n}', fr: 'Passe à {n}', de: 'Weiter mit {n}' },
  lastCard: { en: 'Last card!', nl: 'Laatste kaart!', fr: 'Dernière carte !', de: 'Letzte Karte!' },

  // The line below the table
  yourTurn: { en: 'Your turn. Play a card, or draw one.', nl: 'Jouw beurt. Speel een kaart, of pak er een.', fr: 'À vous. Jouez une carte, ou piochez.', de: 'Du bist dran. Spiele eine Karte oder ziehe eine.' },
  nothingFits: { en: 'Nothing fits. Tap the draw pile.', nl: 'Er past niets. Tik op de trekstapel.', fr: 'Rien ne va. Touchez la pioche.', de: 'Nichts passt. Tippe auf den Nachziehstapel.' },
  nothingLeft: { en: 'Nothing fits, and there is nothing left to draw.', nl: 'Er past niets, en er is niets meer om te pakken.', fr: 'Rien ne va, et la pioche est vide.', de: 'Nichts passt, und es gibt nichts mehr zu ziehen.' },
  playOrPass: { en: 'You can still play a card, or pass.', nl: 'Je kunt nog een kaart spelen, of passen.', fr: 'Vous pouvez encore jouer une carte, ou passer.', de: 'Du kannst noch eine Karte spielen oder passen.' },
  playAgain: { en: 'Play one more card, or pass.', nl: 'Speel nog een kaart, of pas.', fr: 'Jouez encore une carte, ou passez.', de: 'Spiele noch eine Karte oder passe.' },
  mustDraw: { en: 'Tap the draw pile to take {n} cards.', nl: 'Tik op de trekstapel om {n} kaarten te pakken.', fr: 'Touchez la pioche pour prendre {n} cartes.', de: 'Tippe auf den Nachziehstapel und nimm {n} Karten.' },
  mustDrawOr: { en: 'Draw {n} cards, or pass them on with your own draw card.', nl: 'Pak {n} kaarten, of geef ze door met een eigen pakkaart.', fr: 'Prenez {n} cartes, ou transmettez-les avec une carte du même genre.', de: 'Ziehe {n} Karten oder gib sie mit einer eigenen Ziehkarte weiter.' },
  doesNotFit: { en: '{card} does not fit here.', nl: '{card} past hier niet.', fr: '{card} : cette carte ne va pas ici.', de: '{card} passt hier nicht.' },
  alreadyDrew: { en: 'You have drawn already. Play a card or pass.', nl: 'Je hebt al gepakt. Speel een kaart of pas.', fr: 'Vous avez déjà pioché. Jouez une carte ou passez.', de: 'Du hast schon gezogen. Spiele eine Karte oder passe.' },
  hintPlay: { en: 'Play {card}.', nl: 'Speel {card}.', fr: 'Jouez {card}.', de: 'Spiele {card}.' },
  hintAsk: { en: 'Play {card} and ask for {suit}.', nl: 'Speel {card} en vraag {suit}.', fr: 'Jouez {card} et demandez {suit}.', de: 'Spiele {card} und wünsche dir {suit}.' },
  hintDraw: { en: 'Draw a card.', nl: 'Pak een kaart.', fr: 'Piochez une carte.', de: 'Ziehe eine Karte.' },
  hintPass: { en: 'Pass.', nl: 'Pas.', fr: 'Passez.', de: 'Passe.' },

  // The end of a round
  endPoints: { en: 'Points for the cards that the others still held: {n}.', nl: 'Punten voor de kaarten die de anderen nog hadden: {n}.', fr: 'Points pour les cartes qui restaient aux autres : {n}.', de: 'Punkte für die Karten, die die anderen noch hatten: {n}.' },
  endBlocked: { en: 'Nobody could play or draw any more. The lowest hand wins.', nl: 'Niemand kon nog spelen of pakken. De laagste hand wint.', fr: 'Plus personne ne pouvait jouer ni piocher. La main la plus basse gagne.', de: 'Niemand konnte mehr spielen oder ziehen. Die niedrigste Hand gewinnt.' },

  // The rules
  rulesGoal: { en: 'Be the first to get rid of all your cards.', nl: 'Speel als eerste al je kaarten weg.', fr: 'Soyez le premier à vous débarrasser de toutes vos cartes.', de: 'Werde als Erster alle deine Karten los.' },
  rulesFit: { en: 'Play a card of the same suit or the same rank as the last one. Tap a card to play it.', nl: 'Speel een kaart van dezelfde soort of met dezelfde waarde als de laatste. Tik op een kaart om ze te spelen.', fr: 'Jouez une carte de la même enseigne ou de la même valeur que la dernière. Touchez une carte pour la jouer.', de: 'Spiele eine Karte mit derselben Farbe oder demselben Wert wie die letzte. Tippe auf eine Karte, um sie zu spielen.' },
  rulesDraw: { en: 'If you cannot or do not want to play, draw one card. If something fits then, you may still play.', nl: 'Kun of wil je niet spelen, pak dan één kaart. Past er dan iets, dan mag je nog spelen.', fr: 'Si vous ne pouvez ou ne voulez pas jouer, piochez une carte. Si quelque chose va alors, vous pouvez encore jouer.', de: 'Kannst oder willst du nicht spielen, zieh eine Karte. Passt dann etwas, darfst du noch spielen.' },
  rulesDrawOn: { en: 'If you cannot or do not want to play, draw cards until one fits.', nl: 'Kun of wil je niet spelen, pak dan kaarten tot er één past.', fr: 'Si vous ne pouvez ou ne voulez pas jouer, piochez jusqu’à ce qu’une carte aille.', de: 'Kannst oder willst du nicht spielen, zieh Karten, bis eine passt.' },
  rulesWild: { en: '{rank}: fits on everything. You choose the suit that must follow.', nl: '{rank}: past overal op. Jij kiest welke soort er moet volgen.', fr: '{rank} : va partout. Vous choisissez l’enseigne qui doit suivre.', de: '{rank}: passt immer. Du bestimmst, welche Farbe folgen muss.' },
  rulesNoWildOnWild: { en: 'A jack may not go on another jack.', nl: 'Een boer mag niet op een andere boer.', fr: 'Un valet ne va pas sur un autre valet.', de: 'Bube auf Bube ist nicht erlaubt.' },
  rulesDrawCard: { en: '{rank}: the next player draws {n} cards, or passes them on with another draw card. Then they add up.', nl: '{rank}: de volgende pakt {n} kaarten, of geeft ze door met een andere pakkaart. Dan tellen ze op.', fr: '{rank} : le suivant pioche {n} cartes, ou les transmet avec une autre carte de ce genre. Elles s’additionnent alors.', de: '{rank}: Der Nächste zieht {n} Karten oder gibt sie mit einer anderen Ziehkarte weiter. Dann zählen sie zusammen.' },
  rulesJoker: { en: 'A joker fits on everything, and everything fits on a joker.', nl: 'Een joker past overal op, en alles past op een joker.', fr: 'Un joker va partout, et tout va sur un joker.', de: 'Ein Joker passt immer, und auf einen Joker passt alles.' },
  rulesSkip: { en: '{rank}: the next player misses a turn. With two players you play again.', nl: '{rank}: de volgende slaat een beurt over. Met twee spelers ben jij nog eens.', fr: '{rank} : le suivant passe son tour. À deux, vous rejouez.', de: '{rank}: Der Nächste setzt aus. Zu zweit bist du noch einmal dran.' },
  rulesReverse: { en: '{rank}: the direction of play turns around. With two players nothing happens.', nl: '{rank}: de speelrichting keert om. Met twee spelers gebeurt er niets.', fr: '{rank} : le sens du jeu change. À deux, il ne se passe rien.', de: '{rank}: Die Spielrichtung dreht sich um. Zu zweit passiert nichts.' },
  rulesAgain: { en: '{rank}: you may play one more card.', nl: '{rank}: je mag nog een kaart spelen.', fr: '{rank} : vous pouvez rejouer une carte.', de: '{rank}: Du darfst noch eine Karte spielen.' },
  rulesCountdown: { en: 'You start with 8 cards, and eights fit on everything for you. When your hand is empty you get 7 cards, and then sevens fit on everything for you. Go on down to 1. Whoever plays that last card wins.', nl: 'Je begint met 8 kaarten, en achten passen voor jou overal op. Is je hand leeg, dan krijg je 7 kaarten, en dan passen zevens voor jou overal op. Zo ga je door tot 1. Wie die laatste kaart speelt, wint.', fr: 'Vous commencez avec 8 cartes, et les huit vont partout pour vous. Quand votre main est vide, vous recevez 7 cartes, et ce sont les sept qui vont partout. Et ainsi de suite jusqu’à 1. Qui joue cette dernière carte gagne.', de: 'Du beginnst mit 8 Karten, und Achter passen für dich immer. Ist deine Hand leer, bekommst du 7 Karten, und dann passen für dich Siebener immer. So geht es weiter bis 1. Wer diese letzte Karte spielt, gewinnt.' },
  rulesPoints: { en: 'The winner of a round gets points for the cards of the others: 50 for a card that fits on everything, 10 for a king, queen or jack, 1 for an ace, and the number on all other cards.', nl: 'Wie een ronde wint, krijgt punten voor de kaarten van de anderen: 50 voor een kaart die overal op past, 10 voor een heer, vrouw of boer, 1 voor een aas, en het getal op alle andere kaarten.', fr: 'Le gagnant d’une manche reçoit des points pour les cartes des autres : 50 pour une carte qui va partout, 10 pour un roi, une dame ou un valet, 1 pour un as, et le nombre inscrit pour les autres.', de: 'Wer eine Runde gewinnt, bekommt Punkte für die Karten der anderen: 50 für eine Karte, die immer passt, 10 für König, Dame oder Bube, 1 für ein Ass und bei allen anderen Karten die Zahl darauf.' },
  rulesHint: { en: 'Undo and hints are free. The computer never looks at your cards.', nl: 'Ongedaan maken en hints zijn gratis. De computer kijkt nooit in jouw kaarten.', fr: 'Annuler et les indices sont gratuits. L’ordinateur ne regarde jamais vos cartes.', de: 'Zurücknehmen und Tipps sind kostenlos. Der Computer schaut nie in deine Karten.' }
};
