/*
  1560 Games Runaway Cheese, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Runaway Cheese', nl: 'Kaas op hol', fr: 'Fromage en fuite', de: 'Käse auf der Flucht' },
  metres: { en: '{n} m', nl: '{n} m', fr: '{n} m', de: '{n} m' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same hill for everyone', nl: 'Voor iedereen dezelfde helling', fr: 'La même pente pour tous', de: 'Für alle der gleiche Hang' },
  aboutClassic: { en: 'How far do you get before the mice do?', nl: 'Hoe ver raak je voor de muizen je hebben?', fr: 'Jusqu’où irez-vous avant les souris ?', de: 'Wie weit kommst du vor den Mäusen?' },
  sprint: { en: 'Sprint', nl: 'Sprint', fr: 'Sprint', de: 'Sprint' },
  aboutSprint: { en: '1000 metres, as fast as you can', nl: '1000 meter, zo snel als je kunt', fr: '1000 mètres, le plus vite possible', de: '1000 Meter, so schnell du kannst' },
  fog: { en: 'In the fog', nl: 'In de mist', fr: 'Dans le brouillard', de: 'Im Nebel' },
  aboutFog: { en: 'You only see what is near', nl: 'Je ziet alleen wat dichtbij is', fr: 'Vous ne voyez que ce qui est proche', de: 'Du siehst nur, was nah ist' },
  mirror: { en: 'The wrong way round', nl: 'Verkeerd om', fr: 'À l’envers', de: 'Verkehrt herum' },
  aboutMirror: { en: 'Left is right, and right is left', nl: 'Links is rechts en rechts is links', fr: 'La gauche est à droite, et l’inverse', de: 'Links ist rechts und rechts ist links' },

  aboutEasy: { en: 'A gentle hill, forgetful mice', nl: 'Een zachte helling, vergeetachtige muizen', fr: 'Pente douce, souris distraites', de: 'Sanfter Hang, vergessliche Mäuse' },
  aboutMedium: { en: 'Steeper and busier', nl: 'Steiler en drukker', fr: 'Plus raide et plus encombré', de: 'Steiler und voller' },
  aboutHard: { en: 'Very steep, stubborn mice', nl: 'Heel steil, koppige muizen', fr: 'Très raide, souris têtues', de: 'Sehr steil, sture Mäuse' },

  // How to play
  ruleSwipe: {
    en: 'Swipe left or right to go to another lane. Swipe up, or tap, to hop. Swipe down to lie flat. Arrow keys work too.',
    nl: 'Veeg naar links of rechts om van baan te wisselen. Veeg omhoog, of tik, om te springen. Veeg omlaag om plat te gaan liggen. Pijltjestoetsen werken ook.',
    fr: 'Balayez à gauche ou à droite pour changer de voie. Balayez vers le haut, ou touchez, pour sauter. Balayez vers le bas pour vous mettre à plat. Les touches fléchées marchent aussi.',
    de: 'Wische nach links oder rechts, um die Spur zu wechseln. Wische nach oben oder tippe, um zu hüpfen. Wische nach unten, um dich flach zu legen. Pfeiltasten gehen auch.'
  },
  ruleThings: {
    en: 'Hop over the red and white hurdles, slide flat under the washing, and go around cows, hay and barrels.',
    nl: 'Spring over de rood-witte hekjes, schuif plat onder de was door en ga om koeien, hooi en tonnen heen.',
    fr: 'Sautez par-dessus les haies rouges et blanches, glissez à plat sous le linge et contournez vaches, foin et tonneaux.',
    de: 'Hüpfe über die rot-weißen Hürden, rutsche flach unter der Wäsche durch und weiche Kühen, Heu und Fässern aus.'
  },
  ruleGrapes: {
    en: 'Every metre is one point and every bunch of grapes five. The grapes often show you the way.',
    nl: 'Elke meter is één punt en elke tros druiven vijf. De druiven wijzen je vaak de weg.',
    fr: 'Chaque mètre vaut un point et chaque grappe de raisin cinq. Le raisin montre souvent le chemin.',
    de: 'Jeder Meter zählt einen Punkt, jede Traube fünf. Die Trauben zeigen dir oft den Weg.'
  },
  ruleMice: {
    en: 'After a bump you roll slower and the mice come close. If you bump again while they are there, they have you.',
    nl: 'Na een botsing rol je trager en komen de muizen dichtbij. Bots je opnieuw terwijl ze er zijn, dan hebben ze je.',
    fr: 'Après un choc, vous roulez moins vite et les souris se rapprochent. Un autre choc pendant qu’elles sont là, et elles vous attrapent.',
    de: 'Nach einem Zusammenstoß rollst du langsamer und die Mäuse kommen näher. Stößt du noch einmal an, solange sie da sind, haben sie dich.'
  },
  ruleWax: {
    en: 'A pot of red wax gives you a coat. It takes the next bump for you.',
    nl: 'Een pot rode was geeft je een jasje. Dat vangt de volgende botsing op.',
    fr: 'Un pot de cire rouge vous donne un manteau. Il encaisse le prochain choc.',
    de: 'Ein Topf rotes Wachs gibt dir einen Mantel. Er fängt den nächsten Stoß ab.'
  },
  ruleDaily: {
    en: 'Everyone gets the same hill today. You can play as often as you like.',
    nl: 'Vandaag krijgt iedereen dezelfde helling. Je mag zo vaak spelen als je wilt.',
    fr: 'Aujourd’hui, tout le monde a la même pente. Vous pouvez jouer autant que vous voulez.',
    de: 'Heute bekommen alle den gleichen Hang. Du kannst so oft spielen, wie du willst.'
  },
  ruleSprint: {
    en: 'Here the mice stay at home. A bump only costs you time, so roll as cleanly as you can.',
    nl: 'Hier blijven de muizen thuis. Botsen kost je alleen tijd, dus rol zo netjes mogelijk.',
    fr: 'Ici, les souris restent chez elles. Un choc ne coûte que du temps : roulez le plus proprement possible.',
    de: 'Hier bleiben die Mäuse zu Hause. Ein Stoß kostet nur Zeit, also rolle so sauber wie möglich.'
  },
  ruleMirror: {
    en: 'Swipe left to go right, and swipe right to go left.',
    nl: 'Veeg naar links om naar rechts te gaan, en naar rechts om naar links te gaan.',
    fr: 'Balayez à gauche pour aller à droite, et à droite pour aller à gauche.',
    de: 'Wische nach links, um nach rechts zu rollen, und nach rechts, um nach links zu rollen.'
  },

  // The pop-up at the end
  over_mice: { en: 'The mice have you', nl: 'De muizen hebben je', fr: 'Les souris vous ont eu', de: 'Die Mäuse haben dich' },
  over_finish: { en: 'You made it!', nl: 'Je bent er!', fr: 'Vous y êtes !', de: 'Geschafft!' },

  // The statistics page
  statGrapes: { en: 'Grapes', nl: 'Druiven', fr: 'Raisin', de: 'Trauben' },
  statFar: { en: 'Furthest', nl: 'Verste', fr: 'Distance max.', de: 'Rekordweite' }
};
