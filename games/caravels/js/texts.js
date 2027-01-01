/*
  Caravels and Cannons, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Who starts" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Caravels and Cannons', nl: 'Karvelen en kanonnen', fr: 'Caravelles et canons', de: 'Karavellen und Kanonen' },

  // Ways to play
  classicAbout: { en: 'Find and sink five hidden ships', nl: 'Zoek vijf verborgen schepen en laat ze zinken', fr: 'Trouvez et coulez cinq navires cachés', de: 'Finde und versenke fünf versteckte Schiffe' },
  bay: { en: 'Small bay', nl: 'Kleine baai', fr: 'Petite baie', de: 'Kleine Bucht' },
  bayAbout: { en: 'Four ships in a small sea, a short game', nl: 'Vier schepen in een kleine zee, een kort spel', fr: 'Quatre navires, une petite mer, une partie courte', de: 'Vier Schiffe in einem kleinen Meer, ein kurzes Spiel' },
  broadside: { en: 'Broadside', nl: 'De volle laag', fr: 'Bordée', de: 'Breitseite' },
  broadsideAbout: { en: 'One shot per turn for every ship you still have', nl: 'Per beurt één schot voor elk schip dat je nog hebt', fr: 'À chaque tour, un tir par navire qui vous reste', de: 'Pro Zug ein Schuss für jedes Schiff, das du noch hast' },
  islands: { en: 'Islands', nl: 'Eilanden', fr: 'Îles', de: 'Inseln' },
  islandsAbout: { en: 'New islands every game, where no ship can lie', nl: 'Elk spel nieuwe eilanden, waar geen schip kan liggen', fr: 'De nouvelles îles à chaque partie, sans navires', de: 'Jedes Spiel neue Inseln, wo kein Schiff liegen kann' },
  flotilla: { en: 'Flotilla', nl: 'Flottielje', fr: 'Flottille', de: 'Flottille' },
  flotillaAbout: { en: 'Ten small ships that never touch, and a hit fires again', nl: 'Tien kleine schepen die elkaar niet raken, en na een treffer schiet je opnieuw', fr: 'Dix petits navires qui ne se touchent pas, et on rejoue après un coup au but', de: 'Zehn kleine Schiffe, die sich nicht berühren, und nach einem Treffer schießt du noch einmal' },
  fog: { en: 'Fog', nl: 'Mist', fr: 'Brouillard', de: 'Nebel' },
  fogAbout: { en: 'You hear a hit, but not that a ship sinks', nl: 'Je hoort een treffer, maar niet dat een schip zinkt', fr: 'On entend un coup au but, mais pas qu’un navire coule', de: 'Du hörst einen Treffer, aber nicht, dass ein Schiff sinkt' },

  // Extra rules and options
  fireOn: { en: 'Fire again after a hit', nl: 'Nog eens na een treffer', fr: 'Rejouer après un coup au but', de: 'Nach einem Treffer noch einmal' },
  fireOnInfo: { en: 'Your turn goes on until you miss', nl: 'Je beurt duurt tot je mist', fr: 'Votre tour dure jusqu’au premier raté', de: 'Du bist dran, bis du danebenschießt' },
  apart: { en: 'Ships may not touch', nl: 'Schepen raken elkaar niet', fr: 'Les navires ne se touchent pas', de: 'Schiffe berühren sich nicht' },
  apartInfo: { en: 'Not even with a corner', nl: 'Ook niet met een hoek', fr: 'Même pas par un coin', de: 'Auch nicht mit einer Ecke' },
  oneTap: { en: 'Fire with one tap', nl: 'Schieten met één tik', fr: 'Tirer d’une seule touche', de: 'Mit einem Tippen schießen' },
  oneTapInfo: { en: 'Without aiming first', nl: 'Zonder eerst te mikken', fr: 'Sans viser d’abord', de: 'Ohne vorher zu zielen' },

  // Levels
  easyInfo: { en: 'Fires here and there, and often forgets a hit', nl: 'Schiet maar wat rond en vergeet vaak een treffer', fr: 'Tire un peu partout et oublie souvent un coup au but', de: 'Schießt mal hier, mal da und vergisst oft einen Treffer' },
  mediumInfo: { en: 'Searches at random, but finishes what it hits', nl: 'Zoekt op goed geluk, maar maakt af wat het raakt', fr: 'Cherche au hasard, mais achève ce qu’il touche', de: 'Sucht auf gut Glück, bringt Treffer aber zu Ende' },
  hardInfo: { en: 'Searches the sea in a pattern', nl: 'Zoekt de zee af volgens een patroon', fr: 'Fouille la mer avec méthode', de: 'Sucht das Meer nach einem Muster ab' },
  expertInfo: { en: 'Works out where your ships are most likely', nl: 'Rekent uit waar je schepen het waarschijnlijkst liggen', fr: 'Calcule où vos navires sont sans doute', de: 'Berechnet, wo deine Schiffe am ehesten liegen' },
  fairPlay: { en: 'The computer never peeks at your ships.', nl: 'De computer gluurt nooit naar je schepen.', fr: 'L’ordinateur ne regarde jamais vos navires.', de: 'Der Computer schielt nie auf deine Schiffe.' },

  // The ships, by length
  ship5: { en: 'galleon', nl: 'galjoen', fr: 'galion', de: 'Galeone' },
  ship4: { en: 'carrack', nl: 'kraak', fr: 'caraque', de: 'Karacke' },
  ship3: { en: 'caravel', nl: 'karveel', fr: 'caravelle', de: 'Karavelle' },
  ship2: { en: 'sloop', nl: 'sloep', fr: 'chaloupe', de: 'Schaluppe' },
  ship1: { en: 'rowing boat', nl: 'roeiboot', fr: 'barque', de: 'Ruderboot' },
  across: { en: 'across', nl: 'horizontaal', fr: 'horizontal', de: 'waagerecht' },
  downward: { en: 'down', nl: 'verticaal', fr: 'vertical', de: 'senkrecht' },

  // The seas
  yourSea: { en: 'Your sea', nl: 'Jouw zee', fr: 'Votre mer', de: 'Dein Meer' },
  otherSea: { en: 'Sea of the other fleet', nl: 'Zee van de andere vloot', fr: 'Mer de l’autre flotte', de: 'Meer der anderen Flotte' },
  enlarge: { en: 'Enlarge: {name}', nl: 'Vergroot: {name}', fr: 'Agrandir : {name}', de: 'Vergrößern: {name}' },
  toSink: { en: 'To sink', nl: 'Nog te vinden', fr: 'À couler', de: 'Zu versenken' },
  theirFleet: { en: 'Their fleet', nl: 'Hun vloot', fr: 'Leur flotte', de: 'Ihre Flotte' },
  shipsLeft: { en: ['{n} ship left', '{n} ships left'], nl: ['nog {n} schip', 'nog {n} schepen'], fr: ['{n} navire restant', '{n} navires restants'], de: ['noch {n} Schiff', 'noch {n} Schiffe'] },
  isLand: { en: 'land', nl: 'land', fr: 'terre', de: 'Land' },
  isMiss: { en: 'miss', nl: 'mis', fr: 'raté', de: 'daneben' },
  isHit: { en: 'hit', nl: 'raak', fr: 'touché', de: 'Treffer' },
  isSunk: { en: 'sunk', nl: 'gezonken', fr: 'coulé', de: 'versenkt' },
  isAimed: { en: 'aimed here', nl: 'hierop gemikt', fr: 'visé', de: 'anvisiert' },
  notFired: { en: 'not fired yet', nl: 'nog niet beschoten', fr: 'pas encore visé', de: 'noch nicht beschossen' },

  // During the game
  shuffle: { en: 'Shuffle', nl: 'Schudden', fr: 'Mélanger', de: 'Mischen' },
  ready: { en: 'Ready', nl: 'Klaar', fr: 'Prêt', de: 'Fertig' },
  fire: { en: 'Fire!', nl: 'Vuur!', fr: 'Feu !', de: 'Feuer!' },
  placeShips: { en: 'Drag your ships into place. Tap a ship to turn it.', nl: 'Sleep je schepen op hun plaats. Tik op een schip om het te draaien.', fr: 'Faites glisser vos navires en place. Touchez un navire pour le tourner.', de: 'Zieh deine Schiffe an ihren Platz. Tippe auf ein Schiff, um es zu drehen.' },
  cannotLie: { en: 'The red ships cannot lie there', nl: 'De rode schepen kunnen daar niet liggen', fr: 'Les navires rouges ne peuvent pas être là', de: 'Die roten Schiffe können dort nicht liegen' },
  aim: { en: 'Tap a square to aim', nl: 'Tik op een vakje om te mikken', fr: 'Touchez une case pour viser', de: 'Tippe auf ein Feld, um zu zielen' },
  aimOneTap: { en: 'Tap a square to fire', nl: 'Tik op een vakje om te schieten', fr: 'Touchez une case pour tirer', de: 'Tippe auf ein Feld, um zu schießen' },
  aimMore: { en: ['Aim {n} more shot', 'Aim {n} more shots'], nl: ['Mik nog {n} schot', 'Mik nog {n} schoten'], fr: ['Visez encore {n} fois', 'Visez encore {n} fois'], de: ['Ziele noch {n}-mal', 'Ziele noch {n}-mal'] },
  readyToFire: { en: 'Aimed at {squares}', nl: 'Gemikt op {squares}', fr: 'Cible : {squares}', de: 'Ziel: {squares}' },
  hintFire: { en: 'A good shot: {square}', nl: 'Een goed schot: {square}', fr: 'Un bon tir : {square}', de: 'Ein guter Schuss: {square}' },
  missAt: { en: '{square}, miss', nl: '{square}, mis', fr: '{square}, raté', de: '{square}, daneben' },
  hitAt: { en: '{square}, hit!', nl: '{square}, raak!', fr: '{square}, touché !', de: '{square}, Treffer!' },
  hitCount: { en: ['{n} hit', '{n} hits'], nl: ['{n} treffer', '{n} treffers'], fr: ['{n} touché', '{n} touchés'], de: ['{n} Treffer', '{n} Treffer'] },
  missCount: { en: ['{n} miss', '{n} misses'], nl: ['{n} misser', '{n} missers'], fr: ['{n} raté', '{n} ratés'], de: ['{n} daneben', '{n} daneben'] },
  shipSunk: { en: 'Sunk: {ship}!', nl: 'Gezonken: {ship}!', fr: 'Coulé : {ship} !', de: 'Versenkt: {ship}!' },
  someoneFired: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  endSunk: { en: ['The whole fleet sunk with {n} shot, {percent} of them hits.', 'The whole fleet sunk with {n} shots, {percent} of them hits.'], nl: ['De hele vloot gezonken met {n} schot, {percent} was raak.', 'De hele vloot gezonken met {n} schoten, {percent} was raak.'], fr: ['Toute la flotte coulée en {n} tir, dont {percent} au but.', 'Toute la flotte coulée en {n} tirs, dont {percent} au but.'], de: ['Die ganze Flotte versenkt mit {n} Schuss, davon {percent} Treffer.', 'Die ganze Flotte versenkt mit {n} Schüssen, davon {percent} Treffer.'] },

  // Online, see online-fleet.js
  friendPlaces: { en: '{name} is still placing the ships', nl: '{name} is de schepen nog aan het leggen', fr: '{name} place encore ses navires', de: '{name} stellt noch die Schiffe auf' },
  waitForAnswer: { en: 'Fired at {squares}. You see where it lands as soon as {name} looks.', nl: 'Geschoten op {squares}. Je ziet waar het neerkomt zodra {name} kijkt.', fr: 'Tir en {squares}. Vous verrez le résultat dès que {name} regarde.', de: 'Schuss auf {squares}. Du siehst, was er trifft, sobald {name} nachsieht.' },
  lastCheck: { en: 'The whole fleet has sunk. When {name} opens the game, both fleets are shown and the battle counts.', nl: 'De hele vloot is gezonken. Als {name} het spel opent, worden beide vloten getoond en telt de slag.', fr: 'Toute la flotte a coulé. Quand {name} ouvrira le jeu, les deux flottes seront montrées et la bataille comptera.', de: 'Die ganze Flotte ist gesunken. Wenn {name} das Spiel öffnet, werden beide Flotten gezeigt und die Schlacht zählt.' },
  friendCheated: { en: 'The fleet of {name} does not fit the answers to your shots. So you win.', nl: 'De vloot van {name} klopt niet met de antwoorden op je schoten. Dus win jij.', fr: 'La flotte de {name} ne correspond pas aux réponses à vos tirs. Vous gagnez donc.', de: 'Die Flotte von {name} passt nicht zu den Antworten auf deine Schüsse. Also gewinnst du.' },
  youCheated: { en: 'Your fleet does not fit the answers that your phone gave. So {name} wins.', nl: 'Je vloot klopt niet met de antwoorden van je toestel. Dus wint {name}.', fr: 'Votre flotte ne correspond pas aux réponses de votre appareil. {name} gagne donc.', de: 'Deine Flotte passt nicht zu den Antworten deines Geräts. Also gewinnt {name}.' },

  // The folder that hides the screen while the phone goes to the other player
  battlePlans: { en: 'Battle plans', nl: 'Aanvalsplannen', fr: 'Plans de bataille', de: 'Schlachtpläne' },
  topSecret: { en: 'Top secret', nl: 'Topgeheim', fr: 'Top secret', de: 'Streng geheim' },
  stampEyes: { en: 'Eyes only: {name}', nl: 'Alleen voor de ogen van {name}', fr: 'Pour les yeux de {name} seulement', de: 'Nur für die Augen von {name}' },
  stampStaff: { en: 'Qualified personnel only', nl: 'Alleen voor bevoegd personeel', fr: 'Personnel qualifié uniquement', de: 'Nur für befugtes Personal' },
  stampBurn: { en: 'Burn after reading', nl: 'Verbranden na lezing', fr: 'À brûler après lecture', de: 'Nach dem Lesen verbrennen' },
  stampPeek: { en: 'Spies walk the plank', nl: 'Spionnen lopen over de plank', fr: 'Les espions, à la planche !', de: 'Spione gehen über die Planke' },
  stampAdmiral: { en: 'By order of the admiral', nl: 'Op bevel van de admiraal', fr: 'Par ordre de l’amiral', de: 'Auf Befehl des Admirals' },
  stampGulls: { en: 'No seagulls allowed', nl: 'Verboden voor meeuwen', fr: 'Interdit aux mouettes', de: 'Für Möwen verboten' },

  // How to play
  rulePlace: { en: 'You each hide a fleet in your own sea. Drag a ship to move it and tap it to turn it, or shuffle until you like it.', nl: 'Jullie verstoppen elk een vloot in je eigen zee. Sleep een schip om het te verplaatsen en tik erop om het te draaien, of schud tot het je bevalt.', fr: 'Chacun cache une flotte dans sa mer. Faites glisser un navire pour le déplacer, touchez-le pour le tourner, ou mélangez jusqu’à ce que cela vous plaise.', de: 'Beide verstecken eine Flotte im eigenen Meer. Zieh ein Schiff, um es zu bewegen, tippe darauf, um es zu drehen, oder mische, bis es dir gefällt.' },
  ruleFleet: { en: 'The fleet: {ships}. The number is how many squares a ship covers.', nl: 'De vloot: {ships}. Het getal zegt hoeveel vakjes een schip lang is.', fr: 'La flotte : {ships}. Le nombre indique combien de cases occupe un navire.', de: 'Die Flotte: {ships}. Die Zahl sagt, wie viele Felder ein Schiff lang ist.' },
  ruleFire: { en: 'Then you take turns to fire one shot at the other sea. Tap a square to aim, and tap it again or press Fire. A burst is a hit, a ring is a miss.', nl: 'Daarna schieten jullie om de beurt één keer op de andere zee. Tik op een vakje om te mikken, en tik nog eens of druk op Vuur. Een knal is raak, een ring is mis.', fr: 'Ensuite, chacun tire à son tour un coup sur l’autre mer. Touchez une case pour viser, puis touchez-la encore ou appuyez sur Feu. Une explosion est un coup au but, un anneau un raté.', de: 'Danach schießt ihr abwechselnd einmal auf das andere Meer. Tippe auf ein Feld, um zu zielen, und tippe noch einmal oder drücke Feuer. Eine Explosion ist ein Treffer, ein Ring ist daneben.' },
  ruleBroadside: { en: 'Then you take turns to fire a broadside: one shot for every ship you still have. All shots land together. A burst is a hit, a ring is a miss.', nl: 'Daarna geven jullie om de beurt de volle laag: één schot voor elk schip dat je nog hebt. Alle schoten vallen tegelijk. Een knal is raak, een ring is mis.', fr: 'Ensuite, chacun tire à son tour une bordée : un tir par navire qui lui reste. Tous les tirs tombent ensemble. Une explosion est un coup au but, un anneau un raté.', de: 'Danach feuert ihr abwechselnd eine Breitseite: ein Schuss für jedes Schiff, das du noch hast. Alle Schüsse landen zugleich. Eine Explosion ist ein Treffer, ein Ring ist daneben.' },
  ruleSink: { en: 'A ship sinks when all its squares are hit, and then you see it lie there. Whoever sinks the whole fleet wins.', nl: 'Een schip zinkt als al zijn vakjes geraakt zijn, en dan zie je het liggen. Wie de hele vloot laat zinken, wint.', fr: 'Un navire coule quand toutes ses cases sont touchées, et vous le voyez alors. Qui coule toute la flotte gagne.', de: 'Ein Schiff sinkt, wenn alle seine Felder getroffen sind, und dann siehst du es liegen. Wer die ganze Flotte versenkt, gewinnt.' },
  ruleFog: { en: 'A ship sinks when all its squares are hit, but in the fog nobody tells you. Whoever sinks the whole fleet wins.', nl: 'Een schip zinkt als al zijn vakjes geraakt zijn, maar in de mist vertelt niemand het je. Wie de hele vloot laat zinken, wint.', fr: 'Un navire coule quand toutes ses cases sont touchées, mais dans le brouillard personne ne vous le dit. Qui coule toute la flotte gagne.', de: 'Ein Schiff sinkt, wenn alle seine Felder getroffen sind, aber im Nebel sagt es dir niemand. Wer die ganze Flotte versenkt, gewinnt.' },
  ruleTouch: { en: 'Ships may lie side by side.', nl: 'Schepen mogen tegen elkaar liggen.', fr: 'Les navires peuvent se toucher.', de: 'Schiffe dürfen nebeneinanderliegen.' },
  ruleApart: { en: 'Ships may not touch, not even with a corner. So around a sunken ship there is only water.', nl: 'Schepen mogen elkaar niet raken, ook niet met een hoek. Rond een gezonken schip is er dus alleen water.', fr: 'Les navires ne peuvent pas se toucher, même par un coin. Autour d’un navire coulé, il n’y a donc que de l’eau.', de: 'Schiffe dürfen sich nicht berühren, auch nicht mit einer Ecke. Um ein versenktes Schiff herum ist also nur Wasser.' },
  ruleFireOn: { en: 'After a hit you fire again, until you miss.', nl: 'Na een treffer schiet je opnieuw, tot je mist.', fr: 'Après un coup au but, vous tirez encore, jusqu’au premier raté.', de: 'Nach einem Treffer schießt du noch einmal, bis du danebenschießt.' },
  ruleIslands: { en: 'Both seas have the same islands. No ship can lie there, and you cannot fire at them.', nl: 'In beide zeeën liggen dezelfde eilanden. Daar kan geen schip liggen, en je kunt er niet op schieten.', fr: 'Les deux mers ont les mêmes îles. Aucun navire ne peut s’y trouver, et on ne peut pas tirer dessus.', de: 'In beiden Meeren liegen dieselben Inseln. Dort kann kein Schiff liegen, und du kannst nicht darauf schießen.' },
  ruleFriend: { en: 'With two people on one phone, a secret folder covers the screen before every turn. Only open it when you hold the phone. You cannot take back a shot, because you have seen where it landed.', nl: 'Met twee op één toestel dekt een geheime map het scherm af voor elke beurt. Doe ze pas open als je het toestel vasthebt. Een schot kun je niet ongedaan maken, want je hebt gezien waar het viel.', fr: 'À deux sur un appareil, un dossier secret cache l’écran avant chaque tour. Ouvrez-le seulement quand vous tenez l’appareil. On ne peut pas reprendre un tir, car on a vu où il est tombé.', de: 'Zu zweit an einem Gerät verdeckt eine Geheimakte vor jedem Zug den Bildschirm. Öffne sie erst, wenn du das Gerät hältst. Einen Schuss kannst du nicht zurücknehmen, denn du hast gesehen, wo er gelandet ist.' },
  ruleOnline: { en: 'Online, your ships stay on your own phone. So after a shot you wait until the phone of your friend answers. At the end both phones show their fleet and check that every answer was right.', nl: 'Online blijven je schepen op je eigen toestel. Na een schot wacht je dus tot het toestel van je vriend antwoordt. Op het einde tonen beide toestellen hun vloot en kijken ze na of elk antwoord klopte.', fr: 'En ligne, vos navires restent sur votre appareil. Après un tir, vous attendez donc la réponse de l’appareil de votre ami. À la fin, les deux appareils montrent leur flotte et vérifient chaque réponse.', de: 'Online bleiben deine Schiffe auf deinem eigenen Gerät. Nach einem Schuss wartest du also, bis das Gerät deines Freundes antwortet. Am Ende zeigen beide Geräte ihre Flotte und prüfen, ob jede Antwort stimmte.' },
  ruleTip: { en: 'Tip: the small sea shows your own ships. Tap it to enlarge it.', nl: 'Tip: de kleine zee toont je eigen schepen. Tik erop om ze te vergroten.', fr: 'Astuce : la petite mer montre vos navires. Touchez-la pour l’agrandir.', de: 'Tipp: Das kleine Meer zeigt deine eigenen Schiffe. Tippe darauf, um es zu vergrößern.' },

  // Statistics
  statAccuracy: { en: 'Shots that hit', nl: 'Schoten die raak waren', fr: 'Tirs au but', de: 'Schüsse, die trafen' },
  statSunk: { en: 'Ships you sank', nl: 'Schepen die je liet zinken', fr: 'Navires coulés', de: 'Versenkte Schiffe' },
  statFewest: { en: 'Fewest shots, Classic', nl: 'Minste schoten, Klassiek', fr: 'Le moins de tirs, Classique', de: 'Wenigste Schüsse, Klassisch' }
};
