/*
  1560 Games Knife Wheel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Knife Wheel', nl: 'Messenrad', fr: 'Roue aux couteaux', de: 'Messerrad' },

  // The ways to play. The other names are in language.js.
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  aboutFriend: { en: 'Two people, one phone between you', nl: 'Met twee, de telefoon tussen jullie in', fr: 'À deux, le téléphone entre vous', de: 'Zu zweit, das Handy zwischen euch' },
  computer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  aboutComputer: { en: 'Against the computer, first to five', nl: 'Tegen de computer, wie eerst vijf heeft', fr: 'Contre l’ordinateur, premier à cinq', de: 'Gegen den Computer, wer zuerst fünf hat' },
  alone: { en: 'Alone', nl: 'Alleen', fr: 'En solo', de: 'Allein' },
  aboutAlone: { en: 'Wheel after wheel, until you hit a knife', nl: 'Rad na rad, tot je een mes raakt', fr: 'Une roue après l’autre, jusqu’au choc', de: 'Rad für Rad, bis du ein Messer triffst' },
  aboutDaily: { en: 'The same wheels for everybody', nl: 'Voor iedereen dezelfde raderen', fr: 'Les mêmes roues pour tout le monde', de: 'Für alle die gleichen Räder' },
  aboutPlain: { en: 'Throw all your knives first', nl: 'Gooi als eerste al je messen', fr: 'Lancez tous vos couteaux en premier', de: 'Wirf als Erster alle deine Messer' },
  turns: { en: 'Take turns', nl: 'Om de beurt', fr: 'Chacun son tour', de: 'Abwechselnd' },
  aboutTurns: { en: 'One knife each, until somebody hits one', nl: 'Elk één mes, tot iemand er een raakt', fr: 'Un couteau chacun, jusqu’au premier choc', de: 'Je ein Messer, bis jemand eins trifft' },
  apples: { en: 'Apples', nl: 'Appels', fr: 'Pommes', de: 'Äpfel' },
  aboutApples: { en: 'Cut an apple to save a knife', nl: 'Raak een appel en spaar een mes uit', fr: 'Coupez une pomme, économisez un couteau', de: 'Triff einen Apfel und spar ein Messer' },
  gentle: { en: 'Second chance', nl: 'Tweede kans', fr: 'Deuxième chance', de: 'Zweite Chance' },
  aboutGentle: { en: 'Hitting a knife only costs you time', nl: 'Een mes raken kost je alleen tijd', fr: 'Toucher un couteau ne coûte que du temps', de: 'Ein Messer zu treffen kostet nur Zeit' },
  wild: { en: 'Wild wheel', nl: 'Wild rad', fr: 'Roue folle', de: 'Wildes Rad' },
  aboutWild: { en: 'It speeds up, stops and turns back', nl: 'Het versnelt, stopt en keert om', fr: 'Elle accélère, s’arrête et repart', de: 'Es rast, stoppt und dreht um' },

  aboutEasy: { en: 'Slow, and it often hits a knife', nl: 'Traag, en raakt vaak een mes', fr: 'Lent, il touche souvent un couteau', de: 'Langsam, und er trifft oft ein Messer' },
  aboutMedium: { en: 'A fair match', nl: 'Een eerlijke partij', fr: 'Une partie équilibrée', de: 'Ein ausgeglichenes Spiel' },
  aboutHard: { en: 'Quick and careful', nl: 'Snel en voorzichtig', fr: 'Rapide et prudent', de: 'Schnell und vorsichtig' },
  aboutExpert: { en: 'It hardly ever hits a knife', nl: 'Raakt bijna nooit een mes', fr: 'Il ne touche presque jamais un couteau', de: 'Er trifft fast nie ein Messer' },
  aboutAloneEasy: { en: 'A slow wheel', nl: 'Een traag rad', fr: 'Une roue lente', de: 'Ein langsames Rad' },
  aboutAloneMedium: { en: 'A faster wheel', nl: 'Een sneller rad', fr: 'Une roue plus rapide', de: 'Ein schnelleres Rad' },
  aboutAloneHard: { en: 'A fast wheel', nl: 'Een snel rad', fr: 'Une roue très rapide', de: 'Ein sehr schnelles Rad' },

  // While playing
  firstTo: { en: 'First to {n}', nl: 'Eerst tot {n}', fr: 'Premier à {n}', de: 'Bis {n}' },
  wheelNumber: { en: 'Wheel {n}', nl: 'Rad {n}', fr: 'Roue {n}', de: 'Rad {n}' },

  // How to play
  ruleThrow: {
    en: 'Tap to throw a knife at the wheel. You are not allowed to hit a knife that is already in it. On a keyboard, press the up arrow.',
    nl: 'Tik om een mes naar het rad te gooien. Je mag geen mes raken dat er al in zit. Op een toetsenbord druk je op pijltje omhoog.',
    fr: 'Touchez l’écran pour lancer un couteau sur la roue. Il ne faut pas toucher un couteau déjà planté. Au clavier, appuyez sur la flèche du haut.',
    de: 'Tippe, um ein Messer auf das Rad zu werfen. Du darfst kein Messer treffen, das schon darin steckt. Auf der Tastatur drückst du den Pfeil nach oben.'
  },
  ruleFriend: {
    en: 'Put the phone between you. The upper half of the screen is for the player at the top, the lower half for the player at the bottom. On a keyboard, W throws for the player at the top.',
    nl: 'Leg de telefoon tussen jullie in. De bovenste helft van het scherm is voor de speler bovenaan, de onderste helft voor de speler onderaan. Op een toetsenbord gooit W voor de speler bovenaan.',
    fr: 'Posez le téléphone entre vous. La moitié haute de l’écran est pour le joueur du haut, la moitié basse pour celui du bas. Au clavier, W lance pour le joueur du haut.',
    de: 'Legt das Handy zwischen euch. Die obere Hälfte des Bildschirms gehört dem Spieler oben, die untere dem Spieler unten. Auf der Tastatur wirft W für den Spieler oben.'
  },
  ruleRound: {
    en: 'You both throw at the same time. Whoever gets rid of seven knives first wins the round. If you hit a knife, the round goes to the other player.',
    nl: 'Jullie gooien tegelijk. Wie als eerste zeven messen kwijt is, wint de ronde. Raak je een mes, dan is de ronde voor de ander.',
    fr: 'Vous lancez en même temps. Le premier à placer ses sept couteaux gagne la manche. Si vous touchez un couteau, la manche va à l’autre.',
    de: 'Ihr werft gleichzeitig. Wer zuerst sieben Messer los ist, gewinnt die Runde. Triffst du ein Messer, geht die Runde an den anderen.'
  },
  ruleGoal: {
    en: 'Five rounds win the match.',
    nl: 'Met vijf rondes win je de partij.',
    fr: 'Il faut cinq manches pour gagner la partie.',
    de: 'Mit fünf Runden gewinnst du die Partie.'
  },
  ruleTurns: {
    en: 'In Take turns, you throw one knife each. Whoever hits a knife loses the round. The bar shows how long you have: after six seconds your knife goes by itself.',
    nl: 'Bij Om de beurt gooi je elk één mes. Wie een mes raakt, verliest de ronde. De balk toont hoeveel tijd je hebt: na zes seconden vliegt je mes vanzelf.',
    fr: 'Avec Chacun son tour, vous lancez un couteau chacun. Celui qui touche un couteau perd la manche. La barre montre le temps : après six secondes, le couteau part tout seul.',
    de: 'Bei Abwechselnd werft ihr je ein Messer. Wer ein Messer trifft, verliert die Runde. Der Balken zeigt deine Zeit: Nach sechs Sekunden fliegt das Messer von selbst.'
  },
  ruleApples: {
    en: 'In Apples, every apple you cut saves you one knife.',
    nl: 'Bij Appels spaart elke appel die je raakt je een mes uit.',
    fr: 'Avec Pommes, chaque pomme coupée vous économise un couteau.',
    de: 'Bei Äpfel spart dir jeder getroffene Apfel ein Messer.'
  },
  ruleGentle: {
    en: 'In Second chance, a knife that hits another one comes back to you, and you wait a moment before you can throw again.',
    nl: 'Bij Tweede kans krijg je een mes dat een ander raakt terug, en wacht je even voor je weer kunt gooien.',
    fr: 'Avec Deuxième chance, un couteau qui en touche un autre vous revient, et vous attendez un moment avant de relancer.',
    de: 'Bei Zweite Chance kommt ein Messer, das ein anderes trifft, zu dir zurück, und du wartest kurz bis zum nächsten Wurf.'
  },
  ruleAlone: {
    en: 'Every knife in the wheel is a point, and an apple gives two more. When all your knives are in, the next wheel comes, a little harder. The game ends when you hit a knife.',
    nl: 'Elk mes in het rad is een punt, en een appel geeft er twee extra. Zitten al je messen erin, dan komt het volgende rad, iets moeilijker. Het spel stopt als je een mes raakt.',
    fr: 'Chaque couteau planté vaut un point, et une pomme en donne deux de plus. Quand tous vos couteaux sont plantés, une roue un peu plus difficile arrive. La partie s’arrête quand vous touchez un couteau.',
    de: 'Jedes Messer im Rad ist ein Punkt, ein Apfel bringt zwei dazu. Stecken alle deine Messer, kommt das nächste, etwas schwerere Rad. Das Spiel endet, wenn du ein Messer triffst.'
  },

  // The pop-up at the end
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous avez gagné !', de: 'Du gewinnst!' },
  computerWins: { en: 'The computer wins', nl: 'De computer wint', fr: 'L’ordinateur gagne', de: 'Der Computer gewinnt' },
  bottomWins: { en: 'The player at the bottom wins!', nl: 'De speler onderaan wint!', fr: 'Le joueur du bas gagne !', de: 'Der Spieler unten gewinnt!' },
  topWins: { en: 'The player at the top wins!', nl: 'De speler bovenaan wint!', fr: 'Le joueur du haut gagne !', de: 'Der Spieler oben gewinnt!' },
  wellPlayed: { en: 'Well played', nl: 'Goed gespeeld', fr: 'Bien joué', de: 'Gut gespielt' },
  noClash: { en: 'Nobody hit a knife.', nl: 'Niemand raakte een mes.', fr: 'Personne n’a touché un couteau.', de: 'Niemand hat ein Messer getroffen.' },
  clashes: { en: ['Knives hit: {n}', 'Knives hit: {n}'], nl: ['Messen geraakt: {n}', 'Messen geraakt: {n}'], fr: ['Couteaux touchés : {n}', 'Couteaux touchés : {n}'], de: ['Getroffene Messer: {n}', 'Getroffene Messer: {n}'] },

  // The statistics page. The columns are narrow, so keep it short.
  statBottom: { en: 'Bottom', nl: 'Onder', fr: 'Bas', de: 'Unten' },
  statTop: { en: 'Top', nl: 'Boven', fr: 'Haut', de: 'Oben' }
};
