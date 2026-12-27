/*
  Land Ahoy, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  sights.js: monuments and other sights to find on the map, per country. Written for this game.
  A line is: [how well known it is, latitude, longitude, English, Dutch, French, German]
  1 is world famous, 2 is well known, 3 is for people who like to travel. Without a Dutch, French or German name,
  that language uses the English one. A saved game remembers the English name.
  Add new ones wherever you like. The check in tests/test-land-ahoy.js says if a place is in the wrong country.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const SIGHTS = {
  // Europe
  be: [[1, 50.895, 4.341, 'Atomium'], [2, 51.209, 3.225, 'Belfry of Bruges', 'Belfort van Brugge', 'Beffroi de Bruges', 'Belfried von Brügge'], [3, 50.678, 4.405, 'Lion’s Mound, Waterloo', 'Leeuw van Waterloo', 'Butte du Lion, Waterloo', 'Löwenhügel, Waterloo']],
  nl: [[1, 51.883, 4.649, 'Windmills of Kinderdijk', 'Molens van Kinderdijk', 'Moulins de Kinderdijk', 'Windmühlen von Kinderdijk'], [3, 52.933, 5.05, 'Afsluitdijk']],
  lu: [[3, 49.935, 6.203, 'Vianden Castle', 'Kasteel van Vianden', 'Château de Vianden', 'Burg Vianden']],
  fr: [[1, 48.858, 2.294, 'Eiffel Tower', 'Eiffeltoren', 'Tour Eiffel', 'Eiffelturm'], [2, 48.636, -1.511, 'Mont Saint-Michel'], [2, 45.833, 6.865, 'Mont Blanc'], [3, 43.947, 4.535, 'Pont du Gard']],
  de: [[1, 52.516, 13.378, 'Brandenburg Gate', 'Brandenburger Tor', 'Porte de Brandebourg', 'Brandenburger Tor'], [2, 50.941, 6.958, 'Cologne Cathedral', 'Dom van Keulen', 'Cathédrale de Cologne', 'Kölner Dom'], [2, 47.558, 10.749, 'Neuschwanstein Castle', 'Slot Neuschwanstein', 'Château de Neuschwanstein', 'Schloss Neuschwanstein']],
  gb: [[1, 51.501, -0.125, 'Big Ben'], [1, 51.179, -1.826, 'Stonehenge'], [2, 57.3, -4.45, 'Loch Ness'], [3, 55.24, -6.511, 'Giant’s Causeway', 'Giant’s Causeway', 'Chaussée des Géants', 'Giant’s Causeway']],
  ie: [[2, 52.972, -9.426, 'Cliffs of Moher', 'Kliffen van Moher', 'Falaises de Moher', 'Cliffs of Moher']],
  es: [[1, 41.404, 2.174, 'Sagrada Família'], [2, 37.176, -3.588, 'Alhambra'], [3, 42.881, -8.545, 'Santiago de Compostela Cathedral', 'Kathedraal van Santiago de Compostela', 'Cathédrale de Saint-Jacques-de-Compostelle', 'Kathedrale von Santiago de Compostela']],
  pt: [[2, 38.692, -9.216, 'Belém Tower', 'Toren van Belém', 'Tour de Belém', 'Turm von Belém']],
  it: [[1, 41.89, 12.492, 'Colosseum', 'Colosseum', 'Colisée', 'Kolosseum'], [1, 43.723, 10.397, 'Leaning Tower of Pisa', 'Toren van Pisa', 'Tour de Pise', 'Schiefer Turm von Pisa'], [2, 40.751, 14.487, 'Pompeii', 'Pompeï', 'Pompéi', 'Pompeji'], [2, 37.751, 14.993, 'Mount Etna', 'Etna', 'Etna', 'Ätna']],
  ch: [[2, 45.977, 7.658, 'Matterhorn', 'Matterhorn', 'Cervin', 'Matterhorn']],
  at: [[2, 48.185, 16.312, 'Schönbrunn Palace', 'Slot Schönbrunn', 'Château de Schönbrunn', 'Schloss Schönbrunn']],
  gr: [[1, 37.972, 23.727, 'Acropolis of Athens', 'Akropolis van Athene', 'Acropole d’Athènes', 'Akropolis von Athen'], [2, 37.638, 21.63, 'Olympia', 'Olympia', 'Olympie', 'Olympia'], [3, 39.721, 21.631, 'Meteora monasteries', 'Kloosters van Meteora', 'Monastères des Météores', 'Meteora-Klöster']],
  dk: [[2, 55.693, 12.599, 'The Little Mermaid', 'De kleine zeemeermin', 'La Petite Sirène', 'Die Kleine Meerjungfrau']],
  no: [[2, 71.169, 25.783, 'North Cape', 'Noordkaap', 'Cap Nord', 'Nordkap'], [3, 58.986, 6.19, 'Preikestolen']],
  se: [[3, 67.851, 20.594, 'Icehotel, Jukkasjärvi', 'IJshotel van Jukkasjärvi', 'Hôtel de glace de Jukkasjärvi', 'Eishotel, Jukkasjärvi']],
  is: [[2, 64.31, -20.302, 'Geysir'], [3, 64.255, -21.13, 'Thingvellir']],
  pl: [[2, 50.054, 19.936, 'Wawel Castle', 'Wawelkasteel', 'Château du Wawel', 'Schloss Wawel']],
  cz: [[2, 50.087, 14.411, 'Charles Bridge', 'Karelsbrug', 'Pont Charles', 'Karlsbrücke']],
  hu: [[2, 47.507, 19.046, 'Hungarian Parliament', 'Hongaars parlement', 'Parlement hongrois', 'Ungarisches Parlament']],
  hr: [[2, 42.641, 18.11, 'Old city of Dubrovnik', 'Oude stad van Dubrovnik', 'Vieille ville de Dubrovnik', 'Altstadt von Dubrovnik'], [3, 44.88, 15.616, 'Plitvice Lakes', 'Meren van Plitvice', 'Lacs de Plitvice', 'Plitvicer Seen']],
  si: [[2, 46.364, 14.095, 'Lake Bled', 'Meer van Bled', 'Lac de Bled', 'Bleder See']],
  ba: [[2, 43.337, 17.815, 'Old bridge of Mostar', 'Oude brug van Mostar', 'Vieux pont de Mostar', 'Alte Brücke von Mostar']],
  ro: [[2, 45.515, 25.367, 'Bran Castle', 'Kasteel Bran', 'Château de Bran', 'Schloss Bran']],
  bg: [[3, 42.133, 23.34, 'Rila Monastery', 'Rilaklooster', 'Monastère de Rila', 'Kloster Rila']],
  lt: [[3, 56.015, 23.417, 'Hill of Crosses', 'Heuvel der kruisen', 'Colline des Croix', 'Berg der Kreuze']],
  ru: [[1, 55.752, 37.623, 'Saint Basil’s Cathedral', 'Basiliuskathedraal', 'Cathédrale Saint-Basile', 'Basilius-Kathedrale'], [2, 53.5, 108, 'Lake Baikal', 'Baikalmeer', 'Lac Baïkal', 'Baikalsee'], [2, 59.94, 30.313, 'Hermitage', 'Hermitage', 'Musée de l’Ermitage', 'Eremitage']],
  ua: [[2, 51.389, 30.099, 'Chernobyl', 'Tsjernobyl', 'Tchernobyl', 'Tschornobyl']],

  // Africa
  eg: [[1, 29.979, 31.134, 'Pyramids of Giza', 'Piramides van Gizeh', 'Pyramides de Gizeh', 'Pyramiden von Gizeh'], [2, 22.337, 31.626, 'Abu Simbel', 'Aboe Simbel', 'Abou Simbel', 'Abu Simbel'], [2, 25.74, 32.601, 'Valley of the Kings', 'Vallei der Koningen', 'Vallée des Rois', 'Tal der Könige']],
  ma: [[2, 31.626, -7.989, 'Jemaa el-Fnaa, Marrakesh', 'Djemaa el Fna, Marrakesh', 'Place Jemaa el-Fna, Marrakech', 'Djemaa el Fna, Marrakesch']],
  tn: [[2, 36.853, 10.323, 'Carthage', 'Carthago', 'Carthage', 'Karthago'], [3, 35.296, 10.707, 'Amphitheatre of El Jem', 'Amfitheater van El Djem', 'Amphithéâtre d’El Jem', 'Amphitheater von El Djem']],
  ly: [[3, 32.638, 14.293, 'Leptis Magna']],
  sd: [[3, 16.938, 33.749, 'Pyramids of Meroë', 'Piramides van Meroë', 'Pyramides de Méroé', 'Pyramiden von Meroe']],
  ml: [[2, 13.905, -4.555, 'Great Mosque of Djenné', 'Grote Moskee van Djenné', 'Grande mosquée de Djenné', 'Große Moschee von Djenné'], [2, 16.773, -3.007, 'Timbuktu', 'Timboektoe', 'Tombouctou', 'Timbuktu']],
  et: [[2, 12.032, 39.043, 'Rock churches of Lalibela', 'Rotskerken van Lalibela', 'Églises rupestres de Lalibela', 'Felsenkirchen von Lalibela']],
  ke: [[2, -1.49, 35.144, 'Maasai Mara', 'Masai Mara', 'Masai Mara', 'Masai Mara']],
  tz: [[1, -3.076, 37.353, 'Kilimanjaro', 'Kilimanjaro', 'Kilimandjaro', 'Kilimandscharo'], [2, -2.333, 34.833, 'Serengeti'], [3, -3.2, 35.46, 'Ngorongoro Crater', 'Ngorongorokrater', 'Cratère du Ngorongoro', 'Ngorongoro-Krater']],
  gh: [[3, 5.104, -1.241, 'Cape Coast Castle', 'Fort Cape Coast', 'Fort de Cape Coast', 'Cape Coast Castle']],
  sn: [[3, 14.667, -17.398, 'Island of Gorée', 'Eiland Gorée', 'Île de Gorée', 'Insel Gorée']],
  zw: [[2, -20.268, 30.934, 'Great Zimbabwe', 'Groot-Zimbabwe', 'Grand Zimbabwe', 'Groß-Simbabwe'], [1, -17.925, 25.857, 'Victoria Falls', 'Victoriawatervallen', 'Chutes Victoria', 'Victoriafälle']],
  bw: [[3, -19.3, 22.9, 'Okavango Delta', 'Okavangodelta', 'Delta de l’Okavango', 'Okavangodelta']],
  na: [[3, -24.73, 15.34, 'Sossusvlei']],
  za: [[1, -33.963, 18.41, 'Table Mountain', 'Tafelberg', 'Montagne de la Table', 'Tafelberg'], [2, -34.357, 18.472, 'Cape of Good Hope', 'Kaap de Goede Hoop', 'Cap de Bonne-Espérance', 'Kap der Guten Hoffnung'], [2, -24.011, 31.485, 'Kruger National Park', 'Krugerpark', 'Parc Kruger', 'Kruger-Nationalpark']],
  mg: [[2, -20.251, 44.418, 'Avenue of the Baobabs', 'Baobablaan', 'Allée des baobabs', 'Allee der Baobabs']],
  cd: [[3, -1.522, 29.25, 'Nyiragongo volcano', 'Vulkaan Nyiragongo', 'Volcan Nyiragongo', 'Vulkan Nyiragongo']],

  // Asia
  tr: [[1, 41.009, 28.98, 'Hagia Sophia', 'Hagia Sophia', 'Sainte-Sophie', 'Hagia Sophia'], [2, 38.643, 34.83, 'Cappadocia', 'Cappadocië', 'Cappadoce', 'Kappadokien'], [2, 39.957, 26.239, 'Troy', 'Troje', 'Troie', 'Troja']],
  il: [[3, 31.316, 35.354, 'Masada', 'Massada', 'Massada', 'Masada']],
  jo: [[1, 30.329, 35.444, 'Petra', 'Petra', 'Pétra', 'Petra'], [3, 29.576, 35.42, 'Wadi Rum']],
  lb: [[3, 34.007, 36.204, 'Temples of Baalbek', 'Tempels van Baalbek', 'Temples de Baalbek', 'Tempel von Baalbek']],
  sy: [[2, 34.551, 38.269, 'Palmyra', 'Palmyra', 'Palmyre', 'Palmyra']],
  iq: [[2, 32.542, 44.421, 'Babylon', 'Babylon', 'Babylone', 'Babylon'], [3, 30.963, 46.103, 'Ziggurat of Ur', 'Ziggoerat van Ur', 'Ziggourat d’Ur', 'Zikkurat von Ur']],
  ir: [[2, 29.935, 52.891, 'Persepolis', 'Persepolis', 'Persépolis', 'Persepolis']],
  sa: [[1, 21.423, 39.826, 'Kaaba, Mecca', 'Kaäba, Mekka', 'Kaaba, La Mecque', 'Kaaba, Mekka'], [3, 26.792, 37.953, 'Hegra']],
  ae: [[1, 25.197, 55.274, 'Burj Khalifa']],
  ge: [[3, 42.662, 44.62, 'Gergeti Trinity Church', 'Drievuldigheidskerk van Gergeti', 'Église de la Trinité de Guerguéti', 'Dreifaltigkeitskirche von Gergeti']],
  uz: [[3, 39.655, 66.976, 'Registan, Samarkand', 'Registan, Samarkand', 'Régistan, Samarcande', 'Registan, Samarkand']],
  kz: [[3, 45.965, 63.305, 'Baikonur Cosmodrome', 'Kosmodroom Bajkonoer', 'Cosmodrome de Baïkonour', 'Weltraumbahnhof Baikonur']],
  tm: [[3, 40.253, 58.44, 'Darvaza gas crater', 'Gaskrater van Darvaza', 'Cratère de Darvaza', 'Gaskrater von Derweze']],
  af: [[3, 34.832, 67.827, 'Bamiyan Valley', 'Vallei van Bamyan', 'Vallée de Bamiyan', 'Tal von Bamiyan']],
  pk: [[3, 27.329, 68.139, 'Mohenjo-daro']],
  in: [[1, 27.175, 78.042, 'Taj Mahal'], [2, 31.62, 74.877, 'Golden Temple, Amritsar', 'Gouden Tempel, Amritsar', 'Temple d’or, Amritsar', 'Goldener Tempel, Amritsar'], [3, 15.335, 76.46, 'Hampi']],
  np: [[1, 27.985, 86.923, 'Mount Everest', 'Mount Everest', 'Everest', 'Mount Everest'], [3, 27.469, 83.276, 'Lumbini']],
  bt: [[3, 27.492, 89.363, 'Tiger’s Nest Monastery', 'Tijgernestklooster', 'Monastère de Taktshang', 'Tigernest-Kloster']],
  lk: [[2, 7.957, 80.76, 'Sigiriya']],
  bd: [[3, 21.95, 89.4, 'Sundarbans']],
  cn: [[1, 40.432, 116.57, 'Great Wall at Mutianyu', 'Chinese Muur bij Mutianyu', 'Grande Muraille à Mutianyu', 'Chinesische Mauer bei Mutianyu'], [1, 39.916, 116.397, 'Forbidden City', 'Verboden Stad', 'Cité interdite', 'Verbotene Stadt'], [2, 34.384, 109.279, 'Terracotta Army', 'Terracottaleger', 'Armée de terre cuite', 'Terrakotta-Armee'], [2, 29.658, 91.117, 'Potala Palace', 'Potalapaleis', 'Palais du Potala', 'Potala-Palast']],
  jp: [[1, 35.361, 138.727, 'Mount Fuji', 'Fuji', 'Mont Fuji', 'Fuji'], [2, 34.396, 132.454, 'Hiroshima Peace Memorial', 'Vredesmonument van Hiroshima', 'Mémorial de la paix d’Hiroshima', 'Friedensdenkmal in Hiroshima'], [3, 34.967, 135.773, 'Fushimi Inari, Kyoto', 'Fushimi Inari, Kyoto', 'Fushimi Inari, Kyoto', 'Fushimi Inari, Kyoto']],
  kr: [[2, 37.58, 126.977, 'Gyeongbokgung Palace', 'Gyeongbokgungpaleis', 'Palais Gyeongbokgung', 'Gyeongbokgung-Palast']],
  tw: [[2, 25.034, 121.565, 'Taipei 101']],
  mm: [[2, 21.172, 94.86, 'Temples of Bagan', 'Tempels van Bagan', 'Temples de Bagan', 'Tempel von Bagan'], [3, 16.798, 96.15, 'Shwedagon Pagoda', 'Shwedagonpagode', 'Pagode Shwedagon', 'Shwedagon-Pagode']],
  th: [[2, 13.744, 100.489, 'Wat Arun']],
  la: [[3, 19.43, 103.153, 'Plain of Jars', 'Vlakte der Kruiken', 'Plaine des Jarres', 'Ebene der Tonkrüge']],
  kh: [[1, 13.412, 103.867, 'Angkor Wat', 'Angkor Wat', 'Angkor Vat', 'Angkor Wat']],
  vn: [[2, 20.91, 107.18, 'Ha Long Bay', 'Halongbaai', 'Baie d’Along', 'Halong-Bucht']],
  my: [[2, 3.158, 101.712, 'Petronas Towers', 'Petronas Towers', 'Tours Petronas', 'Petronas Towers'], [3, 6.075, 116.558, 'Mount Kinabalu', 'Kinabalu', 'Mont Kinabalu', 'Kinabalu']],
  sg: [[2, 1.284, 103.861, 'Marina Bay Sands']],
  id: [[2, -7.608, 110.204, 'Borobudur'], [3, -8.55, 119.45, 'Komodo Island', 'Komodo', 'Île de Komodo', 'Komodo']],
  ph: [[3, 9.83, 124.14, 'Chocolate Hills', 'Chocolate Hills', 'Collines de chocolat', 'Chocolate Hills']],
  ye: [[3, 12.5, 53.9, 'Socotra', 'Socotra', 'Socotra', 'Sokotra']],

  // North America
  us: [[1, 40.689, -74.045, 'Statue of Liberty', 'Vrijheidsbeeld', 'Statue de la Liberté', 'Freiheitsstatue'], [1, 36.057, -112.144, 'Grand Canyon'], [1, 37.82, -122.479, 'Golden Gate Bridge', 'Golden Gate Bridge', 'Pont du Golden Gate', 'Golden Gate Bridge'], [2, 43.879, -103.459, 'Mount Rushmore', 'Mount Rushmore', 'Mont Rushmore', 'Mount Rushmore'], [2, 44.6, -110.5, 'Yellowstone'], [2, 28.573, -80.649, 'Kennedy Space Center', 'Kennedy Space Center', 'Centre spatial Kennedy', 'Kennedy Space Center']],
  ca: [[1, 43.079, -79.079, 'Niagara Falls', 'Niagarawatervallen', 'Chutes du Niagara', 'Niagarafälle'], [2, 43.643, -79.387, 'CN Tower', 'CN Tower', 'Tour CN', 'CN Tower'], [3, 51.417, -116.217, 'Lake Louise', 'Lake Louise', 'Lac Louise', 'Lake Louise']],
  mx: [[1, 20.683, -88.569, 'Chichen Itza', 'Chichén Itzá', 'Chichén Itzá', 'Chichén Itzá'], [2, 19.692, -98.844, 'Teotihuacan', 'Teotihuacán', 'Teotihuacan', 'Teotihuacán']],
  gt: [[2, 17.222, -89.624, 'Tikal']],
  bz: [[3, 17.316, -87.535, 'Great Blue Hole', 'Great Blue Hole', 'Grand Trou bleu', 'Great Blue Hole']],
  hn: [[3, 14.838, -89.142, 'Maya ruins of Copán', 'Mayaruïnes van Copán', 'Ruines mayas de Copán', 'Maya-Ruinen von Copán']],
  cr: [[3, 10.463, -84.703, 'Arenal Volcano', 'Vulkaan Arenal', 'Volcan Arenal', 'Vulkan Arenal']],
  pa: [[1, 9.12, -79.75, 'Panama Canal', 'Panamakanaal', 'Canal de Panama', 'Panamakanal']],
  ht: [[3, 19.574, -72.244, 'Citadelle Laferrière']],

  // South America
  co: [[3, 10.423, -75.539, 'Castle of Cartagena', 'Kasteel van Cartagena', 'Château de Carthagène', 'Festung von Cartagena']],
  ve: [[2, 5.968, -62.536, 'Angel Falls', 'Angelwaterval', 'Salto Ángel', 'Salto Ángel']],
  ec: [[1, -0.6, -90.4, 'Galápagos Islands', 'Galapagoseilanden', 'Îles Galápagos', 'Galápagos-Inseln'], [3, -0.002, -78.456, 'Monument on the Equator', 'Monument op de evenaar', 'Monument de l’Équateur', 'Äquatordenkmal']],
  pe: [[1, -13.163, -72.545, 'Machu Picchu'], [2, -14.739, -75.13, 'Nazca Lines', 'Nazcalijnen', 'Lignes de Nazca', 'Nazca-Linien'], [2, -15.8, -69.7, 'Lake Titicaca', 'Titicacameer', 'Lac Titicaca', 'Titicacasee']],
  bo: [[2, -20.134, -67.489, 'Salar de Uyuni', 'Zoutvlakte van Uyuni', 'Salar d’Uyuni', 'Salar de Uyuni']],
  br: [[1, -22.952, -43.21, 'Christ the Redeemer', 'Christus de Verlosser', 'Christ Rédempteur', 'Christusstatue'], [2, -25.69, -54.44, 'Iguazu Falls', 'Watervallen van Iguaçu', 'Chutes d’Iguaçu', 'Iguaçu-Wasserfälle'], [3, -3.13, -60.023, 'Amazon Theatre, Manaus', 'Theater van Manaus', 'Théâtre Amazonas, Manaus', 'Teatro Amazonas, Manaus']],
  ar: [[2, -50.496, -73.05, 'Perito Moreno Glacier', 'Perito Morenogletsjer', 'Glacier Perito Moreno', 'Perito-Moreno-Gletscher'], [3, -32.653, -70.011, 'Aconcagua']],
  cl: [[1, -27.126, -109.277, 'Statues of Easter Island', 'Beelden van Paaseiland', 'Statues de l’île de Pâques', 'Statuen der Osterinsel'], [3, -50.94, -73.41, 'Torres del Paine']],

  // Oceania
  au: [[1, -33.857, 151.215, 'Sydney Opera House', 'Operagebouw van Sydney', 'Opéra de Sydney', 'Opernhaus von Sydney'], [1, -25.344, 131.037, 'Uluru'], [2, -16.9, 146.2, 'Great Barrier Reef', 'Groot Barrièrerif', 'Grande Barrière de corail', 'Great Barrier Reef']],
  nz: [[3, -44.67, 167.925, 'Milford Sound'], [3, -38.262, 175.108, 'Waitomo Caves', 'Grotten van Waitomo', 'Grottes de Waitomo', 'Waitomo-Höhlen']],
  fm: [[3, 6.844, 158.335, 'Nan Madol']]
};
