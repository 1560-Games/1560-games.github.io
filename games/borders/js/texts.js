/*
  Banners and Borders, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Players in all" are in board-match-texts.js.
  Texts about what somebody did have no verb that must agree, because the name can be "You".

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Banners and Borders', nl: 'Vaandels en grenzen', fr: 'Bannières et frontières', de: 'Banner und Grenzen' },

  // Ways to play
  classicAbout: { en: 'Hold two thirds of the Low Countries', nl: 'Verover twee derde van de Lage Landen', fr: 'Tenez deux tiers des anciens Pays-Bas', de: 'Halte zwei Drittel der alten Niederlande' },
  short: { en: 'Short', nl: 'Kort', fr: 'Court', de: 'Kurz' },
  shortAbout: { en: 'The most regions after eight rounds', nl: 'De meeste streken na acht rondes', fr: 'Le plus de régions après huit tours', de: 'Die meisten Gebiete nach acht Runden' },
  newLand: { en: 'New land', nl: 'Nieuw land', fr: 'Terre nouvelle', de: 'Neues Land' },
  newLandAbout: { en: 'A map that nobody has seen before', nl: 'Een kaart die nog niemand gezien heeft', fr: 'Une carte que personne n’a encore vue', de: 'Eine Karte, die noch niemand gesehen hat' },
  capitals: { en: 'Capitals', nl: 'Hoofdsteden', fr: 'Capitales', de: 'Hauptstädte' },
  capitalsAbout: { en: 'Lose your capital and you are out', nl: 'Verlies je hoofdstad en je ligt eruit', fr: 'Sans capitale, vous êtes éliminé', de: 'Ohne Hauptstadt bist du raus' },
  walls: { en: 'Walled towns', nl: 'Ommuurde steden', fr: 'Villes fortifiées', de: 'Befestigte Städte' },
  wallsAbout: { en: 'Seven towns are harder to take', nl: 'Zeven steden zijn moeilijker te veroveren', fr: 'Sept villes sont plus dures à prendre', de: 'Sieben Städte sind schwerer einzunehmen' },
  partners: { en: 'Partners', nl: 'Partners', fr: 'Partenaires', de: 'Partner' },
  partnersAbout: { en: 'Two against two', nl: 'Twee tegen twee', fr: 'Deux contre deux', de: 'Zwei gegen zwei' },
  conquest: { en: 'Everything', nl: 'Alles', fr: 'Tout', de: 'Alles' },
  conquestAbout: { en: 'Go on until one banner is left', nl: 'Ga door tot er één vaandel over is', fr: 'Jusqu’à la dernière bannière', de: 'Bis nur ein Banner übrig ist' },

  // Levels
  easyInfo: { en: 'Spreads its soldiers and often stops too soon', nl: 'Verspreidt zijn soldaten en stopt vaak te vroeg', fr: 'Disperse ses soldats et s’arrête souvent trop tôt', de: 'Verteilt seine Soldaten und hört oft zu früh auf' },
  mediumInfo: { en: 'Attacks well, but misjudges now and then', nl: 'Valt goed aan, maar schat het soms verkeerd in', fr: 'Attaque bien, mais se trompe parfois', de: 'Greift gut an, verschätzt sich aber manchmal' },
  hardInfo: { en: 'Knows every chance and wants whole lands', nl: 'Kent alle kansen en wil hele landen', fr: 'Connaît toutes les chances et vise des pays entiers', de: 'Kennt alle Chancen und will ganze Länder' },
  expertInfo: { en: 'Also tries out its plans in its head', nl: 'Probeert zijn plannen ook uit in zijn hoofd', fr: 'Essaie aussi ses plans dans sa tête', de: 'Spielt seine Pläne auch im Kopf durch' },
  fairPlay: { en: 'The computer throws the same dice as you.', nl: 'De computer gooit met dezelfde dobbelstenen als jij.', fr: 'L’ordinateur lance les mêmes dés que vous.', de: 'Der Computer hat dieselben Würfel wie du.' },

  // The lands of the Low Countries, and those of a new land
  land0: { en: 'Flanders', nl: 'Vlaanderen', fr: 'Flandre', de: 'Flandern' },
  land1: { en: 'Artois and Hainaut', nl: 'Artesië en Henegouwen', fr: 'Artois et Hainaut', de: 'Artois und Hennegau' },
  land2: { en: 'Brabant', nl: 'Brabant', fr: 'Brabant', de: 'Brabant' },
  land3: { en: 'Meuse and Ardennes', nl: 'Maas en Ardennen', fr: 'Meuse et Ardenne', de: 'Maas und Ardennen' },
  land4: { en: 'Holland and Zeeland', nl: 'Holland en Zeeland', fr: 'Hollande et Zélande', de: 'Holland und Zeeland' },
  land5: { en: 'Utrecht and Guelders', nl: 'Utrecht en Gelre', fr: 'Utrecht et Gueldre', de: 'Utrecht und Geldern' },
  land6: { en: 'The North', nl: 'Het Noorden', fr: 'Le Nord', de: 'Der Norden' },
  newLands0: { en: 'Heron land', nl: 'Reigerland', fr: 'Héronnie', de: 'Reiherland' },
  newLands1: { en: 'Fox land', nl: 'Vossenland', fr: 'Renardie', de: 'Fuchsland' },
  newLands2: { en: 'Hare land', nl: 'Hazenland', fr: 'Lièvrerie', de: 'Hasenland' },
  newLands3: { en: 'Owl land', nl: 'Uilenland', fr: 'Hiboulie', de: 'Eulenland' },
  newLands4: { en: 'Beaver land', nl: 'Beverland', fr: 'Castorie', de: 'Biberland' },
  newLands5: { en: 'Swan land', nl: 'Zwanenland', fr: 'Cygnie', de: 'Schwanenland' },
  newLands6: { en: 'Otter land', nl: 'Otterland', fr: 'Loutrie', de: 'Otterland' },

  // The regions
  dunkirk: { en: 'Dunkirk', nl: 'Duinkerke', fr: 'Dunkerque', de: 'Dünkirchen' },
  ypres: { en: 'Ypres', nl: 'Ieper', fr: 'Ypres', de: 'Ypern' },
  bruges: { en: 'Bruges', nl: 'Brugge', fr: 'Bruges', de: 'Brügge' },
  ghent: { en: 'Ghent', nl: 'Gent', fr: 'Gand', de: 'Gent' },
  lille: { en: 'Lille', nl: 'Rijsel', fr: 'Lille', de: 'Lille' },
  arras: { en: 'Arras', nl: 'Atrecht', fr: 'Arras', de: 'Arras' },
  tournai: { en: 'Tournai', nl: 'Doornik', fr: 'Tournai', de: 'Tournai' },
  valenciennes: { en: 'Valenciennes', nl: 'Valencijn', fr: 'Valenciennes', de: 'Valenciennes' },
  mons: { en: 'Mons', nl: 'Bergen', fr: 'Mons', de: 'Mons' },
  antwerp: { en: 'Antwerp', nl: 'Antwerpen', fr: 'Anvers', de: 'Antwerpen' },
  brussels: { en: 'Brussels', nl: 'Brussel', fr: 'Bruxelles', de: 'Brüssel' },
  leuven: { en: 'Leuven', nl: 'Leuven', fr: 'Louvain', de: 'Löwen' },
  breda: { en: 'Breda', nl: 'Breda', fr: 'Bréda', de: 'Breda' },
  denBosch: { en: 'Den Bosch', nl: 'Den Bosch', fr: 'Bois-le-Duc', de: 'Den Bosch' },
  namur: { en: 'Namur', nl: 'Namen', fr: 'Namur', de: 'Namur' },
  liege: { en: 'Liège', nl: 'Luik', fr: 'Liège', de: 'Lüttich' },
  maastricht: { en: 'Maastricht', nl: 'Maastricht', fr: 'Maastricht', de: 'Maastricht' },
  bastogne: { en: 'Bastogne', nl: 'Bastenaken', fr: 'Bastogne', de: 'Bastnach' },
  luxembourg: { en: 'Luxembourg', nl: 'Luxemburg', fr: 'Luxembourg', de: 'Luxemburg' },
  middelburg: { en: 'Middelburg', nl: 'Middelburg', fr: 'Middelbourg', de: 'Middelburg' },
  dordrecht: { en: 'Dordrecht', nl: 'Dordrecht', fr: 'Dordrecht', de: 'Dordrecht' },
  delft: { en: 'Delft', nl: 'Delft', fr: 'Delft', de: 'Delft' },
  amsterdam: { en: 'Amsterdam', nl: 'Amsterdam', fr: 'Amsterdam', de: 'Amsterdam' },
  alkmaar: { en: 'Alkmaar', nl: 'Alkmaar', fr: 'Alkmaar', de: 'Alkmaar' },
  utrecht: { en: 'Utrecht', nl: 'Utrecht', fr: 'Utrecht', de: 'Utrecht' },
  nijmegen: { en: 'Nijmegen', nl: 'Nijmegen', fr: 'Nimègue', de: 'Nimwegen' },
  zutphen: { en: 'Zutphen', nl: 'Zutphen', fr: 'Zutphen', de: 'Zutphen' },
  roermond: { en: 'Roermond', nl: 'Roermond', fr: 'Ruremonde', de: 'Roermond' },
  leeuwarden: { en: 'Leeuwarden', nl: 'Leeuwarden', fr: 'Leeuwarden', de: 'Leeuwarden' },
  groningen: { en: 'Groningen', nl: 'Groningen', fr: 'Groningue', de: 'Groningen' },
  zwolle: { en: 'Zwolle', nl: 'Zwolle', fr: 'Zwolle', de: 'Zwolle' },
  coevorden: { en: 'Coevorden', nl: 'Coevorden', fr: 'Coevorden', de: 'Coevorden' },

  // During the game
  putSoldiers: { en: ['Put down {n} new soldier: tap one of your regions', 'Put down {n} new soldiers: tap one of your regions'], nl: ['Zet {n} nieuwe soldaat neer: tik op een van je streken', 'Zet {n} nieuwe soldaten neer: tik op een van je streken'], fr: ['Placez {n} nouveau soldat : touchez une de vos régions', 'Placez {n} nouveaux soldats : touchez une de vos régions'], de: ['Stell {n} neuen Soldaten auf: Tippe auf eines deiner Gebiete', 'Stell {n} neue Soldaten auf: Tippe auf eines deiner Gebiete'] },
  allOf: { en: 'All {n}', nl: 'Alle {n}', fr: 'Les {n}', de: 'Alle {n}' },
  attackOrEnd: { en: 'Tap a region you want to attack, or end your turn', nl: 'Tik op een streek die je wilt aanvallen, of stop je beurt', fr: 'Touchez une région à attaquer, ou terminez votre tour', de: 'Tippe auf ein Gebiet, das du angreifen willst, oder beende deinen Zug' },
  pickTarget: { en: '{region}: which neighbour do you attack?', nl: '{region}: welke buur val je aan?', fr: '{region} : quel voisin attaquez-vous ?', de: '{region}: Welchen Nachbarn greifst du an?' },
  chance: { en: '{one} attacks {two}: {n}% chance if you storm it', nl: '{one} valt {two} aan: {n}% kans als je bestormt', fr: '{one} attaque {two} : {n} % de chances à l’assaut', de: '{one} greift {two} an: {n} % Chance beim Sturm' },
  oneThrow: { en: 'One throw', nl: 'Eén worp', fr: 'Un lancer', de: 'Ein Wurf' },
  storm: { en: 'Storm', nl: 'Bestorm', fr: 'Assaut', de: 'Stürmen' },
  back: { en: 'Back', nl: 'Terug', fr: 'Retour', de: 'Zurück' },
  march: { en: 'March', nl: 'Marcheer', fr: 'Marcher', de: 'Marschieren' },
  endTurn: { en: 'End turn', nl: 'Beurt klaar', fr: 'Fin du tour', de: 'Zug beenden' },
  howManyIn: { en: 'Taken! How many soldiers move to {region}?', nl: 'Veroverd! Hoeveel soldaten gaan naar {region}?', fr: 'Prise ! Combien de soldats entrent : {region} ?', de: 'Erobert! Wie viele Soldaten ziehen nach {region}?' },
  howManySoldiers: { en: 'Number of soldiers', nl: 'Aantal soldaten', fr: 'Nombre de soldats', de: 'Anzahl Soldaten' },
  moveIn: { en: 'Move in', nl: 'Trek binnen', fr: 'Entrer', de: 'Einziehen' },
  marchFrom: { en: 'March: tap the region your soldiers leave from', nl: 'Marcheren: tik op de streek waar je soldaten vertrekken', fr: 'Marche : touchez la région de départ', de: 'Marsch: Tippe auf das Gebiet, aus dem deine Soldaten kommen' },
  marchTo: { en: 'From {one}: tap the region they go to', nl: 'Uit {one}: tik op de streek waar ze heen gaan', fr: 'Départ {one} : touchez la région d’arrivée', de: 'Aus {one}: Tippe auf das Ziel' },
  marchHow: { en: 'From {one} to {two}. After this your turn ends', nl: 'Van {one} naar {two}. Daarna stopt je beurt', fr: 'De {one} à {two}. Ensuite votre tour est fini', de: 'Von {one} nach {two}. Danach endet dein Zug' },
  marchAndEnd: { en: 'March and end', nl: 'Marcheer en stop', fr: 'Marcher et finir', de: 'Marsch und Ende' },
  landBonus: { en: '{land}: +{n} for the whole land', nl: '{land}: +{n} voor het hele land', fr: '{land} : +{n} pour le pays entier', de: '{land}: +{n} für das ganze Land' },
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  nobody: { en: 'Nobody', nl: 'Niemand', fr: 'Personne', de: 'Niemand' },
  regionLabel: { en: '{region}, {name}: {n}', nl: '{region}, {name}: {n}', fr: '{region}, {name} : {n}', de: '{region}, {name}: {n}' },

  // What just happened
  didCall: { en: '{name}: the drums call {n} extra soldiers', nl: '{name}: de trommels roepen {n} extra soldaten', fr: '{name} : les tambours appellent {n} soldats de plus', de: '{name}: Die Trommeln rufen {n} Soldaten mehr' },
  didAdd: { en: '{name}: +{n} in {region}', nl: '{name}: +{n} in {region}', fr: '{name} : +{n}, {region}', de: '{name}: +{n} in {region}' },
  didMarch: { en: '{name}: {n} to {region}', nl: '{name}: {n} naar {region}', fr: '{name} : {n} vers {region}', de: '{name}: {n} nach {region}' },
  didTake: { en: '{name}: {region} taken! Lost: {one} against {two}', nl: '{name}: {region} veroverd! Verlies: {one} tegen {two}', fr: '{name} : {region}, prise ! Pertes : {one} contre {two}', de: '{name}: {region} erobert! Verluste: {one} gegen {two}' },
  didFight: { en: '{name}: {region} holds. Lost: {one} against {two}', nl: '{name}: {region} houdt stand. Verlies: {one} tegen {two}', fr: '{name} : {region} tient bon. Pertes : {one} contre {two}', de: '{name}: {region} hält stand. Verluste: {one} gegen {two}' },
  isOut: { en: 'Out of the game: {name}', nl: 'Uit het spel: {name}', fr: 'Hors jeu : {name}', de: 'Aus dem Spiel: {name}' },

  // Hints
  tryCall: { en: 'Trade your drums for soldiers now', nl: 'Ruil nu je trommels voor soldaten', fr: 'Échangez vos tambours contre des soldats', de: 'Tausche jetzt deine Trommeln gegen Soldaten' },
  tryAdd: { en: 'Put {n} in {region}', nl: 'Zet er {n} in {region}', fr: 'Placez-en {n} : {region}', de: 'Stell {n} nach {region}' },
  tryAttack: { en: 'Attack {two} from {one}: {n}% chance', nl: 'Val {two} aan vanuit {one}: {n}% kans', fr: 'Attaquez {two} depuis {one} : {n} % de chances', de: 'Greif {two} von {one} aus an: {n} % Chance' },
  tryGo: { en: 'Move {n}', nl: 'Verplaats er {n}', fr: 'Déplacez-en {n}', de: 'Verschiebe {n}' },
  tryMarch: { en: 'March with {n} from {one} to {two}', nl: 'Marcheer met {n} van {one} naar {two}', fr: 'Déplacez-en {n} : de {one} à {two}', de: 'Marschiere mit {n} von {one} nach {two}' },
  tryEnd: { en: 'Stop here and end your turn', nl: 'Hou hier op en stop je beurt', fr: 'Arrêtez-vous et terminez votre tour', de: 'Hör hier auf und beende deinen Zug' },

  // The lands
  lands: { en: 'The lands', nl: 'De landen', fr: 'Les pays', de: 'Die Länder' },
  landsInfo: { en: 'Whoever has a whole land gets extra soldiers every turn. The thick lines on the map are the borders between lands.', nl: 'Wie een heel land heeft, krijgt elke beurt extra soldaten. De dikke lijnen op de kaart zijn de grenzen tussen de landen.', fr: 'Qui a un pays entier reçoit des soldats en plus à chaque tour. Les lignes épaisses sont les frontières entre les pays.', de: 'Wer ein ganzes Land hat, bekommt jeden Zug mehr Soldaten. Die dicken Linien sind die Grenzen zwischen den Ländern.' },
  bonus: { en: 'Extra', nl: 'Extra', fr: 'Plus', de: 'Extra' },
  regionCount: { en: ['{n} region', '{n} regions'], nl: ['{n} streek', '{n} streken'], fr: ['{n} région', '{n} régions'], de: ['{n} Gebiet', '{n} Gebiete'] },
  newSoldiers: { en: 'New soldiers per turn', nl: 'Nieuwe soldaten per beurt', fr: 'Nouveaux soldats par tour', de: 'Neue Soldaten pro Zug' },
  playerLabel: { en: 'Regions: {n}, drums: {drums}', nl: 'Streken: {n}, trommels: {drums}', fr: 'Régions : {n}, tambours : {drums}', de: 'Gebiete: {n}, Trommeln: {drums}' },
  dice: { en: 'Attack: {one}. Defence: {two}', nl: 'Aanval: {one}. Verdediging: {two}', fr: 'Attaque : {one}. Défense : {two}', de: 'Angriff: {one}. Verteidigung: {two}' },

  // The end
  endAlone: { en: 'Nobody else is left.', nl: 'Er is niemand anders meer over.', fr: 'Il ne reste personne d’autre.', de: 'Es ist niemand sonst übrig.' },
  endShare: { en: '{n} of the {all} regions are under one banner.', nl: '{n} van de {all} streken staan onder één vaandel.', fr: '{n} des {all} régions sont sous une même bannière.', de: '{n} der {all} Gebiete stehen unter einem Banner.' },
  endTime: { en: 'After {rounds} rounds the most regions count.', nl: 'Na {rounds} rondes tellen de meeste streken.', fr: 'Après {rounds} tours, le plus de régions gagne.', de: 'Nach {rounds} Runden zählen die meisten Gebiete.' },
  regions: { en: 'Regions', nl: 'Streken', fr: 'Régions', de: 'Gebiete' },
  wholeLands: { en: 'Whole lands', nl: 'Hele landen', fr: 'Pays entiers', de: 'Ganze Länder' },
  soldiers: { en: 'Soldiers', nl: 'Soldaten', fr: 'Soldats', de: 'Soldaten' },
  statFastest: { en: 'Fastest win', nl: 'Snelste winst', fr: 'Victoire la plus rapide', de: 'Schnellster Sieg' },
  statRounds: { en: ['{n} round', '{n} rounds'], nl: ['{n} ronde', '{n} rondes'], fr: ['{n} tour', '{n} tours'], de: ['{n} Runde', '{n} Runden'] },
  statRegions: { en: 'Most regions', nl: 'Meeste streken', fr: 'Record de régions', de: 'Meiste Gebiete' },

  // How to play
  ruleGoal: { en: 'The first with {n} of the {all} regions wins.', nl: 'Wie eerst {n} van de {all} streken heeft, wint.', fr: 'Le premier à tenir {n} des {all} régions gagne.', de: 'Wer zuerst {n} der {all} Gebiete hat, gewinnt.' },
  ruleShort: { en: 'After {rounds} rounds, whoever has the most regions wins. With {n} of the {all} you win at once.', nl: 'Na {rounds} rondes wint wie de meeste streken heeft. Met {n} van de {all} win je meteen.', fr: 'Après {rounds} tours, le plus de régions gagne. Avec {n} des {all}, vous gagnez tout de suite.', de: 'Nach {rounds} Runden gewinnt, wer die meisten Gebiete hat. Mit {n} der {all} gewinnst du sofort.' },
  ruleAll: { en: 'Take all {all} regions. If that has not happened after {rounds} rounds, the most regions win.', nl: 'Verover alle {all} streken. Is dat na {rounds} rondes niet gelukt, dan winnen de meeste streken.', fr: 'Prenez les {all} régions. Si personne n’y arrive en {rounds} tours, le plus de régions gagne.', de: 'Erobere alle {all} Gebiete. Ist das nach {rounds} Runden nicht geschafft, gewinnen die meisten Gebiete.' },
  ruleCapitals: { en: 'Everybody has a capital, with a crown. Whoever loses it is out, and the rest of that land then belongs to nobody. The last one left wins.', nl: 'Iedereen heeft een hoofdstad, met een kroon. Wie die verliest, ligt eruit, en de rest is dan van niemand. Wie als laatste overblijft, wint.', fr: 'Chacun a une capitale, avec une couronne. Qui la perd est éliminé, et ses autres régions n’appartiennent plus à personne. Le dernier en jeu gagne.', de: 'Alle haben eine Hauptstadt mit einer Krone. Wer sie verliert, ist raus, und der Rest gehört dann niemandem. Wer als Letzter übrig bleibt, gewinnt.' },
  rulePartners: { en: 'Partners: you play together with the player opposite you. You cannot attack each other, your soldiers may march through each other’s land, and your regions count together.', nl: 'Partners: je speelt samen met de speler tegenover jou. Jullie kunnen elkaar niet aanvallen, mogen door elkaars land marcheren, en jullie streken tellen samen.', fr: 'Partenaires : vous jouez avec le joueur en face. Vous ne pouvez pas vous attaquer, vos soldats traversent les terres de l’autre, et vos régions comptent ensemble.', de: 'Partner: Du spielst mit dem Spieler gegenüber zusammen. Ihr könnt euch nicht angreifen, dürft durch das Land des anderen marschieren, und eure Gebiete zählen gemeinsam.' },
  ruleWalls: { en: 'Walls: the highest die of the defender counts one more there.', nl: 'Muren: de hoogste dobbelsteen van de verdediger telt er één meer.', fr: 'Remparts : le dé le plus haut du défenseur y compte un de plus.', de: 'Mauern: Der höchste Würfel des Verteidigers zählt dort eins mehr.' },
  ruleNew: { en: 'New land: every game has a new map with 32 regions in seven lands.', nl: 'Nieuw land: elk spel heeft een nieuwe kaart met 32 streken in zeven landen.', fr: 'Terre nouvelle : chaque partie a une nouvelle carte avec 32 régions dans sept pays.', de: 'Neues Land: Jedes Spiel hat eine neue Karte mit 32 Gebieten in sieben Ländern.' },
  ruleMuster: { en: 'Your turn starts with new soldiers: one for every three regions, and never fewer than {n}. Put them wherever you like in your own regions.', nl: 'Je beurt begint met nieuwe soldaten: één per drie streken, en nooit minder dan {n}. Zet ze waar je wilt in je eigen streken.', fr: 'Votre tour commence par de nouveaux soldats : un pour trois régions, et jamais moins de {n}. Placez-les où vous voulez dans vos régions.', de: 'Dein Zug beginnt mit neuen Soldaten: einer für je drei Gebiete, und nie weniger als {n}. Stell sie auf, wo du willst, in deinen eigenen Gebieten.' },
  ruleLands: { en: 'Whoever has a whole land gets extra soldiers. Tap the map button at the top to see how many.', nl: 'Wie een heel land heeft, krijgt extra soldaten. Tik bovenaan op de kaart om te zien hoeveel.', fr: 'Qui a un pays entier reçoit des soldats en plus. Touchez la carte en haut pour voir combien.', de: 'Wer ein ganzes Land hat, bekommt mehr Soldaten. Tippe oben auf die Karte, um zu sehen, wie viele.' },
  ruleAttack: { en: 'Attack a neighbour as often as you like. You throw up to three dice, the defender up to two. The highest dice are compared, then the second highest: the lower one loses a soldier, and with equal dice the defender wins. One soldier always stays at home.', nl: 'Val zo vaak aan als je wilt. Jij gooit met hoogstens drie dobbelstenen, de verdediger met hoogstens twee. De hoogste worden vergeleken, dan de tweede hoogste: de laagste verliest een soldaat, en bij gelijke stenen wint de verdediger. Eén soldaat blijft altijd thuis.', fr: 'Attaquez autant de fois que vous voulez. Vous lancez jusqu’à trois dés, le défenseur jusqu’à deux. On compare les plus hauts, puis les seconds : le plus bas perd un soldat, et à égalité le défenseur gagne. Un soldat reste toujours sur place.', de: 'Greif so oft an, wie du willst. Du wirfst bis zu drei Würfel, der Verteidiger bis zu zwei. Die höchsten werden verglichen, dann die zweithöchsten: Der niedrigere verliert einen Soldaten, bei Gleichstand gewinnt der Verteidiger. Ein Soldat bleibt immer zu Hause.' },
  ruleAdvance: { en: 'When a region falls, you choose how many soldiers move in: at least as many as you threw dice.', nl: 'Valt een streek, dan kies je hoeveel soldaten er binnentrekken: minstens zoveel als je dobbelstenen gooide.', fr: 'Quand une région tombe, choisissez combien de soldats y entrent : au moins autant que de dés lancés.', de: 'Fällt ein Gebiet, wählst du, wie viele Soldaten einziehen: mindestens so viele, wie du Würfel geworfen hast.' },
  ruleDrums: { en: 'In a turn in which you take a region you get a drum, up to {n}. At the start of your turn you can trade them for extra soldiers:', nl: 'In een beurt waarin je een streek verovert, krijg je een trommel, tot {n}. Aan het begin van je beurt kun je ze ruilen voor extra soldaten:', fr: 'Quand vous prenez une région pendant votre tour, vous recevez un tambour, jusqu’à {n}. Au début de votre tour, échangez-les contre des soldats :', de: 'In einem Zug, in dem du ein Gebiet eroberst, bekommst du eine Trommel, bis zu {n}. Am Anfang deines Zuges kannst du sie gegen Soldaten tauschen:' },
  ruleMarch: { en: 'At the end you may march once: move soldiers from one of your regions to another, through your own land. After that your turn is over.', nl: 'Op het einde mag je één keer marcheren: verplaats soldaten van een van je streken naar een andere, door je eigen land. Daarna is je beurt voorbij.', fr: 'À la fin, vous pouvez marcher une fois : déplacez des soldats d’une de vos régions à une autre, par vos terres. Ensuite votre tour est fini.', de: 'Am Ende darfst du einmal marschieren: Verschiebe Soldaten von einem deiner Gebiete in ein anderes, durch dein eigenes Land. Danach ist dein Zug vorbei.' },
  ruleNobody: { en: 'With two players, a third of the regions belongs to nobody. Those only defend themselves.', nl: 'Met twee spelers is een derde van de streken van niemand. Die verdedigen zich alleen.', fr: 'À deux joueurs, un tiers des régions n’appartient à personne. Elles ne font que se défendre.', de: 'Zu zweit gehört ein Drittel der Gebiete niemandem. Diese verteidigen sich nur.' },
  ruleTime: { en: 'After {n} rounds the most regions win.', nl: 'Na {n} rondes winnen de meeste streken.', fr: 'Après {n} tours, le plus de régions gagne.', de: 'Nach {n} Runden gewinnen die meisten Gebiete.' },
  ruleTip: { en: 'Tip: put your soldiers together at the border, and go for a small land first. Everything inside can do with one soldier.', nl: 'Tip: zet je soldaten samen aan de grens, en ga eerst voor een klein land. Binnenin volstaat één soldaat.', fr: 'Astuce : regroupez vos soldats à la frontière et visez d’abord un petit pays. À l’intérieur, un soldat suffit.', de: 'Tipp: Stell deine Soldaten zusammen an die Grenze und nimm dir zuerst ein kleines Land vor. Innen reicht ein Soldat.' }
};
