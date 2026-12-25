/*
  Mancala, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages. Words that every game uses are in language.js,
  and the words of all board games such as "Who starts" are in board-match-texts.js.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/

const TEXTS = {
  gameName: { en: 'Mancala', nl: 'Mancala', fr: 'Mancala', de: 'Mancala' },

  // Ways to play
  classicAbout: { en: 'Sow your seeds and fill your store', nl: 'Zaai je zaden en vul je voorraad', fr: 'Semez vos graines et remplissez votre grenier', de: 'Säe deine Samen und fülle dein Lager' },
  oware: { en: 'Oware', nl: 'Oware', fr: 'Awalé', de: 'Oware' },
  owareAbout: { en: 'The West African game: take twos and threes', nl: 'Het West-Afrikaanse spel: pak tweeën en drieën', fr: 'Le jeu d’Afrique de l’Ouest : prenez les deux et les trois', de: 'Das westafrikanische Spiel: Nimm Zweier und Dreier' },
  avalanche: { en: 'Avalanche', nl: 'Lawine', fr: 'Avalanche', de: 'Lawine' },
  avalancheAbout: { en: 'Keep sowing until you end in an empty pit', nl: 'Blijf zaaien tot je in een leeg kuiltje eindigt', fr: 'Semez jusqu’à finir dans un trou vide', de: 'Säe weiter, bis du in einer leeren Mulde endest' },
  full: { en: 'Six seeds', nl: 'Zes zaden', fr: 'Six graines', de: 'Sechs Samen' },
  fullAbout: { en: 'Six in every pit, for a longer game', nl: 'Zes in elk kuiltje, voor een langer spel', fr: 'Six par trou, pour une partie plus longue', de: 'Sechs in jeder Mulde, für ein längeres Spiel' },
  small: { en: 'Small', nl: 'Klein', fr: 'Petit', de: 'Klein' },
  smallAbout: { en: 'Four pits each, good for learning', nl: 'Vier kuiltjes elk, goed om te leren', fr: 'Quatre trous chacun, idéal pour apprendre', de: 'Je vier Mulden, gut zum Lernen' },
  surprise: { en: 'Surprise', nl: 'Verrassing', fr: 'Surprise', de: 'Überraschung' },
  surpriseAbout: { en: 'A different start every time', nl: 'Elke keer een andere beginstand', fr: 'Un départ différent à chaque fois', de: 'Jedes Mal ein anderer Anfang' },
  fewest: { en: 'Fewest seeds', nl: 'Minste zaden', fr: 'Le moins de graines', de: 'Wenigste Samen' },
  fewestAbout: { en: 'The goal turned around', nl: 'Het doel omgekeerd', fr: 'Le but est inversé', de: 'Das Ziel ist umgekehrt' },

  // Levels
  easyInfo: { en: 'Sows without thinking much', nl: 'Zaait zonder veel na te denken', fr: 'Sème sans trop réfléchir', de: 'Sät, ohne viel nachzudenken' },
  mediumInfo: { en: 'Thinks about your answer', nl: 'Denkt aan jouw antwoord', fr: 'Pense à votre réponse', de: 'Denkt an deine Antwort' },
  hardInfo: { en: 'Plans a few turns ahead', nl: 'Plant een paar beurten vooruit', fr: 'Prévoit quelques tours à l’avance', de: 'Plant ein paar Züge voraus' },
  expertInfo: { en: 'Counts far ahead and forgives nothing', nl: 'Telt ver vooruit en vergeeft niets', fr: 'Compte loin et ne pardonne rien', de: 'Zählt weit voraus und verzeiht nichts' },

  // During the game
  someoneDoes: { en: '{name}: {what}', nl: '{name}: {what}', fr: '{name} : {what}', de: '{name}: {what}' },
  tapPit: { en: 'Tap one of your pits to sow its seeds', nl: 'Tik op een van jouw kuiltjes om de zaden te zaaien', fr: 'Touchez un de vos trous pour semer ses graines', de: 'Tippe auf eine deiner Mulden, um ihre Samen zu säen' },
  againText: { en: 'The last seed went into the store: play again!', nl: 'Het laatste zaadje viel in de voorraad: nog een beurt!', fr: 'La dernière graine est au grenier : rejouez !', de: 'Der letzte Samen fiel ins Lager: noch ein Zug!' },
  mustFeed: { en: 'The other side is empty: give some seeds', nl: 'De overkant is leeg: geef wat zaden', fr: 'L’autre côté est vide : donnez des graines', de: 'Die andere Seite ist leer: Gib ein paar Samen ab' },
  tryPit: { en: 'Try the marked pit', nl: 'Probeer het gemarkeerde kuiltje', fr: 'Essayez le trou marqué', de: 'Versuch die markierte Mulde' },
  seeds: { en: ['{n} seed', '{n} seeds'], nl: ['{n} zaadje', '{n} zaden'], fr: ['{n} graine', '{n} graines'], de: ['{n} Samen', '{n} Samen'] },

  // The board, for screen readers
  pitLabel: { en: '{name}, pit {pit}, {seeds}', nl: '{name}, kuiltje {pit}, {seeds}', fr: '{name}, trou {pit}, {seeds}', de: '{name}, Mulde {pit}, {seeds}' },
  storeLabel: { en: '{name}, store, {seeds}', nl: '{name}, voorraad, {seeds}', fr: '{name}, grenier, {seeds}', de: '{name}, Lager, {seeds}' },

  // The end
  endScore: { en: '{one}: {a}. {two}: {b}.', nl: '{one}: {a}. {two}: {b}.', fr: '{one} : {a}. {two} : {b}.', de: '{one}: {a}. {two}: {b}.' },
  endFewest: { en: 'The fewest seeds win.', nl: 'De minste zaden winnen.', fr: 'Le moins de graines gagne.', de: 'Die wenigsten Samen gewinnen.' },
  endRepeated: { en: 'The same situation came back, so everyone keeps the seeds on their own side.', nl: 'Dezelfde stand kwam terug, dus ieder krijgt de zaden aan de eigen kant.', fr: 'La même position est revenue : chacun garde les graines de son côté.', de: 'Dieselbe Stellung kam wieder, also bekommt jeder die Samen auf der eigenen Seite.' },

  // Statistics
  statSeeds: { en: 'Seeds collected', nl: 'Zaden verzameld', fr: 'Graines récoltées', de: 'Samen gesammelt' },
  statBestMove: { en: 'Most in one move', nl: 'Meeste in één zet', fr: 'Record en un coup', de: 'Meiste in einem Zug' },

  // Rules
  ruleStart: {
    en: 'The bottom row and the store on the right are yours. Every pit starts with {seeds} seeds.',
    nl: 'De onderste rij en de voorraad rechts zijn van jou. Elk kuiltje begint met {seeds} zaden.',
    fr: 'La rangée du bas et le grenier de droite sont à vous. Chaque trou commence avec {seeds} graines.',
    de: 'Die untere Reihe und das Lager rechts gehören dir. Jede Mulde beginnt mit {seeds} Samen.'
  },
  ruleSurprise: {
    en: 'The bottom row and the store on the right are yours. The pits start with different numbers of seeds, but both sides get the same.',
    nl: 'De onderste rij en de voorraad rechts zijn van jou. De kuiltjes beginnen met verschillende aantallen zaden, maar beide kanten krijgen dezelfde.',
    fr: 'La rangée du bas et le grenier de droite sont à vous. Les trous commencent avec des nombres de graines différents, mais les deux côtés ont les mêmes.',
    de: 'Die untere Reihe und das Lager rechts gehören dir. Die Mulden beginnen mit verschieden vielen Samen, aber beide Seiten bekommen dieselben.'
  },
  ruleSow: {
    en: 'In your turn you take all seeds from one of your pits and drop them one by one in the next pits, against the clock.',
    nl: 'In je beurt neem je alle zaden uit een van jouw kuiltjes en laat je ze één voor één in de volgende kuiltjes vallen, tegen de klok in.',
    fr: 'À votre tour, prenez toutes les graines d’un de vos trous et semez-les une par une dans les trous suivants, dans le sens inverse des aiguilles d’une montre.',
    de: 'In deinem Zug nimmst du alle Samen aus einer deiner Mulden und lässt sie einzeln in die nächsten Mulden fallen, gegen den Uhrzeigersinn.'
  },
  ruleStore: {
    en: 'You also drop one in your own store when you pass it, but never in the store of the other player.',
    nl: 'Kom je langs je eigen voorraad, dan valt daar ook een zaadje in, maar nooit in de voorraad van de ander.',
    fr: 'Vous en déposez aussi une dans votre grenier en passant, mais jamais dans celui de l’adversaire.',
    de: 'Kommst du an deinem Lager vorbei, fällt auch dort einer hinein, aber nie in das Lager des anderen.'
  },
  ruleAgain: {
    en: 'Does your last seed fall in your own store? Then you play again.',
    nl: 'Valt je laatste zaadje in je eigen voorraad? Dan mag je nog eens.',
    fr: 'Votre dernière graine tombe dans votre grenier ? Alors vous rejouez.',
    de: 'Fällt dein letzter Samen in dein eigenes Lager? Dann bist du noch einmal dran.'
  },
  ruleTake: {
    en: 'Does it fall in an empty pit of your own, with seeds across from it? Then you take those seeds and your last one.',
    nl: 'Valt het in een leeg kuiltje van jou, met zaden aan de overkant? Dan pak je die zaden en je laatste zaadje.',
    fr: 'Elle tombe dans un de vos trous vides, avec des graines en face ? Alors vous prenez ces graines et votre dernière.',
    de: 'Fällt er in eine leere Mulde von dir und gegenüber liegen Samen? Dann nimmst du diese Samen und deinen letzten.'
  },
  ruleGoOn: {
    en: 'Does it fall in a pit that already has seeds, on either side? Then you pick all of them up and go on sowing. Your turn ends in an empty pit. Nothing is taken from across.',
    nl: 'Valt het in een kuiltje waar al zaden liggen, aan welke kant ook? Dan neem je die allemaal op en zaai je verder. Je beurt eindigt in een leeg kuiltje. Van de overkant pak je niets.',
    fr: 'Elle tombe dans un trou qui contient déjà des graines, de n’importe quel côté ? Alors vous les ramassez toutes et continuez à semer. Votre tour s’arrête dans un trou vide. On ne prend rien en face.',
    de: 'Fällt er in eine Mulde, in der schon Samen liegen, egal auf welcher Seite? Dann nimmst du alle auf und säst weiter. Dein Zug endet in einer leeren Mulde. Von gegenüber nimmst du nichts.'
  },
  ruleEnd: {
    en: 'When one side is empty, the game is over. The seeds on the other side go to the player of that side. Whoever has the most seeds wins.',
    nl: 'Is één kant leeg, dan is het spel afgelopen. De zaden aan de andere kant zijn voor de speler van die kant. Wie de meeste zaden heeft, wint.',
    fr: 'Quand un côté est vide, la partie est finie. Les graines de l’autre côté vont au joueur de ce côté. Celui qui a le plus de graines gagne.',
    de: 'Ist eine Seite leer, ist das Spiel vorbei. Die Samen auf der anderen Seite bekommt, wem diese Seite gehört. Wer die meisten Samen hat, gewinnt.'
  },
  ruleEndFewest: {
    en: 'When one side is empty, the game is over. The seeds on the other side go to the player of that side. Here the fewest seeds win, so try to keep your store empty.',
    nl: 'Is één kant leeg, dan is het spel afgelopen. De zaden aan de andere kant zijn voor de speler van die kant. Hier winnen de minste zaden, dus probeer je voorraad leeg te houden.',
    fr: 'Quand un côté est vide, la partie est finie. Les graines de l’autre côté vont au joueur de ce côté. Ici, le moins de graines gagne : gardez votre grenier vide.',
    de: 'Ist eine Seite leer, ist das Spiel vorbei. Die Samen auf der anderen Seite bekommt, wem diese Seite gehört. Hier gewinnen die wenigsten Samen, also halte dein Lager möglichst leer.'
  },
  ruleTip: {
    en: 'Tip: first look for a pit with exactly enough seeds to reach your store. Then you can play twice.',
    nl: 'Tip: zoek eerst een kuiltje met precies genoeg zaden om je voorraad te halen. Dan speel je twee keer.',
    fr: 'Astuce : cherchez d’abord un trou qui a juste assez de graines pour atteindre votre grenier. Vous jouerez deux fois.',
    de: 'Tipp: Suche zuerst eine Mulde mit genau so vielen Samen, dass du dein Lager erreichst. Dann spielst du zweimal.'
  },
  ruleOwareSkip: {
    en: 'The bottom row is yours. Nothing is dropped in the stores, and the pit you started from stays empty, also when you go all the way round.',
    nl: 'De onderste rij is van jou. In de voorraden valt niets, en het kuiltje waar je begon blijft leeg, ook als je helemaal rond gaat.',
    fr: 'La rangée du bas est à vous. On ne sème rien dans les greniers, et le trou de départ reste vide, même après un tour complet.',
    de: 'Die untere Reihe gehört dir. In die Lager fällt nichts, und die Mulde, aus der du gesät hast, bleibt leer, auch nach einer ganzen Runde.'
  },
  ruleOwareTake: {
    en: 'Does your last seed make two or three seeds in a pit across? Then you take them. The pits just before it count too, as long as they also have two or three. A move that would take everything the other player has, takes nothing.',
    nl: 'Maakt je laatste zaadje er twee of drie in een kuiltje aan de overkant? Dan pak je ze. De kuiltjes er vlak voor tellen ook mee, zolang daar ook twee of drie in liggen. Een zet die alles van de ander zou pakken, pakt niets.',
    fr: 'Votre dernière graine fait deux ou trois graines dans un trou adverse ? Alors vous les prenez. Les trous juste avant comptent aussi, tant qu’ils en ont deux ou trois. Un coup qui prendrait tout à l’adversaire ne prend rien.',
    de: 'Macht dein letzter Samen zwei oder drei in einer Mulde gegenüber? Dann nimmst du sie. Die Mulden direkt davor zählen auch, solange dort ebenfalls zwei oder drei liegen. Ein Zug, der alles nehmen würde, nimmt nichts.'
  },
  ruleOwareFeed: {
    en: 'If the other player has no seeds left, you must play a move that gives some, if you can.',
    nl: 'Heeft de ander geen zaden meer, dan moet je een zet doen die er geeft, als dat kan.',
    fr: 'Si l’adversaire n’a plus de graines, vous devez jouer un coup qui lui en donne, si c’est possible.',
    de: 'Hat der andere keine Samen mehr, musst du einen Zug machen, der ihm welche gibt, wenn das geht.'
  },
  ruleOwareEnd: {
    en: 'Whoever collects more than half of the 48 seeds wins. If nobody can move, or the same situation comes back, everyone keeps the seeds on their own side.',
    nl: 'Wie meer dan de helft van de 48 zaden verzamelt, wint. Kan er niet meer gespeeld worden of komt dezelfde stand terug, dan krijgt ieder de zaden aan de eigen kant.',
    fr: 'Celui qui récolte plus de la moitié des 48 graines gagne. Si on ne peut plus jouer, ou si la même position revient, chacun garde les graines de son côté.',
    de: 'Wer mehr als die Hälfte der 48 Samen sammelt, gewinnt. Geht kein Zug mehr oder kommt dieselbe Stellung wieder, bekommt jeder die Samen auf der eigenen Seite.'
  }
};
