/*
  1560 Games Pool, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} and {name} are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Pool', nl: 'Pool', fr: 'Billard', de: 'Poolbillard' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same seven balls for everyone', nl: 'Voor iedereen dezelfde zeven ballen', fr: 'Les sept mêmes billes pour tous', de: 'Für alle die gleichen sieben Kugeln' },
  computer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  aboutComputer: { en: 'Eight-ball, at three levels', nl: 'Eight-ball, op drie niveaus', fr: 'Jeu de la 8, à trois niveaux', de: '8-Ball, auf drei Stufen' },
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  aboutFriend: { en: 'Two players, one phone', nl: 'Twee spelers, één telefoon', fr: 'Deux joueurs, un téléphone', de: 'Zwei Spieler, ein Handy' },
  alone: { en: 'Clear the table', nl: 'Tafel leeg', fr: 'Table vide', de: 'Tisch leer' },
  aboutAlone: { en: 'Alone, in as few shots as you can', nl: 'Alleen, in zo weinig mogelijk stoten', fr: 'En solo, en un minimum de coups', de: 'Allein, mit möglichst wenigen Stößen' },
  nineball: { en: 'Nine-ball', nl: 'Nine-ball', fr: 'Jeu de la 9', de: '9-Ball' },
  order: { en: 'In order', nl: 'Op volgorde', fr: 'Dans l’ordre', de: 'Der Reihe nach' },
  aboutOrder: { en: 'Alone, always hit the lowest number first', nl: 'Alleen, raak altijd eerst het laagste nummer', fr: 'En solo, touchez toujours le plus petit numéro', de: 'Allein, triff immer zuerst die kleinste Zahl' },
  clocked: { en: 'Against the clock', nl: 'Tegen de klok', fr: 'Contre la montre', de: 'Gegen die Uhr' },
  aboutClocked: { en: 'Nine loose balls. How fast are you?', nl: 'Negen losse ballen. Hoe snel ben jij?', fr: 'Neuf billes éparpillées. Quelle est votre vitesse ?', de: 'Neun lose Kugeln. Wie schnell bist du?' },
  hexagon: { en: 'Hexagon', nl: 'Zeshoek', fr: 'Hexagone', de: 'Sechseck' },
  aboutHexagon: { en: 'Clear a table with six sides', nl: 'Speel een tafel met zes zijden leeg', fr: 'Videz une table à six côtés', de: 'Räume einen Tisch mit sechs Seiten ab' },

  aboutEasy: { en: 'Long aiming line, wide pockets', nl: 'Lange richtlijn, brede gaten', fr: 'Longue ligne de visée, poches larges', de: 'Lange Ziellinie, breite Taschen' },
  aboutMedium: { en: 'Short aiming line', nl: 'Korte richtlijn', fr: 'Ligne de visée courte', de: 'Kurze Ziellinie' },
  aboutHard: { en: 'You only see what you hit, narrow pockets', nl: 'Je ziet alleen wat je raakt, smalle gaten', fr: 'Vous voyez seulement la bille touchée, poches étroites', de: 'Du siehst nur, was du triffst, enge Taschen' },
  aboutComputerEasy: { en: 'Misses often, long aiming line', nl: 'Mist vaak, lange richtlijn', fr: 'Rate souvent, longue ligne de visée', de: 'Verfehlt oft, lange Ziellinie' },
  aboutComputerMedium: { en: 'Pots the easy ones', nl: 'Speelt de makkelijke ballen raak', fr: 'Réussit les coups faciles', de: 'Trifft die leichten Kugeln' },
  aboutComputerHard: { en: 'Aims well and thinks one shot ahead', nl: 'Mikt goed en denkt één stoot vooruit', fr: 'Vise bien et pense au coup suivant', de: 'Zielt gut und denkt einen Stoß voraus' },
  eight: { en: 'Eight-ball', nl: 'Eight-ball', fr: 'Jeu de la 8', de: '8-Ball' },
  aboutEight: { en: 'Your seven balls first, then the 8', nl: 'Eerst je zeven ballen, dan de 8', fr: 'D’abord vos sept billes, puis la 8', de: 'Erst deine sieben Kugeln, dann die 8' },
  nine: { en: 'Nine-ball', nl: 'Nine-ball', fr: 'Jeu de la 9', de: '9-Ball' },
  aboutNine: { en: 'Hit the lowest number first. Whoever pots the 9 wins', nl: 'Raak eerst het laagste nummer. Wie de 9 pot, wint', fr: 'Touchez d’abord le plus petit numéro. Qui empoche la 9 gagne', de: 'Triff zuerst die kleinste Zahl. Wer die 9 versenkt, gewinnt' },

  // While playing
  dragToAim: { en: 'Drag to aim', nl: 'Sleep om te mikken', fr: 'Glissez pour viser', de: 'Ziehe zum Zielen' },
  pullPower: { en: 'Pull and let go', nl: 'Trek en laat los', fr: 'Tirez et lâchez', de: 'Ziehen, loslassen' },
  power: { en: 'How hard', nl: 'Hoe hard', fr: 'Force du coup', de: 'Stoßstärke' },
  spinGroup: { en: 'What the cue ball does after a hit', nl: 'Wat de witte bal doet na het raken', fr: 'Ce que fait la bille blanche après le choc', de: 'Was die weiße Kugel nach dem Treffer macht' },
  spinFollow: { en: 'Roll on', nl: 'Doorrollen', fr: 'Continuer', de: 'Nachlaufen' },
  spinStop: { en: 'Normal', nl: 'Gewoon', fr: 'Normal', de: 'Normal' },
  spinBack: { en: 'Come back', nl: 'Terugkomen', fr: 'Revenir', de: 'Zurücklaufen' },
  you: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  computerName: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  full: { en: 'solids', nl: 'vol', fr: 'pleines', de: 'volle' },
  half: { en: 'stripes', nl: 'half', fr: 'rayées', de: 'halbe' },
  playsFull: { en: '{name}: solids (1 to 7)', nl: '{name}: volle ballen (1 tot 7)', fr: '{name} : pleines (1 à 7)', de: '{name}: volle Kugeln (1 bis 7)' },
  playsHalf: { en: '{name}: stripes (9 to 15)', nl: '{name}: halve ballen (9 tot 15)', fr: '{name} : rayées (9 à 15)', de: '{name}: halbe Kugeln (9 bis 15)' },
  ballsLeft: { en: ['{n} ball left', '{n} balls left'], nl: ['Nog {n} bal', 'Nog {n} ballen'], fr: ['Encore {n} bille', 'Encore {n} billes'], de: ['Noch {n} Kugel', 'Noch {n} Kugeln'] },
  shots: { en: ['{n} shot', '{n} shots'], nl: ['{n} stoot', '{n} stoten'], fr: ['{n} coup', '{n} coups'], de: ['{n} Stoß', '{n} Stöße'] },
  foulIn: { en: 'White ball potted', nl: 'Witte bal in het gat', fr: 'Bille blanche empochée', de: 'Weiße Kugel versenkt' },
  foulNothing: { en: 'Nothing touched', nl: 'Niets geraakt', fr: 'Rien touché', de: 'Nichts getroffen' },
  foulWrong: { en: 'Wrong ball first', nl: 'Verkeerde bal eerst', fr: 'Mauvaise bille d’abord', de: 'Falsche Kugel zuerst' },
  foulShot: { en: 'One extra shot', nl: 'Eén extra stoot', fr: 'Un coup de plus', de: 'Ein Stoß extra' },
  foulSeconds: { en: '{n} seconds extra', nl: '{n} seconden erbij', fr: '{n} secondes de plus', de: '{n} Sekunden dazu' },
  ballInHand: { en: '{name}: put the white ball where you like', nl: '{name}: leg de witte bal waar je wilt', fr: '{name} : placez la blanche où vous voulez', de: '{name}: leg die weiße Kugel, wohin du willst' },

  // How to play
  ruleShoot: {
    en: 'Tap the table to aim there, or drag to turn the line slowly. Then pull the white knob below to the right and let go. Further is harder. Go back to the left to change your mind. On a computer, arrow keys and Enter work too, slower with Shift.',
    nl: 'Tik op de tafel om daarheen te mikken, of sleep om de lijn traag te draaien. Trek dan de witte knop onderaan naar rechts en laat los. Verder is harder. Bedenk je je? Ga terug naar links. Op een computer werken de pijltjes en Enter ook, trager met Shift.',
    fr: 'Touchez la table pour viser cet endroit, ou glissez pour tourner la ligne lentement. Tirez ensuite le bouton blanc vers la droite et lâchez. Plus loin, c’est plus fort. Revenez à gauche pour annuler. Sur ordinateur, les flèches et Entrée marchent aussi, plus lentement avec Maj.',
    de: 'Tippe auf den Tisch, um dorthin zu zielen, oder ziehe, um die Linie langsam zu drehen. Zieh dann den weißen Knopf unten nach rechts und lass los. Weiter ist stärker. Doch nicht? Geh zurück nach links. Am Computer gehen auch Pfeiltasten und Enter, langsamer mit Umschalt.'
  },
  ruleSpin: {
    en: 'The three small white balls choose what the white ball does after a hit: roll on, normal, or come back. That works best on a full hit from close by.',
    nl: 'Met de drie kleine witte ballen kies je wat de witte bal doet na het raken: doorrollen, gewoon, of terugkomen. Dat werkt het best als je een bal van dichtbij vol raakt.',
    fr: 'Les trois petites billes blanches choisissent ce que fait la blanche après le choc : continuer, normal ou revenir. Cela marche surtout de près, en plein.',
    de: 'Mit den drei kleinen weißen Kugeln wählst du, was die weiße Kugel nach dem Treffer macht: nachlaufen, normal oder zurücklaufen. Das klappt am besten, wenn du aus der Nähe voll triffst.'
  },
  ruleAlone: {
    en: 'Pot all balls, in any order. A foul counts as one extra shot: when the white ball goes in, or touches nothing.',
    nl: 'Speel alle ballen in de gaten, in om het even welke volgorde. Een fout telt als één extra stoot: als de witte bal in een gat valt of niets raakt.',
    fr: 'Empochez toutes les billes, dans l’ordre de votre choix. Une faute compte un coup de plus : quand la blanche tombe dans une poche ou ne touche rien.',
    de: 'Versenke alle Kugeln, in beliebiger Reihenfolge. Ein Foul zählt als ein Stoß extra: wenn die weiße Kugel versenkt wird oder nichts trifft.'
  },
  ruleClocked: {
    en: 'Pot all nine balls as fast as you can. A foul costs ten seconds.',
    nl: 'Speel alle negen ballen zo snel mogelijk in de gaten. Een fout kost tien seconden.',
    fr: 'Empochez les neuf billes le plus vite possible. Une faute coûte dix secondes.',
    de: 'Versenke alle neun Kugeln so schnell du kannst. Ein Foul kostet zehn Sekunden.'
  },
  ruleOrder: {
    en: 'Always hit the ball with the lowest number first. It has a ring. Whatever goes in after that counts. After a foul, potted balls come back and you get one extra shot on your count.',
    nl: 'Raak altijd eerst de bal met het laagste nummer. Daar staat een ring rond. Wat daarna in een gat valt, telt. Na een fout komen de gepotte ballen terug en telt er één extra stoot.',
    fr: 'Touchez toujours d’abord la bille au plus petit numéro. Elle a un anneau. Tout ce qui tombe ensuite compte. Après une faute, les billes empochées reviennent et un coup de plus est compté.',
    de: 'Triff immer zuerst die Kugel mit der kleinsten Zahl. Sie hat einen Ring. Was danach fällt, zählt. Nach einem Foul kommen versenkte Kugeln zurück, und ein Stoß extra zählt.'
  },
  ruleEight: {
    en: 'Eight-ball: whoever pots the first ball after the break plays that kind, solids (1 to 7) or stripes (9 to 15). Pot your seven and then the 8. The 8 too early, or together with a foul, loses. You go on as long as you pot your own balls. You do not have to name a pocket.',
    nl: 'Eight-ball: wie na de beginstoot de eerste bal pot, speelt met die soort: vol (1 tot 7) of half (9 tot 15). Speel je zeven ballen weg en dan de 8. De 8 te vroeg, of samen met een fout, is verlies. Zolang je eigen ballen pot, blijf je aan de beurt. Je hoeft geen gat te noemen.',
    fr: 'Jeu de la 8 : qui empoche la première bille après la casse joue cette sorte, pleines (1 à 7) ou rayées (9 à 15). Empochez vos sept billes, puis la 8. La 8 trop tôt, ou avec une faute, c’est perdu. Vous continuez tant que vous empochez vos billes. Pas besoin d’annoncer la poche.',
    de: '8-Ball: Wer nach dem Anstoß die erste Kugel versenkt, spielt diese Sorte, volle (1 bis 7) oder halbe (9 bis 15). Versenke deine sieben und dann die 8. Die 8 zu früh oder mit einem Foul heißt verloren. Solange du eigene Kugeln versenkst, bleibst du dran. Du musst keine Tasche ansagen.'
  },
  ruleNine: {
    en: 'Nine-ball: hit the lowest number first, it has a ring. Any ball that goes in after that counts, and you go on. Whoever pots the 9 wins, even early.',
    nl: 'Nine-ball: raak eerst het laagste nummer, daar staat een ring rond. Elke bal die daarna in een gat valt, telt, en je blijft aan de beurt. Wie de 9 pot, wint, ook als dat vroeg gebeurt.',
    fr: 'Jeu de la 9 : touchez d’abord le plus petit numéro, il a un anneau. Toute bille qui tombe ensuite compte, et vous continuez. Qui empoche la 9 gagne, même tôt.',
    de: '9-Ball: Triff zuerst die kleinste Zahl, sie hat einen Ring. Jede Kugel, die danach fällt, zählt, und du bleibst dran. Wer die 9 versenkt, gewinnt, auch früh.'
  },
  ruleFoul: {
    en: 'A foul is potting the white ball, touching nothing, or hitting a wrong ball first. The other player then puts the white ball anywhere: drag it inside the yellow ring.',
    nl: 'Een fout is: de witte bal potten, niets raken, of eerst een verkeerde bal raken. De andere speler legt dan de witte bal waar die wil: versleep ze binnen de gele ring.',
    fr: 'Une faute : empocher la blanche, ne rien toucher ou toucher d’abord une mauvaise bille. L’autre joueur place alors la blanche où il veut : faites-la glisser dans l’anneau jaune.',
    de: 'Ein Foul ist: die weiße Kugel versenken, nichts treffen oder zuerst eine falsche Kugel treffen. Der andere Spieler legt dann die weiße Kugel beliebig hin: zieh sie im gelben Ring.'
  },

  // The pop-up at the end
  tableEmpty: { en: 'The table is empty', nl: 'De tafel is leeg', fr: 'La table est vide', de: 'Der Tisch ist leer' },
  withFouls: { en: ['With {n} foul.', 'With {n} fouls.'], nl: ['Met {n} fout.', 'Met {n} fouten.'], fr: ['Avec {n} faute.', 'Avec {n} fautes.'], de: ['Mit {n} Foul.', 'Mit {n} Fouls.'] },
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous gagnez !', de: 'Du gewinnst!' },
  computerWins: { en: 'The computer wins', nl: 'De computer wint', fr: 'L’ordinateur gagne', de: 'Der Computer gewinnt' },
  playerWins: { en: 'Player {n} wins!', nl: 'Speler {n} wint!', fr: 'Le joueur {n} gagne !', de: 'Spieler {n} gewinnt!' },
  eightIn: { en: 'All seven and the 8 are in.', nl: 'Alle zeven en de 8 zijn binnen.', fr: 'Les sept billes et la 8 sont empochées.', de: 'Alle sieben und die 8 sind drin.' },
  eightTooEarly: { en: 'The 8 went in too early.', nl: 'De 8 ging er te vroeg in.', fr: 'La 8 est tombée trop tôt.', de: 'Die 8 fiel zu früh.' },
  eightFoul: { en: 'The 8 went in with a foul.', nl: 'De 8 ging erin met een fout.', fr: 'La 8 est tombée avec une faute.', de: 'Die 8 fiel mit einem Foul.' },
  nineIn: { en: 'The 9 is in.', nl: 'De 9 is binnen.', fr: 'La 9 est empochée.', de: 'Die 9 ist drin.' },

  // The statistics page
  statBalls: { en: 'Balls potted', nl: 'Ballen gepot', fr: 'Billes empochées', de: 'Versenkte Kugeln' },
  statComputer: { en: 'Won against computer', nl: 'Winst op computer', fr: 'Gagné contre l’ordi', de: 'Siege gegen Computer' }
};
