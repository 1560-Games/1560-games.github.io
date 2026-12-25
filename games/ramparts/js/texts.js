/*
  Roads and Ramparts, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Players in all" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Roads and Ramparts', nl: 'Wegen en wallen', fr: 'Routes et remparts', de: 'Wege und Wälle' },

  // Ways to play
  classicAbout: { en: 'Build the land with 64 tiles', nl: 'Bouw het land met 64 tegels', fr: 'Construisez le pays avec 64 tuiles', de: 'Baue das Land mit 64 Plättchen' },
  short: { en: 'Short', nl: 'Kort', fr: 'Court', de: 'Kurz' },
  shortAbout: { en: 'Half of the tiles, about ten minutes', nl: 'De helft van de tegels, zo’n tien minuten', fr: 'La moitié des tuiles, dix minutes environ', de: 'Die Hälfte der Plättchen, etwa zehn Minuten' },
  meadows: { en: 'Meadows', nl: 'Weiden', fr: 'Prairies', de: 'Wiesen' },
  meadowsAbout: { en: 'Flags in the fields count at the end', nl: 'Vlaggen in het veld tellen op het einde', fr: 'Les drapeaux dans les prés comptent à la fin', de: 'Fahnen im Feld zählen am Ende' },
  canals: { en: 'Canals', nl: 'Kanalen', fr: 'Canaux', de: 'Kanäle' },
  canalsAbout: { en: 'With 17 more tiles full of water', nl: 'Met 17 extra tegels vol water', fr: 'Avec 17 tuiles d’eau en plus', de: 'Mit 17 weiteren Plättchen voller Wasser' },
  island: { en: 'Island', nl: 'Eiland', fr: 'Île', de: 'Insel' },
  islandAbout: { en: 'A land of 7 by 7, and the coast closes everything', nl: 'Een land van 7 bij 7, en de kust sluit alles af', fr: 'Un pays de 7 sur 7, et la côte ferme tout', de: 'Ein Land von 7 mal 7, und die Küste schließt alles ab' },
  three: { en: 'Three tiles', nl: 'Drie tegels', fr: 'Trois tuiles', de: 'Drei Plättchen' },
  threeAbout: { en: 'Choose from three tiles every turn', nl: 'Kies elke beurt uit drie tegels', fr: 'Choisissez parmi trois tuiles à chaque tour', de: 'Wähle in jedem Zug aus drei Plättchen' },
  race: { en: 'Race', nl: 'Wedloop', fr: 'Course', de: 'Wettlauf' },
  raceAbout: { en: 'The first with 50 points wins', nl: 'Wie eerst 50 punten heeft, wint', fr: 'Le premier à 50 points gagne', de: 'Wer zuerst 50 Punkte hat, gewinnt' },
  partners: { en: 'Partners', nl: 'Partners', fr: 'Partenaires', de: 'Partner' },
  partnersAbout: { en: 'Two against two, with shared points', nl: 'Twee tegen twee, met gedeelde punten', fr: 'Deux contre deux, avec des points communs', de: 'Zwei gegen zwei, mit gemeinsamen Punkten' },

  // Levels
  easyInfo: { en: 'Often picks a poor place', nl: 'Kiest vaak een slechte plek', fr: 'Choisit souvent une mauvaise place', de: 'Wählt oft einen schlechten Platz' },
  mediumInfo: { en: 'Sees the points, but misses chances', nl: 'Ziet de punten, maar mist kansen', fr: 'Voit les points, mais rate des occasions', de: 'Sieht die Punkte, übersieht aber Chancen' },
  hardInfo: { en: 'Knows which tiles are left', nl: 'Weet welke tegels er nog zijn', fr: 'Sait quelles tuiles restent', de: 'Weiß, welche Plättchen übrig sind' },
  expertInfo: { en: 'Also plays its ideas a few turns ahead', nl: 'Speelt zijn ideeën ook een paar beurten vooruit', fr: 'Teste aussi ses idées quelques tours à l’avance', de: 'Spielt seine Ideen auch ein paar Züge voraus' },
  fairPlay: { en: 'The computer never looks at the order of the pile.', nl: 'De computer kijkt nooit naar de volgorde van de stapel.', fr: 'L’ordinateur ne regarde jamais l’ordre de la pile.', de: 'Der Computer schaut nie auf die Reihenfolge des Stapels.' },

  // During the game
  pickPlace: { en: 'Tap a place for this tile', nl: 'Tik op een plek voor deze tegel', fr: 'Touchez une place pour cette tuile', de: 'Tippe auf einen Platz für dieses Plättchen' },
  pickTile: { en: 'Pick a tile, then tap a place', nl: 'Kies een tegel en tik dan op een plek', fr: 'Choisissez une tuile, puis une place', de: 'Wähle ein Plättchen, dann einen Platz' },
  pickFlag: { en: 'Tap a ring on the big tile to plant a flag, or lay it without', nl: 'Tik op een ring op de grote tegel voor een vlag, of leg zonder', fr: 'Touchez un anneau sur la grande tuile pour un drapeau, ou posez sans', de: 'Tippe auf einen Ring am großen Plättchen für eine Fahne, oder lege ohne' },
  noFlagHere: { en: 'Everything here is taken. Lay the tile without a flag', nl: 'Alles is hier al bezet. Leg de tegel zonder vlag', fr: 'Tout est déjà pris ici. Posez la tuile sans drapeau', de: 'Hier ist alles besetzt. Lege das Plättchen ohne Fahne' },
  noFlagsLeft: { en: 'You have no flags left. Finish something to get one back', nl: 'Je vlaggen zijn op. Maak iets af om er een terug te krijgen', fr: 'Plus de drapeaux. Terminez quelque chose pour en récupérer un', de: 'Keine Fahnen mehr. Stelle etwas fertig, um eine zurückzubekommen' },
  flagDone: { en: '{what}: finished, {points}', nl: '{what}: klaar, {points}', fr: '{what} : fini, {points}', de: '{what}: fertig, {points}' },
  flagOpen: { en: '{what}: now worth {points}, open sides: {open}', nl: '{what}: nu {points} waard, open kanten: {open}', fr: '{what} : vaut {points}, côtés ouverts : {open}', de: '{what}: jetzt {points} wert, offene Seiten: {open}' },
  flagMill: { en: '{what}: now worth {points}, empty places around it: {open}', nl: '{what}: nu {points} waard, lege plekken eromheen: {open}', fr: '{what} : vaut {points}, places vides autour : {open}', de: '{what}: jetzt {points} wert, leere Plätze ringsum: {open}' },
  flagField: { en: '{what}: 3 points at the end for every finished town along it. Towns now: {towns}', nl: '{what}: op het einde 3 punten per voltooide stad die eraan ligt. Steden nu: {towns}', fr: '{what} : à la fin, 3 points par ville finie au bord. Villes : {towns}', de: '{what}: am Ende 3 Punkte je fertige Stadt daran. Städte jetzt: {towns}' },
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  thrownAway: { en: ['One tile fitted nowhere and is gone.', '{n} tiles fitted nowhere and are gone.'], nl: ['Eén tegel paste nergens en is weg.', '{n} tegels pasten nergens en zijn weg.'], fr: ['Une tuile n’allait nulle part : retirée.', '{n} tuiles n’allaient nulle part : retirées.'], de: ['Ein Plättchen passte nirgends und ist weg.', '{n} Plättchen passten nirgends und sind weg.'] },
  tryTile: { en: 'Try this place, without a flag', nl: 'Probeer deze plek, zonder vlag', fr: 'Essayez cette place, sans drapeau', de: 'Versuch diesen Platz, ohne Fahne' },
  tryFlag: { en: 'Try this place, with a flag on: {what}', nl: 'Probeer deze plek, met een vlag op: {what}', fr: 'Essayez cette place, avec un drapeau : {what}', de: 'Versuch diesen Platz, mit einer Fahne auf: {what}' },
  town: { en: 'Town', nl: 'Stad', fr: 'Ville', de: 'Stadt' },
  road: { en: 'Road', nl: 'Weg', fr: 'Route', de: 'Weg' },
  mill: { en: 'Mill', nl: 'Molen', fr: 'Moulin', de: 'Mühle' },
  canal: { en: 'Canal', nl: 'Kanaal', fr: 'Canal', de: 'Kanal' },
  field: { en: 'Meadow', nl: 'Weide', fr: 'Prairie', de: 'Wiese' },
  turnIt: { en: 'Turn', nl: 'Draaien', fr: 'Tourner', de: 'Drehen' },
  putIt: { en: 'Lay it', nl: 'Leggen', fr: 'Poser', de: 'Legen' },
  putWithFlag: { en: 'Lay with flag', nl: 'Leg met vlag', fr: 'Poser avec drapeau', de: 'Mit Fahne legen' },
  tilesLeft: { en: ['{n} tile left', '{n} tiles left'], nl: ['nog {n} tegel', 'nog {n} tegels'], fr: ['encore {n} tuile', 'encore {n} tuiles'], de: ['noch {n} Plättchen', 'noch {n} Plättchen'] },
  wholeMap: { en: 'Show the whole land', nl: 'Toon het hele land', fr: 'Voir tout le pays', de: 'Ganzes Land zeigen' },

  // For screen readers
  yourTile: { en: 'Your tile', nl: 'Jouw tegel', fr: 'Votre tuile', de: 'Dein Plättchen' },
  tileNumber: { en: 'Tile {n}', nl: 'Tegel {n}', fr: 'Tuile {n}', de: 'Plättchen {n}' },
  placeLabel: { en: 'Free place at {x}, {y}', nl: 'Vrije plek op {x}, {y}', fr: 'Place libre en {x}, {y}', de: 'Freier Platz bei {x}, {y}' },
  flagOn: { en: 'Flag on: {what}', nl: 'Vlag op: {what}', fr: 'Drapeau sur : {what}', de: 'Fahne auf: {what}' },
  pointsAndFlags: { en: 'Points: {points}, flags left: {flags}', nl: 'Punten: {points}, vlaggen over: {flags}', fr: 'Points : {points}, drapeaux restants : {flags}', de: 'Punkte: {points}, Fahnen übrig: {flags}' },

  // The end
  endScore: { en: 'Unfinished towns, roads and mills are counted too.', nl: 'Ook steden, wegen en molens die niet af zijn, tellen mee.', fr: 'Les villes, routes et moulins inachevés comptent aussi.', de: 'Auch unfertige Städte, Wege und Mühlen zählen mit.' },
  endRace: { en: '50 points are reached.', nl: 'De 50 punten zijn gehaald.', fr: 'Les 50 points sont atteints.', de: 'Die 50 Punkte sind erreicht.' },
  statMost: { en: 'Most points', nl: 'Meeste punten', fr: 'Record de points', de: 'Meiste Punkte' },
  statTown: { en: 'Biggest town', nl: 'Grootste stad', fr: 'Plus grande ville', de: 'Größte Stadt' },

  // How to play
  ruleLay: {
    en: 'Lay a tile against the land every turn. Roads must go on as roads, walls as towns and fields as fields.',
    nl: 'Leg elke beurt een tegel tegen het land aan. Wegen moeten doorlopen in wegen, steden in steden en velden in velden.',
    fr: 'À chaque tour, posez une tuile contre le pays. Une route doit continuer en route, une ville en ville et un pré en pré.',
    de: 'Lege in jedem Zug ein Plättchen an das Land an. Wege müssen an Wege, Städte an Städte und Felder an Felder stoßen.'
  },
  ruleFlag: {
    en: 'You may plant one flag on the tile you just laid: on a town, a road or a mill. Not when somebody already has a flag on that same town or road, however far away.',
    nl: 'Je mag één vlag planten op de tegel die je net legt: op een stad, een weg of een molen. Niet als iemand al een vlag heeft op diezelfde stad of weg, hoe ver weg ook.',
    fr: 'Vous pouvez planter un drapeau sur la tuile posée : sur une ville, une route ou un moulin. Mais pas si un drapeau se trouve déjà sur cette même ville ou route, même très loin.',
    de: 'Du darfst eine Fahne auf das gerade gelegte Plättchen stellen: auf eine Stadt, einen Weg oder eine Mühle. Nicht, wenn auf derselben Stadt oder demselben Weg schon eine Fahne steht, egal wie weit weg.'
  },
  ruleBack: {
    en: 'When something is finished, its flag brings points and comes back to you. If there are more flags on it, whoever has the most gets the points. With equal numbers, each of them gets all the points.',
    nl: 'Als iets af is, brengt de vlag punten op en krijg je ze terug. Staan er meer vlaggen, dan krijgt wie er de meeste heeft de punten. Bij gelijke aantallen krijgt elk van hen alle punten.',
    fr: 'Quand quelque chose est fini, le drapeau rapporte des points et vous revient. S’il y en a plusieurs, celui qui en a le plus reçoit les points. À égalité, chacun reçoit tous les points.',
    de: 'Ist etwas fertig, bringt die Fahne Punkte und kommt zu dir zurück. Stehen mehrere darauf, bekommt die Punkte, wer die meisten hat. Bei Gleichstand bekommt jeder alle Punkte.'
  },
  ruleTown: {
    en: 'Town: finished when the wall is closed all round. 2 points per tile and 2 more for every belfry (the tower with a clock).',
    nl: 'Stad: af als de wal helemaal rond is. 2 punten per tegel en 2 extra per belfort (de toren met de klok).',
    fr: 'Ville : finie quand le rempart est fermé. 2 points par tuile et 2 de plus par beffroi (la tour à horloge).',
    de: 'Stadt: fertig, wenn der Wall rundum geschlossen ist. 2 Punkte je Plättchen und 2 mehr für jeden Belfried (den Turm mit der Uhr).'
  },
  ruleRoad: {
    en: 'Road: finished when both ends stop at a village, a mill or a town gate, or when it goes round. 1 point per tile and 2 more for every town gate at its ends.',
    nl: 'Weg: af als beide uiteinden stoppen bij een dorp, een molen of een stadspoort, of als hij rond is. 1 punt per tegel en 2 extra per stadspoort aan een uiteinde.',
    fr: 'Route : finie quand ses deux bouts s’arrêtent à un village, un moulin ou une porte de ville, ou quand elle fait une boucle. 1 point par tuile et 2 de plus par porte de ville au bout.',
    de: 'Weg: fertig, wenn beide Enden an einem Dorf, einer Mühle oder einem Stadttor aufhören, oder wenn er im Kreis geht. 1 Punkt je Plättchen und 2 mehr für jedes Stadttor am Ende.'
  },
  ruleMill: {
    en: 'Mill: finished when there are tiles on all eight places around it. 9 points.',
    nl: 'Molen: af als er op alle acht plekken eromheen een tegel ligt. 9 punten.',
    fr: 'Moulin : fini quand les huit places autour ont une tuile. 9 points.',
    de: 'Mühle: fertig, wenn auf allen acht Plätzen ringsum ein Plättchen liegt. 9 Punkte.'
  },
  ruleEnd: {
    en: 'When the tiles run out, everything unfinished counts too: 1 point per tile and per belfry, and for a mill 1 point plus 1 for every tile around it. The most points win.',
    nl: 'Zijn de tegels op, dan telt ook alles wat niet af is: 1 punt per tegel en per belfort, en voor een molen 1 punt plus 1 per tegel eromheen. Wie de meeste punten heeft, wint.',
    fr: 'Quand il n’y a plus de tuiles, tout ce qui est inachevé compte aussi : 1 point par tuile et par beffroi, et pour un moulin 1 point plus 1 par tuile autour. Le plus de points gagne.',
    de: 'Sind die Plättchen aufgebraucht, zählt auch alles Unfertige: 1 Punkt je Plättchen und Belfried, und für eine Mühle 1 Punkt plus 1 für jedes Plättchen ringsum. Wer die meisten Punkte hat, gewinnt.'
  },
  ruleFlags: { en: 'You have {n} flags. A tile that fits nowhere is taken away.', nl: 'Je hebt {n} vlaggen. Een tegel die nergens past, gaat weg.', fr: 'Vous avez {n} drapeaux. Une tuile qui ne va nulle part est retirée.', de: 'Du hast {n} Fahnen. Ein Plättchen, das nirgends passt, kommt weg.' },
  ruleMeadows: {
    en: 'Meadows: you may also plant a flag in a field. It stays there until the end, and then brings 3 points for every finished town that lies along that meadow. Roads and walls are the borders of a meadow.',
    nl: 'Weiden: je mag ook een vlag in een veld planten. Die blijft er tot het einde en brengt dan 3 punten op voor elke voltooide stad die aan die weide ligt. Wegen en wallen zijn de grenzen van een weide.',
    fr: 'Prairies : vous pouvez aussi planter un drapeau dans un pré. Il y reste jusqu’à la fin et rapporte alors 3 points par ville finie au bord de cette prairie. Les routes et les remparts sont les limites d’une prairie.',
    de: 'Wiesen: Du darfst auch eine Fahne in ein Feld stellen. Sie bleibt bis zum Ende und bringt dann 3 Punkte für jede fertige Stadt, die an dieser Wiese liegt. Wege und Wälle sind die Grenzen einer Wiese.'
  },
  ruleCanals: {
    en: 'Canals: water must go on as water. A canal is finished when both ends stop at a pond or in the harbour of a town, or when it goes round: 2 points per tile. Unfinished it brings 1 per tile. A road crosses it with a bridge.',
    nl: 'Kanalen: water moet doorlopen in water. Een kanaal is af als beide uiteinden stoppen bij een vijver of in de haven van een stad, of als het rond is: 2 punten per tegel. Niet af brengt het 1 per tegel op. Een weg gaat er met een brug over.',
    fr: 'Canaux : l’eau doit continuer en eau. Un canal est fini quand ses deux bouts s’arrêtent à un étang ou dans le port d’une ville, ou quand il fait une boucle : 2 points par tuile. Inachevé, il rapporte 1 par tuile. Une route le traverse par un pont.',
    de: 'Kanäle: Wasser muss an Wasser stoßen. Ein Kanal ist fertig, wenn beide Enden an einem Teich oder im Hafen einer Stadt aufhören, oder wenn er im Kreis geht: 2 Punkte je Plättchen. Unfertig bringt er 1 je Plättchen. Ein Weg führt mit einer Brücke darüber.'
  },
  ruleIsland: {
    en: 'Island: the land is 7 by 7 places. At the coast everything stops: a road, a wall or a missing neighbour of a mill counts as closed there. When nothing fits any more, the game is over.',
    nl: 'Eiland: het land is 7 bij 7 plekken. Aan de kust stopt alles: een weg, een stad of een ontbrekende buur van een molen geldt daar als afgesloten. Past er niets meer, dan is het spel klaar.',
    fr: 'Île : le pays mesure 7 sur 7 places. Tout s’arrête à la côte : une route, une ville ou un voisin manquant d’un moulin y compte comme fermé. Quand plus rien ne va, la partie est finie.',
    de: 'Insel: Das Land ist 7 mal 7 Plätze groß. An der Küste endet alles: Ein Weg, eine Stadt oder ein fehlender Nachbar einer Mühle gilt dort als abgeschlossen. Passt nichts mehr, ist das Spiel aus.'
  },
  ruleThree: {
    en: 'Three tiles: everybody has three open tiles. Pick one of them every turn, and you get a new one.',
    nl: 'Drie tegels: iedereen heeft drie open tegels. Kies er elke beurt een, en je krijgt een nieuwe.',
    fr: 'Trois tuiles : chacun a trois tuiles visibles. Choisissez-en une à chaque tour, et vous en recevez une nouvelle.',
    de: 'Drei Plättchen: Jeder hat drei offene Plättchen. Wähle in jedem Zug eines, und du bekommst ein neues.'
  },
  ruleRace: {
    en: 'Race: the game ends as soon as somebody has 50 points. If nobody gets there, the last count decides.',
    nl: 'Wedloop: het spel stopt zodra iemand 50 punten heeft. Haalt niemand dat, dan beslist de eindtelling.',
    fr: 'Course : la partie s’arrête dès que quelqu’un a 50 points. Si personne n’y arrive, le décompte final décide.',
    de: 'Wettlauf: Das Spiel endet, sobald jemand 50 Punkte hat. Schafft es niemand, entscheidet die Endabrechnung.'
  },
  rulePartners: {
    en: 'Partners: you play together with the player opposite you. Your flags count together, and you share all points.',
    nl: 'Partners: je speelt samen met de speler tegenover jou. Jullie vlaggen tellen samen en jullie delen alle punten.',
    fr: 'Partenaires : vous jouez avec le joueur en face de vous. Vos drapeaux comptent ensemble et vous partagez tous les points.',
    de: 'Partner: Du spielst mit dem Spieler dir gegenüber zusammen. Eure Fahnen zählen gemeinsam, und ihr teilt alle Punkte.'
  },
  ruleHow: {
    en: 'Drag to move over the land, and use two fingers or the mouse wheel to enlarge it. Tap the same place again, or Turn, to turn the tile.',
    nl: 'Sleep om over het land te bewegen, en gebruik twee vingers of het muiswiel om te vergroten. Tik nog eens op dezelfde plek, of op Draaien, om de tegel te draaien.',
    fr: 'Glissez pour vous déplacer, et utilisez deux doigts ou la molette pour agrandir. Touchez encore la même place, ou Tourner, pour tourner la tuile.',
    de: 'Zieh, um dich über das Land zu bewegen, und vergrößere mit zwei Fingern oder dem Mausrad. Tippe noch einmal auf denselben Platz oder auf Drehen, um das Plättchen zu drehen.'
  },
  ruleTip: {
    en: 'Tip: keep a flag for later. Without flags you cannot use a good tile.',
    nl: 'Tip: hou een vlag achter de hand. Zonder vlaggen heb je niets aan een goede tegel.',
    fr: 'Astuce : gardez un drapeau en réserve. Sans drapeau, une bonne tuile ne sert à rien.',
    de: 'Tipp: Behalte eine Fahne in Reserve. Ohne Fahnen nützt dir ein gutes Plättchen nichts.'
  }
};
