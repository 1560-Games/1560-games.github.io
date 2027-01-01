/*
  Masks and Gables, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Players in all" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Masks and Gables', nl: 'Maskers en gevels', fr: 'Masques et pignons', de: 'Masken und Giebel' },

  // Ways to play
  classicAbout: { en: 'A secret mask every round, a street of seven houses', nl: 'Elke ronde een geheim masker, een straat van zeven huizen', fr: 'Un masque secret à chaque manche, une rue de sept maisons', de: 'Jede Runde eine geheime Maske, eine Straße aus sieben Häusern' },
  short: { en: 'Short', nl: 'Kort', fr: 'Court', de: 'Kurz' },
  shortAbout: { en: 'A street of five houses', nl: 'Een straat van vijf huizen', fr: 'Une rue de cinq maisons', de: 'Eine Straße aus fünf Häusern' },
  faces: { en: 'Other faces', nl: 'Andere gezichten', fr: 'Autres visages', de: 'Andere Gesichter' },
  facesAbout: { en: 'With the spy, the beggar and the painter', nl: 'Met de spion, de bedelaar en de schilder', fr: 'Avec l’espion, le mendiant et le peintre', de: 'Mit dem Spion, dem Bettler und dem Maler' },
  friendly: { en: 'Friendly', nl: 'Vriendelijk', fr: 'Amical', de: 'Freundlich' },
  friendlyAbout: { en: 'Nobody loses a turn, coins or houses', nl: 'Niemand verliest een beurt, munten of huizen', fr: 'Personne ne perd de tour, de pièces ni de maisons', de: 'Niemand verliert einen Zug, Münzen oder Häuser' },
  wonders: { en: 'Wonders', nl: 'Wonderen', fr: 'Merveilles', de: 'Wunder' },
  wondersAbout: { en: 'Everybody begins with a wonder in hand', nl: 'Iedereen begint met een wonder in de hand', fr: 'Chacun commence avec une merveille en main', de: 'Jeder beginnt mit einem Wunder auf der Hand' },
  partners: { en: 'Partners', nl: 'Partners', fr: 'Partenaires', de: 'Partner' },
  partnersAbout: { en: 'Two against two, streets of six houses', nl: 'Twee tegen twee, straten van zes huizen', fr: 'Deux contre deux, des rues de six maisons', de: 'Zwei gegen zwei, Straßen aus sechs Häusern' },

  // Levels
  easyInfo: { en: 'Picks a mask without much thought', nl: 'Kiest een masker zonder veel na te denken', fr: 'Choisit un masque sans trop réfléchir', de: 'Wählt eine Maske ohne viel nachzudenken' },
  mediumInfo: { en: 'Looks at coins, cards and colours', nl: 'Kijkt naar munten, kaarten en kleuren', fr: 'Regarde les pièces, les cartes et les couleurs', de: 'Achtet auf Münzen, Karten und Farben' },
  hardInfo: { en: 'Imagines which mask you may have', nl: 'Bedenkt welk masker jij kunt hebben', fr: 'Imagine quel masque vous pouvez avoir', de: 'Überlegt, welche Maske du haben kannst' },
  expertInfo: { en: 'Also thinks several rounds ahead', nl: 'Denkt ook enkele rondes vooruit', fr: 'Pense aussi plusieurs manches à l’avance', de: 'Denkt auch mehrere Runden voraus' },
  fairPlay: { en: 'The computer never looks at your mask or your cards.', nl: 'De computer kijkt nooit naar je masker of je kaarten.', fr: 'L’ordinateur ne regarde jamais votre masque ni vos cartes.', de: 'Der Computer schaut nie auf deine Maske oder deine Karten.' },

  // The masks
  bailiff: { en: 'Bailiff', nl: 'Baljuw', fr: 'Bailli', de: 'Vogt' },
  cutpurse: { en: 'Cutpurse', nl: 'Beurzensnijder', fr: 'Coupe-bourse', de: 'Beutelschneider' },
  conjurer: { en: 'Conjurer', nl: 'Goochelaar', fr: 'Escamoteur', de: 'Gaukler' },
  burgomaster: { en: 'Burgomaster', nl: 'Burgemeester', fr: 'Bourgmestre', de: 'Bürgermeister' },
  abbess: { en: 'Abbess', nl: 'Abdis', fr: 'Abbesse', de: 'Äbtissin' },
  merchant: { en: 'Merchant', nl: 'Koopman', fr: 'Marchand', de: 'Kaufmann' },
  builder: { en: 'Master builder', nl: 'Bouwmeester', fr: 'Bâtisseur', de: 'Baumeister' },
  captain: { en: 'Captain', nl: 'Kapitein', fr: 'Capitaine', de: 'Hauptmann' },
  spy: { en: 'Spy', nl: 'Spion', fr: 'Espion', de: 'Spion' },
  beggar: { en: 'Beggar', nl: 'Bedelaar', fr: 'Mendiant', de: 'Bettler' },
  painter: { en: 'Painter', nl: 'Schilder', fr: 'Peintre', de: 'Maler' },
  bailiffInfo: { en: 'Name a mask. Whoever wears it loses this turn, and gets 2 coins at the end of the round.', nl: 'Noem een masker. Wie het draagt, verliest die beurt en krijgt 2 munten op het einde van de ronde.', fr: 'Nommez un masque. Qui le porte perd ce tour et reçoit 2 pièces à la fin de la manche.', de: 'Nenne eine Maske. Wer sie trägt, verliert diesen Zug und bekommt am Ende der Runde 2 Münzen.' },
  cutpurseInfo: { en: 'Name a mask. You get half of the coins of whoever wears it, rounded up.', nl: 'Noem een masker. Je krijgt de helft van de munten van wie het draagt, naar boven afgerond.', fr: 'Nommez un masque. Vous recevez la moitié des pièces de qui le porte, arrondie vers le haut.', de: 'Nenne eine Maske. Du bekommst die Hälfte der Münzen von dem, der sie trägt, aufgerundet.' },
  conjurerInfo: { en: 'Swap all your cards with another player, or throw them all away and draw one more than you had.', nl: 'Ruil al je kaarten met een andere speler, of gooi ze allemaal weg en trek er één meer dan je had.', fr: 'Échangez toutes vos cartes avec un joueur, ou jetez-les toutes et piochez-en une de plus que vous n’en aviez.', de: 'Tausche alle Karten mit einem Mitspieler, oder wirf sie alle weg und zieh eine mehr, als du hattest.' },
  burgomasterInfo: { en: 'A coin for each of your yellow houses. You pick first in the next round.', nl: 'Een munt per geel huis van jou. Volgende ronde kies jij eerst.', fr: 'Une pièce par maison jaune à vous. Vous choisissez en premier à la manche suivante.', de: 'Eine Münze für jedes deiner gelben Häuser. In der nächsten Runde wählst du zuerst.' },
  abbessInfo: { en: 'A coin for each of your blue houses. Nobody can break down your houses this round.', nl: 'Een munt per blauw huis van jou. Niemand kan deze ronde je huizen slopen.', fr: 'Une pièce par maison bleue à vous. Personne ne peut démolir vos maisons cette manche.', de: 'Eine Münze für jedes deiner blauen Häuser. Niemand kann in dieser Runde deine Häuser abreißen.' },
  merchantInfo: { en: 'A coin for each of your green houses, and always 1 coin extra.', nl: 'Een munt per groen huis van jou, en altijd 1 munt extra.', fr: 'Une pièce par maison verte à vous, et toujours 1 pièce de plus.', de: 'Eine Münze für jedes deiner grünen Häuser, und immer 1 Münze extra.' },
  builderInfo: { en: '2 extra cards, and you may build three houses.', nl: '2 extra kaarten, en je mag drie huizen bouwen.', fr: '2 cartes de plus, et vous pouvez bâtir trois maisons.', de: '2 zusätzliche Karten, und du darfst drei Häuser bauen.' },
  captainInfo: { en: 'A coin for each of your red houses. You may break down one house of another player for 1 coin less than its price.', nl: 'Een munt per rood huis van jou. Je mag één huis van een ander slopen voor 1 munt minder dan de prijs.', fr: 'Une pièce par maison rouge à vous. Vous pouvez démolir une maison d’un autre pour 1 pièce de moins que son prix.', de: 'Eine Münze für jedes deiner roten Häuser. Du darfst ein Haus eines anderen für 1 Münze weniger als den Preis abreißen.' },
  spyInfo: { en: 'Take a card from another player, by chance.', nl: 'Pak een willekeurige kaart van een andere speler.', fr: 'Prenez une carte au hasard à un autre joueur.', de: 'Nimm einem Mitspieler eine zufällige Karte weg.' },
  beggarInfo: { en: 'Get 1 coin from everybody who has more coins than you.', nl: 'Krijg 1 munt van iedereen die meer munten heeft dan jij.', fr: 'Recevez 1 pièce de chaque joueur plus riche que vous.', de: 'Du bekommst 1 Münze von allen, die mehr Münzen haben als du.' },
  painterInfo: { en: 'A coin for every different colour in your street.', nl: 'Een munt voor elke andere kleur in je straat.', fr: 'Une pièce par couleur différente dans votre rue.', de: 'Eine Münze für jede verschiedene Farbe in deiner Straße.' },
  bailiffKind: { en: 'One extra card. Nobody is arrested.', nl: 'Eén extra kaart. Niemand wordt opgepakt.', fr: 'Une carte de plus. Personne n’est arrêté.', de: 'Eine zusätzliche Karte. Niemand wird verhaftet.' },
  cutpurseKind: { en: '2 extra coins from the town. Nobody is robbed.', nl: '2 extra munten van de stad. Niemand wordt bestolen.', fr: '2 pièces de plus de la ville. Personne n’est volé.', de: '2 zusätzliche Münzen von der Stadt. Niemand wird bestohlen.' },
  captainKind: { en: 'A coin for each of your red houses, and you may build two houses. Nothing is broken down.', nl: 'Een munt per rood huis van jou, en je mag twee huizen bouwen. Er wordt niets gesloopt.', fr: 'Une pièce par maison rouge à vous, et vous pouvez bâtir deux maisons. Rien n’est démoli.', de: 'Eine Münze für jedes deiner roten Häuser, und du darfst zwei Häuser bauen. Nichts wird abgerissen.' },

  // The houses, with their colours
  council: { en: 'yellow', nl: 'geel', fr: 'jaune', de: 'gelb' },
  faith: { en: 'blue', nl: 'blauw', fr: 'bleu', de: 'blau' },
  trade: { en: 'green', nl: 'groen', fr: 'vert', de: 'grün' },
  guard: { en: 'red', nl: 'rood', fr: 'rouge', de: 'rot' },
  wonder: { en: 'wonder', nl: 'wonder', fr: 'merveille', de: 'Wunder' },
  clerk: { en: 'Clerk’s office', nl: 'Griffie', fr: 'Greffe', de: 'Schreibstube' },
  court: { en: 'Court', nl: 'Rechtbank', fr: 'Tribunal', de: 'Gericht' },
  mansion: { en: 'Mansion', nl: 'Herenhuis', fr: 'Hôtel de maître', de: 'Herrenhaus' },
  townHall: { en: 'Town hall', nl: 'Stadhuis', fr: 'Hôtel de ville', de: 'Rathaus' },
  chapel: { en: 'Chapel', nl: 'Kapel', fr: 'Chapelle', de: 'Kapelle' },
  beguinage: { en: 'Beguinage', nl: 'Begijnhof', fr: 'Béguinage', de: 'Beginenhof' },
  abbey: { en: 'Abbey', nl: 'Abdij', fr: 'Abbaye', de: 'Abtei' },
  cathedral: { en: 'Cathedral', nl: 'Kathedraal', fr: 'Cathédrale', de: 'Kathedrale' },
  bakery: { en: 'Bakery', nl: 'Bakkerij', fr: 'Boulangerie', de: 'Bäckerei' },
  inn: { en: 'Inn', nl: 'Herberg', fr: 'Auberge', de: 'Herberge' },
  brewery: { en: 'Brewery', nl: 'Brouwerij', fr: 'Brasserie', de: 'Brauerei' },
  clothHall: { en: 'Cloth hall', nl: 'Lakenhal', fr: 'Halle aux draps', de: 'Tuchhalle' },
  crane: { en: 'Harbour crane', nl: 'Havenkraan', fr: 'Grue du port', de: 'Hafenkran' },
  exchange: { en: 'Exchange', nl: 'Beurs', fr: 'Bourse', de: 'Börse' },
  guardHouse: { en: 'Guardhouse', nl: 'Wachthuis', fr: 'Corps de garde', de: 'Wachhaus' },
  armoury: { en: 'Armoury', nl: 'Wapenkamer', fr: 'Armurerie', de: 'Rüstkammer' },
  cityGate: { en: 'City gate', nl: 'Stadspoort', fr: 'Porte de ville', de: 'Stadttor' },
  fortress: { en: 'Fortress', nl: 'Burcht', fr: 'Forteresse', de: 'Festung' },
  belfry: { en: 'Belfry', nl: 'Belfort', fr: 'Beffroi', de: 'Belfried' },
  printer: { en: 'Printer', nl: 'Drukkerij', fr: 'Imprimerie', de: 'Druckerei' },
  mint: { en: 'Mint', nl: 'Munthuis', fr: 'Monnaie', de: 'Münze' },
  studio: { en: 'Studio', nl: 'Atelier', fr: 'Atelier', de: 'Atelier' },
  masons: { en: 'Stone yard', nl: 'Steenkapperij', fr: 'Carrière', de: 'Steinmetz' },
  garden: { en: 'Herb garden', nl: 'Kruidentuin', fr: 'Jardin d’herbes', de: 'Kräutergarten' },
  treasury: { en: 'Treasury', nl: 'Schatkamer', fr: 'Trésor', de: 'Schatzkammer' },
  archive: { en: 'Archive', nl: 'Archief', fr: 'Archives', de: 'Archiv' },
  cityWall: { en: 'City wall', nl: 'Stadswal', fr: 'Rempart', de: 'Stadtmauer' },
  almshouse: { en: 'Almshouse', nl: 'Godshuis', fr: 'Hospice', de: 'Armenhaus' },
  belfryInfo: { en: '2 points extra at the end, and nobody can break it down.', nl: 'Op het einde 2 punten extra, en niemand kan het slopen.', fr: '2 points de plus à la fin, et personne ne peut le démolir.', de: 'Am Ende 2 Punkte mehr, und niemand kann ihn abreißen.' },
  printerInfo: { en: 'You draw three cards instead of two, and keep one.', nl: 'Je trekt drie kaarten in plaats van twee, en houdt er één.', fr: 'Vous piochez trois cartes au lieu de deux, et en gardez une.', de: 'Du ziehst drei Karten statt zwei und behältst eine.' },
  mintInfo: { en: 'You take three coins instead of two.', nl: 'Je neemt drie munten in plaats van twee.', fr: 'Vous prenez trois pièces au lieu de deux.', de: 'Du nimmst drei Münzen statt zwei.' },
  studioInfo: { en: 'Counts as every colour for coins, and as one missing colour at the end.', nl: 'Telt voor munten als elke kleur, en op het einde als één ontbrekende kleur.', fr: 'Compte comme chaque couleur pour les pièces, et comme une couleur manquante à la fin.', de: 'Zählt für Münzen als jede Farbe und am Ende als eine fehlende Farbe.' },
  masonsInfo: { en: 'Your next houses cost 1 coin less, but at least 1.', nl: 'Je volgende huizen kosten 1 munt minder, maar minstens 1.', fr: 'Vos maisons suivantes coûtent 1 pièce de moins, mais au moins 1.', de: 'Deine nächsten Häuser kosten 1 Münze weniger, aber mindestens 1.' },
  gardenInfo: { en: 'At the end 1 point for every different colour in your street.', nl: 'Op het einde 1 punt per verschillende kleur in je straat.', fr: 'À la fin, 1 point par couleur différente dans votre rue.', de: 'Am Ende 1 Punkt für jede verschiedene Farbe in deiner Straße.' },
  treasuryInfo: { en: 'At the end 1 point for every 2 coins, at most 5.', nl: 'Op het einde 1 punt per 2 munten, hoogstens 5.', fr: 'À la fin, 1 point pour 2 pièces, 5 au plus.', de: 'Am Ende 1 Punkt für je 2 Münzen, höchstens 5.' },
  archiveInfo: { en: 'At the end 1 point for every card in your hand, at most 5.', nl: 'Op het einde 1 punt per kaart in je hand, hoogstens 5.', fr: 'À la fin, 1 point par carte en main, 5 au plus.', de: 'Am Ende 1 Punkt für jede Karte auf der Hand, höchstens 5.' },
  cityWallInfo: { en: 'Breaking down your houses costs 2 coins more.', nl: 'Je huizen slopen kost 2 munten meer.', fr: 'Démolir vos maisons coûte 2 pièces de plus.', de: 'Deine Häuser abzureißen kostet 2 Münzen mehr.' },
  almshouseInfo: { en: 'If you end your turn without coins, you get 1.', nl: 'Eindig je je beurt zonder munten, dan krijg je er 1.', fr: 'Si vous finissez votre tour sans pièce, vous en recevez 1.', de: 'Beendest du deinen Zug ohne Münzen, bekommst du 1.' },

  // What you can do
  pickMask: { en: 'Pick a mask for this round', nl: 'Kies een masker voor deze ronde', fr: 'Choisissez un masque pour cette manche', de: 'Wähle eine Maske für diese Runde' },
  pickSecond: { en: 'Pick your second mask', nl: 'Kies je tweede masker', fr: 'Choisissez votre deuxième masque', de: 'Wähle deine zweite Maske' },
  dropMask: { en: 'Put a mask away. Nobody gets it', nl: 'Leg een masker weg. Niemand krijgt het', fr: 'Écartez un masque. Personne ne l’aura', de: 'Leg eine Maske weg. Niemand bekommt sie' },
  startTurn: { en: 'You are the {mask}. Take coins, or draw cards', nl: 'Jij bent de {mask}. Neem munten of trek kaarten', fr: 'Votre masque : {mask}. Prenez des pièces ou piochez', de: 'Deine Maske: {mask}. Nimm Münzen oder zieh Karten' },
  buildOrEnd: { en: 'Tap a card to build it, or end your turn', nl: 'Tik op een kaart om te bouwen, of beëindig je beurt', fr: 'Touchez une carte pour bâtir, ou finissez votre tour', de: 'Tippe auf eine Karte, um zu bauen, oder beende den Zug' },
  nothingToBuild: { en: 'You cannot build now. End your turn when you are ready', nl: 'Je kunt nu niet bouwen. Beëindig je beurt als je klaar bent', fr: 'Vous ne pouvez pas bâtir. Finissez votre tour quand vous voulez', de: 'Du kannst jetzt nicht bauen. Beende den Zug, wenn du fertig bist' },
  keepOne: { en: 'Which card do you keep?', nl: 'Welke kaart hou je?', fr: 'Quelle carte gardez-vous ?', de: 'Welche Karte behältst du?' },
  whoArrest: { en: 'Which mask do you arrest?', nl: 'Welk masker pak je op?', fr: 'Quel masque arrêtez-vous ?', de: 'Welche Maske verhaftest du?' },
  whoRob: { en: 'Which mask do you rob?', nl: 'Welk masker besteel je?', fr: 'Quel masque volez-vous ?', de: 'Welche Maske bestiehlst du?' },
  whoCards: { en: 'Whose cards do you want?', nl: 'Wiens kaarten wil je?', fr: 'Les cartes de qui voulez-vous ?', de: 'Wessen Karten willst du?' },
  tapHouse: { en: 'Tap a marked house in another street', nl: 'Tik op een gemarkeerd huis in een andere straat', fr: 'Touchez une maison marquée dans une autre rue', de: 'Tippe auf ein markiertes Haus in einer anderen Straße' },
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },

  // Buttons
  takeIt: { en: 'Pick', nl: 'Kiezen', fr: 'Choisir', de: 'Wählen' },
  dropIt: { en: 'Put away', nl: 'Wegleggen', fr: 'Écarter', de: 'Weglegen' },
  coinsButton: { en: ['Take {n} coin', 'Take {n} coins'], nl: ['Neem {n} munt', 'Neem {n} munten'], fr: ['Prendre {n} pièce', 'Prendre {n} pièces'], de: ['{n} Münze nehmen', '{n} Münzen nehmen'] },
  cardsButton: { en: 'Draw {n}, keep 1', nl: 'Trek er {n}, hou er 1', fr: 'Piocher {n}, garder 1', de: '{n} ziehen, 1 behalten' },
  incomeButton: { en: ['Collect {n} coin', 'Collect {n} coins'], nl: ['Int {n} munt', 'Int {n} munten'], fr: ['Encaisser {n} pièce', 'Encaisser {n} pièces'], de: ['{n} Münze kassieren', '{n} Münzen kassieren'] },
  arrestButton: { en: 'Arrest', nl: 'Oppakken', fr: 'Arrêter', de: 'Verhaften' },
  robButton: { en: 'Rob', nl: 'Bestelen', fr: 'Voler', de: 'Bestehlen' },
  swapButton: { en: 'Swap cards', nl: 'Kaarten ruilen', fr: 'Échanger', de: 'Karten tauschen' },
  swapWith: { en: 'With {name}: {n}', nl: 'Met {name}: {n}', fr: 'Avec {name} : {n}', de: 'Mit {name}: {n}' },
  freshButton: { en: 'All new cards', nl: 'Allemaal nieuwe', fr: 'Tout changer', de: 'Alle neu' },
  spyButton: { en: 'Take a card', nl: 'Pak een kaart', fr: 'Prendre une carte', de: 'Karte nehmen' },
  spyFrom: { en: 'From {name}: {n}', nl: 'Van {name}: {n}', fr: 'De {name} : {n}', de: 'Von {name}: {n}' },
  begButton: { en: 'Beg', nl: 'Bedelen', fr: 'Mendier', de: 'Betteln' },
  razeButton: { en: 'Break down', nl: 'Slopen', fr: 'Démolir', de: 'Abreißen' },
  razeFor: { en: 'Break down: {n}', nl: 'Slopen: {n}', fr: 'Démolir : {n}', de: 'Abreißen: {n}' },
  buildFor: { en: 'Build: {n}', nl: 'Bouwen: {n}', fr: 'Bâtir : {n}', de: 'Bauen: {n}' },
  keepIt: { en: 'Keep', nl: 'Houden', fr: 'Garder', de: 'Behalten' },
  endButton: { en: 'End turn', nl: 'Beurt klaar', fr: 'Fin du tour', de: 'Zug beenden' },
  back: { en: 'Back', nl: 'Terug', fr: 'Retour', de: 'Zurück' },

  // About a house
  houseAbout: { en: '{name}: {colour}, price {cost}.', nl: '{name}: {colour}, prijs {cost}.', fr: '{name} : {colour}, prix {cost}.', de: '{name}: {colour}, Preis {cost}.' },
  tooExpensive: { en: 'You do not have enough coins.', nl: 'Je hebt niet genoeg munten.', fr: 'Vous n’avez pas assez de pièces.', de: 'Du hast nicht genug Münzen.' },
  haveAlready: { en: 'It is in your street already.', nl: 'Dit staat al in je straat.', fr: 'Elle est déjà dans votre rue.', de: 'Das steht schon in deiner Straße.' },
  builtEnough: { en: 'You have built enough this turn.', nl: 'Je hebt genoeg gebouwd deze beurt.', fr: 'Vous avez assez bâti ce tour.', de: 'Du hast in diesem Zug genug gebaut.' },
  takeFirst: { en: 'First take coins or cards.', nl: 'Neem eerst munten of kaarten.', fr: 'Prenez d’abord des pièces ou des cartes.', de: 'Nimm zuerst Münzen oder Karten.' },

  // What happened, in short
  coins: { en: ['{n} coin', '{n} coins'], nl: ['{n} munt', '{n} munten'], fr: ['{n} pièce', '{n} pièces'], de: ['{n} Münze', '{n} Münzen'] },
  // What somebody did. These follow the name of a player or the word 'You', so they never have a verb that has to agree with it
  toYou: { en: 'you', nl: 'jou', fr: 'vous', de: 'dir' },
  didCoins: { en: 'took {coins}', nl: 'nam {coins}', fr: '{coins} de la réserve', de: '{coins} genommen' },
  didKeep: { en: 'drew cards and kept one', nl: 'trok kaarten en hield er één', fr: 'une carte piochée', de: 'eine Karte gezogen' },
  didIncome: { en: 'collected {coins}', nl: 'inde {coins}', fr: '{coins} de revenu', de: '{coins} kassiert' },
  didBonus: { en: '{coins} extra', nl: '{coins} extra', fr: '{coins} de plus', de: '{coins} extra' },
  didBonusCards: { en: ['{n} extra card', '{n} extra cards'], nl: ['{n} extra kaart', '{n} extra kaarten'], fr: ['{n} carte de plus', '{n} cartes de plus'], de: ['{n} zusätzliche Karte', '{n} zusätzliche Karten'] },
  didBuild: { en: 'built {house}', nl: 'bouwde: {house}', fr: 'construction : {house}', de: 'gebaut: {house}' },
  didArrest: { en: 'arrested the mask {mask}', nl: 'pakte een masker op: {mask}', fr: 'arrestation du masque {mask}', de: 'die Maske {mask} verhaftet' },
  didRob: { en: 'set out to rob the mask {mask}', nl: 'wilde een masker bestelen: {mask}', fr: 'masque à voler : {mask}', de: 'bestohlen wird die Maske {mask}' },
  didSwap: { en: 'swapped cards with {victim}', nl: 'ruilde kaarten met {victim}', fr: 'échange de cartes avec {victim}', de: 'Karten getauscht mit {victim}' },
  didFresh: { en: 'took all new cards', nl: 'nam allemaal nieuwe kaarten', fr: 'toutes les cartes changées', de: 'lauter neue Karten genommen' },
  didSpy: { en: 'took a card from {victim}', nl: 'pakte een kaart van {victim}', fr: 'une carte prise à {victim}', de: '{victim} eine Karte weggenommen' },
  didBeg: { en: 'begged {coins} together', nl: 'bedelde {coins} bij elkaar', fr: '{coins} en mendiant', de: '{coins} erbettelt' },
  didRaze: { en: 'broke down a house of {victim}: {house}', nl: 'sloopte een huis van {victim}: {house}', fr: 'démolition chez {victim} : {house}', de: 'bei {victim} abgerissen: {house}' },
  didLoot: { en: 'stole {coins} from {victim}', nl: 'stal {coins} van {victim}', fr: 'vol de {coins} à {victim}', de: '{victim} {coins} gestohlen' },
  didCaught: { en: 'arrested ({mask}), got {coins}', nl: 'opgepakt ({mask}), kreeg {coins}', fr: 'masque arrêté ({mask}), {coins} en échange', de: 'verhaftet ({mask}), dafür {coins}' },
  nowPlays: { en: 'Mask {n}, {mask}: {name}', nl: 'Masker {n}, {mask}: {name}', fr: 'Masque {n}, {mask} : {name}', de: 'Maske {n}, {mask}: {name}' },
  newRound: { en: 'A new round. First pick: {name}', nl: 'Een nieuwe ronde. Eerste keus: {name}', fr: 'Nouvelle manche. Premier choix : {name}', de: 'Eine neue Runde. Erste Wahl: {name}' },

  // The list of what happened
  story: { en: 'What happened', nl: 'Wat is er gebeurd', fr: 'Ce qui s’est passé', de: 'Was passiert ist' },
  thisRound: { en: 'This round', nl: 'Deze ronde', fr: 'Cette manche', de: 'Diese Runde' },
  lastRound: { en: 'Last round', nl: 'Vorige ronde', fr: 'Manche précédente', de: 'Letzte Runde' },
  nothingYet: { en: 'Nothing has happened yet.', nl: 'Er is nog niets gebeurd.', fr: 'Rien ne s’est encore passé.', de: 'Es ist noch nichts passiert.' },

  // Hints
  tryIt: { en: 'Good idea: {what}', nl: 'Goed idee: {what}', fr: 'Bonne idée : {what}', de: 'Gute Idee: {what}' },

  // For screen readers
  yourCards: { en: 'Your cards', nl: 'Je kaarten', fr: 'Vos cartes', de: 'Deine Karten' },
  masksInPlay: { en: 'The masks of this round', nl: 'De maskers van deze ronde', fr: 'Les masques de la manche', de: 'Die Masken dieser Runde' },
  playerState: { en: '{name}. Coins: {coins}, cards: {cards}, houses: {houses} of {goal}, points: {points}', nl: '{name}. Munten: {coins}, kaarten: {cards}, huizen: {houses} van {goal}, punten: {points}', fr: '{name}. Pièces : {coins}, cartes : {cards}, maisons : {houses} sur {goal}, points : {points}', de: '{name}. Münzen: {coins}, Karten: {cards}, Häuser: {houses} von {goal}, Punkte: {points}' },
  maskAway: { en: 'not in play', nl: 'doet niet mee', fr: 'hors jeu', de: 'nicht im Spiel' },
  maskArrested: { en: 'arrested', nl: 'opgepakt', fr: 'arrêté', de: 'verhaftet' },
  maskRobbed: { en: 'to be robbed', nl: 'wordt bestolen', fr: 'visé par le voleur', de: 'wird bestohlen' },

  // The end
  endInfo: { en: 'The prices of the houses are points, and then come the extras.', nl: 'De prijzen van de huizen zijn punten, en daar komen de extra’s bij.', fr: 'Les prix des maisons sont des points, puis viennent les bonus.', de: 'Die Preise der Häuser sind Punkte, dazu kommen die Extras.' },
  endHouses: { en: 'Houses', nl: 'Huizen', fr: 'Maisons', de: 'Häuser' },
  endColours: { en: 'All colours', nl: 'Alle kleuren', fr: 'Couleurs', de: 'Alle Farben' },
  endFinished: { en: 'Full street', nl: 'Volle straat', fr: 'Rue finie', de: 'Volle Straße' },
  endTogether: { en: 'Together', nl: 'Samen', fr: 'Ensemble', de: 'Zusammen' },
  endWonders: { en: 'Wonders', nl: 'Wonderen', fr: 'Merveilles', de: 'Wunder' },
  statMost: { en: 'Most points', nl: 'Meeste punten', fr: 'Record de points', de: 'Meiste Punkte' },
  statFirst: { en: 'Street full first', nl: 'Straat eerst vol', fr: 'Première rue finie', de: 'Erste volle Straße' },

  // How to play
  ruleGoal: {
    en: 'Build the finest street. As soon as somebody has {n} houses, the round is played to its end and the points are counted.',
    nl: 'Bouw de mooiste straat. Zodra iemand {n} huizen heeft, wordt de ronde uitgespeeld en worden de punten geteld.',
    fr: 'Bâtissez la plus belle rue. Dès que quelqu’un a {n} maisons, on finit la manche et on compte les points.',
    de: 'Baue die schönste Straße. Sobald jemand {n} Häuser hat, wird die Runde zu Ende gespielt und gezählt.'
  },
  rulePick: {
    en: 'Every round starts with picking masks in secret, one after the other. One mask is put away without anybody seeing it.',
    nl: 'Elke ronde begint met het geheim kiezen van maskers, om de beurt. Eén masker gaat weg zonder dat iemand het ziet.',
    fr: 'Chaque manche commence par le choix secret des masques, chacun son tour. Un masque est écarté sans que personne ne le voie.',
    de: 'Jede Runde beginnt damit, dass alle nacheinander heimlich Masken wählen. Eine Maske kommt ungesehen weg.'
  },
  ruleFour: { en: 'Two more masks lie open and do not play this round.', nl: 'Nog twee maskers liggen open en doen deze ronde niet mee.', fr: 'Deux autres masques sont visibles et ne jouent pas cette manche.', de: 'Zwei weitere Masken liegen offen und spielen in dieser Runde nicht mit.' },
  ruleThree: { en: 'With three players everybody wears two masks, and so has two turns in a round.', nl: 'Met drie spelers draagt iedereen twee maskers, en heeft dus twee beurten per ronde.', fr: 'À trois, chacun porte deux masques et joue donc deux fois par manche.', de: 'Zu dritt trägt jeder zwei Masken und ist also zweimal pro Runde dran.' },
  ruleTwo: { en: 'With two players everybody wears two masks, and in between you put masks away. So you have two turns in a round.', nl: 'Met twee spelers draagt iedereen twee maskers, en tussendoor leggen jullie maskers weg. Je hebt dus twee beurten per ronde.', fr: 'À deux, chacun porte deux masques, et vous en écartez entre-temps. Vous jouez donc deux fois par manche.', de: 'Zu zweit trägt jeder zwei Masken, und zwischendurch legt ihr Masken weg. Du bist also zweimal pro Runde dran.' },
  ruleCall: {
    en: 'Then the masks are called from 1 to 8. Whoever wears the mask shows it and has a turn.',
    nl: 'Daarna worden de maskers afgeroepen van 1 tot 8. Wie het masker draagt, toont het en is aan de beurt.',
    fr: 'Ensuite, les masques sont appelés de 1 à 8. Qui porte le masque le montre et joue.',
    de: 'Dann werden die Masken von 1 bis 8 aufgerufen. Wer die Maske trägt, zeigt sie und ist dran.'
  },
  ruleTurn: {
    en: 'In your turn you take 2 coins, or you draw 2 cards and keep one. Then you may build one house from your hand by paying its price. You never build the same house twice. You use the power of your mask whenever you like in your turn.',
    nl: 'In je beurt neem je 2 munten, of je trekt 2 kaarten en houdt er één. Daarna mag je één huis uit je hand bouwen door de prijs te betalen. Je bouwt nooit twee keer hetzelfde huis. De kracht van je masker gebruik je wanneer je wilt in je beurt.',
    fr: 'À votre tour, prenez 2 pièces, ou piochez 2 cartes et gardez-en une. Ensuite, vous pouvez bâtir une maison de votre main en payant son prix. On ne bâtit jamais deux fois la même maison. Utilisez le pouvoir de votre masque quand vous voulez pendant votre tour.',
    de: 'In deinem Zug nimmst du 2 Münzen, oder du ziehst 2 Karten und behältst eine. Danach darfst du ein Haus aus der Hand bauen, indem du den Preis zahlst. Dasselbe Haus baust du nie zweimal. Die Kraft deiner Maske nutzt du in deinem Zug, wann du willst.'
  },
  ruleMasks: { en: 'The masks:', nl: 'De maskers:', fr: 'Les masques :', de: 'Die Masken:' },
  ruleWonders: { en: 'The wonders:', nl: 'De wonderen:', fr: 'Les merveilles :', de: 'Die Wunder:' },
  rulePoints: {
    en: 'Points: the price of every house. 4 extra when all five colours are in your street, 3 extra for the first full street and 1 for others that are full in the same round. In a tie, the most coins win.',
    nl: 'Punten: de prijs van elk huis. 4 extra als alle vijf kleuren in je straat staan, 3 extra voor de eerste volle straat en 1 voor andere die in dezelfde ronde vol zijn. Bij gelijke stand wint wie de meeste munten heeft.',
    fr: 'Points : le prix de chaque maison. 4 de plus avec les cinq couleurs dans votre rue, 3 de plus pour la première rue finie et 1 pour les autres finies dans la même manche. À égalité, le plus de pièces gagne.',
    de: 'Punkte: der Preis jedes Hauses. 4 mehr, wenn alle fünf Farben in deiner Straße stehen, 3 mehr für die erste volle Straße und 1 für andere, die in derselben Runde voll werden. Bei Gleichstand gewinnen die meisten Münzen.'
  },
  ruleSafe: {
    en: 'The houses of a full street and of the abbess cannot be broken down.',
    nl: 'De huizen van een volle straat en van de abdis kunnen niet gesloopt worden.',
    fr: 'Les maisons d’une rue finie et celles de l’abbesse ne peuvent pas être démolies.',
    de: 'Die Häuser einer vollen Straße und die der Äbtissin können nicht abgerissen werden.'
  },
  rulePartners: {
    en: 'Partners: you play together with the player opposite you, and your points are added up. You do not know each other’s masks.',
    nl: 'Partners: je speelt samen met de speler tegenover jou, en jullie punten worden opgeteld. Jullie kennen elkaars masker niet.',
    fr: 'Partenaires : vous jouez avec le joueur en face, et vos points s’additionnent. Vous ne connaissez pas le masque de l’autre.',
    de: 'Partner: Du spielst mit dem Spieler gegenüber zusammen, und eure Punkte werden addiert. Keiner kennt die Masken des anderen.'
  },
  ruleTip: {
    en: 'Tip: do not always pick the mask that suits you best. The others can guess that one too.',
    nl: 'Tip: kies niet altijd het masker dat jou het best uitkomt. Dat raden de anderen ook.',
    fr: 'Astuce : ne prenez pas toujours le masque qui vous arrange le plus. Les autres le devinent aussi.',
    de: 'Tipp: Nimm nicht immer die Maske, die dir am besten passt. Das erraten die anderen auch.'
  }
};
