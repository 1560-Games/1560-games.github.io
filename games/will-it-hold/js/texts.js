/*
  1560 Games Will It Hold?, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n}, {name} and so on are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Will It Hold?', nl: 'Houdt het?', fr: 'Ça tiendra ?', de: 'Hält das?' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same place for everyone. Who is cheapest?', nl: 'Voor iedereen dezelfde plek. Wie bouwt het goedkoopst?', fr: 'Le même endroit pour tous. Qui sera le moins cher ?', de: 'Für alle derselbe Ort. Wer baut am billigsten?' },
  tour: { en: 'Building tour', nl: 'Bouwtocht', fr: 'Tournée', de: 'Bautour' },
  aboutTour: { en: 'Six bridges, as cheap as you can', nl: 'Zes bruggen, zo goedkoop mogelijk', fr: 'Six ponts, au moindre coût', de: 'Sechs Brücken, so billig wie möglich' },
  strongest: { en: 'Strongest bridge', nl: 'Sterkste brug', fr: 'Pont le plus solide', de: 'Stärkste Brücke' },
  aboutStrongest: { en: 'With a budget. How many tonnes can it carry?', nl: 'Met een budget. Hoeveel ton kan ze dragen?', fr: 'Avec un budget. Combien de tonnes portera-t-il ?', de: 'Mit einem Budget. Wie viele Tonnen trägt sie?' },
  free: { en: 'Free building', nl: 'Vrij bouwen', fr: 'Construction libre', de: 'Freies Bauen' },
  aboutFree: { en: 'No goal, just try things', nl: 'Zonder doel, gewoon proberen', fr: 'Sans objectif, juste pour essayer', de: 'Ohne Ziel, einfach ausprobieren' },
  aboutTimber: { en: 'Four bridges of only timber', nl: 'Vier bruggen van alleen hout', fr: 'Quatre ponts tout en bois', de: 'Vier Brücken nur aus Holz' },
  aboutTrain: { en: 'Four bridges for 88 tonnes', nl: 'Vier bruggen voor 88 ton', fr: 'Quatre ponts pour 88 tonnes', de: 'Vier Brücken für 88 Tonnen' },
  fewest: { en: 'Fewest bars', nl: 'Minste staven', fr: 'Moins de barres', de: 'Wenigste Stäbe' },
  aboutFewest: { en: 'Four bridges, money does not matter', nl: 'Vier bruggen, geld speelt geen rol', fr: 'Quatre ponts, l’argent ne compte pas', de: 'Vier Brücken, Geld spielt keine Rolle' },

  aboutEasy: { en: 'Up to 16 metres, no heavy lorries', nl: 'Tot 16 meter, geen zware vrachtwagens', fr: 'Jusqu’à 16 mètres, sans poids lourds', de: 'Bis 16 Meter, ohne schwere Laster' },
  aboutMedium: { en: 'Up to 20 metres, for lorries too', nl: 'Tot 20 meter, ook voor zware vrachtwagens', fr: 'Jusqu’à 20 mètres, poids lourds compris', de: 'Bis 20 Meter, auch für schwere Laster' },
  aboutHard: { en: 'Up to 24 metres, with little room', nl: 'Tot 24 meter, met weinig plaats', fr: 'Jusqu’à 24 mètres, avec peu de place', de: 'Bis 24 Meter, mit wenig Platz' },
  short: { en: 'Short', nl: 'Kort', fr: 'Court', de: 'Kurz' },
  aboutShort: { en: '12 metres', nl: '12 meter', fr: '12 mètres', de: '12 Meter' },
  middle: { en: 'In between', nl: 'Ertussenin', fr: 'Moyen', de: 'Mittellang' },
  aboutMiddle: { en: '16 metres', nl: '16 meter', fr: '16 mètres', de: '16 Meter' },
  long: { en: 'Long', nl: 'Lang', fr: 'Long', de: 'Lang' },
  aboutLong: { en: '24 metres', nl: '24 meter', fr: '24 mètres', de: '24 Meter' },
  pickRules: { en: 'Pick a length.', nl: 'Kies een lengte.', fr: 'Choisissez une longueur.', de: 'Wähle eine Länge.' },
  otherRules: { en: 'Other length', nl: 'Andere lengte', fr: 'Autre longueur', de: 'Andere Länge' },

  // Materials and vehicles
  timber: { en: 'Timber', nl: 'Hout', fr: 'Bois', de: 'Holz' },
  steel: { en: 'Steel', nl: 'Staal', fr: 'Acier', de: 'Stahl' },
  cable: { en: 'Cable', nl: 'Kabel', fr: 'Câble', de: 'Seil' },
  road: { en: 'Road', nl: 'Wegdek', fr: 'Route', de: 'Fahrbahn' },
  erase: { en: 'Erase', nl: 'Wissen', fr: 'Effacer', de: 'Löschen' },
  perMetre: { en: '{n}/m', nl: '{n}/m', fr: '{n}/m', de: '{n}/m' },
  van: { en: 'Van', nl: 'Bestelwagen', fr: 'Camionnette', de: 'Lieferwagen' },
  truck: { en: 'Truck', nl: 'Vrachtwagen', fr: 'Camion', de: 'Lkw' },
  lorry: { en: 'Heavy lorry', nl: 'Oplegger', fr: 'Semi-remorque', de: 'Sattelzug' },
  train: { en: 'Train', nl: 'Trein', fr: 'Train', de: 'Zug' },
  vehicleOf: { en: '{name}, {n} tonnes', nl: '{name}, {n} ton', fr: '{name}, {n} tonnes', de: '{name}, {n} Tonnen' },

  // While playing
  dragToBuild: { en: 'Drag from dot to dot', nl: 'Sleep van punt naar punt', fr: 'Glissez d’un point à l’autre', de: 'Ziehe von Punkt zu Punkt' },
  materials: { en: 'Materials', nl: 'Materialen', fr: 'Matériaux', de: 'Materialien' },
  test: { en: 'Test', nl: 'Testen', fr: 'Tester', de: 'Testen' },
  example: { en: 'Example', nl: 'Voorbeeld', fr: 'Exemple', de: 'Beispiel' },
  exampleShown: { en: 'A bridge that holds', nl: 'Een brug die houdt', fr: 'Un pont qui tient', de: 'Eine Brücke, die hält' },
  placeOf: { en: 'Place {n}/{all}', nl: 'Plek {n}/{all}', fr: 'Lieu {n}/{all}', de: 'Ort {n}/{all}' },
  goal: { en: 'Goal {n}', nl: 'Doel {n}', fr: 'Objectif {n}', de: 'Ziel {n}' },
  budget: { en: 'Budget {n}', nl: 'Budget {n}', fr: 'Budget {n}', de: 'Budget {n}' },
  tooDear: { en: 'Too expensive', nl: 'Te duur', fr: 'Trop cher', de: 'Zu teuer' },
  bars: { en: ['{n} bar', '{n} bars'], nl: ['{n} staaf', '{n} staven'], fr: ['{n} barre', '{n} barres'], de: ['{n} Stab', '{n} Stäbe'] },
  barsWord: { en: 'bars', nl: 'staven', fr: 'barres', de: 'Stäbe' },
  tonnes: { en: ['{n} tonne', '{n} tonnes'], nl: ['{n} ton', '{n} ton'], fr: ['{n} tonne', '{n} tonnes'], de: ['{n} Tonne', '{n} Tonnen'] },
  metres: { en: '{n} m', nl: '{n} m', fr: '{n} m', de: '{n} m' },
  notHere: { en: 'Not possible here', nl: 'Kan hier niet', fr: 'Impossible ici', de: 'Hier geht das nicht' },
  roadThere: { en: 'The road is here already', nl: 'Hier ligt de weg al', fr: 'La route est déjà là', de: 'Hier liegt schon die Straße' },
  noLength: { en: 'Too short', nl: 'Te kort', fr: 'Trop court', de: 'Zu kurz' },
  pulled: { en: 'pulled', nl: 'trek', fr: 'traction', de: 'Zug' },
  pushed: { en: 'pushed', nl: 'druk', fr: 'compression', de: 'Druck' },

  // The pop-up after a ride
  itHolds: { en: 'It holds!', nl: 'Ze houdt!', fr: 'Il tient !', de: 'Sie hält!' },
  itBroke: { en: 'It did not hold', nl: 'Ze houdt niet', fr: 'Il n’a pas tenu', de: 'Sie hält nicht' },
  underGoal: { en: 'Below the goal of {n}. Well done!', nl: 'Onder het doel van {n}. Knap!', fr: 'Sous l’objectif de {n}. Bravo !', de: 'Unter dem Ziel von {n}. Stark!' },
  onGoal: { en: 'Exactly the goal of {n}.', nl: 'Precies het doel van {n}.', fr: 'Exactement l’objectif de {n}.', de: 'Genau das Ziel von {n}.' },
  overGoal: { en: 'The goal is {n}.', nl: 'Het doel is {n}.', fr: 'L’objectif est de {n}.', de: 'Das Ziel ist {n}.' },
  busiest: { en: 'The busiest bar uses {percent} of its strength ({name}, {way}).', nl: 'De zwaarst belaste staaf gebruikt {percent} van haar sterkte ({name}, {way}).', fr: 'La barre la plus sollicitée utilise {percent} de sa résistance ({name}, {way}).', de: 'Der am stärksten belastete Stab nutzt {percent} seiner Festigkeit ({name}, {way}).' },
  weakest: { en: 'One tonne more and it breaks. The busiest bar is at {percent} ({name}, {way}).', nl: 'Eén ton meer en ze breekt. De zwaarst belaste staaf zit op {percent} ({name}, {way}).', fr: 'Une tonne de plus et il casse. La barre la plus sollicitée est à {percent} ({name}, {way}).', de: 'Eine Tonne mehr, und sie bricht. Der am stärksten belastete Stab liegt bei {percent} ({name}, {way}).' },
  sagText: { en: 'The road went down {n} mm.', nl: 'Het wegdek zakte {n} mm door.', fr: 'La route a fléchi de {n} mm.', de: 'Die Fahrbahn senkte sich um {n} mm.' },
  whyLoose: {
    en: 'A joint could move freely, even without a vehicle. It has a yellow ring now. Make triangles: a square can tilt, a triangle cannot.',
    nl: 'Een knoop kon vrij bewegen, zelfs zonder voertuig. Er staat nu een gele ring rond. Maak driehoeken: een vierkant kan scheefzakken, een driehoek niet.',
    fr: 'Un nœud pouvait bouger librement, même sans véhicule. Il a maintenant un anneau jaune. Faites des triangles : un carré se déforme, un triangle non.',
    de: 'Ein Knoten konnte sich frei bewegen, sogar ohne Fahrzeug. Er hat jetzt einen gelben Ring. Baue Dreiecke: Ein Viereck kann kippen, ein Dreieck nicht.'
  },
  whyPushed: { en: 'A bar buckled because it was pushed too hard ({name}).', nl: 'Een staaf knikte uit, want er stond te veel druk op ({name}).', fr: 'Une barre a flambé : trop de compression ({name}).', de: 'Ein Stab ist ausgeknickt, der Druck war zu groß ({name}).' },
  whyPulled: { en: 'A bar snapped because it was pulled too hard ({name}).', nl: 'Een staaf brak, want er stond te veel trek op ({name}).', fr: 'Une barre a rompu : trop de traction ({name}).', de: 'Ein Stab ist gerissen, der Zug war zu groß ({name}).' },
  whyRoad: { en: 'The road itself broke.', nl: 'Het wegdek zelf brak.', fr: 'La route elle-même a cassé.', de: 'Die Fahrbahn selbst ist gebrochen.' },
  whyTip: { en: 'A stronger material, a shorter bar or a higher bridge helps.', nl: 'Een sterker materiaal, een kortere staaf of een hogere brug helpt.', fr: 'Un matériau plus solide, une barre plus courte ou un pont plus haut aide.', de: 'Ein stärkeres Material, ein kürzerer Stab oder eine höhere Brücke hilft.' },
  nextPlace: { en: 'Next place', nl: 'Volgende plek', fr: 'Lieu suivant', de: 'Nächster Ort' },
  finish: { en: 'Finish', nl: 'Klaar', fr: 'Terminer', de: 'Fertig' },
  improve: { en: 'Improve this bridge', nl: 'Deze brug verbeteren', fr: 'Améliorer ce pont', de: 'Diese Brücke verbessern' },
  buildOn: { en: 'Go on building', nl: 'Verder bouwen', fr: 'Continuer à construire', de: 'Weiterbauen' },

  // How to play
  showForces: { en: 'Show the forces', nl: 'Toon de krachten', fr: 'Afficher les forces', de: 'Kräfte anzeigen' },
  showForcesInfo: { en: 'In percent of what a bar can take', nl: 'In procent van wat een staaf aankan', fr: 'En pourcentage de ce que supporte une barre', de: 'In Prozent dessen, was ein Stab aushält' },
  ruleBuild: {
    en: 'The road is there, but nothing holds it. Drag from dot to dot to place a bar, or tap one dot and then the other. The same bar in another material replaces it. With Erase, tap a bar. Then tap Test.',
    nl: 'De weg ligt er al, maar niets houdt hem tegen. Sleep van punt naar punt om een staaf te plaatsen, of tik op het ene punt en dan op het andere. Dezelfde staaf in een ander materiaal vervangt ze. Met Wissen tik je op een staaf. Tik daarna op Testen.',
    fr: 'La route est là, mais rien ne la soutient. Glissez d’un point à l’autre pour poser une barre, ou touchez un point puis l’autre. La même barre dans un autre matériau la remplace. Avec Effacer, touchez une barre. Touchez ensuite Tester.',
    de: 'Die Straße liegt schon da, aber nichts hält sie. Ziehe von Punkt zu Punkt, um einen Stab zu setzen, oder tippe erst auf den einen und dann auf den anderen Punkt. Derselbe Stab in einem anderen Material ersetzt ihn. Mit Löschen tippst du auf einen Stab. Tippe danach auf Testen.'
  },
  ruleTriangles: {
    en: 'Think in triangles: they keep their shape. The yellow triangles are fixed points that you can push and pull on.',
    nl: 'Denk in driehoeken: die houden hun vorm. De gele driehoekjes zijn steunpunten waarop je kunt duwen en trekken.',
    fr: 'Pensez en triangles : ils gardent leur forme. Les petits triangles jaunes sont des appuis sur lesquels on peut pousser et tirer.',
    de: 'Denke in Dreiecken: Die behalten ihre Form. Die gelben Dreiecke sind feste Punkte, an denen du drücken und ziehen kannst.'
  },
  ruleMaterials: {
    en: 'Timber is cheap, but a long bar buckles when it is pushed. Steel takes much more. A cable is strong and cheap, but can only be pulled. A new joint costs € 200.',
    nl: 'Hout is goedkoop, maar een lange staaf knikt uit als er druk op staat. Staal kan veel meer aan. Een kabel is sterk en goedkoop, maar kan alleen trek opnemen. Een nieuwe knoop kost € 200.',
    fr: 'Le bois est bon marché, mais une longue barre flambe en compression. L’acier supporte bien plus. Un câble est solide et bon marché, mais ne travaille qu’en traction. Un nouveau nœud coûte € 200.',
    de: 'Holz ist billig, aber ein langer Stab knickt unter Druck aus. Stahl hält viel mehr aus. Ein Seil ist stark und billig, kann aber nur gezogen werden. Ein neuer Knoten kostet € 200.'
  },
  ruleForces: {
    en: 'During the ride, blue bars are pulled and red bars are pushed. The number is how much of its strength a bar uses: at 100 it breaks. The road goes down 12 times as much on the screen as in reality.',
    nl: 'Tijdens de rit staat er trek op de blauwe staven en druk op de rode. Het getal is hoeveel procent van haar sterkte een staaf gebruikt: bij 100 breekt ze. De weg zakt op het scherm 12 keer zo veel door als in het echt.',
    fr: 'Pendant le passage, les barres bleues sont en traction et les rouges en compression. Le nombre indique la part de résistance utilisée : à 100, la barre casse. À l’écran, la route fléchit 12 fois plus qu’en réalité.',
    de: 'Während der Fahrt werden blaue Stäbe gezogen und rote gedrückt. Die Zahl zeigt, wie viel Prozent seiner Festigkeit ein Stab nutzt: Bei 100 bricht er. Die Fahrbahn senkt sich auf dem Bildschirm 12-mal so stark wie in echt.'
  },
  ruleGoal: {
    en: 'The goal is what the example costs. Often you can find a cheaper bridge. The lamp shows that example.',
    nl: 'Het doel is wat het voorbeeld kost. Vaak kan het goedkoper. De lamp toont dat voorbeeld.',
    fr: 'L’objectif est le prix de l’exemple. On peut souvent faire moins cher. La lampe montre cet exemple.',
    de: 'Das Ziel ist, was das Beispiel kostet. Oft geht es billiger. Die Lampe zeigt dieses Beispiel.'
  },
  ruleFewest: {
    en: 'Here only the number of bars counts, not the money. A bar that passes a joint counts as two.',
    nl: 'Hier telt alleen het aantal staven, niet het geld. Een staaf die langs een knoop loopt, telt als twee.',
    fr: 'Ici, seul le nombre de barres compte, pas l’argent. Une barre qui passe par un nœud compte double.',
    de: 'Hier zählt nur die Zahl der Stäbe, nicht das Geld. Ein Stab, der durch einen Knoten geht, zählt doppelt.'
  },
  ruleStrongest: {
    en: 'Stay within the budget. The game looks for the heaviest truck that your bridge can carry, and drives it over.',
    nl: 'Blijf binnen het budget. Het spel zoekt de zwaarste vrachtwagen die je brug aankan en laat die erover rijden.',
    fr: 'Restez dans le budget. Le jeu cherche le camion le plus lourd que votre pont supporte, puis le fait passer.',
    de: 'Bleib im Budget. Das Spiel sucht den schwersten Lkw, den deine Brücke trägt, und lässt ihn darüberfahren.'
  },
  ruleKeep: {
    en: 'In the red part boats have to pass: build nothing there.',
    nl: 'Door het rode deel moeten boten kunnen: bouw daar niets.',
    fr: 'Les bateaux passent par la zone rouge : n’y construisez rien.',
    de: 'Durch den roten Bereich fahren Boote: Baue dort nichts.'
  },

  // The pop-up at the end
  bridgeDone: { en: 'Your bridge is finished', nl: 'Je brug is klaar', fr: 'Votre pont est terminé', de: 'Deine Brücke ist fertig' },
  allDone: { en: 'All bridges hold', nl: 'Alle bruggen houden', fr: 'Tous les ponts tiennent', de: 'Alle Brücken halten' },
  goalsReached: { en: 'Goals reached: {n} of {all}.', nl: 'Doelen gehaald: {n} van {all}.', fr: 'Objectifs atteints : {n} sur {all}.', de: 'Ziele erreicht: {n} von {all}.' },

  // The statistics page
  statBridges: { en: 'Bridges', nl: 'Bruggen', fr: 'Ponts', de: 'Brücken' },
  statGoals: { en: 'Goals reached', nl: 'Doelen gehaald', fr: 'Objectifs atteints', de: 'Ziele erreicht' }
};
