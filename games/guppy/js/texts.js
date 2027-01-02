/*
  1560 Games Guppies and Galaxies, Copyright (C) 2027 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} and the other names between braces are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Guppies and Galaxies', nl: 'Guppy’s en galaxieën', fr: 'Guppys et galaxies', de: 'Guppys und Galaxien' },

  // How long your fish is. ly is short for light-year
  cm: { en: '{n} cm', nl: '{n} cm', fr: '{n} cm', de: '{n} cm' },
  m: { en: '{n} m', nl: '{n} m', fr: '{n} m', de: '{n} m' },
  km: { en: '{n} km', nl: '{n} km', fr: '{n} km', de: '{n} km' },
  lightYears: { en: '{n} ly', nl: '{n} lj', fr: '{n} al', de: '{n} Lj' },

  // The eight waters, with what you hear when you get there
  ditch: { en: 'The ditch', nl: 'De sloot', fr: 'Le fossé', de: 'Der Graben' },
  river: { en: 'The river', nl: 'De rivier', fr: 'La rivière', de: 'Der Fluss' },
  sea: { en: 'The sea', nl: 'De zee', fr: 'La mer', de: 'Das Meer' },
  ocean: { en: 'The ocean', nl: 'De oceaan', fr: 'L’océan', de: 'Der Ozean' },
  sky: { en: 'The sky', nl: 'De lucht', fr: 'Le ciel', de: 'Der Himmel' },
  planets: { en: 'The planets', nl: 'De planeten', fr: 'Les planètes', de: 'Die Planeten' },
  stars: { en: 'The stars', nl: 'De sterren', fr: 'Les étoiles', de: 'Die Sterne' },
  galaxies: { en: 'The galaxies', nl: 'De galaxieën', fr: 'Les galaxies', de: 'Die Galaxien' },
  intoRiver: { en: 'The ditch is too small for you', nl: 'De sloot is te klein voor je', fr: 'Le fossé est trop petit pour vous', de: 'Der Graben ist zu klein für dich' },
  intoSea: { en: 'Watch out for sharks', nl: 'Pas op voor haaien', fr: 'Attention aux requins', de: 'Vorsicht vor Haien' },
  intoOcean: { en: 'Sharks are only a snack now', nl: 'Haaien zijn nu maar een hapje', fr: 'Les requins ne sont plus qu’un en-cas', de: 'Haie sind jetzt nur ein Häppchen' },
  intoSky: { en: 'The ocean is empty. Time to fly', nl: 'De oceaan is leeg. Tijd om te vliegen', fr: 'L’océan est vide. Place au vol', de: 'Der Ozean ist leer. Zeit zu fliegen' },
  intoPlanets: { en: 'Put on your fishbowl', nl: 'Zet je vissenkom op', fr: 'Mettez votre bocal', de: 'Setz dein Fischglas auf' },
  intoStars: { en: 'Careful, they are hot', nl: 'Voorzichtig, ze zijn heet', fr: 'Attention, c’est chaud', de: 'Vorsicht, die sind heiß' },
  intoGalaxies: { en: 'Nearly everything fits in your mouth', nl: 'Bijna alles past in je mond', fr: 'Presque tout tient dans votre bouche', de: 'Fast alles passt in dein Maul' },
  universe: { en: 'The universe', nl: 'Het heelal', fr: 'L’univers', de: 'Das Universum' },
  lastBite: { en: 'One last bite', nl: 'Nog één hap', fr: 'Une dernière bouchée', de: 'Ein letzter Bissen' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'Two minutes, the same ditch for everyone', nl: 'Twee minuten, voor iedereen dezelfde sloot', fr: 'Deux minutes, le même fossé pour tous', de: 'Zwei Minuten, für alle derselbe Graben' },
  aboutClassic: { en: 'From a guppy to a fish that eats the universe', nl: 'Van guppy tot vis die het heelal opeet', fr: 'Du guppy au poisson qui mange l’univers', de: 'Vom Guppy zum Fisch, der das Universum frisst' },
  calm: { en: 'Calm water', nl: 'Kalm water', fr: 'Eaux calmes', de: 'Ruhiges Wasser' },
  aboutCalm: { en: 'The whole journey, and nobody bites', nl: 'De hele reis, en niemand bijt', fr: 'Tout le voyage, et personne ne mord', de: 'Die ganze Reise, und niemand beißt' },
  once: { en: 'One bite', nl: 'Eén beet', fr: 'Une morsure', de: 'Ein Biss' },
  aboutOnce: { en: 'If you are bitten, it is over', nl: 'Word je gebeten, dan is het voorbij', fr: 'Une morsure et c’est fini', de: 'Wirst du gebissen, ist es vorbei' },
  clock: { en: 'Five minutes', nl: 'Vijf minuten', fr: 'Cinq minutes', de: 'Fünf Minuten' },
  aboutClock: { en: 'How large are you when time is up?', nl: 'Hoe groot ben je als de tijd om is?', fr: 'Quelle taille à la fin du temps ?', de: 'Wie groß bist du, wenn die Zeit um ist?' },

  aboutEasy: { en: 'You see who bites, and they are slow', nl: 'Je ziet wie bijt, en ze zijn traag', fr: 'On voit qui mord, et ils sont lents', de: 'Du siehst, wer beißt, und sie sind langsam' },
  aboutMedium: { en: 'Some large fish come after you', nl: 'Sommige grote vissen jagen op je', fr: 'Quelques gros poissons vous poursuivent', de: 'Manche großen Fische jagen dich' },
  aboutHard: { en: 'Many hunters, nearly as fast as you', nl: 'Veel jagers, bijna zo snel als jij', fr: 'Beaucoup de chasseurs, presque aussi rapides que vous', de: 'Viele Jäger, fast so schnell wie du' },
  savedAt: { en: '{level}, {water}, {size}', nl: '{level}, {water}, {size}', fr: '{level}, {water}, {size}', de: '{level}, {water}, {size}' },

  // Improving your fish
  improve: { en: 'Improve your fish', nl: 'Verbeter je vis', fr: 'Améliorer le poisson', de: 'Fisch verbessern' },
  pearlsNow: { en: ['{n} pearl', '{n} pearls'], nl: ['{n} parel', '{n} parels'], fr: ['{n} perle', '{n} perles'], de: ['{n} Perle', '{n} Perlen'] },
  full: { en: 'Done', nl: 'Klaar', fr: 'Fini', de: 'Fertig' },
  stepOf: { en: '{n} of {all}', nl: '{n} van {all}', fr: '{n} sur {all}', de: '{n} von {all}' },
  buyFor: { en: '{name}: buy for {n}', nl: '{name}: koop voor {n}', fr: '{name} : acheter pour {n}', de: '{name}: kaufen für {n}' },
  appetite: { en: 'Appetite', nl: 'Eetlust', fr: 'Appétit', de: 'Appetit' },
  aboutAppetite: { en: 'Grow more from every bite', nl: 'Groei meer van elke hap', fr: 'Chaque bouchée fait plus grandir', de: 'Wachse mehr mit jedem Bissen' },
  fins: { en: 'Fins', nl: 'Vinnen', fr: 'Nageoires', de: 'Flossen' },
  aboutFins: { en: 'Swim faster', nl: 'Zwem sneller', fr: 'Nagez plus vite', de: 'Schwimm schneller' },
  mouth: { en: 'Big mouth', nl: 'Grote mond', fr: 'Grande bouche', de: 'Großes Maul' },
  aboutMouth: { en: 'Eat larger things', nl: 'Eet grotere dingen', fr: 'Mangez de plus grandes choses', de: 'Friss größere Dinge' },
  suction: { en: 'Suction', nl: 'Zuigkracht', fr: 'Aspiration', de: 'Saugkraft' },
  aboutSuction: { en: 'Food comes to you', nl: 'Eten komt naar je toe', fr: 'La nourriture vient à vous', de: 'Futter kommt zu dir' },
  skin: { en: 'Thick skin', nl: 'Dikke huid', fr: 'Peau épaisse', de: 'Dicke Haut' },
  aboutSkin: { en: 'Shrink less when bitten', nl: 'Krimp minder door een beet', fr: 'Une morsure coûte moins', de: 'Schrumpfe weniger bei Bissen' },
  pearls: { en: 'Pearl eye', nl: 'Pareloog', fr: 'Œil à perles', de: 'Perlenauge' },
  aboutPearls: { en: 'Find more pearls', nl: 'Vind meer parels', fr: 'Trouvez plus de perles', de: 'Finde mehr Perlen' },
  school: { en: 'School', nl: 'School', fr: 'Banc', de: 'Schwarm' },
  aboutSchool: { en: 'Small guppies that eat for you', nl: 'Kleine guppy’s die voor je eten', fr: 'De petits guppys mangent pour vous', de: 'Kleine Guppys fressen für dich' },
  scalesNow: {
    en: ['You have {n} golden scale: you grow and find pearls {more}% faster.', 'You have {n} golden scales: you grow and find pearls {more}% faster.'],
    nl: ['Je hebt {n} gouden schub: je groeit en vindt parels {more}% sneller.', 'Je hebt {n} gouden schubben: je groeit en vindt parels {more}% sneller.'],
    fr: ['Vous avez {n} écaille d’or : vous grandissez et trouvez des perles {more} % plus vite.', 'Vous avez {n} écailles d’or : vous grandissez et trouvez des perles {more} % plus vite.'],
    de: ['Du hast {n} goldene Schuppe: Du wächst und findest Perlen {more} % schneller.', 'Du hast {n} goldene Schuppen: Du wächst und findest Perlen {more} % schneller.']
  },

  // How to play
  ruleSteer: {
    en: 'Put your thumb anywhere on the screen and slide: your fish swims that way. Let go and it stops. Arrow keys work too.',
    nl: 'Zet je duim ergens op het scherm en schuif: je vis zwemt die kant op. Laat los en hij stopt. Pijltjestoetsen werken ook.',
    fr: 'Posez le pouce n’importe où et faites-le glisser : votre poisson nage dans cette direction. Relâchez et il s’arrête. Les touches fléchées marchent aussi.',
    de: 'Setz den Daumen irgendwo auf den Bildschirm und schieb: Dein Fisch schwimmt dorthin. Lass los, und er hält an. Pfeiltasten gehen auch.'
  },
  ruleEat: {
    en: 'Eat everything smaller than you. The larger the bite, the more you grow. When the yellow bar is full, you swim on into larger water, all the way to space.',
    nl: 'Eet alles wat kleiner is dan jij. Hoe groter de hap, hoe meer je groeit. Is de gele balk vol, dan zwem je verder naar groter water, tot in de ruimte.',
    fr: 'Mangez tout ce qui est plus petit que vous. Plus la bouchée est grande, plus vous grandissez. Quand la barre jaune est pleine, vous passez dans des eaux plus vastes, jusque dans l’espace.',
    de: 'Friss alles, was kleiner ist als du. Je größer der Bissen, desto mehr wächst du. Ist der gelbe Balken voll, schwimmst du weiter in größeres Gewässer, bis ins Weltall.'
  },
  ruleBite: {
    en: 'Larger fish bite, and then you shrink a little. Some come after you, but they tire quickly. Things without teeth, such as frogs and planets, never do any harm.',
    nl: 'Grotere vissen bijten, en dan krimp je een beetje. Sommige jagen op je, maar ze zijn snel moe. Dingen zonder tanden, zoals kikkers en planeten, doen nooit kwaad.',
    fr: 'Les poissons plus grands mordent, et vous rétrécissez un peu. Certains vous poursuivent, mais ils se fatiguent vite. Ce qui n’a pas de dents, comme les grenouilles et les planètes, ne fait jamais de mal.',
    de: 'Größere Fische beißen, und dann schrumpfst du ein wenig. Manche jagen dich, werden aber schnell müde. Was keine Zähne hat, wie Frösche und Planeten, tut dir nie etwas.'
  },
  rulePearls: {
    en: 'Everything you eat gives pearls. Use them to improve your fish with the button below the board. Pearls are only earned by playing, never bought.',
    nl: 'Alles wat je eet, geeft parels. Daarmee verbeter je je vis, met de knop onder het bord. Parels verdien je alleen door te spelen, je kunt ze nooit kopen.',
    fr: 'Tout ce que vous mangez donne des perles. Elles servent à améliorer votre poisson, avec le bouton sous l’écran de jeu. Les perles se gagnent en jouant, elles ne s’achètent jamais.',
    de: 'Alles, was du frisst, gibt Perlen. Damit verbesserst du deinen Fisch, mit dem Knopf unter dem Spielfeld. Perlen verdienst du nur beim Spielen, kaufen kann man sie nie.'
  },
  ruleScales: {
    en: 'Eat the universe to finish the journey. You then get a golden scale, which makes every next journey faster.',
    nl: 'Eet het heelal op om de reis af te maken. Dan krijg je een gouden schub, en die maakt elke volgende reis sneller.',
    fr: 'Mangez l’univers pour finir le voyage. Vous recevez alors une écaille d’or, qui rend chaque voyage suivant plus rapide.',
    de: 'Friss das Universum, um die Reise zu beenden. Dann bekommst du eine goldene Schuppe, die jede weitere Reise schneller macht.'
  },
  ruleCalm: { en: 'In calm water nobody bites.', nl: 'In kalm water bijt niemand.', fr: 'En eaux calmes, personne ne mord.', de: 'Im ruhigen Wasser beißt niemand.' },
  ruleOnce: { en: 'One bite ends the game.', nl: 'Eén beet en het spel is voorbij.', fr: 'Une seule morsure met fin à la partie.', de: 'Ein Biss beendet das Spiel.' },
  ruleClock: { en: 'You grow faster here, but the time is short.', nl: 'Je groeit hier sneller, maar de tijd is kort.', fr: 'Ici vous grandissez plus vite, mais le temps est court.', de: 'Hier wächst du schneller, aber die Zeit ist knapp.' },
  ruleDaily: {
    en: 'Everyone starts in the same ditch today. You can play as often as you like.',
    nl: 'Vandaag begint iedereen in dezelfde sloot. Je mag zo vaak spelen als je wilt.',
    fr: 'Aujourd’hui, tout le monde commence dans le même fossé. Jouez autant de fois que vous voulez.',
    de: 'Heute beginnen alle im selben Graben. Du kannst so oft spielen, wie du willst.'
  },
  ruleLength: {
    en: 'In space we measure in light-years (ly): one is how far light travels in a year.',
    nl: 'In de ruimte meten we in lichtjaren (lj): één lichtjaar is hoe ver licht in een jaar reist.',
    fr: 'Dans l’espace, on mesure en années-lumière (al) : une année-lumière est la distance que la lumière parcourt en un an.',
    de: 'Im Weltall messen wir in Lichtjahren (Lj): Ein Lichtjahr ist die Strecke, die Licht in einem Jahr zurücklegt.'
  },

  // The pop-up at the end
  over_won: { en: 'You ate the universe', nl: 'Je at het heelal op', fr: 'Vous avez mangé l’univers', de: 'Du hast das Universum gefressen' },
  over_time: { en: 'Time is up', nl: 'De tijd is om', fr: 'Le temps est écoulé', de: 'Die Zeit ist um' },
  over_eaten: { en: 'Bitten!', nl: 'Gebeten!', fr: 'Mordu !', de: 'Gebissen!' },
  biggerFish: {
    en: 'But there is always a bigger fish. It swallowed you, and you wake up as a guppy in a new ditch, with one more golden scale.',
    nl: 'Maar er is altijd een grotere vis. Die slikte je in, en je wordt wakker als guppy in een nieuwe sloot, met één gouden schub erbij.',
    fr: 'Mais il y a toujours un plus gros poisson. Il vous a avalé, et vous vous réveillez en guppy dans un nouveau fossé, avec une écaille d’or de plus.',
    de: 'Aber es gibt immer einen größeren Fisch. Er hat dich verschluckt, und du wachst als Guppy in einem neuen Graben auf, mit einer goldenen Schuppe mehr.'
  },

  statEaten: { en: 'Eaten', nl: 'Gegeten', fr: 'Mangés', de: 'Gefressen' },
  statLargest: { en: 'Largest', nl: 'Grootste', fr: 'Le plus grand', de: 'Größter' }
};
