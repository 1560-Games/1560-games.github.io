/*
  Dominoes, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Players in all" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Dominoes', nl: 'Domino', fr: 'Dominos', de: 'Domino' },

  // Ways to play
  classicAbout: { en: 'Draw from the pile when nothing fits', nl: 'Neem van de stapel als er niets past', fr: 'Piochez quand rien ne va', de: 'Zieh vom Stapel, wenn nichts passt' },
  block: { en: 'Block', nl: 'Zonder stapel', fr: 'Sans pioche', de: 'Ohne Stapel' },
  blockAbout: { en: 'No pile: if nothing fits, you pass', nl: 'Past er niets, dan sla je over', fr: 'Si rien ne va, vous passez', de: 'Passt nichts, setzt du aus' },
  fives: { en: 'Fives', nl: 'Vijven', fr: 'Les cinq', de: 'Fünfer' },
  fivesAbout: { en: 'Points when the ends add up to 5, 10, 15 or 20', nl: 'Punten als de uiteinden samen 5, 10, 15 of 20 zijn', fr: 'Des points quand les bouts font 5, 10, 15 ou 20', de: 'Punkte, wenn die Enden zusammen 5, 10, 15 oder 20 sind' },
  threes: { en: 'Threes', nl: 'Drieën', fr: 'Les trois', de: 'Dreier' },
  threesAbout: { en: 'The same with 3, 6, 9 and so on', nl: 'Hetzelfde met 3, 6, 9 enzovoort', fr: 'La même chose avec 3, 6, 9, etc.', de: 'Dasselbe mit 3, 6, 9 und so weiter' },
  nines: { en: 'Double nine', nl: 'Dubbel negen', fr: 'Double neuf', de: 'Doppel-Neun' },
  ninesAbout: { en: '55 tiles with numbers up to nine', nl: '55 stenen met getallen tot negen', fr: '55 dominos avec des nombres jusqu’à neuf', de: '55 Steine mit Zahlen bis neun' },
  partners: { en: 'Partners', nl: 'Partners', fr: 'Partenaires', de: 'Partner' },
  partnersAbout: { en: 'Two against two, without a pile', nl: 'Twee tegen twee, zonder stapel', fr: 'Deux contre deux, sans pioche', de: 'Zwei gegen zwei, ohne Stapel' },

  // Levels
  easyInfo: { en: 'Lays whatever fits', nl: 'Legt wat er past', fr: 'Pose ce qui va', de: 'Legt, was gerade passt' },
  mediumInfo: { en: 'Gets rid of heavy tiles first', nl: 'Speelt eerst de zware stenen weg', fr: 'Se débarrasse d’abord des gros dominos', de: 'Wird zuerst die schweren Steine los' },
  hardInfo: { en: 'Remembers what you could not lay', nl: 'Onthoudt wat jij niet kon leggen', fr: 'Retient ce que vous n’avez pas pu poser', de: 'Merkt sich, was du nicht legen konntest' },
  fairPlay: { en: 'The computer never looks at your tiles.', nl: 'De computer kijkt nooit naar jouw stenen.', fr: 'L’ordinateur ne regarde jamais vos dominos.', de: 'Der Computer schaut nie auf deine Steine.' },

  // During the game
  tapTile: { en: 'Tap a tile that fits', nl: 'Tik op een steen die past', fr: 'Touchez un domino qui va', de: 'Tippe auf einen Stein, der passt' },
  startFree: { en: 'You start: tap any tile', nl: 'Jij begint: tik op een steen naar keuze', fr: 'Vous commencez : touchez le domino de votre choix', de: 'Du fängst an: Tippe auf einen beliebigen Stein' },
  opening: { en: 'You start with the highest double: {tile}', nl: 'Jij begint met de hoogste dubbele: {tile}', fr: 'Vous commencez avec le plus grand double : {tile}', de: 'Du beginnst mit dem höchsten Pasch: {tile}' },
  highestStarts: { en: 'The highest double starts', nl: 'De hoogste dubbele begint', fr: 'Le plus grand double commence', de: 'Der höchste Pasch beginnt' },
  pickEnd: { en: 'It fits at both ends: tap where it goes', nl: 'Hij past aan beide kanten: tik waar hij komt', fr: 'Il va aux deux bouts : touchez où le poser', de: 'Er passt an beide Enden: Tippe, wohin er soll' },
  mustDraw: { en: 'Nothing fits: tap the pile to draw', nl: 'Er past niets: tik op de stapel', fr: 'Rien ne va : touchez la pioche', de: 'Nichts passt: Tippe auf den Stapel' },
  mustPass: { en: 'Nothing fits, so your turn is skipped', nl: 'Er past niets, dus je slaat een beurt over', fr: 'Rien ne va, votre tour est passé', de: 'Nichts passt, du setzt aus' },
  hePassed: { en: '{name} had to pass. Your turn', nl: '{name} moest overslaan. Jouw beurt', fr: '{name} a dû passer. À vous', de: '{name} musste aussetzen. Du bist dran' },
  tryTile: { en: 'Try the marked tile', nl: 'Probeer de gemarkeerde steen', fr: 'Essayez le domino marqué', de: 'Versuch den markierten Stein' },
  madePoints: { en: '{name}: +{n} points', nl: '{name}: +{n} punten', fr: '{name} : +{n} points', de: '{name}: +{n} Punkte' },
  nameAndNumber: { en: '{name} {n}', nl: '{name} {n}', fr: '{name} {n}', de: '{name} {n}' },

  // For screen readers
  hand: { en: 'Your tiles', nl: 'Jouw stenen', fr: 'Vos dominos', de: 'Deine Steine' },
  tileName: { en: '{a}-{b}', nl: '{a}-{b}', fr: '{a}-{b}', de: '{a}-{b}' },
  tiles: { en: ['{n} tile', '{n} tiles'], nl: ['{n} steen', '{n} stenen'], fr: ['{n} domino', '{n} dominos'], de: ['{n} Stein', '{n} Steine'] },
  layAt: { en: 'Lay it against the {n}', nl: 'Tegen de {n} leggen', fr: 'Poser contre le {n}', de: 'An die {n} legen' },
  lineLabel: { en: ['{n} tile on the table, open ends {ends}', '{n} tiles on the table, open ends {ends}'], nl: ['{n} steen op tafel, open uiteinden {ends}', '{n} stenen op tafel, open uiteinden {ends}'], fr: ['{n} domino sur la table, bouts ouverts {ends}', '{n} dominos sur la table, bouts ouverts {ends}'], de: ['{n} Stein auf dem Tisch, offene Enden {ends}', '{n} Steine auf dem Tisch, offene Enden {ends}'] },
  lineEmpty: { en: 'The table is empty', nl: 'De tafel is leeg', fr: 'La table est vide', de: 'Der Tisch ist leer' },
  pileLabel: { en: 'Pile, {n} to draw', nl: 'Stapel, nog {n} te nemen', fr: 'Pioche, encore {n}', de: 'Stapel, noch {n} zu ziehen' },

  // The end
  endOut: { en: 'All tiles laid!', nl: 'Alle stenen gelegd!', fr: 'Tous les dominos sont posés !', de: 'Alle Steine gelegt!' },
  endBlocked: { en: 'Nobody can go on.', nl: 'Niemand kan nog verder.', fr: 'Personne ne peut continuer.', de: 'Niemand kann mehr legen.' },
  endLeft: { en: 'Dots left: {list}.', nl: 'Ogen over: {list}.', fr: 'Points restants : {list}.', de: 'Übrige Augen: {list}.' },

  // Statistics
  statPoints: { en: 'Points in all', nl: 'Punten samen', fr: 'Points en tout', de: 'Punkte insgesamt' },
  statBestRound: { en: 'Best round', nl: 'Beste ronde', fr: 'Meilleure manche', de: 'Beste Runde' },

  // Rules
  ruleFit: {
    en: 'Take turns to lay a tile at one of the two ends of the line. The halves that touch must have the same number. The numbers go from 0 to {highest}, and every pair is there once.',
    nl: 'Leg om de beurt een steen aan een van de twee uiteinden van de rij. De helften die elkaar raken, moeten hetzelfde getal hebben. De getallen gaan van 0 tot {highest}, en elk paar is er één keer.',
    fr: 'Posez à tour de rôle un domino à l’un des deux bouts de la ligne. Les moitiés qui se touchent doivent avoir le même nombre. Les nombres vont de 0 à {highest}, et chaque paire existe une fois.',
    de: 'Legt abwechselnd einen Stein an eines der beiden Enden der Reihe. Die Hälften, die sich berühren, müssen dieselbe Zahl haben. Die Zahlen gehen von 0 bis {highest}, und jedes Paar gibt es einmal.'
  },
  ruleFirst: {
    en: 'Whoever has the highest double starts the first round with it. After that everyone takes turns to start, with any tile.',
    nl: 'Wie de hoogste dubbele heeft, begint daarmee de eerste ronde. Daarna begint om de beurt iemand anders, met een steen naar keuze.',
    fr: 'Celui qui a le plus grand double commence la première manche avec lui. Ensuite, chacun commence à son tour, avec le domino de son choix.',
    de: 'Wer den höchsten Pasch hat, beginnt damit die erste Runde. Danach fängt reihum jemand anderes an, mit einem beliebigen Stein.'
  },
  ruleDrawKeep: {
    en: 'If nothing fits, you draw from the pile until something does. The last {keeps} tiles always stay there. Is there nothing left to draw? Then you pass.',
    nl: 'Past er niets, dan neem je stenen van de stapel tot er een past. De laatste {keeps} stenen blijven altijd liggen. Is er niets meer te nemen, dan sla je over.',
    fr: 'Si rien ne va, vous piochez jusqu’à ce qu’un domino aille. Les {keeps} derniers restent toujours dans la pioche. S’il n’y a plus rien à piocher, vous passez.',
    de: 'Passt nichts, ziehst du vom Stapel, bis etwas passt. Die letzten {keeps} Steine bleiben immer liegen. Gibt es nichts mehr zu ziehen, setzt du aus.'
  },
  ruleDrawAll: {
    en: 'If nothing fits, you draw from the pile until something does. Is the pile empty? Then you pass.',
    nl: 'Past er niets, dan neem je stenen van de stapel tot er een past. Is de stapel leeg, dan sla je over.',
    fr: 'Si rien ne va, vous piochez jusqu’à ce qu’un domino aille. Si la pioche est vide, vous passez.',
    de: 'Passt nichts, ziehst du vom Stapel, bis etwas passt. Ist der Stapel leer, setzt du aus.'
  },
  rulePass: {
    en: 'There is no pile. If nothing fits, you pass.',
    nl: 'Er is geen stapel. Past er niets, dan sla je over.',
    fr: 'Il n’y a pas de pioche. Si rien ne va, vous passez.',
    de: 'Es gibt keinen Stapel. Passt nichts, setzt du aus.'
  },
  ruleMultiple: {
    en: 'After every tile you add up the two open ends. Can you divide the sum by {n}? Then you get that many points at once.',
    nl: 'Na elke steen tel je de twee open uiteinden op. Is de som deelbaar door {n}? Dan krijg je meteen zoveel punten.',
    fr: 'Après chaque domino, on additionne les deux bouts ouverts. Si la somme est divisible par {n}, vous gagnez aussitôt autant de points.',
    de: 'Nach jedem Stein zählst du die beiden offenen Enden zusammen. Ist die Summe durch {n} teilbar, bekommst du sofort so viele Punkte.'
  },
  ruleMultipleDouble: {
    en: 'A double at the end lies across, so both halves count. With 5-5 at one end and a 0 at the other you have 10.',
    nl: 'Een dubbele aan het uiteinde ligt dwars, dus tellen beide helften. Met 5-5 aan de ene kant en een 0 aan de andere heb je 10.',
    fr: 'Un double au bout est posé en travers, donc ses deux moitiés comptent. Avec 5-5 d’un côté et un 0 de l’autre, cela fait 10.',
    de: 'Ein Pasch am Ende liegt quer, deshalb zählen beide Hälften. Mit 5-5 an einem Ende und einer 0 am anderen hast du 10.'
  },
  rulePartners: {
    en: 'You play together with the player after the next one. Your points count together, and the round is over as soon as one of you has laid all tiles.',
    nl: 'Je speelt samen met de tweede speler na jou. Jullie punten tellen samen, en de ronde is voorbij zodra een van jullie alle stenen heeft gelegd.',
    fr: 'Vous jouez avec le deuxième joueur après vous. Vos points comptent ensemble, et la manche est finie dès que l’un de vous a posé tous ses dominos.',
    de: 'Du spielst mit dem übernächsten Spieler zusammen. Eure Punkte zählen gemeinsam, und die Runde ist vorbei, sobald einer von euch alle Steine gelegt hat.'
  },
  ruleEnd: {
    en: 'Whoever lays the last tile first wins the round. If nobody can go on, the fewest dots left win. When that is a tie, nobody gets points.',
    nl: 'Wie als eerste al zijn stenen heeft gelegd, wint de ronde. Kan niemand verder, dan wint wie de minste ogen over heeft. Is dat gelijk, dan krijgt niemand punten.',
    fr: 'Le premier qui a posé tous ses dominos gagne la manche. Si personne ne peut continuer, celui à qui il reste le moins de points gagne. En cas d’égalité, personne ne marque.',
    de: 'Wer zuerst alle Steine gelegt hat, gewinnt die Runde. Kann niemand mehr legen, gewinnen die wenigsten übrigen Augen. Bei Gleichstand bekommt niemand Punkte.'
  },
  rulePoints: {
    en: 'The winner gets the dots that the others have left, minus the own ones.',
    nl: 'De winnaar krijgt de ogen die de anderen over hebben, min de eigen ogen.',
    fr: 'Le gagnant marque les points restants des autres, moins les siens.',
    de: 'Wer gewinnt, bekommt die übrigen Augen der anderen, minus die eigenen.'
  },
  rulePointsRounded: {
    en: 'The winner also gets the dots that the others have left, minus the own ones, rounded to a multiple of {n}.',
    nl: 'De winnaar krijgt ook de ogen die de anderen over hebben, min de eigen ogen, afgerond op een veelvoud van {n}.',
    fr: 'Le gagnant marque aussi les points restants des autres, moins les siens, arrondis à un multiple de {n}.',
    de: 'Wer gewinnt, bekommt auch die übrigen Augen der anderen, minus die eigenen, gerundet auf ein Vielfaches von {n}.'
  },
  rulePointsPartners: {
    en: 'The winners get the dots that the other two have left. After a blocked line their own dots are taken off.',
    nl: 'De winnaars krijgen de ogen die de andere twee over hebben. Zit de rij vast, dan gaan hun eigen ogen eraf.',
    fr: 'Les gagnants marquent les points restants des deux autres. Si la ligne est bloquée, on enlève les leurs.',
    de: 'Die Gewinner bekommen die übrigen Augen der anderen beiden. Geht es nicht weiter, werden ihre eigenen abgezogen.'
  },
  ruleTip: {
    en: 'Tip: get rid of doubles and heavy tiles early, and remember with which numbers the others had to draw or pass.',
    nl: 'Tip: speel dubbele en zware stenen vroeg weg, en onthoud bij welke getallen de anderen moesten nemen of overslaan.',
    fr: 'Astuce : débarrassez-vous tôt des doubles et des gros dominos, et retenez sur quels nombres les autres ont dû piocher ou passer.',
    de: 'Tipp: Werde Pasche und schwere Steine früh los, und merk dir, bei welchen Zahlen die anderen ziehen oder aussetzen mussten.'
  }
};
