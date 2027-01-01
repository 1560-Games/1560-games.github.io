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
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  aboutFriend: { en: 'Two people, one phone between you', nl: 'Met twee, de telefoon tussen jullie in', fr: 'À deux, le téléphone entre vous', de: 'Zu zweit, das Handy zwischen euch' },
  computer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  aboutComputer: { en: 'Against the computer, first to five', nl: 'Tegen de computer, wie eerst vijf heeft', fr: 'Contre l’ordinateur, premier à cinq', de: 'Gegen den Computer, wer zuerst fünf hat' },
  alone: { en: 'Alone', nl: 'Alleen', fr: 'En solo', de: 'Allein' },
  aboutAlone: { en: 'Wheel after wheel, until you hit a knife', nl: 'Rad na rad, tot je een mes raakt', fr: 'Une roue après l’autre, jusqu’au choc', de: 'Rad für Rad, bis du ein Messer triffst' },
  aboutDaily: { en: 'The same wheels for everybody', nl: 'Voor iedereen dezelfde raderen', fr: 'Les mêmes roues pour tout le monde', de: 'Für alle die gleichen Räder' },
  race: { en: 'Race', nl: 'Om het snelst', fr: 'Course', de: 'Wettlauf' },
  aboutRace: { en: 'Both at once, six knives each', nl: 'Allebei tegelijk, elk zes messen', fr: 'En même temps, six couteaux chacun', de: 'Beide gleichzeitig, je sechs Messer' },
  turns: { en: 'Take turns', nl: 'Om de beurt', fr: 'Chacun son tour', de: 'Abwechselnd' },
  aboutTurns: { en: 'One knife each, until somebody hits one', nl: 'Elk één mes, tot iemand er een raakt', fr: 'Un couteau chacun, jusqu’au premier choc', de: 'Je ein Messer, bis jemand eins trifft' },
  apples: { en: 'Apples', nl: 'Appels', fr: 'Pommes', de: 'Äpfel' },
  aboutApples: { en: 'Cut one, and the other throws twice', nl: 'Raak er een en de ander gooit twee keer', fr: 'Coupez-en une, l’autre lance deux fois', de: 'Triff einen, und der andere wirft zweimal' },
  gentle: { en: 'Second chance', nl: 'Tweede kans', fr: 'Deuxième chance', de: 'Zweite Chance' },
  aboutGentle: { en: 'One mistake per round is forgiven', nl: 'Eén fout per ronde is vergeven', fr: 'Une erreur pardonnée par manche', de: 'Ein Fehler pro Runde wird verziehen' },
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
  ruleRace: {
    en: 'In Race, you both throw at the same time. Whoever gets rid of six knives first wins the round. If you hit a knife, the round goes to the other player.',
    nl: 'Bij Om het snelst gooien jullie tegelijk. Wie als eerste zes messen kwijt is, wint de ronde. Raak je een mes, dan is de ronde voor de ander.',
    fr: 'Avec Course, vous lancez en même temps. Le premier à placer ses six couteaux gagne la manche. Si vous touchez un couteau, la manche va à l’autre.',
    de: 'Bei Wettlauf werft ihr gleichzeitig. Wer zuerst sechs Messer los ist, gewinnt die Runde. Triffst du ein Messer, geht die Runde an den anderen.'
  },
  ruleToys: {
    en: 'After the first wheel there is a teddy bear or a rubber duck on the rim, and later both. Hitting a toy counts as hitting a knife.',
    nl: 'Na het eerste rad zit er een knuffelbeer of een badeend op de rand, en later allebei. Speelgoed raken telt als een mes raken.',
    fr: 'Après la première roue, un ours en peluche ou un canard de bain est posé sur le bord, et plus tard les deux. Toucher un jouet compte comme toucher un couteau.',
    de: 'Nach dem ersten Rad sitzt ein Teddybär oder eine Badeente auf dem Rand, später beide. Ein Spielzeug zu treffen zählt wie ein Messer.'
  },
  ruleGoal: {
    en: 'Five rounds win the match.',
    nl: 'Met vijf rondes win je de partij.',
    fr: 'Il faut cinq manches pour gagner la partie.',
    de: 'Mit fünf Runden gewinnst du die Partie.'
  },
  ruleTurns: {
    en: 'You take turns and throw one knife each. Whoever hits a knife loses the round. The bar shows how long you have: after six seconds your knife goes by itself.',
    nl: 'Jullie gooien om de beurt één mes. Wie een mes raakt, verliest de ronde. De balk toont hoeveel tijd je hebt: na zes seconden vliegt je mes vanzelf.',
    fr: 'Vous lancez un couteau chacun à votre tour. Celui qui touche un couteau perd la manche. La barre montre le temps : après six secondes, le couteau part tout seul.',
    de: 'Ihr werft abwechselnd je ein Messer. Wer ein Messer trifft, verliert die Runde. Der Balken zeigt deine Zeit: Nach sechs Sekunden fliegt das Messer von selbst.'
  },
  ruleOnline: {
    en: 'You take turns and throw one knife each. Whoever hits a knife loses the round. There is no clock: the wheel turns until you tap.',
    nl: 'Jullie gooien om de beurt één mes. Wie een mes raakt, verliest de ronde. Er is geen klok: het rad draait tot je tikt.',
    fr: 'Vous lancez un couteau chacun à votre tour. Celui qui touche un couteau perd la manche. Pas de chronomètre : la roue tourne jusqu’à ce que vous touchiez l’écran.',
    de: 'Ihr werft abwechselnd je ein Messer. Wer ein Messer trifft, verliert die Runde. Es gibt keine Uhr: Das Rad dreht sich, bis du tippst.'
  },
  ruleApples: {
    en: 'In Apples, every apple you cut gives the other player an extra knife to throw in the next turn.',
    nl: 'Bij Appels moet de ander voor elke appel die je raakt een mes extra gooien in de volgende beurt.',
    fr: 'Avec Pommes, chaque pomme coupée oblige l’autre à lancer un couteau de plus au tour suivant.',
    de: 'Bei „Äpfel“ muss der andere für jeden Apfel, den du triffst, im nächsten Zug ein Messer mehr werfen.'
  },
  ruleGentle: {
    en: 'In Second chance, the first knife you hit in a round is forgiven. The heart shows that you still have your chance.',
    nl: 'Bij Tweede kans is het eerste mes dat je in een ronde raakt vergeven. Het hartje toont dat je je kans nog hebt.',
    fr: 'Avec Deuxième chance, le premier couteau que vous touchez dans une manche est pardonné. Le cœur montre qu’il vous reste votre chance.',
    de: 'Bei „Zweite Chance“ wird dir das erste Messer, das du in einer Runde triffst, verziehen. Das Herz zeigt, dass du deine Chance noch hast.'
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
  noClash: { en: 'Nobody made a mistake.', nl: 'Niemand maakte een fout.', fr: 'Personne n’a fait d’erreur.', de: 'Niemand hat einen Fehler gemacht.' },
  clashes: { en: ['{n} mistake', '{n} mistakes'], nl: ['{n} fout', '{n} fouten'], fr: ['{n} erreur', '{n} erreurs'], de: ['{n} Fehler', '{n} Fehler'] },

  // The statistics page. The columns are narrow, so keep it short.
  statBottom: { en: 'Bottom', nl: 'Onder', fr: 'Bas', de: 'Unten' },
  statTop: { en: 'Top', nl: 'Boven', fr: 'Haut', de: 'Oben' }
};
