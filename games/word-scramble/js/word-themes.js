/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  word-themes.js: words per theme in four languages, for word games such as Word search and Hangman.
  This file is the same in every game that loads it. Change it only in games/shared/, and then run
  "node shared/test-words.js" to check it and "node shared/check-texts.js --copy" to copy it to all games.

  Every language has its own words, they are not translations of each other. Write them with their accents and in
  small letters, between 3 and 12 letters long, without spaces or hyphens. A word stands in one theme only.
  Changing a list also changes the puzzles of the day that nobody has started yet. That is fine.

  Chosen by Claude. Dutch and English: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const THEMES = {
  animals: {
    en: 'cat dog cow pig hen fox bear wolf deer goat duck swan frog toad lion horse sheep mouse tiger zebra camel whale shark snake eagle otter koala rabbit monkey donkey turtle spider lizard beaver badger ferret giraffe dolphin penguin hamster octopus ostrich elephant kangaroo hedgehog squirrel crocodile butterfly rhinoceros woodpecker',
    nl: 'kat hond koe vis kip beer wolf hert geit eend mier paard schaap varken konijn ezel leeuw tijger zebra kameel slang kikker panda bever otter zwaan specht uil mug wesp spin haai muis egel vlinder dolfijn giraffe olifant pinguïn hamster krokodil schildpad eekhoorn kangoeroe luipaard papegaai nijlpaard ooievaar neushoorn walvis vleermuis zeehond roodborstje',
    fr: 'chat chien ours loup cerf âne coq oie rat lion tigre zèbre cheval vache mouton cochon chèvre lapin souris renard singe canard cygne hibou aigle requin serpent lézard tortue baleine dauphin girafe chameau panda loutre castor blaireau écureuil hérisson éléphant kangourou crocodile papillon perroquet pingouin araignée fourmi abeille grenouille hippopotame rhinocéros coccinelle',
    de: 'katze hund kuh huhn hase bär wolf reh esel ente gans maus löwe tiger zebra pferd schaf ziege schwein affe kamel fuchs igel dachs biber otter adler eule storch schwan specht frosch schlange eidechse delfin wal hai robbe pinguin giraffe elefant känguru krokodil papagei hamster ameise biene spinne schmetterling eichhörnchen schildkröte marienkäfer nashorn fledermaus'
  },
  food: {
    en: 'egg jam pie rice soup cake corn plum pear apple bread honey grape lemon melon peach onion pasta pizza salad toast olive cheese butter carrot potato tomato cherry banana orange garlic pepper cookie yogurt noodle walnut pancake mustard lettuce cabbage spinach mushroom broccoli cucumber sandwich chocolate raspberry blueberry pineapple strawberry cauliflower',
    nl: 'brood kaas boter melk eieren soep rijst pasta peer appel druif kers citroen banaan sinaasappel aardbei framboos ananas meloen perzik tomaat wortel ajuin prei sla spinazie bloemkool broccoli komkommer paprika aardappel friet wafel pannenkoek koek taart honing jam mosterd champignon selder knoflook chocolade yoghurt boterham kroket erwten bonen noten courgette',
    fr: 'pain beurre fromage lait œuf soupe riz pâtes poire pomme cerise citron banane orange fraise framboise ananas melon pêche prune raisin tomate carotte oignon poireau laitue épinard brocoli concombre poivron frites gaufre crêpe gâteau tarte miel confiture moutarde champignon céleri chocolat yaourt tartine haricot petit salade noisette courgette aubergine artichaut croissant',
    de: 'brot butter käse milch eier suppe reis nudeln birne apfel kirsche zitrone banane erdbeere himbeere ananas melone pfirsich pflaume traube tomate karotte zwiebel lauch salat spinat brokkoli gurke paprika kartoffel pommes waffel pfannkuchen keks kuchen torte honig marmelade senf champignon sellerie knoblauch schokolade joghurt brötchen bohnen erbsen nüsse blumenkohl zucchini spargel'
  },
  nature: {
    en: 'sun sea sky moon star tree leaf lake hill rain snow wind wave rock sand moss fern river ocean beach cloud storm flower forest island valley desert meadow tulip daisy stream canyon volcano glacier rainbow thunder mountain sunshine snowflake waterfall lightning landscape sunflower',
    nl: 'zon zee maan ster boom blad meer regen sneeuw wind golf rots zand mos varen rivier strand wolk storm bloem bos eiland dal woestijn weide tulp madeliefje beek vulkaan gletsjer regenboog donder berg bliksem waterval landschap zonnebloem heide duinen moeras vallei wortels takken paddenstoel lucht horizon',
    fr: 'soleil mer ciel lune étoile arbre feuille lac colline pluie neige vent vague rocher sable mousse fougère rivière océan plage nuage tempête fleur forêt île vallée désert prairie tulipe marguerite ruisseau canyon volcan glacier tonnerre montagne éclair cascade paysage tournesol dune marais branche racine horizon falaise',
    de: 'sonne meer himmel mond stern baum blatt see hügel regen schnee wind welle felsen sand moos farn fluss ozean strand wolke sturm blume wald insel tal wüste wiese tulpe bach vulkan gletscher regenbogen donner berg blitz wasserfall landschaft sonnenblume heide düne moor wurzel zweig horizont gänseblümchen schneeflocke'
  },
  house: {
    en: 'bed cup key lamp door sofa sink oven fork bowl bath roof wall chair table spoon knife plate clock couch shelf towel stairs window mirror carpet pillow kettle fridge garden drawer candle blanket kitchen curtain cupboard bathroom fireplace dishwasher',
    nl: 'bed tas kop sleutel lamp deur zetel oven vork kom bad dak muur stoel tafel lepel mes bord klok kast handdoek trap raam spiegel tapijt kussen waterkoker koelkast tuin lade kaars deken keuken gordijn badkamer kelder zolder douche kraan schoorsteen balkon stofzuiger vaatwasser wasmachine',
    fr: 'lit tasse clé lampe porte canapé évier four bol toit mur chaise table cuillère couteau assiette horloge étagère serviette escalier fenêtre miroir tapis coussin bouilloire frigo jardin tiroir bougie couverture cuisine rideau armoire cave grenier douche robinet cheminée balcon aspirateur oreiller fauteuil',
    de: 'bett tasse schlüssel lampe tür sofa spüle ofen gabel schüssel bad dach wand stuhl tisch löffel messer teller uhr regal handtuch treppe fenster spiegel teppich kissen kühlschrank garten schublade kerze decke küche vorhang schrank keller dachboden dusche kamin balkon staubsauger geschirr sessel waschmaschine'
  },
  clothes: {
    en: 'hat cap tie coat shoe sock belt boot scarf shirt skirt dress jeans glove jacket button pocket sweater sandal slipper trousers raincoat umbrella necklace earring bracelet pyjamas',
    nl: 'hoed pet das jas schoen sok riem laars sjaal hemd rok jurk broek handschoen trui muts knoop zak sandaal pantoffel regenjas paraplu ketting oorbel armband pyjama kostuum blouse strik ritssluiting badpak kousen',
    fr: 'chapeau casquette cravate manteau chaussure chaussette ceinture botte écharpe chemise jupe robe pantalon gant veste bonnet bouton poche pull sandale pantoufle imperméable parapluie collier bracelet pyjama costume maillot lacet',
    de: 'hut mütze krawatte mantel schuh socke gürtel stiefel schal hemd rock kleid hose handschuh jacke pullover knopf tasche sandale hausschuh regenschirm halskette ohrring armband anzug bluse strumpf badeanzug schleife'
  },
  travel: {
    en: 'bus car van map taxi tram ship boat road tent train truck plane ferry hotel canoe bridge ticket tunnel bicycle airport harbour station scooter caravan suitcase passport backpack motorbike helicopter lighthouse',
    nl: 'bus auto taxi tram schip boot trein vliegtuig hotel kano brug ticket tunnel fiets haven station scooter caravan koffer paspoort rugzak motor helikopter vuurtoren wegenkaart kompas camping luchthaven perron kasteel vakantie zeilboot metro vrachtwagen',
    fr: 'bus voiture taxi tram bateau route tente train camion avion hôtel canoë pont billet tunnel vélo aéroport port gare trottinette caravane valise passeport moto hélicoptère phare boussole camping quai château vacances voilier métro voyage',
    de: 'bus auto taxi schiff boot straße zelt zug flugzeug fähre hotel kanu brücke fahrkarte tunnel fahrrad flughafen hafen bahnhof roller wohnwagen koffer reisepass rucksack motorrad hubschrauber leuchtturm landkarte kompass bahnsteig schloss urlaub segelboot lastwagen'
  },
  body: {
    en: 'arm leg eye ear toe hand foot nose knee chin neck back hair skin mouth tooth thumb elbow ankle wrist heart finger tongue stomach shoulder eyebrow forehead',
    nl: 'arm been oog oor teen hand voet neus knie kin nek rug haar huid mond tand duim elleboog enkel pols hart vinger tong buik schouder wenkbrauw voorhoofd wang wimper hiel skelet spier',
    fr: 'bras jambe œil oreille orteil main pied nez genou menton cou dos cheveux peau bouche dent pouce coude cheville poignet cœur doigt langue ventre épaule sourcil front joue talon squelette muscle',
    de: 'arm bein auge ohr zeh hand fuß nase knie kinn hals rücken haare haut mund zahn daumen ellbogen knöchel herz finger zunge bauch schulter augenbraue stirn wange ferse skelett muskel wimper'
  },
  jobs: {
    en: 'cook judge nurse pilot baker farmer doctor singer dancer writer painter plumber teacher dentist gardener engineer mechanic carpenter librarian scientist journalist electrician firefighter hairdresser photographer',
    nl: 'kok rechter piloot bakker boer dokter zanger danser schrijver schilder loodgieter leraar tandarts tuinman ingenieur slager kapper postbode brandweerman journalist elektricien fotograaf verpleger apotheker boswachter dierenarts architect kelner timmerman astronaut metselaar',
    fr: 'cuisinier juge pilote boulanger fermier médecin chanteur danseur écrivain peintre plombier professeur dentiste jardinier ingénieur boucher coiffeur facteur pompier journaliste électricien photographe infirmier pharmacien vétérinaire architecte serveur menuisier astronaute maçon',
    de: 'koch richter pilot bäcker bauer arzt sänger tänzer maler klempner lehrer zahnarzt gärtner ingenieur metzger friseur briefträger pfleger journalist elektriker fotograf apotheker förster tierarzt architekt kellner tischler astronaut maurer schreiner'
  },
  music: {
    en: 'drum harp song bell choir piano flute violin guitar cello trumpet melody rhythm organ concert singing trombone xylophone orchestra accordion conductor microphone saxophone',
    nl: 'trommel harp lied koor piano fluit viool gitaar cello trompet melodie ritme orgel concert trombone xylofoon orkest accordeon dirigent microfoon saxofoon noot podium klarinet beiaard notenbalk luidspreker',
    fr: 'tambour harpe chanson chœur piano flûte violon guitare violoncelle trompette mélodie rythme orgue concert trombone xylophone orchestre accordéon microphone saxophone clarinette carillon partition batterie refrain',
    de: 'trommel harfe lied chor klavier flöte geige gitarre cello trompete melodie rhythmus orgel konzert posaune xylophon orchester akkordeon dirigent mikrofon saxophon klarinette glocke bühne notenblatt schlagzeug'
  },
  school: {
    en: 'pen book desk glue ruler paper chalk pencil eraser lesson number letter crayon history science reading writing scissors notebook homework geography classroom calculator dictionary playground',
    nl: 'pen boek bank lijm lat papier krijt potlood gom les cijfer letter kleurpotlood wetenschap schaar schrift huiswerk aardrijkskunde klaslokaal rekenmachine woordenboek speelplaats bibliotheek rapport examen passer wiskunde rekenen inkt bordkrijt',
    fr: 'stylo livre bureau colle règle papier craie crayon gomme leçon chiffre lettre histoire science lecture écriture ciseaux cahier devoirs géographie classe calculatrice dictionnaire récréation bibliothèque bulletin examen compas calcul encre cartable tableau',
    de: 'stift buch pult kleber lineal papier kreide bleistift lektion zahl buchstabe buntstift geschichte schere heft hausaufgabe erdkunde klassenzimmer wörterbuch pausenhof bibliothek zeugnis prüfung zirkel mathematik tinte schulranzen tafel pinsel aufsatz'
  },
  town: {
    en: 'bank shop park cafe street square market museum church school library theatre cinema bakery hospital fountain pharmacy restaurant playhouse skyscraper roundabout',
    nl: 'winkel park straat plein markt museum kerk school theater bioscoop bakkerij ziekenhuis fontein apotheek restaurant stadhuis toren zebrapad verkeerslicht rotonde standbeeld kiosk bushalte steeg brievenbus zwembad terras',
    fr: 'magasin parc café rue place marché musée église école théâtre cinéma boulangerie hôpital fontaine pharmacie restaurant mairie tour trottoir carrefour statue kiosque ruelle piscine terrasse immeuble',
    de: 'laden park café gasse platz markt museum kirche schule theater kino bäckerei krankenhaus brunnen apotheke restaurant rathaus turm zebrastreifen ampel kreuzung statue kiosk haltestelle briefkasten schwimmbad terrasse'
  }
};
