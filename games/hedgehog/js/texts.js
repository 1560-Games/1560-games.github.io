/*
  1560 Games Hedgehog Walk, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Hedgehog Walk', nl: 'Egel op stap', fr: 'Hérisson en route', de: 'Igel unterwegs' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same walk for everyone', nl: 'Voor iedereen dezelfde wandeling', fr: 'La même promenade pour tous', de: 'Für alle der gleiche Weg' },
  aboutClassic: { en: 'Bring four hedgehogs to their nests', nl: 'Breng vier egels naar hun nest', fr: 'Ramenez quatre hérissons à leur nid', de: 'Bring vier Igel in ihre Nester' },
  endless: { en: 'Endless', nl: 'Eindeloos', fr: 'Sans fin', de: 'Endlos' },
  aboutEndless: { en: 'How far can you get?', nl: 'Hoe ver geraak je?', fr: 'Jusqu’où irez-vous ?', de: 'Wie weit kommst du?' },
  roads: { en: 'Only roads', nl: 'Alleen wegen', fr: 'Routes', de: 'Nur Straßen' },
  aboutRoads: { en: 'Cars, bicycles and trains, no water', nl: 'Auto’s, fietsen en treinen, geen water', fr: 'Voitures, vélos et trains, sans eau', de: 'Autos, Räder und Züge, kein Wasser' },
  river: { en: 'Only water', nl: 'Alleen water', fr: 'Rivières', de: 'Nur Wasser' },
  aboutRiver: { en: 'From trunk to raft to barge', nl: 'Van boomstam naar vlot naar schuit', fr: 'De tronc en radeau, de radeau en péniche', de: 'Von Stamm zu Floß zu Kahn' },
  night: { en: 'Dark', nl: 'Donker', fr: 'Nuit noire', de: 'Dunkel' },
  aboutNight: { en: 'You only see what is close, and headlights', nl: 'Je ziet alleen wat dichtbij is, en koplampen', fr: 'Vous ne voyez que de près, et les phares', de: 'Du siehst nur die Nähe und Scheinwerfer' },
  rush: { en: 'Two minutes', nl: 'Twee minuten', fr: 'Deux minutes', de: 'Zwei Minuten' },
  aboutRush: { en: 'Against the clock, a bump only costs time', nl: 'Tegen de klok, botsen kost alleen tijd', fr: 'Contre la montre, un choc ne coûte que du temps', de: 'Gegen die Uhr, ein Stoß kostet nur Zeit' },

  aboutEasy: { en: 'Slow traffic, five hedgehogs', nl: 'Traag verkeer, vijf egels', fr: 'Circulation lente, cinq hérissons', de: 'Langsamer Verkehr, fünf Igel' },
  aboutMedium: { en: 'Normal traffic, four hedgehogs', nl: 'Gewoon verkeer, vier egels', fr: 'Circulation normale, quatre hérissons', de: 'Normaler Verkehr, vier Igel' },
  aboutHard: { en: 'Fast traffic, three hedgehogs', nl: 'Snel verkeer, drie egels', fr: 'Circulation rapide, trois hérissons', de: 'Schneller Verkehr, drei Igel' },
  aboutQuiet: { en: 'Slow traffic', nl: 'Traag verkeer', fr: 'Circulation lente', de: 'Langsamer Verkehr' },
  aboutUsual: { en: 'Normal traffic', nl: 'Gewoon verkeer', fr: 'Circulation normale', de: 'Normaler Verkehr' },
  aboutBusy: { en: 'Fast traffic', nl: 'Snel verkeer', fr: 'Circulation rapide', de: 'Schneller Verkehr' },

  // While playing
  tapOrSwipe: {
    en: 'Tap to start. After that: tap to hop, swipe to turn',
    nl: 'Tik om te beginnen. Daarna: tik om te springen, veeg voor opzij',
    fr: 'Touchez pour commencer. Ensuite : touchez pour sauter, balayez pour tourner',
    de: 'Tippe zum Starten. Danach: tippen zum Hüpfen, wischen zum Abbiegen'
  },
  livesLeft: { en: ['{n} hedgehog', '{n} hedgehogs'], nl: ['{n} egel', '{n} egels'], fr: ['{n} hérisson', '{n} hérissons'], de: ['{n} Igel', '{n} Igel'] },

  // How to play
  ruleHop: {
    en: 'Tap to hop forward. Swipe to hop to the side or back. Arrow keys work too.',
    nl: 'Tik om vooruit te springen. Veeg om opzij of terug te springen. Pijltjestoetsen werken ook.',
    fr: 'Touchez pour sauter en avant. Balayez pour sauter de côté ou en arrière. Les touches fléchées marchent aussi.',
    de: 'Tippe, um vorwärts zu hüpfen. Wische, um zur Seite oder zurück zu hüpfen. Pfeiltasten gehen auch.'
  },
  ruleTraffic: {
    en: 'Mind the cars, the bicycles and the trains. Red lights flash just before a train comes. A hedgehog that gets bumped rolls up, and is fine again soon.',
    nl: 'Let op de auto’s, de fietsen en de treinen. Net voor een trein komt, knipperen er rode lichten. Een egel die wordt aangestoten, rolt zich op en is er zo weer bovenop.',
    fr: 'Attention aux voitures, aux vélos et aux trains. Des feux rouges clignotent juste avant un train. Un hérisson bousculé se roule en boule et se remet vite.',
    de: 'Achte auf Autos, Fahrräder und Züge. Kurz vor einem Zug blinken rote Lichter. Ein angestoßener Igel rollt sich ein und ist bald wieder munter.'
  },
  ruleWater: {
    en: 'Cross the water on trunks, rafts and barges. They take you along, so do not float off the screen.',
    nl: 'Steek het water over op boomstammen, vlotten en schuiten. Ze nemen je mee, dus drijf niet van het scherm.',
    fr: 'Traversez l’eau sur des troncs, des radeaux et des péniches. Ils vous emportent : ne quittez pas l’écran.',
    de: 'Überquere das Wasser auf Stämmen, Flößen und Kähnen. Sie nehmen dich mit, also treib nicht aus dem Bild.'
  },
  ruleNests: {
    en: 'Every nest takes one hedgehog. When all four are full, you get an extra hedgehog and a busier crossing.',
    nl: 'In elk nest past één egel. Zijn ze alle vier vol, dan krijg je een egel extra en een drukkere oversteek.',
    fr: 'Chaque nid accueille un hérisson. Quand les quatre sont pleins, vous gagnez un hérisson et la traversée devient plus difficile.',
    de: 'In jedes Nest passt ein Igel. Sind alle vier voll, bekommst du einen Igel dazu und mehr Verkehr.'
  },
  ruleEndless: {
    en: 'The screen slowly moves on by itself. Do not stay behind. The further you get, the busier it is.',
    nl: 'Het scherm schuift langzaam vanzelf op. Blijf niet achter. Hoe verder je komt, hoe drukker het wordt.',
    fr: 'L’écran avance lentement tout seul. Ne restez pas en arrière. Plus vous allez loin, plus il y a de circulation.',
    de: 'Das Bild bewegt sich langsam von selbst weiter. Bleib nicht zurück. Je weiter du kommst, desto mehr Verkehr gibt es.'
  },
  ruleRush: {
    en: 'You have two minutes. After a bump you go on from the last grass.',
    nl: 'Je hebt twee minuten. Na een botsing ga je verder vanaf het laatste gras.',
    fr: 'Vous avez deux minutes. Après un choc, vous repartez de la dernière bande d’herbe.',
    de: 'Du hast zwei Minuten. Nach einem Stoß geht es vom letzten Grasstreifen weiter.'
  },
  rulePoints: {
    en: 'Every new row is one point, a beetle to eat is five.',
    nl: 'Elke nieuwe rij is één punt, een kever om op te eten vijf.',
    fr: 'Chaque nouvelle rangée vaut un point, un scarabée à croquer en vaut cinq.',
    de: 'Jede neue Reihe ist ein Punkt, ein Käfer zum Fressen bringt fünf.'
  },
  ruleNestPoints: {
    en: 'A nest is twenty points, and four full nests are fifty more.',
    nl: 'Een nest is twintig punten, en vier volle nesten zijn er nog eens vijftig.',
    fr: 'Un nid vaut vingt points, et quatre nids pleins cinquante de plus.',
    de: 'Ein Nest bringt zwanzig Punkte, vier volle Nester noch einmal fünfzig.'
  },
  ruleDaily: {
    en: 'Everyone gets the same walk today. You can try as often as you like.',
    nl: 'Vandaag krijgt iedereen dezelfde wandeling. Je mag zo vaak proberen als je wilt.',
    fr: 'Aujourd’hui, tout le monde a la même promenade. Vous pouvez essayer autant que vous voulez.',
    de: 'Heute bekommen alle den gleichen Weg. Du kannst es so oft versuchen, wie du willst.'
  },

  // The pop-up at the end
  over_traffic: { en: 'Bump!', nl: 'Boem!', fr: 'Boum !', de: 'Rums!' },
  over_water: { en: 'Splash!', nl: 'Plons!', fr: 'Plouf !', de: 'Platsch!' },
  over_behind: { en: 'You stayed behind', nl: 'Je bleef achter', fr: 'Vous êtes resté en arrière', de: 'Du bist zurückgeblieben' },
  over_time: { en: 'Time is up', nl: 'De tijd is om', fr: 'Le temps est écoulé', de: 'Die Zeit ist um' },
  rows: { en: ['{n} row', '{n} rows'], nl: ['{n} rij', '{n} rijen'], fr: ['{n} rangée', '{n} rangées'], de: ['{n} Reihe', '{n} Reihen'] },
  reachedStage: { en: 'Crossing {n}', nl: 'Oversteek {n}', fr: 'Traversée {n}', de: 'Überquerung {n}' },

  // The statistics page
  statFurthest: { en: 'Furthest', nl: 'Verst', fr: 'Distance max.', de: 'Rekordweite' },
  statStage: { en: 'Highest crossing', nl: 'Hoogste oversteek', fr: 'Meilleure traversée', de: 'Höchste Überquerung' }
};
