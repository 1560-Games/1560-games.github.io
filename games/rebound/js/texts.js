/*
  1560 Games Rebound, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.
  Never use the name of the old arcade game with two bats here: it is a trademark.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Rebound', nl: 'Stuiter', fr: 'Rebond', de: 'Abprall' },

  // The ways to play. The other names are in language.js.
  aboutClassic: { en: 'Against the computer, first to seven', nl: 'Tegen de computer, wie eerst zeven heeft', fr: 'Contre l’ordinateur, premier à sept', de: 'Gegen den Computer, wer zuerst sieben hat' },
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  aboutFriend: { en: 'Two people, one phone between you', nl: 'Met twee, de telefoon tussen jullie in', fr: 'À deux, le téléphone entre vous', de: 'Zu zweit, das Handy zwischen euch' },
  wall: { en: 'Alone', nl: 'Alleen', fr: 'En solo', de: 'Allein' },
  aboutWall: { en: 'Against a wall, with three balls', nl: 'Tegen een muur, met drie ballen', fr: 'Contre un mur, avec trois balles', de: 'Gegen eine Wand, mit drei Bällen' },
  twoBalls: { en: 'Two balls', nl: 'Twee ballen', fr: 'Deux balles', de: 'Zwei Bälle' },
  aboutTwoBalls: { en: 'Two balls at the same time', nl: 'Twee ballen tegelijk', fr: 'Deux balles en même temps', de: 'Zwei Bälle gleichzeitig' },
  blocks: { en: 'Bars', nl: 'Balken', fr: 'Barres', de: 'Balken' },
  aboutBlocks: { en: 'Two sliding bars in the middle', nl: 'Twee schuivende balken in het midden', fr: 'Deux barres mobiles au milieu', de: 'Zwei gleitende Balken in der Mitte' },
  shrink: { en: 'Shrinking', nl: 'Krimpen', fr: 'Rétrécir', de: 'Schrumpfen' },
  aboutShrink: { en: 'Every hit makes your bat smaller', nl: 'Bij elke slag wordt je batje kleiner', fr: 'Chaque frappe rétrécit votre raquette', de: 'Jeder Schlag macht deinen Schläger kleiner' },
  curve: { en: 'Curve', nl: 'Effect', fr: 'Effet', de: 'Effet' },
  aboutCurve: { en: 'Move while you hit, and the ball bends', nl: 'Beweeg tijdens de slag en de bal buigt af', fr: 'Bougez en frappant et la balle dévie', de: 'Beweg dich beim Schlag und der Ball dreht ab' },
  aboutPlain: { en: 'One ball, nothing in the way', nl: 'Eén bal, niets in de weg', fr: 'Une balle, aucun obstacle', de: 'Ein Ball, nichts im Weg' },

  aboutEasy: { en: 'A slow computer that often misses', nl: 'Een trage computer die vaak mist', fr: 'Un ordinateur lent qui rate souvent', de: 'Ein langsamer Computer, der oft danebenschlägt' },
  aboutMedium: { en: 'A fair match', nl: 'Een eerlijke partij', fr: 'Une partie équilibrée', de: 'Ein ausgeglichenes Spiel' },
  aboutHard: { en: 'Quick, and it sends you running', nl: 'Snel, en het laat je lopen', fr: 'Rapide, il vous fait courir', de: 'Schnell, und er lässt dich laufen' },
  aboutExpert: { en: 'It hardly ever misses', nl: 'Mist bijna nooit', fr: 'Il ne rate presque jamais', de: 'Er verfehlt fast nie' },
  aboutWallEasy: { en: 'Wide bat, slow ball', nl: 'Breed batje, trage bal', fr: 'Raquette large, balle lente', de: 'Breiter Schläger, langsamer Ball' },
  aboutWallMedium: { en: 'Smaller bat, faster ball', nl: 'Kleiner batje, snellere bal', fr: 'Raquette plus petite, balle plus rapide', de: 'Kleinerer Schläger, schnellerer Ball' },
  aboutWallHard: { en: 'Small bat, fast ball', nl: 'Klein batje, snelle bal', fr: 'Petite raquette, balle rapide', de: 'Kleiner Schläger, schneller Ball' },

  // While playing
  firstTo: { en: 'First to {n}', nl: 'Eerst tot {n}', fr: 'Premier à {n}', de: 'Bis {n}' },
  ballsLeft: { en: ['{n} ball', '{n} balls'], nl: ['{n} bal', '{n} ballen'], fr: ['{n} balle', '{n} balles'], de: ['{n} Ball', '{n} Bälle'] },

  // How to play
  ruleMove: {
    en: 'Put your finger anywhere on the screen and slide it. Your bat follows. On a keyboard, use the arrow keys.',
    nl: 'Zet je vinger ergens op het scherm en schuif. Je batje volgt. Op een toetsenbord gebruik je de pijltjestoetsen.',
    fr: 'Posez le doigt n’importe où sur l’écran et glissez. Votre raquette suit. Au clavier, utilisez les touches fléchées.',
    de: 'Leg den Finger irgendwo auf den Bildschirm und schiebe. Dein Schläger folgt. Auf der Tastatur nimmst du die Pfeiltasten.'
  },
  ruleFriend: {
    en: 'Put the phone between you. The upper half of the screen is for the player at the top, the lower half for the player at the bottom. On a keyboard, A and D move the bat at the top.',
    nl: 'Leg de telefoon tussen jullie in. De bovenste helft van het scherm is voor de speler bovenaan, de onderste helft voor de speler onderaan. Op een toetsenbord bewegen A en D het bovenste batje.',
    fr: 'Posez le téléphone entre vous. La moitié haute de l’écran est pour le joueur du haut, la moitié basse pour celui du bas. Au clavier, A et D déplacent la raquette du haut.',
    de: 'Legt das Handy zwischen euch. Die obere Hälfte des Bildschirms gehört dem Spieler oben, die untere dem Spieler unten. Auf der Tastatur bewegen A und D den oberen Schläger.'
  },
  ruleAim: {
    en: 'Where the ball touches your bat decides where it goes: from the middle straight ahead, from the ends far to the side. Every hit makes the ball a little faster.',
    nl: 'Waar de bal je batje raakt, bepaalt waar hij heen gaat: vanuit het midden rechtdoor, vanaf de uiteinden ver opzij. Elke slag maakt de bal iets sneller.',
    fr: 'L’endroit où la balle touche la raquette décide de sa direction : tout droit depuis le milieu, loin sur le côté depuis les bouts. Chaque frappe l’accélère un peu.',
    de: 'Wo der Ball deinen Schläger trifft, bestimmt seine Richtung: aus der Mitte geradeaus, von den Enden weit zur Seite. Jeder Schlag macht den Ball etwas schneller.'
  },
  ruleGoal: {
    en: 'If the ball gets past the other bat, you score a point. Seven points win.',
    nl: 'Gaat de bal voorbij het andere batje, dan heb je een punt. Met zeven punten win je.',
    fr: 'Si la balle passe derrière l’autre raquette, vous marquez un point. Il en faut sept pour gagner.',
    de: 'Kommt der Ball am anderen Schläger vorbei, bekommst du einen Punkt. Mit sieben Punkten gewinnst du.'
  },
  ruleWall: {
    en: 'Every hit is a point. After three missed balls the game is over.',
    nl: 'Elke slag is een punt. Na drie gemiste ballen is het spel voorbij.',
    fr: 'Chaque frappe vaut un point. Après trois balles ratées, la partie est finie.',
    de: 'Jeder Schlag ist ein Punkt. Nach drei verfehlten Bällen ist das Spiel vorbei.'
  },
  ruleShrink: {
    en: 'In Shrinking, your bat gets smaller with every hit. After a point both bats are whole again.',
    nl: 'Bij Krimpen wordt je batje kleiner bij elke slag. Na een punt zijn beide batjes weer heel.',
    fr: 'Avec Rétrécir, votre raquette diminue à chaque frappe. Après un point, les deux raquettes retrouvent leur taille.',
    de: 'Bei Schrumpfen wird dein Schläger mit jedem Schlag kleiner. Nach einem Punkt sind beide wieder ganz.'
  },
  ruleCurve: {
    en: 'In Curve, slide your bat sideways while you hit the ball. The faster you slide, the more it bends.',
    nl: 'Bij Effect schuif je je batje opzij terwijl je de bal raakt. Hoe sneller je schuift, hoe meer hij afbuigt.',
    fr: 'Avec Effet, glissez la raquette de côté en frappant la balle. Plus vous glissez vite, plus elle dévie.',
    de: 'Bei Effet schiebst du den Schläger zur Seite, während du den Ball triffst. Je schneller, desto stärker dreht er ab.'
  },

  // The pop-up at the end
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous avez gagné !', de: 'Du gewinnst!' },
  computerWins: { en: 'The computer wins', nl: 'De computer wint', fr: 'L’ordinateur gagne', de: 'Der Computer gewinnt' },
  bottomWins: { en: 'The player at the bottom wins!', nl: 'De speler onderaan wint!', fr: 'Le joueur du bas gagne !', de: 'Der Spieler unten gewinnt!' },
  topWins: { en: 'The player at the top wins!', nl: 'De speler bovenaan wint!', fr: 'Le joueur du haut gagne !', de: 'Der Spieler oben gewinnt!' },
  wellPlayed: { en: 'Well played', nl: 'Goed gespeeld', fr: 'Bien joué', de: 'Gut gespielt' },
  longestRally: { en: ['Longest rally: {n} hit', 'Longest rally: {n} hits'], nl: ['Langste rally: {n} slag', 'Langste rally: {n} slagen'], fr: ['Plus long échange : {n} frappe', 'Plus long échange : {n} frappes'], de: ['Längster Ballwechsel: {n} Schlag', 'Längster Ballwechsel: {n} Schläge'] },

  // The statistics page. The columns are narrow, so keep it short.
  statRally: { en: 'Rally', nl: 'Rally', fr: 'Échange', de: 'Ballwechsel' }
};
