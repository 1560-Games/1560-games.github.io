/*
  Dunes and Dikes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Players in all" are in board-match-texts.js.
  Texts about what somebody did have no verb that must agree, because the name can be "You".

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Dunes and Dikes', nl: 'Duinen en dijken', fr: 'Dunes et digues', de: 'Dünen und Deiche' },

  // Ways to play
  classicAbout: { en: 'Farm, build and trade up to 10 points', nl: 'Oogst, bouw en ruil tot 10 punten', fr: 'Récoltez, bâtissez, échangez jusqu’à 10 points', de: 'Ernte, baue und tausche bis 10 Punkte' },
  short: { en: 'Short', nl: 'Kort', fr: 'Court', de: 'Kurz' },
  shortAbout: { en: 'The first with 7 points wins', nl: 'Wie eerst 7 punten heeft, wint', fr: 'Le premier à 7 points gagne', de: 'Wer zuerst 7 Punkte hat, gewinnt' },
  calm: { en: 'Calm sea', nl: 'Kalme zee', fr: 'Mer calme', de: 'Ruhige See' },
  calmAbout: { en: 'No storm, nobody takes anything', nl: 'Geen storm, niemand pakt iets af', fr: 'Pas de tempête, personne ne vole rien', de: 'Kein Sturm, niemand nimmt etwas weg' },
  steady: { en: 'Steady dice', nl: 'Eerlijke dobbelstenen', fr: 'Dés réguliers', de: 'Gerechte Würfel' },
  steadyAbout: { en: 'Every throw comes as often as it should', nl: 'Elke worp komt zo vaak als het hoort', fr: 'Chaque lancer sort aussi souvent que prévu', de: 'Jeder Wurf kommt so oft, wie er soll' },
  mist: { en: 'Mist', nl: 'Mist', fr: 'Brume', de: 'Nebel' },
  mistAbout: { en: 'Discover the inland while you build', nl: 'Ontdek het binnenland terwijl je bouwt', fr: 'Découvrez l’intérieur en bâtissant', de: 'Entdecke das Inland beim Bauen' },
  lagoon: { en: 'Lagoon', nl: 'Lagune', fr: 'Lagune', de: 'Lagune' },
  lagoonAbout: { en: 'An island with water in the middle, to 11 points', nl: 'Een eiland met water in het midden, tot 11 punten', fr: 'Une île avec de l’eau au milieu, 11 points', de: 'Eine Insel mit Wasser in der Mitte, bis 11 Punkte' },
  large: { en: 'Large island', nl: 'Groot eiland', fr: 'Grande île', de: 'Große Insel' },
  largeAbout: { en: '31 fields, to 13 points', nl: '31 velden, tot 13 punten', fr: '31 terrains, jusqu’à 13 points', de: '31 Felder, bis 13 Punkte' },

  // Levels
  easyInfo: { en: 'Builds slowly and often forgets things', nl: 'Bouwt traag en vergeet vaak iets', fr: 'Bâtit lentement et oublie souvent', de: 'Baut langsam und vergisst oft etwas' },
  mediumInfo: { en: 'Trades, but does not always see the best place', nl: 'Ruilt, maar ziet niet altijd de beste plek', fr: 'Échange, mais rate parfois la meilleure place', de: 'Tauscht, sieht aber nicht immer den besten Platz' },
  hardInfo: { en: 'Knows what every place is worth', nl: 'Weet wat elke plek waard is', fr: 'Sait ce que vaut chaque place', de: 'Weiß, was jeder Platz wert ist' },
  expertInfo: { en: 'Also thinks a few turns ahead', nl: 'Denkt ook een paar beurten vooruit', fr: 'Réfléchit aussi quelques tours à l’avance', de: 'Denkt auch ein paar Züge voraus' },
  fairPlay: { en: 'The computer throws the same dice as you and never sees the cards.', nl: 'De computer gooit met dezelfde dobbelstenen en ziet de kaarten nooit.', fr: 'L’ordinateur a les mêmes dés que vous et ne voit jamais les cartes.', de: 'Der Computer hat dieselben Würfel wie du und sieht die Karten nie.' },

  // The goods
  wood: { en: 'wood', nl: 'hout', fr: 'bois', de: 'Holz' },
  clay: { en: 'clay', nl: 'klei', fr: 'argile', de: 'Lehm' },
  wool: { en: 'wool', nl: 'wol', fr: 'laine', de: 'Wolle' },
  grain: { en: 'grain', nl: 'graan', fr: 'blé', de: 'Korn' },
  salt: { en: 'salt', nl: 'zout', fr: 'sel', de: 'Salz' },
  someGoods: { en: '{n} {good}', nl: '{n} {good}', fr: '{n} {good}', de: '{n} {good}' },
  dune: { en: 'dune', nl: 'duin', fr: 'dune', de: 'Düne' },
  mistField: { en: 'mist', nl: 'mist', fr: 'brume', de: 'Nebel' },

  // What you build
  dike: { en: 'Dike', nl: 'Dijk', fr: 'Digue', de: 'Deich' },
  farm: { en: 'Farm', nl: 'Hoeve', fr: 'Ferme', de: 'Hof' },
  town: { en: 'Town', nl: 'Stad', fr: 'Ville', de: 'Stadt' },
  luck: { en: 'Luck', nl: 'Geluk', fr: 'Chance', de: 'Glück' },
  trade: { en: 'Trade', nl: 'Ruilen', fr: 'Échange', de: 'Tausch' },
  endTurn: { en: 'Done', nl: 'Klaar', fr: 'Fini', de: 'Fertig' },

  // The luck cards
  warden: { en: 'Storm warden', nl: 'Stormwacht', fr: 'Garde-tempête', de: 'Sturmwacht' },
  wardenInfo: { en: 'Send the storm to another field and take a good from somebody there.', nl: 'Stuur de storm naar een ander veld en pak daar iets af.', fr: 'Envoyez la tempête ailleurs et prenez une ressource à quelqu’un.', de: 'Schick den Sturm auf ein anderes Feld und nimm dort jemandem etwas weg.' },
  wardenCalm: { en: 'Pick one good.', nl: 'Kies één goed.', fr: 'Choisissez une ressource.', de: 'Wähle eine Ware.' },
  feast: { en: 'Fair day', nl: 'Kermis', fr: 'Kermesse', de: 'Kirmes' },
  feastInfo: { en: 'One point.', nl: 'Eén punt.', fr: 'Un point.', de: 'Ein Punkt.' },
  dikes: { en: 'Many hands', nl: 'Vele handen', fr: 'Coup de main', de: 'Viele Hände' },
  dikesInfo: { en: 'Build two dikes for free.', nl: 'Bouw gratis twee dijken.', fr: 'Bâtissez deux digues gratuites.', de: 'Baue zwei Deiche umsonst.' },
  harvest: { en: 'Good year', nl: 'Goed jaar', fr: 'Bonne année', de: 'Gutes Jahr' },
  harvestInfo: { en: 'Pick two goods.', nl: 'Kies twee goederen.', fr: 'Choisissez deux ressources.', de: 'Wähle zwei Waren.' },
  fair: { en: 'Toll', nl: 'Tol', fr: 'Péage', de: 'Zoll' },
  fairInfo: { en: 'Name a good. Everybody who has it gives you one.', nl: 'Noem een goed. Wie het heeft, geeft je er een.', fr: 'Nommez une ressource. Chacun vous en donne une s’il en a.', de: 'Nenne eine Ware. Alle, die sie haben, geben dir eine.' },

  // During the game
  firstFarm: { en: 'Pick a place for your first farm', nl: 'Kies een plek voor je eerste hoeve', fr: 'Choisissez la place de votre première ferme', de: 'Wähle einen Platz für deinen ersten Hof' },
  secondFarm: { en: 'Pick a place for your second farm. It brings the goods around it', nl: 'Kies een plek voor je tweede hoeve. Die brengt meteen de goederen eromheen op', fr: 'Placez votre deuxième ferme. Elle rapporte les ressources autour', de: 'Wähle einen Platz für deinen zweiten Hof. Er bringt gleich die Waren ringsum' },
  firstDike: { en: 'Build a dike next to that farm', nl: 'Leg een dijk naast die hoeve', fr: 'Bâtissez une digue à côté de cette ferme', de: 'Baue einen Deich neben diesen Hof' },
  buildOrEnd: { en: 'Build, trade, or tap Done', nl: 'Bouw, ruil, of tik op Klaar', fr: 'Bâtissez, échangez ou touchez Fini', de: 'Baue, tausche oder tippe auf Fertig' },
  nothingToBuild: { en: 'Nothing to build yet. Trade, or tap Done', nl: 'Je kunt nog niets bouwen. Ruil, of tik op Klaar', fr: 'Rien à bâtir encore. Échangez ou touchez Fini', de: 'Noch nichts zu bauen. Tausche oder tippe auf Fertig' },
  tapPlace: { en: '{what}: tap one of the marked places', nl: '{what}: tik op een van de gemarkeerde plekken', fr: '{what} : touchez une des places marquées', de: '{what}: Tippe auf einen der markierten Plätze' },
  itCosts: { en: '{what}: you need {goods}', nl: '{what}: je hebt {goods} nodig', fr: '{what} : il faut {goods}', de: '{what}: Du brauchst {goods}' },
  noDikePlace: { en: 'There is no place for a dike', nl: 'Er is geen plek voor een dijk', fr: 'Il n’y a pas de place pour une digue', de: 'Es gibt keinen Platz für einen Deich' },
  noFarmPlace: { en: 'First build dikes to a free corner. Between two farms there are always two sides', nl: 'Leg eerst dijken naar een vrije hoek. Tussen twee hoeves zitten altijd twee zijden', fr: 'Menez d’abord des digues à un coin libre. Il faut deux côtés entre deux fermes', de: 'Baue erst Deiche zu einer freien Ecke. Zwischen zwei Höfen liegen immer zwei Seiten' },
  noTownPlace: { en: 'A town takes the place of a farm, and you have none left', nl: 'Een stad komt in de plaats van een hoeve, en je hebt er geen meer', fr: 'Une ville remplace une ferme, et vous n’en avez plus', de: 'Eine Stadt ersetzt einen Hof, und du hast keinen mehr' },
  allUsed: { en: 'You have built all of these', nl: 'Je hebt ze allemaal gebouwd', fr: 'Vous les avez toutes bâties', de: 'Du hast alle davon gebaut' },
  noCards: { en: 'The luck cards are used up', nl: 'De gelukskaarten zijn op', fr: 'Il n’y a plus de cartes chance', de: 'Die Glückskarten sind aufgebraucht' },
  noTrade: { en: 'You have nothing to trade now', nl: 'Je hebt nu niets om te ruilen', fr: 'Vous n’avez rien à échanger', de: 'Du hast gerade nichts zu tauschen' },
  loseGoods: { en: ['Storm! Your barn is too full: give up {n} good', 'Storm! Your barn is too full: give up {n} goods'], nl: ['Storm! Je schuur is te vol: lever {n} goed in', 'Storm! Je schuur is te vol: lever {n} goederen in'], fr: ['Tempête ! Grange trop pleine : rendez {n} ressource', 'Tempête ! Grange trop pleine : rendez {n} ressources'], de: ['Sturm! Deine Scheune ist zu voll: Gib {n} Ware ab', 'Sturm! Deine Scheune ist zu voll: Gib {n} Waren ab'] },
  pickGoods: { en: ['Pick {n} good', 'Pick {n} goods'], nl: ['Kies {n} goed', 'Kies {n} goederen'], fr: ['Choisissez {n} ressource', 'Choisissez {n} ressources'], de: ['Wähle {n} Ware', 'Wähle {n} Waren'] },
  pickFair: { en: 'Which good should everybody give you?', nl: 'Welk goed moet iedereen je geven?', fr: 'Quelle ressource chacun doit-il vous donner ?', de: 'Welche Ware sollen dir alle geben?' },
  freeDikes: { en: ['Build {n} dike for free', 'Build {n} dikes for free'], nl: ['Bouw gratis {n} dijk', 'Bouw gratis {n} dijken'], fr: ['Bâtissez {n} digue gratuite', 'Bâtissez {n} digues gratuites'], de: ['Baue {n} Deich umsonst', 'Baue {n} Deiche umsonst'] },
  pickField: { en: 'Where should the storm go? That field brings nothing for now', nl: 'Waar moet de storm heen? Dat veld brengt voorlopig niets op', fr: 'Où envoyer la tempête ? Ce terrain ne rapportera rien', de: 'Wohin soll der Sturm? Das Feld bringt vorerst nichts' },
  pickVictim: { en: 'From whom do you take a good?', nl: 'Van wie pak je een goed af?', fr: 'À qui prenez-vous une ressource ?', de: 'Wem nimmst du eine Ware weg?' },
  takeFrom: { en: 'From {name}', nl: 'Van {name}', fr: 'À {name}', de: 'Von {name}' },
  theyOffer: { en: '{name} offers {one} and asks {two} for it', nl: '{name} biedt {one} en vraagt daarvoor {two}', fr: '{name} : {one} contre {two}', de: '{name} bietet {one} und will dafür {two}' },
  yes: { en: 'Yes, deal', nl: 'Ja, goed', fr: 'Oui, d’accord', de: 'Ja, gern' },
  no: { en: 'No thanks', nl: 'Nee, bedankt', fr: 'Non merci', de: 'Nein danke' },
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },

  // Trading
  youGive: { en: 'You give', nl: 'Jij geeft', fr: 'Vous donnez', de: 'Du gibst' },
  youWant: { en: 'You want', nl: 'Jij wilt', fr: 'Vous voulez', de: 'Du willst' },
  marketPrice: { en: 'On the market', nl: 'Op de markt', fr: 'Au marché', de: 'Auf dem Markt' },
  askOthers: { en: 'Ask the others', nl: 'Vraag de anderen', fr: 'Demander aux autres', de: 'Die anderen fragen' },
  offersLeft: { en: 'You can still ask the others {n}× this turn.', nl: 'Je kunt de anderen deze beurt nog {n}× iets vragen.', fr: 'Vous pouvez encore demander {n}× aux autres.', de: 'Du kannst die anderen in diesem Zug noch {n}× fragen.' },

  // What just happened
  didThrow: { en: '{name}: {number}.', nl: '{name}: {number}.', fr: '{name} : {number}.', de: '{name}: {number}.' },
  youGet: { en: 'For you: {goods}', nl: 'Voor jou: {goods}', fr: 'Pour vous : {goods}', de: 'Für dich: {goods}' },
  getsGoods: { en: 'For {name}: {goods}', nl: 'Voor {name}: {goods}', fr: 'Pour {name} : {goods}', de: 'Für {name}: {goods}' },
  didSeven: { en: '{name}: 7. A storm is coming!', nl: '{name}: 7. Er komt storm!', fr: '{name} : 7. La tempête arrive !', de: '{name}: 7. Ein Sturm zieht auf!' },
  didCalm: { en: '{name}: 7, so a good for free', nl: '{name}: 7, dus een gratis goed', fr: '{name} : 7, donc une ressource gratuite', de: '{name}: 7, also eine Ware umsonst' },
  didBuild: { en: '{name}: {what} built.', nl: '{name}: {what} gebouwd.', fr: '{name} : {what}, c’est bâti.', de: '{name}: {what} gebaut.' },
  didFind: { en: 'Found in the mist: 1 {good}', nl: 'Gevonden in de mist: 1 {good}', fr: 'Trouvé dans la brume : 1 {good}', de: 'Im Nebel gefunden: 1 {good}' },
  didGain: { en: '{name}: 1 {good} as a present', nl: '{name}: 1 {good} cadeau', fr: '{name} : 1 {good} en cadeau', de: '{name}: 1 {good} geschenkt' },
  didFair: { en: '{name}: {n} {good} from the others', nl: '{name}: {n} {good} van de anderen', fr: '{name} : {n} {good} des autres', de: '{name}: {n} {good} von den anderen' },
  didStorm: { en: '{name}: the storm moves on', nl: '{name}: de storm trekt verder', fr: '{name} : la tempête se déplace', de: '{name}: Der Sturm zieht weiter' },
  didSteal: { en: '{name}: 1 {good} from {victim}', nl: '{name}: 1 {good} van {victim}', fr: '{name} : 1 {good} pris à {victim}', de: '{name}: 1 {good} von {victim}' },
  didBank: { en: '{name}: {n} {one} for 1 {two}', nl: '{name}: {n} {one} voor 1 {two}', fr: '{name} : {n} {one} contre 1 {two}', de: '{name}: {n} {one} gegen 1 {two}' },
  didOffer: { en: '{name}: who wants {one} for {two}?', nl: '{name}: wie wil {one} voor {two}?', fr: '{name} : qui veut {one} contre {two} ?', de: '{name}: Wer will {one} für {two}?' },
  nobodyHas: { en: 'Nobody has that.', nl: 'Niemand heeft dat.', fr: 'Personne n’en a.', de: 'Das hat niemand.' },
  didYes: { en: '{name}: deal!', nl: '{name}: akkoord!', fr: '{name} : d’accord !', de: '{name}: Abgemacht!' },
  waitAnswer: { en: '{name} is thinking about your offer', nl: '{name} denkt na over je aanbod', fr: '{name} réfléchit à votre offre', de: '{name} überlegt sich dein Angebot' },
  waitLose: { en: '{name} has to give up goods', nl: '{name} moet goederen inleveren', fr: '{name} doit rendre des ressources', de: '{name} muss Waren abgeben' },
  didNo: { en: '{name}: no thanks', nl: '{name}: nee, bedankt', fr: '{name} : non merci', de: '{name}: Nein danke' },

  // Hints
  tryBuild: { en: 'Try: {what}, on the white mark', nl: 'Probeer: {what}, op het witte teken', fr: 'Essayez : {what}, sur la marque blanche', de: 'Versuch: {what}, auf dem weißen Zeichen' },
  tryLuck: { en: 'Try a luck card', nl: 'Probeer een gelukskaart', fr: 'Essayez une carte chance', de: 'Versuch eine Glückskarte' },
  tryDeal: { en: 'Trade {one} for {two} on the market', nl: 'Ruil {one} voor {two} op de markt', fr: 'Échangez {one} contre {two} au marché', de: 'Tausche {one} gegen {two} auf dem Markt' },
  tryOffer: { en: 'Offer the others {one} for {two}', nl: 'Bied de anderen {one} voor {two}', fr: 'Proposez aux autres {one} contre {two}', de: 'Biete den anderen {one} für {two}' },
  tryGood: { en: 'Pick {good}', nl: 'Kies {good}', fr: 'Choisissez : {good}', de: 'Wähle {good}' },
  tryStorm: { en: 'Send the storm to the white field', nl: 'Stuur de storm naar het witte veld', fr: 'Envoyez la tempête sur le terrain blanc', de: 'Schick den Sturm auf das weiße Feld' },
  tryStormAt: { en: 'Send the storm to the white field, and take a good from {name}', nl: 'Stuur de storm naar het witte veld, en pak iets af van {name}', fr: 'Envoyez la tempête sur le terrain blanc et prenez à {name}', de: 'Schick den Sturm auf das weiße Feld und nimm etwas von {name}' },
  tryYes: { en: 'A good deal for you', nl: 'Een goede ruil voor jou', fr: 'Un bon échange pour vous', de: 'Ein guter Tausch für dich' },
  tryNo: { en: 'Better not', nl: 'Beter niet', fr: 'Mieux vaut refuser', de: 'Lieber nicht' },
  tryEnd: { en: 'Save your goods and tap Done', nl: 'Spaar je goederen en tik op Klaar', fr: 'Gardez vos ressources et touchez Fini', de: 'Spar deine Waren und tippe auf Fertig' },

  // Next to the names, and for screen readers
  longShort: { en: 'D', nl: 'D', fr: 'D', de: 'D' },
  braveShort: { en: 'W', nl: 'W', fr: 'T', de: 'W' },
  longTitle: { en: 'Longest dike', nl: 'Langste dijk', fr: 'Plus longue digue', de: 'Längster Deich' },
  braveTitle: { en: 'Most wardens', nl: 'Meeste wachters', fr: 'Plus de gardes', de: 'Meiste Wächter' },
  playerLabel: { en: 'Points: {points}, goods: {n}', nl: 'Punten: {points}, goederen: {n}', fr: 'Points : {points}, ressources : {n}', de: 'Punkte: {points}, Waren: {n}' },
  yourGoods: { en: 'Your goods', nl: 'Jouw goederen', fr: 'Vos ressources', de: 'Deine Waren' },
  dice: { en: 'Dice: {n}', nl: 'Dobbelstenen: {n}', fr: 'Dés : {n}', de: 'Würfel: {n}' },
  placeLabel: { en: '{what} at: {fields}', nl: '{what} bij: {fields}', fr: '{what} près de : {fields}', de: '{what} bei: {fields}' },

  // The end
  endPoints: { en: '{n} points are reached.', nl: 'De {n} punten zijn gehaald.', fr: 'Les {n} points sont atteints.', de: 'Die {n} Punkte sind erreicht.' },
  endTime: { en: 'Nobody reached {n} points in time. The most points count.', nl: 'Niemand haalde {n} punten op tijd. De meeste punten tellen.', fr: 'Personne n’a atteint {n} points à temps. Le plus de points gagne.', de: 'Niemand hat {n} Punkte rechtzeitig erreicht. Die meisten Punkte zählen.' },
  endFarms: { en: 'Farms', nl: 'Hoeves', fr: 'Fermes', de: 'Höfe' },
  endTowns: { en: 'Towns', nl: 'Steden', fr: 'Villes', de: 'Städte' },
  statFastest: { en: 'Fastest win', nl: 'Snelste winst', fr: 'Victoire la plus rapide', de: 'Schnellster Sieg' },
  statRounds: { en: ['{n} round', '{n} rounds'], nl: ['{n} ronde', '{n} rondes'], fr: ['{n} tour', '{n} tours'], de: ['{n} Runde', '{n} Runden'] },
  statDike: { en: 'Longest dike', nl: 'Langste dijk', fr: 'Plus longue digue', de: 'Längster Deich' },

  // How to play
  ruleGoal: {
    en: 'Be the first to have {n} points in your own turn. A farm is worth 1 point and a town 2.',
    nl: 'Haal als eerste {n} punten in je eigen beurt. Een hoeve is 1 punt waard en een stad 2.',
    fr: 'Soyez le premier à avoir {n} points pendant votre tour. Une ferme vaut 1 point et une ville 2.',
    de: 'Erreiche als Erster in deinem eigenen Zug {n} Punkte. Ein Hof zählt 1 Punkt und eine Stadt 2.'
  },
  ruleStart: {
    en: 'At the start everybody builds two farms, each with a dike. Look for fields with a long green bar: their numbers are thrown most often. The second farm brings the goods around it right away.',
    nl: 'In het begin bouwt iedereen twee hoeves, elk met een dijk. Zoek velden met een lange groene streep: die getallen worden het vaakst gegooid. De tweede hoeve brengt meteen de goederen eromheen op.',
    fr: 'Au début, chacun bâtit deux fermes, chacune avec une digue. Cherchez les terrains avec une longue barre verte : leurs nombres sortent le plus souvent. La deuxième ferme rapporte aussitôt les ressources autour.',
    de: 'Am Anfang baut jeder zwei Höfe mit je einem Deich. Such Felder mit einem langen grünen Strich: Diese Zahlen fallen am häufigsten. Der zweite Hof bringt gleich die Waren ringsum.'
  },
  ruleThrow: {
    en: 'Every turn starts with the dice. All fields with that number bring their good to every farm at one of their corners, and two to every town. That goes for everybody, not only for whoever threw.',
    nl: 'Elke beurt begint met de dobbelstenen. Alle velden met dat getal geven hun goed aan elke hoeve op een van hun hoeken, en twee aan elke stad. Dat geldt voor iedereen, niet alleen voor wie gooide.',
    fr: 'Chaque tour commence par les dés. Tous les terrains avec ce nombre donnent leur ressource à chaque ferme sur un de leurs coins, et deux à chaque ville. Cela vaut pour tous, pas seulement pour celui qui lance.',
    de: 'Jeder Zug beginnt mit den Würfeln. Alle Felder mit dieser Zahl geben ihre Ware jedem Hof an einer ihrer Ecken, und jeder Stadt zwei. Das gilt für alle, nicht nur für den, der würfelt.'
  },
  ruleBuild: { en: 'What you can build', nl: 'Wat je kunt bouwen', fr: 'Ce que vous pouvez bâtir', de: 'Was du bauen kannst' },
  dikeRule: { en: 'Lies on a side and goes on from what you have.', nl: 'Ligt op een zijde en sluit aan op wat je hebt.', fr: 'Se place sur un côté, à la suite de ce que vous avez.', de: 'Liegt auf einer Seite und schließt an deine Bauten an.' },
  farmRule: { en: 'Stands on a corner along your dike. The corners next to it must be free.', nl: 'Staat op een hoek langs je dijk. De hoeken ernaast moeten vrij zijn.', fr: 'Se place sur un coin le long de votre digue. Les coins voisins doivent être libres.', de: 'Steht auf einer Ecke an deinem Deich. Die Ecken daneben müssen frei sein.' },
  townRule: { en: 'Takes the place of a farm.', nl: 'Komt in de plaats van een hoeve.', fr: 'Prend la place d’une ferme.', de: 'Ersetzt einen Hof.' },
  luckRule: { en: 'A card that works at once.', nl: 'Een kaart die meteen werkt.', fr: 'Une carte qui agit tout de suite.', de: 'Eine Karte, die sofort wirkt.' },
  ruleTrade: {
    en: 'On the market you pay four of the same good for one other. In a harbour with 3:1 you pay three, and in a harbour with a good two of that good. You can also offer the others something, three times per turn.',
    nl: 'Op de markt betaal je vier dezelfde goederen voor één ander. In een haven met 3:1 betaal je er drie, en in een haven met een goed twee van dat goed. Je kunt ook de anderen iets aanbieden, drie keer per beurt.',
    fr: 'Au marché, vous payez quatre ressources identiques pour une autre. Dans un port 3:1, trois, et dans un port avec une ressource, deux de celle-ci. Vous pouvez aussi proposer un échange aux autres, trois fois par tour.',
    de: 'Auf dem Markt zahlst du vier gleiche Waren für eine andere. In einem Hafen mit 3:1 zahlst du drei, und in einem Hafen mit einer Ware zwei davon. Du kannst auch den anderen etwas anbieten, dreimal pro Zug.'
  },
  ruleStorm: {
    en: 'When a 7 is thrown, there is a storm. Whoever has more than {n} goods loses half of them. Whoever threw sends the storm to a field, which brings nothing as long as it stays there, and takes a good from somebody at that field.',
    nl: 'Bij een 7 stormt het. Wie meer dan {n} goederen heeft, verliest de helft. Wie gooide, stuurt de storm naar een veld, dat niets opbrengt zolang de storm er blijft, en pakt een goed af van iemand aan dat veld.',
    fr: 'Un 7 amène la tempête. Qui a plus de {n} ressources en perd la moitié. Celui qui a lancé envoie la tempête sur un terrain, qui ne rapporte rien tant qu’elle y reste, et prend une ressource à quelqu’un au bord.',
    de: 'Bei einer 7 kommt ein Sturm. Wer mehr als {n} Waren hat, verliert die Hälfte. Wer gewürfelt hat, schickt den Sturm auf ein Feld, das nichts bringt, solange er dort bleibt, und nimmt jemandem an diesem Feld eine Ware weg.'
  },
  ruleCards: { en: 'The luck cards', nl: 'De gelukskaarten', fr: 'Les cartes chance', de: 'Die Glückskarten' },
  ruleTitles: {
    en: 'Longest dike (D): {n} points for the longest unbroken dike, from {long} sides. Most wardens (W): {n} points for the most storm wardens, from {brave}. Whoever gets more takes the title over.',
    nl: 'Langste dijk (D): {n} punten voor de langste dijk aan één stuk, vanaf {long} zijden. Meeste wachters (W): {n} punten voor de meeste stormwachten, vanaf {brave}. Wie er meer krijgt, neemt de titel over.',
    fr: 'Plus longue digue (D) : {n} points pour la plus longue digue continue, dès {long} côtés. Plus de gardes (T) : {n} points pour le plus de gardes-tempête, dès {brave}. Qui fait mieux reprend le titre.',
    de: 'Längster Deich (D): {n} Punkte für den längsten Deich an einem Stück, ab {long} Seiten. Meiste Wächter (W): {n} Punkte für die meisten Sturmwachten, ab {brave}. Wer mehr hat, übernimmt den Titel.'
  },
  ruleCalm: { en: 'Calm sea: there is no storm. With a 7 you pick a good for free, and nobody loses anything.', nl: 'Kalme zee: er is geen storm. Bij een 7 kies je een gratis goed, en niemand verliest iets.', fr: 'Mer calme : pas de tempête. Avec un 7, vous choisissez une ressource gratuite et personne ne perd rien.', de: 'Ruhige See: Es gibt keinen Sturm. Bei einer 7 wählst du eine Ware umsonst, und niemand verliert etwas.' },
  ruleSteady: { en: 'Steady dice: all 36 possible throws lie in a bag and come out one by one. When there are six left, the bag is filled again.', nl: 'Eerlijke dobbelstenen: alle 36 mogelijke worpen zitten in een zak en komen er een voor een uit. Zijn er nog zes over, dan wordt de zak weer gevuld.', fr: 'Dés réguliers : les 36 lancers possibles sont dans un sac et sortent un à un. Quand il en reste six, on remplit le sac.', de: 'Gerechte Würfel: Alle 36 möglichen Würfe liegen in einem Beutel und kommen einer nach dem anderen heraus. Sind noch sechs übrig, wird er neu gefüllt.' },
  ruleMist: { en: 'Mist: you cannot see part of the island. When a dike or farm touches the mist, the field appears, and you get one of its goods.', nl: 'Mist: een deel van het eiland zie je niet. Raakt een dijk of hoeve de mist, dan verschijnt het veld en krijg je er een goed van.', fr: 'Brume : une partie de l’île est cachée. Quand une digue ou une ferme touche la brume, le terrain apparaît et vous recevez une de ses ressources.', de: 'Nebel: Einen Teil der Insel siehst du nicht. Berührt ein Deich oder Hof den Nebel, erscheint das Feld, und du bekommst eine seiner Waren.' },
  ruleTip: {
    en: 'Tip: look for different goods, and do not let your barn get too full. Everybody can see what the others have: tap Trade.',
    nl: 'Tip: zoek verschillende goederen, en laat je schuur niet te vol worden. Iedereen mag zien wat de anderen hebben: tik op Ruilen.',
    fr: 'Astuce : cherchez des ressources variées et ne remplissez pas trop votre grange. Chacun peut voir ce que les autres ont : touchez Échange.',
    de: 'Tipp: Such verschiedene Waren und lass deine Scheune nicht zu voll werden. Alle dürfen sehen, was die anderen haben: Tippe auf Tausch.'
  }
};
