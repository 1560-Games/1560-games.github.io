/*
  Paint by numbers, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  paintings.js: the famous paintings. All of them are in the public domain: the painters died long ago. Most hang in the
  Metropolitan Museum of Art in New York, which gives its pictures of them away for free (CC0). Children's Games hangs in
  the Kunsthistorisches Museum in Vienna. Its picture comes from Wikimedia Commons, with the Public Domain Mark:
  https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_Children%E2%80%99s_Games_-_Google_Art_Project.jpg
  Each painting has a file of its own in js/paintings/, made by tools/make-paintings.js. It is only loaded when needed.

  id: the name of that file. museum: its number, as in https://www.metmuseum.org/art/collection/search/45434
  file: the name of the picture, for a painting from somewhere else.
  part: what to cut out of it: left, top, right and bottom, as parts of the whole.
  New paintings go at the end.
*/
const PAINTINGS = [
  { id: 'wave', museum: 45434, artist: 'Hokusai', year: '± 1831',
    title: { en: 'The Great Wave', nl: 'De grote golf', fr: 'La Grande Vague', de: 'Die große Welle' } },
  { id: 'irises', museum: 436528, artist: 'Vincent van Gogh', year: '1890',
    title: { en: 'Irises', nl: 'Irissen', fr: 'Iris', de: 'Schwertlilien' } },
  { id: 'harvesters', museum: 435809, artist: 'Pieter Bruegel', year: '1565',
    title: { en: 'The Harvesters', nl: 'De korenoogst', fr: 'La Moisson', de: 'Die Kornernte' } },
  { id: 'chrysanthemums', museum: 438012, artist: 'Auguste Renoir', year: '1881',
    title: { en: 'Bouquet of Chrysanthemums', nl: 'Boeket chrysanten', fr: 'Bouquet de chrysanthèmes', de: 'Chrysanthemenstrauß' } },
  { id: 'wheat-field', museum: 436535, artist: 'Vincent van Gogh', year: '1889',
    title: { en: 'Wheat Field with Cypresses', nl: 'Korenveld met cipressen', fr: 'Champ de blé avec cyprès', de: 'Weizenfeld mit Zypressen' } },
  { id: 'boating', museum: 436947, artist: 'Édouard Manet', year: '1874',
    title: { en: 'Boating', nl: 'In de boot', fr: 'En bateau', de: 'Im Boot' } },
  { id: 'primroses', museum: 435882, artist: 'Paul Cézanne', year: '± 1890',
    title: { en: 'Apples and Primroses', nl: 'Appels en sleutelbloemen', fr: 'Pommes et primevères', de: 'Äpfel und Primeln' } },
  { id: 'piano', museum: 459112, artist: 'Auguste Renoir', year: '1892',
    title: { en: 'Two Young Girls at the Piano', nl: 'Twee meisjes aan de piano', fr: 'Jeunes filles au piano', de: 'Zwei Mädchen am Klavier' } },
  { id: 'oleanders', museum: 436530, artist: 'Vincent van Gogh', year: '1888',
    title: { en: 'Oleanders', nl: 'Oleanders', fr: 'Lauriers-roses', de: 'Oleander' } },
  { id: 'card-players', museum: 435868, artist: 'Paul Cézanne', year: '1890–92',
    title: { en: 'The Card Players', nl: 'De kaartspelers', fr: 'Les Joueurs de cartes', de: 'Die Kartenspieler' } },
  { id: 'cypresses', museum: 437980, artist: 'Vincent van Gogh', year: '1889',
    title: { en: 'Cypresses', nl: 'Cipressen', fr: 'Les Cyprès', de: 'Zypressen' } },
  { id: 'dance-class', museum: 438817, artist: 'Edgar Degas', year: '1874',
    title: { en: 'The Dance Class', nl: 'De dansles', fr: 'La Classe de danse', de: 'Die Tanzklasse' } },
  { id: 'arlesienne', museum: 436529, artist: 'Vincent van Gogh', year: '1888–89',
    title: { en: 'The Woman from Arles', nl: 'De vrouw uit Arles', fr: 'L’Arlésienne', de: 'Die Arlesierin' } },
  { id: 'water-pitcher', museum: 437881, artist: 'Johannes Vermeer', year: '± 1662',
    title: { en: 'Young Woman with a Water Pitcher', nl: 'Vrouw met waterkan', fr: 'La Femme à l’aiguière', de: 'Junge Frau mit Wasserkanne' } },
  { id: 'reading', museum: 435991, artist: 'Camille Corot', year: '1869–70',
    title: { en: 'A Woman Reading', nl: 'Lezende vrouw', fr: 'Femme lisant', de: 'Lesende Frau' } },
  { id: 'sunflowers', museum: 436524, artist: 'Vincent van Gogh', year: '1887',
    title: { en: 'Sunflowers', nl: 'Zonnebloemen', fr: 'Tournesols', de: 'Sonnenblumen' } },
  { id: 'viaduct', museum: 435877, artist: 'Paul Cézanne', year: '1882–85',
    title: { en: 'Mont Sainte-Victoire', nl: 'De berg Sainte-Victoire', fr: 'La Montagne Sainte-Victoire', de: 'Das Gebirge Sainte-Victoire' } },
  { id: 'berceuse', museum: 437984, artist: 'Vincent van Gogh', year: '1889',
    title: { en: 'Woman Rocking a Cradle', nl: 'Vrouw bij de wieg', fr: 'La Berceuse', de: 'Frau an der Wiege' } },
  { id: 'new-field', museum: 11145, artist: 'Winslow Homer', year: '1865',
    title: { en: 'The Veteran in a New Field', nl: 'De veteraan in een nieuw veld', fr: 'Le Vétéran dans un nouveau champ', de: 'Der Veteran auf neuem Feld' } },
  { id: 'olive-trees', museum: 437998, artist: 'Vincent van Gogh', year: '1889',
    title: { en: 'Olive Trees', nl: 'Olijfbomen', fr: 'Oliviers', de: 'Olivenbäume' } },
  { id: 'childrens-games', file: 'childrens-games', part: [.004, .004, .996, .996], artist: 'Pieter Bruegel', year: '1560',
    title: { en: 'Children’s Games', nl: 'Kinderspelen', fr: 'Les Jeux d’enfants', de: 'Die Kinderspiele' } },
  { id: 'childrens-games-hoops', file: 'childrens-games', part: [.500, .765, .722, .991], artist: 'Pieter Bruegel', year: '1560',
    title: { en: 'Children’s Games: rolling hoops', nl: 'Kinderspelen: hoepelen', fr: 'Les Jeux d’enfants : les cerceaux', de: 'Die Kinderspiele: Reifentreiben' } },
  { id: 'childrens-games-leapfrog', file: 'childrens-games', part: [.514, .528, .703, .692], artist: 'Pieter Bruegel', year: '1560',
    title: { en: 'Children’s Games: leapfrog', nl: 'Kinderspelen: haasje-over', fr: 'Les Jeux d’enfants : saute-mouton', de: 'Die Kinderspiele: Bockspringen' } },
  { id: 'childrens-games-bride', file: 'childrens-games', part: [.442, .428, .558, .585], artist: 'Pieter Bruegel', year: '1560',
    title: { en: 'Children’s Games: playing bride', nl: 'Kinderspelen: bruidje spelen', fr: 'Les Jeux d’enfants : la petite mariée', de: 'Die Kinderspiele: Brautzug' } },
  { id: 'childrens-games-blind', file: 'childrens-games', part: [.192, .631, .339, .780], artist: 'Pieter Bruegel', year: '1560',
    title: { en: 'Children’s Games: blind man’s buff', nl: 'Kinderspelen: blindemannetje', fr: 'Les Jeux d’enfants : colin-maillard', de: 'Die Kinderspiele: Blinde Kuh' } },
  { id: 'childrens-games-knucklebones', file: 'childrens-games', part: [.002, .853, .158, .995], artist: 'Pieter Bruegel', year: '1560',
    title: { en: 'Children’s Games: knucklebones', nl: 'Kinderspelen: bikkelen', fr: 'Les Jeux d’enfants : les osselets', de: 'Die Kinderspiele: Knöchelspiel' } },
  { id: 'childrens-games-river', file: 'childrens-games', part: [.094, .115, .333, .398], artist: 'Pieter Bruegel', year: '1560',
    title: { en: 'Children’s Games: by the river', nl: 'Kinderspelen: aan de rivier', fr: 'Les Jeux d’enfants : au bord de la rivière', de: 'Die Kinderspiele: Am Fluss' } }
];

// Filled by the files in js/paintings/: { map, photo }. See textToMap() in photo.js for the map.
const paintingData = {};

// Loads the file of a painting, once.
function loadPainting(id) {
  if (paintingData[id]) return Promise.resolve(paintingData[id]);
  return new Promise((done, fail) => {
    const script = document.createElement('script');
    script.src = `js/paintings/${id}.js`;
    script.onload = () => done(paintingData[id]);
    script.onerror = fail;
    document.head.append(script);
  });
}
