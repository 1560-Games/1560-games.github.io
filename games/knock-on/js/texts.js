/*
  1560 Games Knock-On, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n}, {name} and so on are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Knock-On', nl: 'Van het een komt het ander', fr: 'De fil en aiguille', de: 'Eins führt zum anderen' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same machine for everyone', nl: 'Voor iedereen dezelfde machine', fr: 'La même machine pour tous', de: 'Für alle dieselbe Maschine' },
  tour: { en: 'Workshop', nl: 'Werkplaats', fr: 'Atelier', de: 'Werkstatt' },
  aboutTour: { en: 'Eight machines, each with a part missing', nl: 'Acht machines waar iets aan ontbreekt', fr: 'Huit machines où il manque quelque chose', de: 'Acht Maschinen, denen etwas fehlt' },
  detour: { en: 'The long way round', nl: 'De langste omweg', fr: 'Le grand détour', de: 'Der längste Umweg' },
  aboutDetour: { en: 'How many parts can join in?', nl: 'Hoeveel onderdelen laat jij meedoen?', fr: 'Combien de pièces feront partie du jeu ?', de: 'Wie viele Teile machen bei dir mit?' },
  fresh: { en: 'New machines', nl: 'Nieuwe machines', fr: 'Nouvelles machines', de: 'Neue Maschinen' },
  aboutFresh: { en: 'Five machines, different every time', nl: 'Vijf machines, telkens andere', fr: 'Cinq machines, toujours différentes', de: 'Fünf Maschinen, jedes Mal andere' },
  free: { en: 'Free building', nl: 'Vrij bouwen', fr: 'Construction libre', de: 'Freies Bauen' },
  aboutFree: { en: 'Make a machine of your own', nl: 'Maak je eigen machine', fr: 'Créez votre propre machine', de: 'Baue deine eigene Maschine' },
  careful: { en: 'Think first', nl: 'Eerst denken', fr: 'Réfléchir d’abord', de: 'Erst denken' },
  aboutCareful: { en: 'After five failures it is over', nl: 'Na vijf mislukkingen is het voorbij', fr: 'Après cinq échecs, c’est fini', de: 'Nach fünf Fehlversuchen ist Schluss' },
  moon: { en: 'On the moon', nl: 'Op de maan', fr: 'Sur la Lune', de: 'Auf dem Mond' },
  aboutMoon: { en: 'Everything falls slowly and flies far', nl: 'Alles valt traag en vliegt ver', fr: 'Tout tombe lentement et vole loin', de: 'Alles fällt langsam und fliegt weit' },
  windy: { en: 'Draughty', nl: 'Op de tocht', fr: 'Courant d’air', de: 'Durchzug' },
  aboutWindy: { en: 'The wind pushes everything to the right', nl: 'De wind duwt alles naar rechts', fr: 'Le vent pousse tout vers la droite', de: 'Der Wind drückt alles nach rechts' },

  aboutEasy: { en: 'Mostly one missing part', nl: 'Meestal ontbreekt één onderdeel', fr: 'Souvent une seule pièce manque', de: 'Meist fehlt nur ein Teil' },
  aboutMedium: { en: 'Two or three missing parts', nl: 'Twee of drie onderdelen ontbreken', fr: 'Deux ou trois pièces manquent', de: 'Zwei oder drei Teile fehlen' },
  aboutHard: { en: 'Three or four, and maybe one too many', nl: 'Drie of vier, en misschien een te veel', fr: 'Trois ou quatre, et peut-être une de trop', de: 'Drei oder vier, und vielleicht eins zu viel' },
  attic: { en: 'Attic', nl: 'Zolder', fr: 'Grenier', de: 'Dachboden' },
  aboutAttic: { en: 'All the room you want', nl: 'Alle ruimte die je wilt', fr: 'Toute la place voulue', de: 'So viel Platz, wie du willst' },
  cellar: { en: 'Cellar', nl: 'Kelder', fr: 'Cave', de: 'Keller' },
  aboutCellar: { en: 'With two long shelves', nl: 'Met twee lange planken', fr: 'Avec deux longues étagères', de: 'Mit zwei langen Regalen' },
  shed: { en: 'Shed', nl: 'Schuur', fr: 'Remise', de: 'Schuppen' },
  aboutShed: { en: 'With a button that starts a fan', nl: 'Met een knop die een ventilator start', fr: 'Avec un bouton qui lance un ventilateur', de: 'Mit einem Knopf, der einen Ventilator startet' },
  pickRules: { en: 'Pick a room.', nl: 'Kies een ruimte.', fr: 'Choisissez une pièce.', de: 'Wähle einen Raum.' },
  otherRules: { en: 'Other room', nl: 'Andere ruimte', fr: 'Autre pièce', de: 'Anderer Raum' },

  // The parts
  plank: { en: 'Plank', nl: 'Plank', fr: 'Planche', de: 'Brett' },
  trampoline: { en: 'Trampoline', nl: 'Trampoline', fr: 'Trampoline', de: 'Trampolin' },
  belt: { en: 'Conveyor belt', nl: 'Lopende band', fr: 'Tapis roulant', de: 'Förderband' },
  fan: { en: 'Fan', nl: 'Ventilator', fr: 'Ventilateur', de: 'Ventilator' },
  seesaw: { en: 'Seesaw', nl: 'Wip', fr: 'Bascule', de: 'Wippe' },
  domino: { en: 'Domino', nl: 'Dominosteen', fr: 'Domino', de: 'Dominostein' },
  crate: { en: 'Crate', nl: 'Kist', fr: 'Caisse', de: 'Kiste' },
  ball: { en: 'Ball', nl: 'Bal', fr: 'Balle', de: 'Ball' },
  balloon: { en: 'Balloon', nl: 'Ballon', fr: 'Ballon', de: 'Luftballon' },
  bell: { en: 'Bell', nl: 'Bel', fr: 'Cloche', de: 'Glocke' },
  basket: { en: 'Basket', nl: 'Mand', fr: 'Panier', de: 'Korb' },
  partLeft: { en: '{name}, {n} left', nl: '{name}, nog {n}', fr: '{name}, reste {n}', de: '{name}, noch {n}' },

  // While playing
  parts: { en: 'Parts', nl: 'Onderdelen', fr: 'Pièces', de: 'Teile' },
  dragToBuild: { en: 'Drag a part onto the board', nl: 'Sleep een onderdeel op het bord', fr: 'Faites glisser une pièce sur le plateau', de: 'Ziehe ein Teil auf das Brett' },
  start: { en: 'Start', nl: 'Start', fr: 'Lancer', de: 'Start' },
  stop: { en: 'Stop', nl: 'Stop', fr: 'Arrêter', de: 'Stopp' },
  turnLeft: { en: 'Turn left', nl: 'Linksom draaien', fr: 'Tourner à gauche', de: 'Nach links drehen' },
  turnRight: { en: 'Turn right', nl: 'Rechtsom draaien', fr: 'Tourner à droite', de: 'Nach rechts drehen' },
  takeAway: { en: 'Take away', nl: 'Weghalen', fr: 'Enlever', de: 'Wegnehmen' },
  machineOf: { en: 'Machine {n}/{all}', nl: 'Machine {n}/{all}', fr: 'Machine {n}/{all}', de: 'Maschine {n}/{all}' },
  machine: { en: 'Machine {n}', nl: 'Machine {n}', fr: 'Machine {n}', de: 'Maschine {n}' },
  tries: { en: ['{n} try', '{n} tries'], nl: ['{n} poging', '{n} pogingen'], fr: ['{n} essai', '{n} essais'], de: ['{n} Versuch', '{n} Versuche'] },
  joined: { en: ['{n} part', '{n} parts'], nl: ['{n} onderdeel', '{n} onderdelen'], fr: ['{n} pièce', '{n} pièces'], de: ['{n} Teil', '{n} Teile'] },
  goalsLeft: { en: '{n} to go', nl: 'nog {n}', fr: 'encore {n}', de: 'noch {n}' },
  noRoom: { en: 'No room there', nl: 'Daar is geen plaats', fr: 'Pas de place ici', de: 'Da ist kein Platz' },
  notYet: { en: 'Not yet', nl: 'Nog niet', fr: 'Pas encore', de: 'Noch nicht' },
  dotsHelp: { en: 'The dots show where it went', nl: 'De stippen tonen de weg', fr: 'Les points montrent le trajet', de: 'Die Punkte zeigen den Weg' },
  hintCosts: { en: '30 seconds extra', nl: '30 seconden extra', fr: '30 secondes de plus', de: '30 Sekunden extra' },
  noGoal: { en: 'Add a bell or a basket', nl: 'Zet er een bel of mand bij', fr: 'Ajoutez une cloche ou un panier', de: 'Stell eine Glocke oder einen Korb dazu' },

  // The pop-up when a machine works
  itWorks: { en: 'It works!', nl: 'Het werkt!', fr: 'Ça marche !', de: 'Es klappt!' },
  worksText: { en: 'Of your parts, {n} joined in.', nl: 'Van jouw onderdelen deden er {n} mee.', fr: 'Parmi vos pièces, {n} ont participé.', de: 'Von deinen Teilen haben {n} mitgemacht.' },
  nextMachine: { en: 'Next machine', nl: 'Volgende machine', fr: 'Machine suivante', de: 'Nächste Maschine' },
  finish: { en: 'Finish', nl: 'Klaar', fr: 'Terminer', de: 'Fertig' },
  buildOn: { en: 'Go on building', nl: 'Verder bouwen', fr: 'Continuer à construire', de: 'Weiterbauen' },

  // How to play
  ruleGoal: {
    en: 'Make the bell ring, or get a ball into the basket. If there are more bells, all of them must ring.',
    nl: 'Laat de bel rinkelen, of krijg een bal in de mand. Zijn er meer bellen, dan moeten ze allemaal rinkelen.',
    fr: 'Faites sonner la cloche, ou envoyez une balle dans le panier. S’il y a plusieurs cloches, toutes doivent sonner.',
    de: 'Bring die Glocke zum Läuten oder einen Ball in den Korb. Gibt es mehrere Glocken, müssen alle läuten.'
  },
  ruleBuild: {
    en: 'Drag parts from the tray onto the board. Tap a part of yours to turn it or take it away. Parts with screws are fixed. Then tap Start and watch.',
    nl: 'Sleep onderdelen uit de bak op het bord. Tik op een onderdeel van jou om het te draaien of weg te halen. Onderdelen met schroeven zitten vast. Tik dan op Start en kijk.',
    fr: 'Faites glisser des pièces du bac sur le plateau. Touchez une de vos pièces pour la tourner ou l’enlever. Les pièces vissées sont fixes. Touchez ensuite Lancer et regardez.',
    de: 'Ziehe Teile aus dem Kasten auf das Brett. Tippe auf ein Teil von dir, um es zu drehen oder wegzunehmen. Teile mit Schrauben sitzen fest. Tippe dann auf Start und schau zu.'
  },
  ruleTry: {
    en: 'It does not have to work the first time. The dots show where everything went in your last try.',
    nl: 'Het hoeft niet meteen te lukken. De stippen tonen waar alles heen ging bij je vorige poging.',
    fr: 'Il n’est pas nécessaire de réussir du premier coup. Les points montrent le trajet de votre dernier essai.',
    de: 'Es muss nicht gleich klappen. Die Punkte zeigen, wohin beim letzten Versuch alles ging.'
  },
  ruleParts: {
    en: 'A trampoline throws things back. A belt pulls things along; keep turning it and it runs the other way. A fan blows until the first thing in its way. A balloon goes up. A fan or belt with a plug waits for the red button.',
    nl: 'Een trampoline kaatst alles terug. Een lopende band neemt dingen mee; draai hem verder en hij loopt de andere kant op. Een ventilator blaast tot aan het eerste wat in de weg staat. Een ballon stijgt op. Een ventilator of band met een stekker wacht op de rode knop.',
    fr: 'Un trampoline renvoie tout. Un tapis roulant entraîne les objets ; tournez-le encore et il va dans l’autre sens. Un ventilateur souffle jusqu’au premier obstacle. Un ballon monte. Un ventilateur ou un tapis avec une prise attend le bouton rouge.',
    de: 'Ein Trampolin wirft alles zurück. Ein Förderband nimmt Dinge mit; dreh es weiter, und es läuft andersherum. Ein Ventilator bläst bis zum ersten Hindernis. Ein Luftballon steigt auf. Ein Ventilator oder Band mit Stecker wartet auf den roten Knopf.'
  },
  ruleHint: {
    en: 'A hint puts one part in a good place. It adds 30 seconds to your time.',
    nl: 'Een hint zet één onderdeel op een goede plek. Dat kost je 30 seconden extra.',
    fr: 'Un indice place une pièce au bon endroit. Il ajoute 30 secondes à votre temps.',
    de: 'Ein Tipp setzt ein Teil an eine gute Stelle. Das kostet dich 30 Sekunden extra.'
  },
  ruleDetour: {
    en: 'Every part of yours that joins in before the bell rings is one point. A part joins in when something that moves touches it, or when a fan blows something along.',
    nl: 'Elk onderdeel van jou dat meedoet voor de bel rinkelt, is één punt. Een onderdeel doet mee als iets wat beweegt het raakt, of als een ventilator iets wegblaast.',
    fr: 'Chacune de vos pièces qui participe avant que la cloche sonne vaut un point. Une pièce participe quand un objet en mouvement la touche, ou quand un ventilateur pousse quelque chose.',
    de: 'Jedes Teil von dir, das vor dem Läuten mitmacht, ist ein Punkt. Ein Teil macht mit, wenn etwas Bewegtes es berührt oder wenn ein Ventilator etwas wegbläst.'
  },
  ruleCareful: {
    en: 'Every start that fails costs a heart. How many machines can you get going?',
    nl: 'Elke start die mislukt, kost een hartje. Hoeveel machines krijg je aan de gang?',
    fr: 'Chaque essai raté coûte un cœur. Combien de machines ferez-vous marcher ?',
    de: 'Jeder Start, der misslingt, kostet ein Herz. Wie viele Maschinen bringst du zum Laufen?'
  },
  ruleFree: {
    en: 'Everything in the tray is yours, also the ball and the bell. Put things where you like.',
    nl: 'Alles in de bak is van jou, ook de bal en de bel. Zet alles waar je wilt.',
    fr: 'Tout le bac est à vous, même la balle et la cloche. Placez tout où vous voulez.',
    de: 'Alles im Kasten gehört dir, auch Ball und Glocke. Stell alles hin, wo du willst.'
  },

  // The pop-up at the end
  allWork: { en: 'Everything works', nl: 'Alles werkt', fr: 'Tout fonctionne', de: 'Alles läuft' },
  outOfTries: { en: 'No hearts left', nl: 'Geen hartjes meer', fr: 'Plus de cœurs', de: 'Keine Herzen mehr' },
  machinesDone: { en: ['{n} machine', '{n} machines'], nl: ['{n} machine', '{n} machines'], fr: ['{n} machine', '{n} machines'], de: ['{n} Maschine', '{n} Maschinen'] },

  // The statistics page
  statMachines: { en: 'Machines', nl: 'Machines', fr: 'Machines', de: 'Maschinen' },
  statParts: { en: 'Parts that joined in', nl: 'Onderdelen die meededen', fr: 'Pièces utiles', de: 'Teile, die mitmachten' }
};
