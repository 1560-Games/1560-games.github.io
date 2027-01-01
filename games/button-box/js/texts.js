/*
  1560 Games Button Box, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Button Box', nl: 'Knopendoos', fr: 'Boîte à boutons', de: 'Knopfkiste' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: '30 swaps, the same board for everyone', nl: '30 keer wisselen, hetzelfde bord voor iedereen', fr: '30 échanges, la même grille pour tous', de: '30-mal tauschen, dasselbe Feld für alle' },
  aboutClassic: { en: 'As many points as you can in 30 swaps', nl: 'Zoveel mogelijk punten in 30 keer wisselen', fr: 'Le plus de points possible en 30 échanges', de: 'So viele Punkte wie möglich in 30 Zügen' },
  orders: { en: 'Orders', nl: 'Bestellingen', fr: 'Commandes', de: 'Bestellungen' },
  aboutOrders: { en: 'Collect the buttons that are asked', nl: 'Verzamel de gevraagde knopen', fr: 'Récoltez les boutons demandés', de: 'Sammle die gewünschten Knöpfe' },
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  aboutFriend: { en: 'Take turns on one board, most points wins', nl: 'Om de beurt op één bord, de meeste punten wint', fr: 'Chacun son tour, le plus de points gagne', de: 'Abwechselnd auf einem Feld, die meisten Punkte gewinnen' },
  patches: { en: 'Patches', nl: 'Lapjes', fr: 'Pièces de tissu', de: 'Stoffstücke' },
  aboutPatches: { en: 'Clear all the pieces of cloth', nl: 'Werk alle lapjes stof weg', fr: 'Enlevez toutes les pièces de tissu', de: 'Räume alle Stoffstücke weg' },
  rush: { en: 'Two minutes', nl: 'Twee minuten', fr: 'Deux minutes', de: 'Zwei Minuten' },
  aboutRush: { en: 'As many points as you can', nl: 'Zoveel mogelijk punten', fr: 'Le plus de points possible', de: 'So viele Punkte wie möglich' },
  endless: { en: 'Endless', nl: 'Eindeloos', fr: 'Sans fin', de: 'Endlos' },
  aboutEndless: { en: 'No clock and no counting, until nothing fits', nl: 'Geen klok en geen limiet, tot niets meer past', fr: 'Ni chrono ni limite, jusqu’à ce que plus rien n’aille', de: 'Ohne Uhr und Limit, bis nichts mehr passt' },
  knots: { en: 'Tangled string', nl: 'Touw in de war', fr: 'Fil emmêlé', de: 'Verknotete Schnur' },
  aboutKnots: { en: 'Balls of string get in the way', nl: 'Bolletjes touw zitten in de weg', fr: 'Des pelotes de fil vous gênent', de: 'Schnurknäuel sind im Weg' },

  // The levels
  fiveColours: { en: 'Five kinds of buttons', nl: 'Vijf soorten knopen', fr: 'Cinq sortes de boutons', de: 'Fünf Sorten Knöpfe' },
  sixColours: { en: 'Six kinds of buttons', nl: 'Zes soorten knopen', fr: 'Six sortes de boutons', de: 'Sechs Sorten Knöpfe' },
  sevenColours: { en: 'Seven kinds of buttons', nl: 'Zeven soorten knopen', fr: 'Sept sortes de boutons', de: 'Sieben Sorten Knöpfe' },

  // While playing
  swapsLeft: { en: ['{n} swap', '{n} swaps'], nl: ['Nog {n} zet', 'Nog {n} zetten'], fr: ['{n} échange', '{n} échanges'], de: ['Noch {n} Zug', 'Noch {n} Züge'] },
  swapsEach: { en: '{n} each', nl: 'elk {n}', fr: '{n} chacun', de: 'je {n}' },
  swapsDone: { en: ['{n} swap', '{n} swaps'], nl: ['{n} zet', '{n} zetten'], fr: ['{n} échange', '{n} échanges'], de: ['{n} Zug', '{n} Züge'] },
  stage: { en: 'Round {n}', nl: 'Ronde {n}', fr: 'Manche {n}', de: 'Runde {n}' },
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  mixed: { en: 'Mixed again!', nl: 'Opnieuw gemengd!', fr: 'Mélangé !', de: 'Neu gemischt!' },

  // How to play
  ruleSwap: {
    en: 'Slide a button to the one next to it, or tap the two buttons. They only change places if that puts three or more of the same buttons in a row. On a keyboard: arrows, Enter, and an arrow again.',
    nl: 'Schuif een knoop naar de knoop ernaast, of tik de twee knopen aan. Ze wisselen alleen als er dan drie of meer dezelfde knopen op een rij liggen. Met een toetsenbord: pijltjes, Enter en weer een pijltje.',
    fr: 'Faites glisser un bouton vers son voisin, ou touchez les deux. Ils ne changent de place que si trois boutons pareils ou plus sont alors alignés. Au clavier : flèches, Entrée, puis encore une flèche.',
    de: 'Schiebe einen Knopf auf den daneben, oder tippe beide an. Sie tauschen nur, wenn dann drei oder mehr gleiche Knöpfe in einer Reihe liegen. Mit der Tastatur: Pfeile, Enter und noch ein Pfeil.'
  },
  rulePoints: {
    en: 'Every button gives 10 points. If more go away by themselves after that, those count double, then triple, and so on.',
    nl: 'Elke knoop is 10 punten waard. Verdwijnen er daarna vanzelf nog knopen, dan tellen die dubbel, dan driedubbel, enzovoort.',
    fr: 'Chaque bouton vaut 10 points. Si d’autres disparaissent ensuite tout seuls, ils comptent double, puis triple, et ainsi de suite.',
    de: 'Jeder Knopf bringt 10 Punkte. Verschwinden danach von selbst noch mehr, zählen die doppelt, dann dreifach und so weiter.'
  },
  ruleSpecial: {
    en: 'Four in a row leave a button with a thread. It clears a whole row or column when it goes away. An L, T or cross leaves a button with a ring, which clears everything around it. Two of these next to each other can always swap.',
    nl: 'Vier op een rij geven een knoop met een draad. Die maakt een hele rij of kolom leeg als hij verdwijnt. Een L, T of kruis geeft een knoop met een ring, die alles rondom opruimt. Twee van zulke knopen naast elkaar mag je altijd wisselen.',
    fr: 'Quatre boutons alignés laissent un bouton avec un fil. Il vide toute une ligne ou une colonne quand il disparaît. Un L, un T ou une croix laisse un bouton avec un anneau, qui enlève tout autour de lui. Deux de ces boutons côte à côte s’échangent toujours.',
    de: 'Vier in einer Reihe ergeben einen Knopf mit Faden. Er räumt eine ganze Zeile oder Spalte, wenn er verschwindet. Ein L, T oder Kreuz ergibt einen Knopf mit Ring, der alles um sich herum wegräumt. Zwei solche Knöpfe nebeneinander darfst du immer tauschen.'
  },
  rulePatch: {
    en: 'Five in a row leave a patchwork button. Swap it with any button, and all buttons of that kind go away.',
    nl: 'Vijf op een rij geven een lappendekenknoop. Wissel die met een andere knoop, en alle knopen van die soort verdwijnen.',
    fr: 'Cinq boutons alignés laissent un bouton patchwork. Échangez-le avec un autre, et tous les boutons de cette sorte disparaissent.',
    de: 'Fünf in einer Reihe ergeben einen Flickenknopf. Tausche ihn mit einem anderen, und alle Knöpfe dieser Sorte verschwinden.'
  },
  ruleOrders: {
    en: 'Above the board you see which buttons to collect. When an order is ready you get new swaps, and the ones you had left stay yours.',
    nl: 'Boven het bord zie je welke knopen je moet verzamelen. Is een bestelling klaar, dan krijg je nieuwe zetten. Wat je nog overhad, hou je.',
    fr: 'Au-dessus de la grille, vous voyez les boutons à récolter. Une commande terminée donne de nouveaux échanges, et vous gardez ceux qui restaient.',
    de: 'Über dem Feld siehst du, welche Knöpfe du sammeln sollst. Ist eine Bestellung fertig, bekommst du neue Züge und behältst die übrigen.'
  },
  rulePatches: {
    en: 'Let buttons go away on every piece of cloth. A dark piece lies double and needs two times. When all cloth is gone you get new swaps and a bigger piece.',
    nl: 'Laat op elk lapje stof een knoop verdwijnen. Een donker lapje ligt dubbel en moet twee keer. Is alle stof weg, dan krijg je nieuwe zetten en meer lapjes.',
    fr: 'Faites disparaître un bouton sur chaque pièce de tissu. Une pièce foncée est double : il faut le faire deux fois. Quand tout le tissu est parti, vous recevez de nouveaux échanges et plus de tissu.',
    de: 'Lass auf jedem Stoffstück einen Knopf verschwinden. Ein dunkles Stück liegt doppelt und braucht zwei Mal. Ist der Stoff weg, bekommst du neue Züge und mehr Stoff.'
  },
  ruleEndless: {
    en: 'The game ends when no swap is possible any more.',
    nl: 'Het spel stopt als je geen enkele knoop meer kunt wisselen.',
    fr: 'La partie s’arrête quand plus aucun échange n’est possible.',
    de: 'Das Spiel endet, wenn kein Tausch mehr möglich ist.'
  },
  ruleKnots: {
    en: 'You cannot move a ball of string. It goes away when a button next to it does. More and more keep coming, until no swap is possible any more.',
    nl: 'Een bolletje touw kun je niet verplaatsen. Het verdwijnt als er een knoop naast verdwijnt. Er komen er steeds meer, tot je niets meer kunt wisselen.',
    fr: 'On ne peut pas déplacer une pelote de fil. Elle disparaît quand un bouton à côté disparaît. Il en vient de plus en plus, jusqu’à ce que plus aucun échange ne soit possible.',
    de: 'Ein Schnurknäuel kannst du nicht bewegen. Es verschwindet, wenn ein Knopf daneben verschwindet. Es kommen immer mehr, bis kein Tausch mehr möglich ist.'
  },
  ruleFriend: {
    en: 'You take turns, with 12 swaps each. The most points wins.',
    nl: 'Jullie wisselen om de beurt, elk 12 keer. De meeste punten wint.',
    fr: 'Chacun joue à son tour, 12 échanges chacun. Le plus de points gagne.',
    de: 'Ihr seid abwechselnd dran, jeder 12-mal. Die meisten Punkte gewinnen.'
  },
  ruleMix: {
    en: 'If no swap is possible, the buttons are mixed by themselves.',
    nl: 'Kan er niets meer gewisseld worden, dan worden de knopen vanzelf gemengd.',
    fr: 'Si aucun échange n’est possible, les boutons se mélangent tout seuls.',
    de: 'Ist kein Tausch möglich, werden die Knöpfe von selbst gemischt.'
  },

  // At the end
  over_swaps: { en: 'No swaps left', nl: 'Je zetten zijn op', fr: 'Plus d’échanges', de: 'Keine Züge mehr' },
  over_time: { en: 'Time is up!', nl: 'De tijd is om!', fr: 'Temps écoulé !', de: 'Die Zeit ist um!' },
  over_stuck: { en: 'Nothing fits any more', nl: 'Er past niets meer', fr: 'Plus rien ne va', de: 'Nichts passt mehr' },
  reached: { en: 'You reached round {n}.', nl: 'Je haalde ronde {n}.', fr: 'Vous êtes arrivé à la manche {n}.', de: 'Du hast Runde {n} erreicht.' },
  nobodyWins: { en: 'A draw', nl: 'Gelijkspel', fr: 'Égalité', de: 'Unentschieden' },
  playerWins: { en: 'Player {n} wins!', nl: 'Speler {n} wint!', fr: 'Le joueur {n} gagne !', de: 'Spieler {n} gewinnt!' },
  statCleared: { en: 'Buttons cleared', nl: 'Knopen opgeruimd', fr: 'Boutons enlevés', de: 'Knöpfe geräumt' },
  statChain: { en: 'Longest chain', nl: 'Langste reeks', fr: 'Plus longue série', de: 'Längste Kette' }
};
