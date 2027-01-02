/*
  1560 Games Tower for Tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Tower for Tower', nl: 'Toren om toren', fr: 'Tour à tour', de: 'Turm um Turm' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same duel for everyone, in as few shots as you can', nl: 'Voor iedereen hetzelfde duel, in zo weinig mogelijk schoten', fr: 'Le même duel pour tous, en un minimum de tirs', de: 'Für alle dasselbe Duell, mit möglichst wenigen Schüssen' },
  journey: { en: 'Journey', nl: 'Reis', fr: 'Voyage', de: 'Reise' },
  aboutJourney: { en: '999 duels that get harder', nl: '999 duels die moeilijker worden', fr: '999 duels de plus en plus difficiles', de: '999 Duelle, die schwerer werden' },
  journeyPick: { en: 'Which duel? A number gives everyone the same one.', nl: 'Welk duel? Een nummer geeft iedereen hetzelfde.', fr: 'Quel duel ? Un numéro donne le même à tous.', de: 'Welches Duell? Eine Nummer gibt allen das gleiche.' },
  journeyOther: { en: 'Other duel', nl: 'Ander duel', fr: 'Autre duel', de: 'Anderes Duell' },
  journeyName: { en: 'Duel {n}', nl: 'Duel {n}', fr: 'Duel {n}', de: 'Duell {n}' },
  computer: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  aboutComputer: { en: 'A duel against the computer', nl: 'Een duel tegen de computer', fr: 'Un duel contre l’ordinateur', de: 'Ein Duell gegen den Computer' },
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  aboutFriend: { en: 'Two players, one phone', nl: 'Twee spelers, één telefoon', fr: 'Deux joueurs, un téléphone', de: 'Zwei Spieler, ein Handy' },
  plain: { en: 'Ordinary rules', nl: 'Gewone regels', fr: 'Règles ordinaires', de: 'Normale Regeln' },
  aboutPlain: { en: 'Equal towers, three special balls each', nl: 'Gelijke torens, elk drie bijzondere kogels', fr: 'Tours égales, trois boulets spéciaux chacun', de: 'Gleiche Türme, je drei besondere Kugeln' },
  windy: { en: 'Windy', nl: 'Wind', fr: 'Vent', de: 'Wind' },
  aboutWindy: { en: 'The wind pushes the ball and turns every round', nl: 'De wind duwt de kogel weg en draait elke ronde', fr: 'Le vent pousse le boulet et tourne à chaque tour', de: 'Der Wind schiebt die Kugel und dreht jede Runde' },
  moon: { en: 'On the moon', nl: 'Op de maan', fr: 'Sur la lune', de: 'Auf dem Mond' },
  aboutMoon: { en: 'Everything flies and falls slowly', nl: 'Alles vliegt en valt traag', fr: 'Tout vole et tombe lentement', de: 'Alles fliegt und fällt langsam' },
  powder: { en: 'Full magazine', nl: 'Volle kruitkamer', fr: 'Poudrière pleine', de: 'Volle Pulverkammer' },
  aboutPowder: { en: 'Four of every special ball', nl: 'Vier van elke bijzondere kogel', fr: 'Quatre boulets spéciaux de chaque sorte', de: 'Vier von jeder besonderen Kugel' },
  tall: { en: 'Tall towers', nl: 'Hoge torens', fr: 'Hautes tours', de: 'Hohe Türme' },
  aboutTall: { en: 'Seven bells each', nl: 'Elk zeven klokken', fr: 'Sept cloches chacun', de: 'Je sieben Glocken' },

  aboutEasy: { en: 'It often misses, and you see the whole way', nl: 'Mikt vaak mis, en jij ziet de hele weg', fr: 'Il rate souvent, et vous voyez tout le trajet', de: 'Zielt oft daneben, und du siehst den ganzen Weg' },
  aboutMedium: { en: 'It aims better, and you see half the way', nl: 'Mikt beter, en jij ziet de halve weg', fr: 'Il vise mieux, et vous voyez la moitié du trajet', de: 'Zielt besser, und du siehst den halben Weg' },
  aboutHard: { en: 'It thinks first, and you only see the start', nl: 'Denkt eerst na, en jij ziet alleen het begin', fr: 'Il réfléchit, et vous ne voyez que le départ', de: 'Denkt erst nach, und du siehst nur den Anfang' },

  // While playing
  dragToShoot: { en: 'Pull back and let go', nl: 'Trek naar achter en laat los', fr: 'Tirez en arrière et lâchez', de: 'Zieh zurück und lass los' },
  you: { en: 'You', nl: 'Jij', fr: 'Vous', de: 'Du' },
  computerName: { en: 'Computer', nl: 'Computer', fr: 'Ordinateur', de: 'Computer' },
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  bells: { en: ['{n} bell', '{n} bells'], nl: ['{n} klok', '{n} klokken'], fr: ['{n} cloche', '{n} cloches'], de: ['{n} Glocke', '{n} Glocken'] },
  shotOf: { en: 'Shot {n}/{all}', nl: 'Schot {n}/{all}', fr: 'Tir {n}/{all}', de: 'Schuss {n}/{all}' },
  answerNow: { en: 'One last shot back!', nl: 'Nog één schot terug!', fr: 'Un dernier tir en réponse !', de: 'Ein letzter Schuss zurück!' },

  // The balls
  stock: { en: 'Pick a ball', nl: 'Kies een kogel', fr: 'Choisissez un boulet', de: 'Wähle eine Kugel' },
  iron: { en: 'Iron ball', nl: 'Kogel', fr: 'Boulet de fer', de: 'Eisenkugel' },
  heavy: { en: 'Heavy ball', nl: 'Zware kogel', fr: 'Gros boulet', de: 'Schwere Kugel' },
  triple: { en: 'Three balls', nl: 'Drie kogels', fr: 'Trois boulets', de: 'Drei Kugeln' },
  bomb: { en: 'Bomb', nl: 'Bom', fr: 'Bombe', de: 'Bombe' },

  // The end
  youWin: { en: 'You win!', nl: 'Je wint!', fr: 'Vous gagnez !', de: 'Du gewinnst!' },
  computerWins: { en: 'The computer wins', nl: 'De computer wint', fr: 'L’ordinateur gagne', de: 'Der Computer gewinnt' },
  playerWins: { en: 'Player {n} wins!', nl: 'Speler {n} wint!', fr: 'Le joueur {n} gagne !', de: 'Spieler {n} gewinnt!' },
  draw: { en: 'Draw', nl: 'Gelijkspel', fr: 'Égalité', de: 'Unentschieden' },
  inShots: { en: ['In {n} shot.', 'In {n} shots.'], nl: ['In {n} schot.', 'In {n} schoten.'], fr: ['En {n} tir.', 'En {n} tirs.'], de: ['Mit {n} Schuss.', 'Mit {n} Schüssen.'] },
  outOfShots: { en: 'After {n} shots each, the most bells win.', nl: 'Na elk {n} schoten winnen de meeste klokken.', fr: 'Après {n} tirs chacun, le plus de cloches gagne.', de: 'Nach je {n} Schüssen gewinnen die meisten Glocken.' },
  bothDown: { en: 'Both towers lost all their bells.', nl: 'Beide torens zijn al hun klokken kwijt.', fr: 'Les deux tours ont perdu toutes leurs cloches.', de: 'Beide Türme haben alle Glocken verloren.' },
  mostBells: { en: 'The most bells win', nl: 'De meeste klokken winnen', fr: 'Le plus de cloches gagne', de: 'Die meisten Glocken gewinnen' },
  statBells: { en: 'Bells brought down', nl: 'Klokken neergehaald', fr: 'Cloches abattues', de: 'Glocken getroffen' },
  statComputer: { en: 'Won against computer', nl: 'Winst op computer', fr: 'Gagné contre l’ordi', de: 'Siege gegen Computer' },
  statStars: { en: 'Stars', nl: 'Sterren', fr: 'Étoiles', de: 'Sterne' },

  // How to play
  ruleShoot: {
    en: 'Put your finger anywhere, pull back and let go. The ball goes the other way. Further back is harder, and close to the edge of the screen a short pull is enough. Changed your mind? Go back to where you began. On a computer, arrow keys, 1 to 4 and Enter work too.',
    nl: 'Zet je vinger om het even waar, trek naar achter en laat los. De kogel gaat de andere kant op. Verder naar achter is harder, en dicht bij de rand van het scherm volstaat een korte trek. Bedenk je je? Ga terug naar waar je begon. Op een computer werken de pijltjes, 1 tot 4 en Enter ook.',
    fr: 'Posez le doigt n’importe où, tirez en arrière et lâchez. Le boulet part dans l’autre sens. Plus vous tirez, plus c’est fort, et près du bord de l’écran un petit geste suffit. Vous changez d’avis ? Revenez au point de départ. Sur ordinateur, les flèches, 1 à 4 et Entrée marchent aussi.',
    de: 'Setz den Finger irgendwo hin, zieh zurück und lass los. Die Kugel fliegt in die andere Richtung. Weiter zurück ist stärker, und nah am Bildschirmrand reicht ein kurzer Zug. Doch nicht? Geh zurück zum Anfang. Am Computer gehen auch Pfeiltasten, 1 bis 4 und Enter.'
  },
  ruleGoal: {
    en: 'You take turns shooting at each other’s tower. Bring down all the bells of the other one. A bell is lost when it falls over, falls down or is pushed off its place.',
    nl: 'Jullie schieten om de beurt op elkaars toren. Haal alle klokken van de ander neer. Een klok is verloren als ze omvalt, naar beneden valt of van haar plaats wordt geduwd.',
    fr: 'Vous tirez à tour de rôle sur la tour de l’autre. Abattez toutes ses cloches. Une cloche est perdue si elle se renverse, tombe ou est poussée hors de sa place.',
    de: 'Ihr schießt abwechselnd auf den Turm des anderen. Hol alle seine Glocken herunter. Eine Glocke ist verloren, wenn sie umkippt, herunterfällt oder von ihrem Platz geschoben wird.'
  },
  ruleAnswer: {
    en: 'Everyone gets the same number of shots. If the player who began brings down the last bell, the other one may shoot back once more. After 12 shots each, the most bells win.',
    nl: 'Iedereen krijgt evenveel schoten. Haalt wie begon de laatste klok neer, dan mag de ander nog één keer terugschieten. Na elk 12 schoten winnen de meeste klokken.',
    fr: 'Chacun a le même nombre de tirs. Si celui qui a commencé abat la dernière cloche, l’autre peut encore tirer une fois. Après 12 tirs chacun, le plus de cloches gagne.',
    de: 'Alle haben gleich viele Schüsse. Holt der Spieler, der angefangen hat, die letzte Glocke herunter, darf der andere noch einmal zurückschießen. Nach je 12 Schüssen gewinnen die meisten Glocken.'
  },
  ruleBalls: {
    en: 'You always have iron balls. The others are scarce: the heavy ball hits hardest, the three balls spread out, and the bomb explodes at the first thing it touches.',
    nl: 'IJzeren kogels heb je altijd. De andere zijn schaars: de zware kogel komt het hardst aan, de drie kogels waaieren uit, en de bom ontploft bij het eerste wat ze raakt.',
    fr: 'Vous avez toujours des boulets de fer. Les autres sont rares : le gros boulet frappe le plus fort, les trois boulets se dispersent, et la bombe explose dès qu’elle touche quelque chose.',
    de: 'Eisenkugeln hast du immer. Die anderen sind knapp: Die schwere Kugel trifft am härtesten, die drei Kugeln fliegen auseinander, und die Bombe explodiert bei der ersten Berührung.'
  },
  ruleThings: {
    en: 'Wood and roofs break quickly, stone takes longer. Cracks show how close a block is to breaking. What stands on it comes down too.',
    nl: 'Hout en daken breken snel, steen houdt langer stand. Aan de barsten zie je hoe ver een blok is. Wat erop staat, komt mee naar beneden.',
    fr: 'Le bois et les toits cassent vite, la pierre résiste plus longtemps. Les fissures montrent où en est un bloc. Ce qui est posé dessus tombe aussi.',
    de: 'Holz und Dächer brechen schnell, Stein hält länger. Die Risse zeigen, wie weit ein Block ist. Was darauf steht, kommt mit herunter.'
  },
  ruleWind: {
    en: 'The green arrow shows the wind for this shot. The dots already count with it. In each round both players get the same wind, seen from their own side.',
    nl: 'De groene pijl toont de wind voor dit schot. De stippen houden er al rekening mee. In elke ronde krijgen beide spelers dezelfde wind, gezien vanaf hun eigen kant.',
    fr: 'La flèche verte montre le vent pour ce tir. Les points en tiennent déjà compte. À chaque tour, les deux joueurs ont le même vent, vu de leur côté.',
    de: 'Der grüne Pfeil zeigt den Wind für diesen Schuss. Die Punkte rechnen ihn schon mit ein. In jeder Runde haben beide den gleichen Wind, von ihrer Seite aus gesehen.'
  },
  ruleJourney: { en: 'Three stars if you keep all your bells, two if you keep half of them.', nl: 'Drie sterren als je al je klokken houdt, twee als je de helft houdt.', fr: 'Trois étoiles si vous gardez toutes vos cloches, deux si vous en gardez la moitié.', de: 'Drei Sterne, wenn du alle Glocken behältst, zwei bei der Hälfte.' }
};
