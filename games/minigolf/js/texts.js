/*
  1560 Games Mini golf, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Mini golf', nl: 'Minigolf', fr: 'Minigolf', de: 'Minigolf' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same six holes for everyone', nl: 'Voor iedereen dezelfde zes holes', fr: 'Les six mêmes trous pour tous', de: 'Für alle die gleichen sechs Bahnen' },
  garden: { en: 'Garden', nl: 'Tuin', fr: 'Jardin', de: 'Garten' },
  aboutGarden: { en: 'Nine holes with sand, water and slopes', nl: 'Negen holes met zand, water en hellingen', fr: 'Neuf trous avec sable, eau et pentes', de: 'Neun Bahnen mit Sand, Wasser und Hängen' },
  machines: { en: 'Machines', nl: 'Machines', fr: 'Machines', de: 'Maschinen' },
  aboutMachines: { en: 'Nine holes with gates and turning arms', nl: 'Negen holes met schuiven en draaiende armen', fr: 'Neuf trous avec barrières et bras tournants', de: 'Neun Bahnen mit Schranken und Dreharmen' },
  friends: { en: 'With friends', nl: 'Met vrienden', fr: 'Entre amis', de: 'Mit Freunden' },
  aboutFriends: { en: 'Two to four players, one phone', nl: 'Twee tot vier spelers, één telefoon', fr: 'De deux à quatre joueurs, un téléphone', de: 'Zwei bis vier Spieler, ein Handy' },
  both: { en: 'Long round', nl: 'Lange ronde', fr: 'Grand parcours', de: 'Lange Runde' },
  aboutBoth: { en: 'Garden and Machines, all eighteen', nl: 'Tuin en Machines, alle achttien', fr: 'Jardin et Machines, les dix-huit', de: 'Garten und Maschinen, alle achtzehn' },
  fresh: { en: 'New course', nl: 'Nieuwe baan', fr: 'Nouveau parcours', de: 'Neuer Platz' },
  aboutFresh: { en: 'Nine other holes every time', nl: 'Elke keer negen andere holes', fr: 'Neuf autres trous à chaque fois', de: 'Jedes Mal neun andere Bahnen' },
  ice: { en: 'On ice', nl: 'Op ijs', fr: 'Sur glace', de: 'Auf Eis' },
  aboutIce: { en: 'The ball rolls on and on', nl: 'De bal rolt maar door', fr: 'La balle roule longtemps', de: 'Der Ball rollt immer weiter' },
  bank: { en: 'Off the wall', nl: 'Via de band', fr: 'Par la bande', de: 'Über die Bande' },
  aboutBank: { en: 'The cup opens after a bounce', nl: 'De put gaat open na een botsing', fr: 'Le trou s’ouvre après un rebond', de: 'Das Loch öffnet sich nach einem Abprall' },

  aboutEasy: { en: 'You see far ahead, slow machines', nl: 'Je ziet ver vooruit, trage machines', fr: 'Vous voyez loin, machines lentes', de: 'Du siehst weit voraus, langsame Maschinen' },
  aboutMedium: { en: 'You see a bit ahead', nl: 'Je ziet een stukje vooruit', fr: 'Vous voyez un peu plus loin', de: 'Du siehst ein Stück voraus' },
  aboutHard: { en: 'You only see which way, fast machines', nl: 'Je ziet alleen de richting, snelle machines', fr: 'Vous ne voyez que la direction, machines rapides', de: 'Du siehst nur die Richtung, schnelle Maschinen' },
  two: { en: 'Two players', nl: 'Twee spelers', fr: 'Deux joueurs', de: 'Zwei Spieler' },
  three: { en: 'Three players', nl: 'Drie spelers', fr: 'Trois joueurs', de: 'Drei Spieler' },
  four: { en: 'Four players', nl: 'Vier spelers', fr: 'Quatre joueurs', de: 'Vier Spieler' },
  aboutPlayers: { en: 'Six new holes', nl: 'Zes nieuwe holes', fr: 'Six nouveaux trous', de: 'Sechs neue Bahnen' },
  pickPlayers: { en: 'How many of you are playing?', nl: 'Met hoeveel spelen jullie?', fr: 'Combien de joueurs ?', de: 'Zu wievielt spielt ihr?' },
  otherPlayers: { en: 'Other number of players', nl: 'Ander aantal spelers', fr: 'Autre nombre de joueurs', de: 'Andere Spielerzahl' },

  // While playing
  dragToShoot: { en: 'Pull back and let go', nl: 'Trek naar achter en laat los', fr: 'Tirez en arrière et lâchez', de: 'Zieh zurück und lass los' },
  holeOf: { en: 'Hole {n}/{all}', nl: 'Hole {n}/{all}', fr: 'Trou {n}/{all}', de: 'Bahn {n}/{all}' },
  par: { en: 'Par {n}', nl: 'Par {n}', fr: 'Par {n}', de: 'Par {n}' },
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  strokes: { en: ['{n} stroke', '{n} strokes'], nl: ['{n} slag', '{n} slagen'], fr: ['{n} coup', '{n} coups'], de: ['{n} Schlag', '{n} Schläge'] },
  total: { en: 'Total {n}', nl: 'Totaal {n}', fr: 'Total {n}', de: 'Gesamt {n}' },
  ace: { en: 'Hole in one!', nl: 'Hole-in-one!', fr: 'Trou en un !', de: 'Hole-in-one!' },
  water: { en: 'Splash!', nl: 'Plons!', fr: 'Plouf !', de: 'Platsch!' },
  extraStroke: { en: 'One extra stroke', nl: 'Eén extra slag', fr: 'Un coup de plus', de: 'Ein Schlag extra' },
  enough: { en: 'On to the next one', nl: 'Op naar de volgende', fr: 'On passe au suivant', de: 'Weiter zur nächsten' },

  // How to play
  ruleShoot: {
    en: 'Put your finger anywhere, pull back and let go. The ball goes the other way. Further back is harder. Changed your mind? Go back to where you began. On a computer, arrow keys and Enter work too.',
    nl: 'Zet je vinger om het even waar, trek naar achter en laat los. De bal gaat de andere kant op. Verder naar achter is harder. Bedenk je je? Ga terug naar waar je begon. Op een computer werken de pijltjes en Enter ook.',
    fr: 'Posez le doigt n’importe où, tirez en arrière et lâchez. La balle part dans l’autre sens. Plus vous tirez, plus c’est fort. Vous changez d’avis ? Revenez au point de départ. Sur ordinateur, les flèches et Entrée marchent aussi.',
    de: 'Setz den Finger irgendwo hin, zieh zurück und lass los. Der Ball rollt in die andere Richtung. Weiter zurück ist stärker. Doch nicht? Geh zurück zum Anfang. Am Computer gehen auch Pfeiltasten und Enter.'
  },
  ruleGoal: {
    en: 'Get the ball into the cup with as few strokes as you can. Par is what a good player needs. After six strokes you write down seven and go on.',
    nl: 'Krijg de bal in de put met zo weinig mogelijk slagen. Par is wat een goede speler nodig heeft. Na zes slagen noteer je er zeven en ga je verder.',
    fr: 'Mettez la balle dans le trou avec le moins de coups possible. Le par, c’est ce qu’il faut à un bon joueur. Après six coups, vous en notez sept et vous continuez.',
    de: 'Bring den Ball mit möglichst wenigen Schlägen ins Loch. Par ist, was ein guter Spieler braucht. Nach sechs Schlägen schreibst du sieben auf und spielst weiter.'
  },
  ruleGround: {
    en: 'Sand slows the ball down. Arrows push it along. In the water costs one stroke, and you go back to where you were. A ball that goes too fast rolls over the cup.',
    nl: 'Zand remt de bal af. Pijlen duwen hem mee. In het water kost één slag, en je gaat terug naar waar je lag. Een bal die te snel gaat, rolt over de put.',
    fr: 'Le sable ralentit la balle. Les flèches la poussent. Dans l’eau, c’est un coup de plus, et vous revenez où vous étiez. Une balle trop rapide passe par-dessus le trou.',
    de: 'Sand bremst den Ball. Pfeile schieben ihn an. Ein Ball im Wasser kostet einen Schlag, und du spielst von der vorigen Stelle weiter. Ein zu schneller Ball rollt über das Loch.'
  },
  ruleBank: {
    en: 'The cup has an orange lid. It opens when the ball has touched a wall, a post or a machine in the same stroke.',
    nl: 'Op de put ligt een oranje deksel. Dat gaat open als de bal in dezelfde slag een muur, een paal of een machine heeft geraakt.',
    fr: 'Le trou a un couvercle orange. Il s’ouvre quand la balle a touché un mur, un poteau ou une machine pendant le même coup.',
    de: 'Auf dem Loch liegt ein oranger Deckel. Er öffnet sich, wenn der Ball beim selben Schlag eine Wand, einen Pfosten oder eine Maschine berührt hat.'
  },
  ruleFriends: {
    en: 'Each player finishes the hole, and then passes the phone on. The fewest strokes in all wins.',
    nl: 'Elke speler maakt de hole af en geeft dan de telefoon door. Wie in totaal de minste slagen heeft, wint.',
    fr: 'Chaque joueur termine le trou, puis passe le téléphone. Le moins de coups au total gagne.',
    de: 'Jeder spielt die Bahn zu Ende und gibt dann das Handy weiter. Wer insgesamt die wenigsten Schläge hat, gewinnt.'
  },
  ruleOnline: {
    en: 'You take turns: one finishes the hole, then the other. The fewest strokes in all wins.',
    nl: 'Jullie spelen om de beurt: de ene maakt de hole af, dan de andere. Wie in totaal de minste slagen heeft, wint.',
    fr: 'Chacun son tour : l’un termine le trou, puis l’autre. Le moins de coups au total gagne.',
    de: 'Ihr spielt abwechselnd: Erst beendet einer die Bahn, dann der andere. Wer insgesamt die wenigsten Schläge hat, gewinnt.'
  },

  // The pop-up at the end
  roundDone: { en: 'Round finished', nl: 'Ronde klaar', fr: 'Parcours terminé', de: 'Runde beendet' },
  againstPar: { en: 'Par is {par}, so that is {difference}.', nl: 'Par is {par}, dus dat is {difference}.', fr: 'Le par est de {par}, donc {difference}.', de: 'Par ist {par}, also {difference}.' },
  playerWins: { en: 'Player {n} wins!', nl: 'Speler {n} wint!', fr: 'Le joueur {n} gagne !', de: 'Spieler {n} gewinnt!' },
  shared: { en: 'Shared by players {names}', nl: 'Gedeeld door spelers {names}', fr: 'Égalité entre {names}', de: 'Gleichstand: Spieler {names}' },
  fewestOnline: { en: 'The fewest strokes wins', nl: 'De minste slagen winnen', fr: 'Le moins de coups gagne', de: 'Die wenigsten Schläge gewinnen' },
  fewestWins: { en: 'From player 1 on. The fewest strokes wins.', nl: 'Vanaf speler 1. De minste slagen winnen.', fr: 'À partir du joueur 1. Le moins de coups gagne.', de: 'Ab Spieler 1. Die wenigsten Schläge gewinnen.' },

  // The statistics page
  statHoles: { en: 'Holes', nl: 'Holes', fr: 'Trous', de: 'Bahnen' },
  statAces: { en: 'Holes in one', nl: 'Holes-in-one', fr: 'Trous en un', de: 'Holes-in-one' }
};
