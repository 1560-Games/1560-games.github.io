/*
  1560 Games Space Jellyfish, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Space Jellyfish', nl: 'Ruimtekwallen', fr: 'Méduses de l’espace', de: 'Weltraumquallen' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same swarms for everyone', nl: 'Voor iedereen dezelfde zwermen', fr: 'Les mêmes essaims pour tous', de: 'Für alle die gleichen Schwärme' },
  aboutClassic: { en: 'Shoot the swarm before it lands', nl: 'Schiet de zwerm weg voor hij landt', fr: 'Abattez l’essaim avant qu’il se pose', de: 'Schieß den Schwarm ab, bevor er landet' },
  together: { en: 'Together', nl: 'Samen', fr: 'Ensemble', de: 'Zusammen' },
  aboutTogether: { en: 'Two people, each at one end of the phone', nl: 'Twee mensen, elk aan een kant van de telefoon', fr: 'À deux, chacun d’un côté du téléphone', de: 'Zu zweit, jeder an einer Seite des Handys' },
  divers: { en: 'Divers', nl: 'Duikers', fr: 'Plongeuses', de: 'Taucher' },
  aboutDivers: { en: 'Jellyfish leave the swarm and dive at you', nl: 'Kwallen verlaten de zwerm en duiken op je af', fr: 'Des méduses quittent l’essaim et foncent sur vous', de: 'Quallen verlassen den Schwarm und stürzen auf dich zu' },
  split: { en: 'Young ones', nl: 'Jonkies', fr: 'Petites méduses', de: 'Junge Quallen' },
  aboutSplit: { en: 'A hit pink jellyfish splits in two small ones', nl: 'Een geraakte roze kwal splitst in twee kleintjes', fr: 'Une méduse rose touchée se divise en deux petites', de: 'Eine getroffene rosa Qualle teilt sich in zwei kleine' },
  sharp: { en: 'Sharp aim', nl: 'Goed mikken', fr: 'Tir précis', de: 'Gut gezielt' },
  aboutSharp: { en: 'You shoot yourself. Hits in a row count more', nl: 'Je schiet zelf. Rake schoten na elkaar tellen meer', fr: 'À vous de tirer. Les touches d’affilée rapportent plus', de: 'Du schießt selbst. Treffer in Folge zählen mehr' },
  open: { en: 'Open sky', nl: 'Open lucht', fr: 'Ciel dégagé', de: 'Offener Himmel' },
  aboutOpen: { en: 'No clouds to hide behind', nl: 'Geen wolken om achter te schuilen', fr: 'Aucun nuage pour se cacher', de: 'Keine Wolken als Deckung' },

  aboutEasy: { en: 'Small swarms, four rockets', nl: 'Kleine zwermen, vier raketten', fr: 'Petits essaims, quatre fusées', de: 'Kleine Schwärme, vier Raketen' },
  aboutMedium: { en: 'Larger swarms, three rockets', nl: 'Grotere zwermen, drie raketten', fr: 'Essaims plus grands, trois fusées', de: 'Größere Schwärme, drei Raketen' },
  aboutHard: { en: 'Large, fast swarms, three rockets', nl: 'Grote, snelle zwermen, drie raketten', fr: 'Grands essaims rapides, trois fusées', de: 'Große, schnelle Schwärme, drei Raketen' },

  // On the board
  swarm: { en: 'Swarm {n}', nl: 'Zwerm {n}', fr: 'Essaim {n}', de: 'Schwarm {n}' },

  // How to play
  ruleMove: {
    en: 'Put your finger anywhere on the screen and slide it. Your rocket follows, and shoots by itself. Arrow keys work too.',
    nl: 'Zet je vinger ergens op het scherm en schuif. Je raket volgt en schiet vanzelf. Pijltjestoetsen werken ook.',
    fr: 'Posez le doigt n’importe où sur l’écran et glissez. Votre fusée suit et tire toute seule. Les touches fléchées marchent aussi.',
    de: 'Leg den Finger irgendwo auf den Bildschirm und schiebe ihn. Deine Rakete folgt und schießt von selbst. Pfeiltasten gehen auch.'
  },
  ruleSharp: {
    en: 'Slide your finger to aim and let go to shoot. With keys: the arrow up. Every hit in a row is worth more, up to ten times. A miss starts again at one.',
    nl: 'Schuif je vinger om te mikken en laat los om te schieten. Met toetsen: pijltje omhoog. Elk raak schot na elkaar is meer waard, tot tien keer. Na een misser begin je weer bij één.',
    fr: 'Glissez le doigt pour viser et relâchez pour tirer. Au clavier : flèche du haut. Chaque touche d’affilée rapporte plus, jusqu’à dix fois plus. Un tir manqué remet à un.',
    de: 'Schiebe den Finger zum Zielen und lass los, um zu schießen. Mit Tasten: Pfeil nach oben. Jeder Treffer in Folge zählt mehr, bis zum Zehnfachen. Nach einem Fehlschuss geht es wieder bei eins los.'
  },
  ruleTogether: {
    en: 'Lay the phone between you and each take one end. Slide a finger on your own half of the screen: your rocket follows, and shoots by itself. With keys: the arrows for the bottom rocket, A and D for the top one. The rockets left are for both of you.',
    nl: 'Leg de telefoon tussen jullie in en neem elk een kant. Schuif met een vinger op je eigen helft van het scherm: je raket volgt en schiet vanzelf. Met toetsen: de pijltjes voor de onderste raket, A en D voor de bovenste. De raketten die over zijn, delen jullie.',
    fr: 'Posez le téléphone entre vous et prenez chacun un côté. Glissez un doigt sur votre moitié de l’écran : votre fusée suit et tire toute seule. Au clavier : les flèches pour la fusée du bas, A et D pour celle du haut. Vous partagez les fusées restantes.',
    de: 'Legt das Handy zwischen euch, jeder nimmt eine Seite. Schiebe einen Finger auf deiner Hälfte des Bildschirms: Deine Rakete folgt und schießt von selbst. Mit Tasten: die Pfeile für die untere Rakete, A und D für die obere. Die übrigen Raketen teilt ihr euch.'
  },
  ruleTogetherSwarm: {
    en: 'The swarm floats between you. One half comes your way, the other half goes to your partner, a bit closer at every edge and faster when fewer are left. Neither half may land. Is your own half gone? Then your shots reach the other one, so help out.',
    nl: 'De zwerm zweeft tussen jullie in. De ene helft komt naar jou, de andere naar je partner, bij elke rand een stukje dichterbij en sneller als er minder over zijn. Geen van beide mag landen. Is jouw helft weg? Dan raken je schoten de andere, dus help mee.',
    fr: 'L’essaim flotte entre vous. Une moitié vient vers vous, l’autre va vers votre partenaire, un peu plus près à chaque bord et plus vite quand il en reste moins. Aucune ne doit se poser. Votre moitié a disparu ? Vos tirs atteignent alors l’autre : aidez votre partenaire.',
    de: 'Der Schwarm schwebt zwischen euch. Eine Hälfte kommt zu dir, die andere zu deinem Partner, an jedem Rand ein Stück näher und schneller, je weniger übrig sind. Keine darf landen. Ist deine Hälfte weg? Dann treffen deine Schüsse die andere, also hilf mit.'
  },
  ruleTogetherDivers: {
    en: 'From the second swarm on, jellyfish also dive at you. A hit then counts double. A comet is worth 100 points, and whoever hits it shoots three at a time for a while.',
    nl: 'Vanaf de tweede zwerm duiken er ook kwallen op je af. Een treffer telt dan dubbel. Een komeet is 100 punten waard, en wie hem raakt, schiet een tijdje drie schoten tegelijk.',
    fr: 'Dès le deuxième essaim, des méduses plongent aussi vers vous. Les toucher compte alors double. Une comète vaut 100 points, et qui la touche tire trois coups à la fois pendant un moment.',
    de: 'Ab dem zweiten Schwarm stürzen auch Quallen auf dich zu. Ein Treffer zählt dann doppelt. Ein Komet bringt 100 Punkte, und wer ihn trifft, schießt eine Weile drei Schüsse auf einmal.'
  },
  ruleSwarm: {
    en: 'The swarm goes faster when fewer jellyfish are left, and it sinks a bit at every edge. Do not let it land. Watch out for the stings.',
    nl: 'De zwerm gaat sneller als er minder kwallen over zijn, en zakt een stukje bij elke rand. Laat hem niet landen. Pas op voor de vallende angels.',
    fr: 'Moins il reste de méduses, plus l’essaim va vite, et il descend un peu à chaque bord. Ne le laissez pas se poser. Gare aux dards.',
    de: 'Je weniger Quallen übrig sind, desto schneller wird der Schwarm, und an jedem Rand sinkt er ein Stück. Lass ihn nicht landen. Pass auf die Stacheln auf.'
  },
  ruleClouds: {
    en: 'The clouds stop stings but wear away. Your own shots fly right through. Every swarm brings new clouds.',
    nl: 'De wolken houden angels tegen, maar slijten. Je eigen schoten vliegen erdoorheen. Bij elke zwerm zijn er nieuwe wolken.',
    fr: 'Les nuages arrêtent les dards mais s’usent. Vos tirs les traversent. Chaque essaim apporte de nouveaux nuages.',
    de: 'Die Wolken halten Stacheln auf, nutzen sich aber ab. Deine Schüsse fliegen hindurch. Jeder Schwarm bringt neue Wolken.'
  },
  ruleDivers: {
    en: 'A diving jellyfish is worth double. If you miss it, it comes back from above.',
    nl: 'Een duikende kwal is dubbel zoveel waard. Mis je hem, dan komt hij van boven terug.',
    fr: 'Une méduse qui plonge vaut le double. Si vous la manquez, elle revient par le haut.',
    de: 'Eine tauchende Qualle zählt doppelt. Verfehlst du sie, kommt sie von oben zurück.'
  },
  ruleComet: {
    en: 'A comet is worth 100 points and lets you shoot three at a time for a while.',
    nl: 'Een komeet is 100 punten waard en laat je een tijdje drie schoten tegelijk schieten.',
    fr: 'Une comète vaut 100 points et vous fait tirer trois coups à la fois pendant un moment.',
    de: 'Ein Komet bringt 100 Punkte, und du schießt eine Weile drei Schüsse auf einmal.'
  },
  ruleCometSharp: {
    en: 'A comet is worth 100 points.',
    nl: 'Een komeet is 100 punten waard.',
    fr: 'Une comète vaut 100 points.',
    de: 'Ein Komet bringt 100 Punkte.'
  },
  ruleLives: {
    en: 'After every third swarm you get an extra rocket, up to five.',
    nl: 'Na elke derde zwerm krijg je een raket erbij, tot vijf.',
    fr: 'Tous les trois essaims, vous gagnez une fusée, jusqu’à cinq.',
    de: 'Nach jedem dritten Schwarm bekommst du eine Rakete dazu, höchstens fünf.'
  },
  ruleDaily: {
    en: 'Everyone gets the same swarms today. You can play as often as you like.',
    nl: 'Vandaag krijgt iedereen dezelfde zwermen. Je mag zo vaak spelen als je wilt.',
    fr: 'Aujourd’hui, tout le monde a les mêmes essaims. Vous pouvez jouer autant que vous voulez.',
    de: 'Heute bekommen alle die gleichen Schwärme. Du kannst so oft spielen, wie du willst.'
  },

  // The pop-up at the end
  over_lives: { en: 'Out of rockets', nl: 'Geen raketten meer', fr: 'Plus de fusées', de: 'Keine Raketen mehr' },
  over_landed: { en: 'The swarm has landed', nl: 'De zwerm is geland', fr: 'L’essaim s’est posé', de: 'Der Schwarm ist gelandet' },

  // The statistics page
  statBeaten: { en: 'Jellyfish', nl: 'Kwallen', fr: 'Méduses', de: 'Quallen' },
  statWave: { en: 'Furthest swarm', nl: 'Verste zwerm', fr: 'Essaim atteint', de: 'Weitester Schwarm' }
};
