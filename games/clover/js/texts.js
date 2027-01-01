/*
  1560 Games Clover and Clay, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n}, {name} and so on are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Clover and Clay', nl: 'Klei en klaver', fr: 'Trèfle et terre', de: 'Klee und Lehm' },

  // The ways to play. The other names are in language.js.
  year: { en: 'A year on the farm', nl: 'Een jaar op de boerderij', fr: 'Une année à la ferme', de: 'Ein Jahr auf dem Hof' },
  aboutYear: { en: 'Four seasons. How much do you earn?', nl: 'Vier seizoenen. Hoeveel verdien je?', fr: 'Quatre saisons. Combien gagnerez-vous ?', de: 'Vier Jahreszeiten. Wie viel verdienst du?' },
  aboutDaily: { en: 'Ten days on the same farm for everyone', nl: 'Tien dagen, voor iedereen dezelfde boerderij', fr: 'Dix jours, la même ferme pour tous', de: 'Zehn Tage, für alle derselbe Hof' },
  calm: { en: 'No hurry', nl: 'Zonder haast', fr: 'Sans se presser', de: 'Ohne Eile' },
  aboutCalm: { en: 'A farm without end. It waits for you.', nl: 'Een boerderij zonder einde. Ze wacht op je.', fr: 'Une ferme sans fin. Elle vous attend.', de: 'Ein Hof ohne Ende. Er wartet auf dich.' },
  tiny: { en: 'City garden', nl: 'Stadstuin', fr: 'Jardin de ville', de: 'Stadtgarten' },
  aboutTiny: { en: 'Twelve tiles, but good prices', nl: 'Twaalf vakjes, maar goede prijzen', fr: 'Douze cases, mais de bons prix', de: 'Zwölf Felder, aber gute Preise' },
  dry: { en: 'Dry year', nl: 'Droog jaar', fr: 'Année sèche', de: 'Trockenes Jahr' },
  aboutDry: { en: 'Hardly any rain, and water is heavy', nl: 'Haast geen regen, en water is zwaar', fr: 'Presque pas de pluie, et l’eau est lourde', de: 'Kaum Regen, und Wasser ist schwer' },
  hasty: { en: 'Hasty seasons', nl: 'Haastige seizoenen', fr: 'Saisons pressées', de: 'Eilige Jahreszeiten' },
  aboutHasty: { en: 'Every season lasts only four days', nl: 'Elk seizoen duurt maar vier dagen', fr: 'Chaque saison ne dure que quatre jours', de: 'Jede Jahreszeit dauert nur vier Tage' },
  aboutEasy: { en: 'More money and energy to begin with', nl: 'Meer geld en energie om te beginnen', fr: 'Plus d’argent et d’énergie au départ', de: 'Mehr Geld und Energie am Anfang' },
  aboutMedium: { en: 'A normal farm', nl: 'Een gewone boerderij', fr: 'Une ferme normale', de: 'Ein normaler Hof' },
  aboutHard: { en: 'Overgrown land and low prices', nl: 'Verwilderd land en lage prijzen', fr: 'Terrain en friche et prix bas', de: 'Verwildertes Land und niedrige Preise' },

  spring: { en: 'Spring', nl: 'Lente', fr: 'Printemps', de: 'Frühling' },
  summer: { en: 'Summer', nl: 'Zomer', fr: 'Été', de: 'Sommer' },
  autumn: { en: 'Autumn', nl: 'Herfst', fr: 'Automne', de: 'Herbst' },
  winter: { en: 'Winter', nl: 'Winter', fr: 'Hiver', de: 'Winter' },
  sun: { en: 'sunny', nl: 'zonnig', fr: 'soleil', de: 'sonnig' },
  cloud: { en: 'cloudy', nl: 'bewolkt', fr: 'nuageux', de: 'bewölkt' },
  rain: { en: 'rain', nl: 'regen', fr: 'pluie', de: 'Regen' },
  snow: { en: 'snow', nl: 'sneeuw', fr: 'neige', de: 'Schnee' },
  tomorrow: { en: 'tomorrow', nl: 'morgen', fr: 'demain', de: 'morgen' },

  // What grows
  lettuce: { en: 'Lettuce', nl: 'Sla', fr: 'Laitue', de: 'Salat' },
  potato: { en: 'Potatoes', nl: 'Aardappelen', fr: 'Pommes de terre', de: 'Kartoffeln' },
  strawberry: { en: 'Strawberries', nl: 'Aardbeien', fr: 'Fraises', de: 'Erdbeeren' },
  pea: { en: 'Peas', nl: 'Erwten', fr: 'Petits pois', de: 'Erbsen' },
  courgette: { en: 'Courgettes', nl: 'Courgettes', fr: 'Courgettes', de: 'Zucchini' },
  tomato: { en: 'Tomatoes', nl: 'Tomaten', fr: 'Tomates', de: 'Tomaten' },
  corn: { en: 'Corn', nl: 'Maïs', fr: 'Maïs', de: 'Mais' },
  bean: { en: 'Beans', nl: 'Bonen', fr: 'Haricots', de: 'Bohnen' },
  beetroot: { en: 'Beetroot', nl: 'Rode biet', fr: 'Betteraves', de: 'Rote Bete' },
  pumpkin: { en: 'Pumpkins', nl: 'Pompoenen', fr: 'Potirons', de: 'Kürbisse' },
  leek: { en: 'Leeks', nl: 'Prei', fr: 'Poireaux', de: 'Lauch' },
  clover: { en: 'Clover', nl: 'Klaver', fr: 'Trèfle', de: 'Klee' },
  chicory: { en: 'Chicory', nl: 'Witloof', fr: 'Chicons', de: 'Chicorée' },
  sprouts: { en: 'Sprouts', nl: 'Spruitjes', fr: 'Choux de Bruxelles', de: 'Rosenkohl' },
  kale: { en: 'Kale', nl: 'Boerenkool', fr: 'Chou frisé', de: 'Grünkohl' },
  mustard: { en: 'Mustard', nl: 'Mosterd', fr: 'Moutarde', de: 'Senf' },
  egg: { en: 'Eggs', nl: 'Eieren', fr: 'Œufs', de: 'Eier' },
  wool: { en: 'Wool', nl: 'Wol', fr: 'Laine', de: 'Wolle' },
  milk: { en: 'Milk', nl: 'Melk', fr: 'Lait', de: 'Milch' },
  honey: { en: 'Honey', nl: 'Honing', fr: 'Miel', de: 'Honig' },

  // The shop
  hen: { en: 'Hen', nl: 'Kip', fr: 'Poule', de: 'Huhn' },
  sheep: { en: 'Sheep', nl: 'Schaap', fr: 'Mouton', de: 'Schaf' },
  cow: { en: 'Cow', nl: 'Koe', fr: 'Vache', de: 'Kuh' },
  bees: { en: 'Beehive', nl: 'Bijenkorf', fr: 'Ruche', de: 'Bienenstock' },
  sprinkler: { en: 'Sprinkler', nl: 'Sproeier', fr: 'Arroseur', de: 'Sprinkler' },
  barrow: { en: 'Wheelbarrow', nl: 'Kruiwagen', fr: 'Brouette', de: 'Schubkarre' },
  manure: { en: 'Manure', nl: 'Mest', fr: 'Fumier', de: 'Mist' },
  aboutHen: { en: 'An egg every day', nl: 'Elke dag een ei', fr: 'Un œuf par jour', de: 'Jeden Tag ein Ei' },
  aboutSheep: { en: 'Wool every three days, and manure', nl: 'Om de drie dagen wol, en mest', fr: 'De la laine tous les trois jours, et du fumier', de: 'Alle drei Tage Wolle, und Mist' },
  aboutCow: { en: 'Milk every day, and much manure. Two energy a day.', nl: 'Elke dag melk, en veel mest. Twee energie per dag.', fr: 'Du lait chaque jour et beaucoup de fumier. Deux points d’énergie par jour.', de: 'Jeden Tag Milch und viel Mist. Zwei Energiepunkte am Tag.' },
  aboutBees: { en: 'Honey every two days, no work. Not in winter.', nl: 'Om de twee dagen honing, zonder werk. Niet in de winter.', fr: 'Du miel tous les deux jours, sans travail. Pas en hiver.', de: 'Alle zwei Tage Honig, ohne Arbeit. Nicht im Winter.' },
  aboutSprinkler: { en: 'Waters the eight tiles around it every morning', nl: 'Geeft de acht vakjes errond elke ochtend water', fr: 'Arrose les huit cases autour chaque matin', de: 'Gießt jeden Morgen die acht Felder ringsum' },
  aboutBarrow: { en: 'Four more energy every day', nl: 'Elke dag vier energie meer', fr: 'Quatre points d’énergie de plus par jour', de: 'Jeden Tag vier Energiepunkte mehr' },
  noMore: { en: 'Full', nl: 'Vol', fr: 'Complet', de: 'Voll' },
  buyFor: { en: 'Buy: {name}, {n}', nl: 'Koop: {name}, {n}', fr: 'Acheter : {name}, {n}', de: 'Kaufen: {name}, {n}' },

  // The buttons
  seeds: { en: 'What to plant', nl: 'Wat je plant', fr: 'Que planter', de: 'Was du pflanzt' },
  barn: { en: 'Barn', nl: 'Schuur', fr: 'Grange', de: 'Scheune' },
  shop: { en: 'Shop', nl: 'Winkel', fr: 'Magasin', de: 'Laden' },
  care: { en: 'Animals', nl: 'Dieren', fr: 'Animaux', de: 'Tiere' },
  nextDay: { en: 'Sleep', nl: 'Slapen', fr: 'Dormir', de: 'Schlafen' },

  // While playing
  dayOf: { en: '{season} {n}/{all}', nl: '{season} {n}/{all}', fr: '{season} {n}/{all}', de: '{season} {n}/{all}' },
  morningNote: { en: 'Good morning! Today: {weather}.', nl: 'Goeiemorgen! Vandaag: {weather}.', fr: 'Bonjour ! Aujourd’hui : {weather}.', de: 'Guten Morgen! Heute: {weather}.' },
  startNote: { en: 'Pick a seed and tap or swipe over the soil.', nl: 'Kies een zaadje en tik of veeg over de grond.', fr: 'Choisissez une graine et touchez ou balayez la terre.', de: 'Wähle Saatgut und tippe oder wische über die Erde.' },
  cropNote: { en: '{name}: {days} days, {n} for about {price} each', nl: '{name}: {days} dagen, {n} stuks van zowat {price}', fr: '{name} : {days} jours, {n} à environ {price} pièce', de: '{name}: {days} Tage, {n} Stück zu etwa {price}' },
  cropAgain: { en: 'then again every {n} days', nl: 'daarna om de {n} dagen opnieuw', fr: 'puis tous les {n} jours', de: 'danach alle {n} Tage wieder' },
  cropFeeds: { en: 'good for the soil', nl: 'goed voor de grond', fr: 'bon pour le sol', de: 'gut für den Boden' },
  tooLate: { en: 'Too late: it will not be ripe in time.', nl: 'Te laat: het wordt niet op tijd rijp.', fr: 'Trop tard : pas mûr à temps.', de: 'Zu spät: Das wird nicht rechtzeitig reif.' },
  manureNote: { en: 'Manure makes the soil rich: one more piece per harvest.', nl: 'Mest maakt de grond rijk: elke oogst geeft er één meer.', fr: 'Le fumier enrichit le sol : une pièce de plus par récolte.', de: 'Mist macht den Boden reich: ein Stück mehr pro Ernte.' },
  sprinklerNote: { en: 'Tap where the sprinkler should stand. Tap it again to take it back.', nl: 'Tik waar de sproeier moet staan. Tik er nog eens op om hem terug te nemen.', fr: 'Touchez l’endroit où placer l’arroseur. Touchez-le encore pour le reprendre.', de: 'Tippe, wo der Sprinkler stehen soll. Tippe noch einmal, um ihn zurückzunehmen.' },
  growsOn: { en: ['{name}: {n} more day with water', '{name}: {n} more days with water'], nl: ['{name}: nog {n} dag met water', '{name}: nog {n} dagen met water'], fr: ['{name} : encore {n} jour avec de l’eau', '{name} : encore {n} jours avec de l’eau'], de: ['{name}: noch {n} Tag mit Wasser', '{name}: noch {n} Tage mit Wasser'] },
  harvested: { en: '+{n} {name}', nl: '+{n} {name}', fr: '+{n} {name}', de: '+{n} {name}' },
  tired: { en: 'You are tired. Go to sleep, and go on tomorrow.', nl: 'Je bent moe. Ga slapen en ga morgen verder.', fr: 'Vous êtes fatigué. Dormez, et continuez demain.', de: 'Du bist müde. Geh schlafen und mach morgen weiter.' },
  tooDear: { en: 'You do not have enough money.', nl: 'Je hebt niet genoeg geld.', fr: 'Vous n’avez pas assez d’argent.', de: 'Du hast nicht genug Geld.' },
  wrongSeason: { en: 'That does not grow in this season.', nl: 'Dat groeit niet in dit seizoen.', fr: 'Cela ne pousse pas en cette saison.', de: 'Das wächst nicht in dieser Jahreszeit.' },
  noManure: { en: 'No manure left. Animals make it.', nl: 'Geen mest meer. Dieren maken die.', fr: 'Plus de fumier. Les animaux en font.', de: 'Kein Mist mehr. Tiere machen welchen.' },
  noSprinkler: { en: 'No sprinkler left. The shop has them.', nl: 'Geen sproeier meer. Die zijn er in de winkel.', fr: 'Plus d’arroseur. Le magasin en vend.', de: 'Kein Sprinkler mehr. Der Laden hat welche.' },
  animalsDone: { en: 'The animals are happy.', nl: 'De dieren zijn tevreden.', fr: 'Les animaux sont contents.', de: 'Die Tiere sind zufrieden.' },
  noAnimals: { en: 'You have no animals yet. The shop has them.', nl: 'Je hebt nog geen dieren. Die zijn er in de winkel.', fr: 'Pas encore d’animaux. Le magasin en vend.', de: 'Du hast noch keine Tiere. Der Laden hat welche.' },
  seasonSoon: { en: ['{season} begins in {n} day.', '{season} begins in {n} days.'], nl: ['Over {n} dag begint een nieuw seizoen: {season}.', 'Over {n} dagen begint een nieuw seizoen: {season}.'], fr: ['Nouvelle saison dans {n} jour : {season}.', 'Nouvelle saison dans {n} jours : {season}.'], de: ['In {n} Tag beginnt eine neue Jahreszeit: {season}.', 'In {n} Tagen beginnt eine neue Jahreszeit: {season}.'] },
  lastDay: { en: 'The last day. Tonight everything in the barn is sold.', nl: 'De laatste dag. Vanavond wordt alles uit de schuur verkocht.', fr: 'Dernier jour. Ce soir, toute la grange est vendue.', de: 'Der letzte Tag. Heute Abend wird alles aus der Scheune verkauft.' },
  withered: { en: ['{n} plant did not survive the new season.', '{n} plants did not survive the new season.'], nl: ['{n} plant overleefde het nieuwe seizoen niet.', '{n} planten overleefden het nieuwe seizoen niet.'], fr: ['{n} plante n’a pas survécu à la nouvelle saison.', '{n} plantes n’ont pas survécu à la nouvelle saison.'], de: ['{n} Pflanze hat die neue Jahreszeit nicht überlebt.', '{n} Pflanzen haben die neue Jahreszeit nicht überlebt.'] },
  newYear: { en: 'Happy New Year!', nl: 'Een nieuw jaar!', fr: 'Bonne année !', de: 'Frohes neues Jahr!' },
  yearEarned: { en: 'earned: {n}', nl: 'verdiend: {n}', fr: 'gagné : {n}', de: 'verdient: {n}' },
  yearNumber: { en: 'Year {n}', nl: 'Jaar {n}', fr: 'Année {n}', de: 'Jahr {n}' },

  // The barn
  orders: { en: 'The neighbours ask for', nl: 'De buren vragen', fr: 'Les voisins demandent', de: 'Die Nachbarn möchten' },
  give: { en: 'Give: {n}', nl: 'Geven: {n}', fr: 'Donner : {n}', de: 'Geben: {n}' },
  newOrder: { en: 'Tomorrow somebody else comes along.', nl: 'Morgen komt er iemand anders langs.', fr: 'Demain, quelqu’un d’autre passera.', de: 'Morgen kommt jemand anders vorbei.' },
  market: { en: 'The market', nl: 'De markt', fr: 'Le marché', de: 'Der Markt' },
  marketNote: { en: 'Every piece you sell lowers the price a little. At night it recovers.', nl: 'Elk stuk dat je verkoopt, drukt de prijs een beetje. ’s Nachts herstelt die.', fr: 'Chaque pièce vendue fait un peu baisser le prix. Il remonte la nuit.', de: 'Jedes verkaufte Stück senkt den Preis ein wenig. Nachts erholt er sich.' },
  emptyBarn: { en: 'The barn is empty.', nl: 'De schuur is leeg.', fr: 'La grange est vide.', de: 'Die Scheune ist leer.' },
  sellOne: { en: 'Sell one: {name}', nl: 'Verkoop één: {name}', fr: 'Vendre 1 : {name}', de: 'Eins verkaufen: {name}' },
  sellAll: { en: 'All {n}', nl: 'Alle {n}', fr: 'Les {n}', de: 'Alle {n}' },
  each: { en: '{n} each', nl: '{n} per stuk', fr: '{n} pièce', de: '{n} pro Stück' },

  // How to play
  ruleGrow: {
    en: 'Pick a seed and tap or swipe over the soil. Water your plants every day: a day without water does no harm, but the plant does not grow. When it is ripe, tap it to harvest. The game always does what makes sense for the tile you tap.',
    nl: 'Kies een zaadje en tik of veeg over de grond. Geef je planten elke dag water: een dag zonder water kan geen kwaad, maar dan groeit de plant niet. Is ze rijp, tik dan om te oogsten. Het spel doet altijd wat logisch is voor het vakje waarop je tikt.',
    fr: 'Choisissez une graine et touchez ou balayez la terre. Arrosez chaque jour : un jour sans eau n’est pas grave, mais la plante ne pousse pas. Quand elle est mûre, touchez-la pour récolter. Le jeu fait toujours ce qui convient à la case touchée.',
    de: 'Wähle Saatgut und tippe oder wische über die Erde. Gieße jeden Tag: Ein Tag ohne Wasser schadet nicht, aber die Pflanze wächst dann nicht. Ist sie reif, tippe zum Ernten. Das Spiel tut immer das, was zu dem Feld passt.'
  },
  ruleEnergy: {
    en: 'Almost everything takes one energy (the lightning bolt). A bush takes three and a stone five. When it is gone, sleep. A day only ends when you say so, and nothing happens while you are away.',
    nl: 'Bijna alles kost één energie (de bliksem). Een struik kost er drie en een steen vijf. Is ze op, ga dan slapen. Een dag eindigt pas als jij dat zegt, en er gebeurt niets terwijl je weg bent.',
    fr: 'Presque tout coûte un point d’énergie (l’éclair). Un buisson en coûte trois et une pierre cinq. Quand il n’y en a plus, dormez. Un jour ne finit que si vous le décidez, et rien ne se passe en votre absence.',
    de: 'Fast alles kostet einen Energiepunkt (der Blitz). Ein Busch kostet drei und ein Stein fünf. Sind sie aufgebraucht, geh schlafen. Ein Tag endet erst, wenn du es sagst, und nichts passiert, während du weg bist.'
  },
  ruleSeasons: {
    en: 'Every season has its own crops. When the season changes, plants that do not belong there wither. A clock on a seed means that it will not be ripe in time.',
    nl: 'Elk seizoen heeft zijn eigen gewassen. Bij een nieuw seizoen verwelken de planten die er niet thuishoren. Een klokje bij een zaadje betekent dat het niet op tijd rijp wordt.',
    fr: 'Chaque saison a ses cultures. Au changement de saison, les plantes qui n’y ont pas leur place se fanent. Une horloge sur une graine signifie qu’elle ne sera pas mûre à temps.',
    de: 'Jede Jahreszeit hat ihre eigenen Pflanzen. Beim Wechsel verwelkt, was nicht hineinpasst. Eine Uhr am Saatgut heißt, dass es nicht rechtzeitig reif wird.'
  },
  ruleSoil: {
    en: 'A harvest makes the soil poorer (lighter), and poor soil gives less. Peas, beans, clover and mustard make it richer again (darker). Manure makes it rich at once.',
    nl: 'Een oogst maakt de grond armer (lichter), en arme grond geeft minder. Erwten, bonen, klaver en mosterd maken hem weer rijker (donkerder). Mest maakt hem meteen rijk.',
    fr: 'Une récolte appauvrit le sol (plus clair), et un sol pauvre donne moins. Pois, haricots, trèfle et moutarde l’enrichissent (plus foncé). Le fumier l’enrichit d’un coup.',
    de: 'Eine Ernte macht den Boden ärmer (heller), und armer Boden gibt weniger. Erbsen, Bohnen, Klee und Senf machen ihn wieder reicher (dunkler). Mist macht ihn sofort reich.'
  },
  ruleSell: {
    en: 'Sell in the barn. If you sell a lot of one thing, its price drops, so grow different things. The neighbours pay better.',
    nl: 'Verkoop in de schuur. Verkoop je veel van hetzelfde, dan zakt de prijs. Kweek dus verschillende dingen. De buren betalen beter.',
    fr: 'Vendez dans la grange. Si vous vendez beaucoup d’un même produit, son prix baisse : variez. Les voisins paient mieux.',
    de: 'Verkaufe in der Scheune. Verkaufst du viel vom Gleichen, sinkt der Preis. Baue also Verschiedenes an. Die Nachbarn zahlen besser.'
  },
  ruleAnimals: {
    en: 'Animals give something for every day that you look after them. If you skip a day they are fine, they just give nothing.',
    nl: 'Dieren geven iets voor elke dag dat je ze verzorgt. Sla je een dag over, dan is dat niet erg: ze geven dan gewoon niets.',
    fr: 'Les animaux donnent quelque chose pour chaque jour de soins. Un jour sauté n’est pas grave : ils ne donnent simplement rien.',
    de: 'Tiere geben etwas für jeden Tag, an dem du sie versorgst. Lässt du einen Tag aus, ist das nicht schlimm: Sie geben dann nur nichts.'
  },
  ruleEnd: {
    en: 'After the last day everything in the barn is sold. The money you have then is your score.',
    nl: 'Na de laatste dag wordt alles uit de schuur verkocht. Het geld dat je dan hebt, is je score.',
    fr: 'Après le dernier jour, toute la grange est vendue. Votre argent est alors votre score.',
    de: 'Nach dem letzten Tag wird alles aus der Scheune verkauft. Dein Geld ist dann dein Ergebnis.'
  },

  // The pop-up at the end
  yearDone: { en: 'The year is over', nl: 'Het jaar is om', fr: 'L’année est finie', de: 'Das Jahr ist um' },
  daysDone: { en: 'The ten days are over', nl: 'De tien dagen zijn om', fr: 'Les dix jours sont finis', de: 'Die zehn Tage sind um' },

  // The statistics page
  statHarvested: { en: 'Harvested', nl: 'Geoogst', fr: 'Récolté', de: 'Geerntet' },
  statOrders: { en: 'Neighbours helped', nl: 'Buren geholpen', fr: 'Voisins aidés', de: 'Nachbarn geholfen' }
};
