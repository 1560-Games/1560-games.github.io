/*
  1560 Games Fries to Rockets, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Undo and Easy, are in language.js, and those of all arcade games in arcade-texts.js.
  {n}, {name} and so on are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Fries to Rockets', nl: 'Van friet tot raket', fr: 'De la frite à la fusée', de: 'Von Pommes zur Rakete' },

  // The ways to play and the levels
  classic: { en: 'Long game', nl: 'Lang spel', fr: 'Longue partie', de: 'Langes Spiel' },
  aboutClassic: { en: 'From world to world, it goes on without you', nl: 'Van wereld naar wereld, het draait door zonder jou', fr: 'De monde en monde, ça tourne sans vous', de: 'Von Welt zu Welt, es läuft ohne dich weiter' },
  aboutDaily: { en: 'A special world, the same for everyone', nl: 'Een bijzondere wereld, voor iedereen dezelfde', fr: 'Un monde spécial, le même pour tous', de: 'Eine besondere Welt, für alle dieselbe' },
  sprint: { en: 'Sprint', nl: 'Sprint', fr: 'Sprint', de: 'Sprint' },
  aboutSprint: { en: 'How fast is your rocket ready?', nl: 'Hoe snel is je raket klaar?', fr: 'En combien de temps, votre fusée ?', de: 'Wie schnell ist deine Rakete fertig?' },
  three: { en: 'Three helpers', nl: 'Drie helpers', fr: 'Trois aides', de: 'Drei Helfer' },
  aboutThree: { en: 'Free, but never more than three', nl: 'Gratis, maar nooit meer dan drie', fr: 'Gratuites, mais jamais plus de trois', de: 'Kostenlos, aber nie mehr als drei' },
  aboutEasy: { en: 'Six kinds of shops, about 6 minutes', nl: 'Zes soorten zaken, zo’n 6 minuten', fr: 'Six sortes de commerces, environ 6 minutes', de: 'Sechs Arten Betriebe, etwa 6 Minuten' },
  aboutMedium: { en: 'Seven kinds of shops, about 12 minutes', nl: 'Zeven soorten zaken, zo’n 12 minuten', fr: 'Sept sortes de commerces, environ 12 minutes', de: 'Sieben Arten Betriebe, etwa 12 Minuten' },
  aboutHard: { en: 'All nine, about 20 minutes', nl: 'Alle negen, zo’n 20 minuten', fr: 'Les neuf, environ 20 minutes', de: 'Alle neun, etwa 20 Minuten' },

  // The shops
  fries: { en: 'Fries stand', nl: 'Frietkot', fr: 'Friterie', de: 'Pommesbude' },
  bikes: { en: 'Bicycle repair', nl: 'Fietsenmaker', fr: 'Atelier vélo', de: 'Fahrradwerkstatt' },
  comics: { en: 'Comic shop', nl: 'Stripwinkel', fr: 'Librairie BD', de: 'Comicladen' },
  chocolate: { en: 'Chocolate shop', nl: 'Chocolatier', fr: 'Chocolaterie', de: 'Chocolaterie' },
  flowers: { en: 'Greenhouse', nl: 'Bloemenserre', fr: 'Serre à fleurs', de: 'Gewächshaus' },
  boats: { en: 'Canal boats', nl: 'Rondvaartboten', fr: 'Bateaux-mouches', de: 'Kanalboote' },
  trams: { en: 'Coastal tram', nl: 'Kusttram', fr: 'Tram du littoral', de: 'Küstenbahn' },
  windmills: { en: 'Wind farm', nl: 'Windpark', fr: 'Parc éolien', de: 'Windpark' },
  robots: { en: 'Robot factory', nl: 'Robotfabriek', fr: 'Usine à robots', de: 'Roboterfabrik' },

  // Two ideas for every shop
  friesIdea1: { en: 'Fry them twice', nl: 'Twee keer bakken', fr: 'Une double cuisson', de: 'Zweimal frittieren' },
  friesIdea2: { en: 'Forty sauces', nl: 'Veertig sauzen', fr: 'Quarante sauces', de: 'Vierzig Soßen' },
  bikesIdea1: { en: 'Repairs while you wait', nl: 'Klaar terwijl je wacht', fr: 'Réparation minute', de: 'Reparatur zum Mitnehmen' },
  bikesIdea2: { en: 'Cargo bikes', nl: 'Bakfietsen', fr: 'Des vélos cargos', de: 'Lastenräder' },
  comicsIdea1: { en: 'A reading corner', nl: 'Een leeshoek', fr: 'Un coin lecture', de: 'Eine Leseecke' },
  comicsIdea2: { en: 'Signed first editions', nl: 'Gesigneerde eerste drukken', fr: 'Des originales dédicacées', de: 'Signierte Erstausgaben' },
  chocolateIdea1: { en: 'Pralines in a box', nl: 'Pralines in een doosje', fr: 'Des pralines en ballotin', de: 'Pralinen in der Schachtel' },
  chocolateIdea2: { en: 'A chocolate fountain', nl: 'Een chocoladefontein', fr: 'Une fontaine de chocolat', de: 'Ein Schokobrunnen' },
  flowersIdea1: { en: 'Lamps for the winter', nl: 'Lampen voor de winter', fr: 'Des lampes pour l’hiver', de: 'Lampen für den Winter' },
  flowersIdea2: { en: 'Blue begonias', nl: 'Blauwe begonia’s', fr: 'Des bégonias bleus', de: 'Blaue Begonien' },
  boatsIdea1: { en: 'A captain with stories', nl: 'Een kapitein met verhalen', fr: 'Un capitaine conteur', de: 'Ein Kapitän mit Geschichten' },
  boatsIdea2: { en: 'Dinner on board', nl: 'Dineren aan boord', fr: 'Le dîner à bord', de: 'Abendessen an Bord' },
  tramsIdea1: { en: 'Seats with a sea view', nl: 'Plaatsen met zeezicht', fr: 'Des places avec vue sur mer', de: 'Plätze mit Meerblick' },
  tramsIdea2: { en: 'Rails to the next country', nl: 'Sporen tot over de grens', fr: 'Des rails jusqu’au pays voisin', de: 'Gleise bis ins Nachbarland' },
  windmillsIdea1: { en: 'Longer blades', nl: 'Langere wieken', fr: 'Des pales plus longues', de: 'Längere Flügel' },
  windmillsIdea2: { en: 'Batteries for calm days', nl: 'Batterijen voor windstille dagen', fr: 'Des batteries pour les jours sans vent', de: 'Batterien für windstille Tage' },
  robotsIdea1: { en: 'Robots that build robots', nl: 'Robots die robots bouwen', fr: 'Des robots qui font des robots', de: 'Roboter, die Roboter bauen' },
  robotsIdea2: { en: 'Robots that like their job', nl: 'Robots die hun werk graag doen', fr: 'Des robots heureux au travail', de: 'Roboter mit Freude an der Arbeit' },

  // The parts of the rocket
  fins: { en: 'Fins', nl: 'Vinnen', fr: 'Ailerons', de: 'Flossen' },
  engine: { en: 'Engine', nl: 'Motor', fr: 'Moteur', de: 'Triebwerk' },
  tank: { en: 'Fuel tank', nl: 'Brandstoftank', fr: 'Réservoir', de: 'Treibstofftank' },
  cabin: { en: 'Cabin', nl: 'Cabine', fr: 'Cabine', de: 'Kabine' },
  nose: { en: 'Nose full of fries', nl: 'Neus vol friet', fr: 'Coiffe pleine de frites', de: 'Spitze voller Pommes' },

  // Around the town
  town: { en: 'Your town', nl: 'Je stad', fr: 'Votre ville', de: 'Deine Stadt' },
  earth: { en: 'The Earth', nl: 'De aarde', fr: 'La Terre', de: 'Die Erde' },
  worldTitle: { en: '{n}. {name}', nl: '{n}. {name}', fr: '{n}. {name}', de: '{n}. {name}' },
  shops: { en: 'Shops', nl: 'Zaken', fr: 'Commerces', de: 'Betriebe' },
  ideas: { en: 'Ideas', nl: 'Ideeën', fr: 'Idées', de: 'Ideen' },
  rocket: { en: 'Rocket', nl: 'Raket', fr: 'Fusée', de: 'Rakete' },
  mirror: { en: 'Mirror', nl: 'Spiegel', fr: 'Miroir', de: 'Spiegel' },
  buy: { en: 'Buy', nl: 'Koop', fr: 'Acheter', de: 'Kaufe' },
  max: { en: 'max', nl: 'max', fr: 'max', de: 'max' },
  upToNext: { en: 'up to ▲', nl: 'tot ▲', fr: 'jusqu’à ▲', de: 'bis ▲' },
  perSecond: { en: '{n}/s', nl: '{n}/s', fr: '{n}/s', de: '{n}/s' },
  free: { en: 'free', nl: 'gratis', fr: 'gratuit', de: 'gratis' },
  seconds: { en: '{n} s', nl: '{n} s', fr: '{n} s', de: '{n} s' },
  nextFaster: { en: '▲ {n}: twice as fast', nl: '▲ {n}: dubbel zo snel', fr: '▲ {n} : deux fois plus vite', de: '▲ {n}: doppelt so schnell' },
  nextDouble: { en: '▲ {n}: pays double', nl: '▲ {n}: dubbel geld', fr: '▲ {n} : paie le double', de: '▲ {n}: doppeltes Geld' },

  // For screen readers
  serveLabel: { en: '{name}, {n}. Serve', nl: '{name}, {n}. Bedienen', fr: '{name}, {n}. Servir', de: '{name}, {n}. Bedienen' },
  hireLabel: { en: 'Helper for {name}', nl: 'Helper voor {name}', fr: 'Aide pour {name}', de: 'Helfer für {name}' },

  // Short notes
  noteTap: { en: 'Tap the fries stand to serve.', nl: 'Tik op het frietkot om te bedienen.', fr: 'Touchez la friterie pour servir.', de: 'Tippe auf die Bude, um zu bedienen.' },
  noteBuy: { en: 'Buy a second one: it pays twice as much.', nl: 'Koop er een bij: dat brengt dubbel op.', fr: 'Achetez-en une deuxième : elle rapporte le double.', de: 'Kaufe eine zweite: Sie bringt doppelt so viel.' },
  noteHelper: { en: 'With a helper, a shop runs by itself.', nl: 'Met een helper draait een zaak vanzelf.', fr: 'Avec une aide, un commerce tourne tout seul.', de: 'Mit einem Helfer läuft ein Betrieb von selbst.' },
  noteMirror: { en: 'Tap the shop that gets the light.', nl: 'Tik op de zaak die het licht krijgt.', fr: 'Touchez le commerce à éclairer.', de: 'Tippe auf den Betrieb, der das Licht bekommt.' },
  noteFog: { en: 'Too much fog here: the mirror does nothing.', nl: 'Te veel mist hier: de spiegel doet niets.', fr: 'Trop de brouillard ici : le miroir ne sert à rien.', de: 'Zu viel Nebel hier: Der Spiegel bewirkt nichts.' },
  noteShines: { en: '{name}: pays {times} times as much.', nl: '{name}: brengt {times} keer zoveel op.', fr: '{name} : rapporte {times} fois plus.', de: '{name}: bringt {times}-mal so viel.' },
  noteNoHelper: { en: 'All three are busy. Tap a helper to call it back.', nl: 'Alle drie zijn bezig. Tik op een helper om die terug te roepen.', fr: 'Les trois travaillent. Touchez une aide pour la rappeler.', de: 'Alle drei arbeiten. Tippe auf einen Helfer, um ihn zurückzurufen.' },
  noteReady: { en: 'The rocket is ready!', nl: 'De raket is klaar!', fr: 'La fusée est prête !', de: 'Die Rakete ist fertig!' },

  // Ideas and the rocket
  ideaPays: { en: '{name} pays {times} times as much', nl: '{name}: {times} keer zoveel geld', fr: '{name} : {times} fois plus d’argent', de: '{name}: {times}-mal so viel Geld' },
  noIdeas: { en: 'No ideas left. Open another kind of shop for new ones.', nl: 'Geen ideeën meer. Open een andere zaak voor nieuwe.', fr: 'Plus d’idées. Ouvrez un autre commerce pour en avoir.', de: 'Keine Ideen mehr. Eröffne einen anderen Betrieb für neue.' },
  partsAbout: { en: 'Every part makes all shops pay one and a half times as much.', nl: 'Elk deel laat alle zaken anderhalve keer zoveel opbrengen.', fr: 'Chaque pièce fait rapporter une fois et demie plus à tous les commerces.', de: 'Jedes Teil lässt alle Betriebe anderthalbmal so viel einbringen.' },
  launch: { en: 'Launch', nl: 'Lanceren', fr: 'Décoller', de: 'Starten' },
  starsNow: { en: 'Launching now gives {n} ★. With ten times the earnings you get {more} more.', nl: 'Nu vertrekken levert {n} ★ op. Met tien keer zoveel verdiend krijg je er {more} bij.', fr: 'Partir maintenant rapporte {n} ★. Avec dix fois plus de gains, {more} de plus.', de: 'Ein Start jetzt bringt {n} ★. Mit zehnmal so viel Verdienst gibt es {more} mehr.' },
  starsHave: { en: '{n} ★: all shops pay {percent}% extra.', nl: '{n} ★: alle zaken brengen {percent}% extra op.', fr: '{n} ★ : tous les commerces rapportent {percent} % de plus.', de: '{n} ★: Alle Betriebe bringen {percent} % mehr.' },
  earnedHere: { en: 'Earned in this world: {n}', nl: 'Verdiend in deze wereld: {n}', fr: 'Gagné dans ce monde : {n}', de: 'In dieser Welt verdient: {n}' },

  // What is special about a world
  special: { en: 'This world', nl: 'Deze wereld', fr: 'Ce monde', de: 'Diese Welt' },
  ordinary: { en: 'Nothing special', nl: 'Niets bijzonders', fr: 'Rien de spécial', de: 'Nichts Besonderes' },
  pays: { en: '{name}: pays triple', nl: '{name}: driedubbel geld', fr: '{name} : paie le triple', de: '{name}: dreifaches Geld' },
  quick: { en: '{name}: three times as fast', nl: '{name}: drie keer zo snel', fr: '{name} : trois fois plus vite', de: '{name}: dreimal so schnell' },
  cheapHelpers: { en: 'Helpers cost a fifth', nl: 'Helpers kosten maar een vijfde', fr: 'Les aides coûtent cinq fois moins', de: 'Helfer kosten nur ein Fünftel' },
  cheapIdeas: { en: 'Ideas cost a fifth', nl: 'Ideeën kosten maar een vijfde', fr: 'Les idées coûtent cinq fois moins', de: 'Ideen kosten nur ein Fünftel' },
  bright: { en: 'Two suns: the mirror works double', nl: 'Twee zonnen: de spiegel werkt dubbel', fr: 'Deux soleils : le miroir agit le double', de: 'Zwei Sonnen: Der Spiegel wirkt doppelt' },
  poor: { en: '{name}: pays less than half', nl: '{name}: minder dan half zoveel geld', fr: '{name} : paie moins de la moitié', de: '{name}: weniger als halb so viel Geld' },
  slow: { en: '{name}: three times as slow', nl: '{name}: drie keer zo traag', fr: '{name} : trois fois plus lent', de: '{name}: dreimal so langsam' },
  dearHelpers: { en: 'Helpers cost eight times as much', nl: 'Helpers kosten acht keer zoveel', fr: 'Les aides coûtent huit fois plus', de: 'Helfer kosten achtmal so viel' },
  dearIdeas: { en: 'Ideas cost eight times as much', nl: 'Ideeën kosten acht keer zoveel', fr: 'Les idées coûtent huit fois plus', de: 'Ideen kosten achtmal so viel' },
  fog: { en: 'Fog: the mirror does nothing', nl: 'Mist: de spiegel doet niets', fr: 'Brouillard : le miroir ne sert à rien', de: 'Nebel: Der Spiegel bewirkt nichts' },

  // Choosing the next world
  whereTo: { en: 'Where to?', nl: 'Waarheen?', fr: 'Vers où ?', de: 'Wohin?' },
  worldsText: { en: 'You take {n} ★ along. You start the rest again, with one fries stand.', nl: 'Je neemt {n} ★ mee. De rest begint opnieuw, met één frietkot.', fr: 'Vous emportez {n} ★. Le reste recommence, avec une seule friterie.', de: 'Du nimmst {n} ★ mit. Alles andere beginnt neu, mit einer Pommesbude.' },
  worldGain: { en: 'Stars there: × {n}', nl: 'Sterren daar: × {n}', fr: 'Étoiles là-bas : × {n}', de: 'Sterne dort: × {n}' },
  stayHere: { en: 'Stay here for now', nl: 'Nog even hier blijven', fr: 'Rester encore ici', de: 'Noch hier bleiben' },

  // Coming back, and the end
  awayTitle: { en: 'Welcome back', nl: 'Welkom terug', fr: 'Bon retour', de: 'Willkommen zurück' },
  awayText: { en: 'You were away for {time}. Your helpers earned:', nl: 'Je was {time} weg. Je helpers verdienden:', fr: 'Vous étiez absent pendant {time}. Vos aides ont gagné :', de: 'Du warst {time} weg. Deine Helfer verdienten:' },
  goOn: { en: 'Go on', nl: 'Verder', fr: 'Continuer', de: 'Weiter' },
  days: { en: ['{n} day', '{n} days'], nl: ['{n} dag', '{n} dagen'], fr: ['{n} jour', '{n} jours'], de: ['{n} Tag', '{n} Tage'] },
  liftOff: { en: 'Lift-off!', nl: 'We zijn weg!', fr: 'Décollage !', de: 'Abgehoben!' },
  savedLong: { en: 'World {n}, {stars} ★', nl: 'Wereld {n}, {stars} ★', fr: 'Monde {n}, {stars} ★', de: 'Welt {n}, {stars} ★' },

  // The statistics page
  statRockets: { en: 'Rockets', nl: 'Raketten', fr: 'Fusées', de: 'Raketen' },
  statWorld: { en: 'Farthest world', nl: 'Verste wereld', fr: 'Monde le plus loin', de: 'Fernste Welt' },
  statLaunches: { en: 'Launches', nl: 'Lanceringen', fr: 'Décollages', de: 'Starts' },

  // How to play
  ruleShops: {
    en: 'Tap the picture of a shop to serve. When the bar is full, you get the money. Buy more shops with it, and open new kinds.',
    nl: 'Tik op de tekening van een zaak om te bedienen. Is de balk vol, dan krijg je het geld. Koop er zaken mee bij en open nieuwe soorten.',
    fr: 'Touchez le dessin d’un commerce pour servir. Quand la barre est pleine, vous recevez l’argent. Achetez d’autres commerces et ouvrez-en de nouveaux.',
    de: 'Tippe auf das Bild eines Betriebs, um zu bedienen. Ist der Balken voll, bekommst du das Geld. Kaufe damit weitere Betriebe und eröffne neue Arten.'
  },
  ruleHelpers: {
    en: 'Hire a helper with the button on the right, and that shop runs by itself.',
    nl: 'Neem met de knop rechts een helper aan, en die zaak draait vanzelf.',
    fr: 'Engagez une aide avec le bouton de droite, et ce commerce tourne tout seul.',
    de: 'Stelle mit dem Knopf rechts einen Helfer ein, und der Betrieb läuft von selbst.'
  },
  ruleThree: {
    en: 'You have three helpers. They cost nothing. Tap the button on the right to send one to a shop, or to call it back.',
    nl: 'Je hebt drie helpers. Ze kosten niets. Tik op de knop rechts om er een naar een zaak te sturen of terug te roepen.',
    fr: 'Vous avez trois aides. Elles ne coûtent rien. Touchez le bouton de droite pour en envoyer une ou la rappeler.',
    de: 'Du hast drei Helfer. Sie kosten nichts. Tippe auf den Knopf rechts, um einen zu schicken oder zurückzurufen.'
  },
  ruleMilestones: {
    en: 'At 10, 25, 50, 100, 150 and every 50 after that, a shop pays double or works twice as fast.',
    nl: 'Bij 10, 25, 50, 100, 150 en daarna elke 50 brengt een zaak dubbel op of werkt ze dubbel zo snel.',
    fr: 'À 10, 25, 50, 100, 150, puis tous les 50, un commerce paie le double ou va deux fois plus vite.',
    de: 'Bei 10, 25, 50, 100, 150 und danach alle 50 bringt ein Betrieb das Doppelte oder arbeitet doppelt so schnell.'
  },
  ruleMirror: {
    en: 'The owl shines its mirror on one shop, and that one pays double. Tap Mirror and then a shop to move the light, as often as you like.',
    nl: 'De uil schijnt met de spiegel op één zaak, en die brengt dubbel op. Tik op Spiegel en dan op een zaak om het licht te verplaatsen, zo vaak je wilt.',
    fr: 'Avec son miroir, le hibou éclaire un commerce, qui paie alors le double. Touchez Miroir, puis un commerce, pour déplacer la lumière quand vous voulez.',
    de: 'Die Eule beleuchtet mit ihrem Spiegel einen Betrieb, und der bringt das Doppelte. Tippe auf Spiegel und dann auf einen Betrieb, um das Licht zu verschieben, so oft du willst.'
  },
  ruleIdeas: {
    en: 'Every kind of shop has two ideas. Each one triples what it pays.',
    nl: 'Elke soort zaak heeft twee ideeën. Elk idee verdriedubbelt wat ze opbrengt.',
    fr: 'Chaque sorte de commerce a deux idées. Chacune triple ce qu’il rapporte.',
    de: 'Jede Art Betrieb hat zwei Ideen. Jede verdreifacht, was er einbringt.'
  },
  ruleRocket: {
    en: 'Build the rocket in five parts. Every part makes all shops pay one and a half times as much.',
    nl: 'Bouw de raket in vijf delen. Elk deel laat alle zaken anderhalve keer zoveel opbrengen.',
    fr: 'Construisez la fusée en cinq pièces. Chaque pièce fait rapporter une fois et demie plus à tous les commerces.',
    de: 'Baue die Rakete aus fünf Teilen. Jedes Teil lässt alle Betriebe anderthalbmal so viel einbringen.'
  },
  ruleWorlds: {
    en: 'When you launch, you pick one of three new worlds. You begin again there, but every ★ makes all shops pay 10% extra for good. Harder worlds give more stars.',
    nl: 'Bij de lancering kies je een van drie nieuwe werelden. Je begint er opnieuw, maar elke ★ laat alle zaken voorgoed 10% extra opbrengen. Moeilijkere werelden geven meer sterren.',
    fr: 'Au décollage, vous choisissez un monde parmi trois. Vous y recommencez, mais chaque ★ fait rapporter 10 % de plus à tous les commerces, pour toujours. Les mondes difficiles donnent plus d’étoiles.',
    de: 'Beim Start wählst du eine von drei neuen Welten. Dort beginnst du neu, aber jeder ★ lässt alle Betriebe für immer 10 % mehr einbringen. Schwerere Welten geben mehr Sterne.'
  },
  ruleAway: {
    en: 'Shops with a helper work on while you are away. There is no limit, so you never have to be back in time.',
    nl: 'Zaken met een helper werken door terwijl je weg bent. Daar staat geen grens op, dus je hoeft nooit op tijd terug te zijn.',
    fr: 'Les commerces avec une aide continuent pendant votre absence. Sans limite : vous ne devez jamais revenir à temps.',
    de: 'Betriebe mit Helfer arbeiten weiter, während du weg bist. Ohne Grenze, du musst also nie rechtzeitig zurück sein.'
  },
  ruleTime: {
    en: 'The clock stops when the last part is ready. Try to be fast.',
    nl: 'De klok stopt als het laatste deel klaar is. Probeer snel te zijn.',
    fr: 'Le chrono s’arrête quand la dernière pièce est prête. Soyez rapide.',
    de: 'Die Uhr hält an, sobald das letzte Teil fertig ist. Sei schnell.'
  },

  // Instead of the texts for points, because here the time counts
  isBestToday: { en: 'This is your best time today.', nl: 'Dit is je beste tijd van vandaag.', fr: 'C’est votre meilleur temps du jour.', de: 'Das ist heute deine Bestzeit.' },
  yourBestToday: { en: 'Your best time today is {n}.', nl: 'Je beste tijd van vandaag is {n}.', fr: 'Votre meilleur temps du jour est de {n}.', de: 'Deine Bestzeit heute ist {n}.' },
  isBestLevel: { en: 'This is your best time on {level}.', nl: 'Dit is je beste tijd op niveau {level}.', fr: 'C’est votre meilleur temps au niveau {level}.', de: 'Das ist deine Bestzeit auf der Stufe {level}.' },
  yourBestLevel: { en: 'Your best time on {level} is {n}.', nl: 'Je beste tijd op niveau {level} is {n}.', fr: 'Votre meilleur temps au niveau {level} est de {n}.', de: 'Deine Bestzeit auf der Stufe {level} ist {n}.' }
};
