/*
  1560 Games Euchre, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only Euchre uses, in four languages. The words of all trick-taking games are in
  tricks-texts.js, those of all games with other players in card-table-texts.js, the names of the cards in
  card-texts.js, and words such as Undo in language.js. {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Euchre', nl: 'Euchre', fr: 'Euchre', de: 'Euchre' },
  classicAbout: {
    en: 'Short rounds with a partner. Choose trumps, win three of five',
    nl: 'Korte rondes met een partner. Kies troef, win drie van de vijf',
    fr: 'Manches courtes à deux contre deux. Choisissez l’atout, gagnez trois plis sur cinq',
    de: 'Kurze Runden mit Partner. Wähle Trumpf, gewinne drei von fünf'
  },

  // The variants. A name has the same key as in VARIANTS in rules.js.
  stick: { en: 'The dealer must', nl: 'De deler moet', fr: 'Donneur obligé', de: 'Der Geber muss' },
  stickAbout: { en: 'If everybody passes, the dealer chooses trumps', nl: 'Past iedereen, dan kiest de deler troef', fr: 'Si tout le monde passe, le donneur choisit l’atout', de: 'Passen alle, wählt der Geber Trumpf' },
  british: { en: 'British', nl: 'Brits', fr: 'Britannique', de: 'Britisch' },
  britishAbout: { en: 'The two of spades is the highest card of all', nl: 'Schoppen 2 is de hoogste kaart van allemaal', fr: 'Le deux de pique est la plus forte carte', de: 'Die Pik 2 ist die höchste Karte von allen' },
  big: { en: '32 cards', nl: '32 kaarten', fr: '32 cartes', de: '32 Karten' },
  bigAbout: { en: 'With the sevens and eights too', nl: 'Ook met de zevens en achten', fr: 'Avec les sept et les huit', de: 'Auch mit den Siebenen und Achten' },
  three: { en: 'Three players', nl: 'Drie spelers', fr: 'Trois joueurs', de: 'Drei Spieler' },
  threeAbout: { en: 'Whoever chooses trumps plays against two', nl: 'Wie troef kiest, speelt tegen twee', fr: 'Qui choisit l’atout joue contre deux', de: 'Wer Trumpf wählt, spielt gegen zwei' },

  // On the table
  trumps: { en: 'Trumps', nl: 'Troef', fr: 'Atout', de: 'Trumpf' },
  noTrumps: { en: 'No trumps yet', nl: 'Nog geen troef', fr: 'Pas encore d’atout', de: 'Noch kein Trumpf' },
  alone: { en: 'Alone', nl: 'Alleen', fr: 'Seul', de: 'Allein' },
  pass: { en: 'Pass', nl: 'Pas', fr: 'Passer', de: 'Passen' },
  sitsOut: { en: 'sits out', nl: 'doet niet mee', fr: 'ne joue pas', de: 'setzt aus' },
  askOrder: { en: '{suit} as trumps? Then {name} takes this card.', nl: '{suit} als troef? Dan krijgt {name} deze kaart.', fr: '{suit} comme atout ? {name} prend alors cette carte.', de: '{suit} als Trumpf? Dann nimmt {name} diese Karte.' },
  askTake: { en: 'Do you want this as trumps? Then you take the card.', nl: 'Wil je dit als troef? Dan neem je de kaart.', fr: 'Est-ce votre atout ? Vous prenez alors la carte.', de: 'Willst du das als Trumpf? Dann nimmst du die Karte.' },
  askName: { en: 'Do you want another suit as trumps?', nl: 'Wil je een andere soort als troef?', fr: 'Voulez-vous un autre atout ?', de: 'Willst du eine andere Farbe als Trumpf?' },
  askBlind: {
    en: 'The two of spades is yours. Choose trumps without seeing your cards.',
    nl: 'Schoppen 2 is voor jou. Kies troef zonder je kaarten te zien.',
    fr: 'Le deux de pique est à vous. Choisissez l’atout sans voir vos cartes.',
    de: 'Die Pik 2 gehört dir. Wähle Trumpf, ohne deine Karten zu sehen.'
  },
  askDiscard: { en: 'Tap a card to put away.', nl: 'Tik op een kaart om weg te leggen.', fr: 'Touchez une carte à écarter.', de: 'Tippe auf eine Karte zum Ablegen.' },
  saysPass: { en: '{name} passes.', nl: '{name} past.', fr: '{name} passe.', de: '{name} passt.' },
  saysSuit: { en: '{name} chooses {suit} as trumps.', nl: '{name} kiest {suit} als troef.', fr: '{name} choisit {suit} comme atout.', de: '{name} wählt {suit} als Trumpf.' },
  saysAlone: { en: '{name} plays {suit} alone.', nl: '{name} speelt {suit} alleen.', fr: '{name} joue {suit} en solo.', de: '{name} spielt {suit} allein.' },

  // The score sheet
  youChose: { en: 'You chose {suit}.', nl: 'Jij koos {suit}.', fr: 'Vous avez choisi {suit}.', de: 'Du hast {suit} gewählt.' },
  theyChose: { en: '{name} chose {suit}.', nl: '{name} koos {suit}.', fr: '{name} a choisi {suit}.', de: '{name} hat {suit} gewählt.' },
  wasAlone: { en: 'Without the partner.', nl: 'Zonder partner.', fr: 'Sans partenaire.', de: 'Ohne Partner.' },
  didMake: { en: 'Won {n} of the 5 tricks. {name}: +{points}.', nl: '{n} van de 5 slagen gewonnen. {name}: +{points}.', fr: '{n} plis gagnés sur 5. {name} : +{points}.', de: '{n} von 5 Stichen gewonnen. {name}: +{points}.' },
  didFail: {
    en: 'Only {n} of the 5 tricks: euchred! {name}: +{points}.',
    nl: 'Maar {n} van de 5 slagen: euchred! {name}: +{points}.',
    fr: 'Seulement {n} plis sur 5 : euchre ! {name} : +{points}.',
    de: 'Nur {n} von 5 Stichen: Euchre! {name}: +{points}.'
  },
  statMade: { en: 'Trumps made', nl: 'Troef gehaald', fr: 'Atout réussi', de: 'Trumpf geschafft' },

  // The rules
  helpGoal: {
    en: 'Everybody gets five cards, from {n} to ace. You and your partner across the table try to win at least three of the five tricks.',
    nl: 'Iedereen krijgt vijf kaarten, van {n} tot aas. Jij en je partner aan de overkant proberen minstens drie van de vijf slagen te winnen.',
    fr: 'Chacun reçoit cinq cartes, du {n} à l’as. Avec votre partenaire en face, gagnez au moins trois des cinq plis.',
    de: 'Alle bekommen fünf Karten, von {n} bis Ass. Du und dein Partner gegenüber versucht, mindestens drei der fünf Stiche zu gewinnen.'
  },
  helpGoalThree: {
    en: 'Everybody gets five cards, from {n} to ace. Whoever chooses trumps must win three of the five tricks. The two others play together against them.',
    nl: 'Iedereen krijgt vijf kaarten, van {n} tot aas. Wie troef kiest, moet drie van de vijf slagen winnen. De twee anderen spelen er samen tegen.',
    fr: 'Chacun reçoit cinq cartes, du {n} à l’as. Celui qui choisit l’atout doit gagner trois des cinq plis. Les deux autres jouent ensemble contre lui.',
    de: 'Alle bekommen fünf Karten, von {n} bis Ass. Wer Trumpf wählt, muss drei der fünf Stiche gewinnen. Die zwei anderen spielen zusammen dagegen.'
  },
  helpJacks: {
    en: 'A trump beats every other suit. The highest trump is the jack of that suit, then the other jack of the same colour, which counts as a trump too. After that come ace, king, queen and so on.',
    nl: 'Een troef wint van elke andere soort. De hoogste troef is de boer van die soort, daarna de andere boer van dezelfde kleur, die ook als troef telt. Dan volgen aas, heer, vrouw enzovoort.',
    fr: 'Un atout bat toutes les autres enseignes. Le plus fort est le valet d’atout, puis l’autre valet de la même couleur, qui compte aussi comme atout. Viennent ensuite l’as, le roi, la dame, etc.',
    de: 'Ein Trumpf schlägt jede andere Farbe. Der höchste Trumpf ist der Bube dieser Farbe, danach der andere Bube derselben Farbe (rot oder schwarz), der auch als Trumpf zählt. Dann folgen Ass, König, Dame und so weiter.'
  },
  helpOrder: {
    en: 'One card is turned up. In turn you say whether you want that suit as trumps. The dealer then takes the card and puts another one away. If everybody passes, you may choose another suit.',
    nl: 'Er ligt één kaart open. Om de beurt zeg je of je die soort als troef wilt. De deler neemt dan de kaart en legt een andere weg. Past iedereen, dan mag je een andere soort kiezen.',
    fr: 'Une carte est retournée. Chacun son tour dit s’il veut cette enseigne comme atout. Le donneur prend alors la carte et en écarte une autre. Si tous passent, on peut choisir une autre enseigne.',
    de: 'Eine Karte liegt offen. Reihum sagt ihr, ob ihr diese Farbe als Trumpf wollt. Der Geber nimmt dann die Karte und legt eine andere ab. Passen alle, darf man eine andere Farbe wählen.'
  },
  helpAllPass: {
    en: 'If everybody passes again, the cards are dealt anew.',
    nl: 'Past iedereen weer, dan worden de kaarten opnieuw gedeeld.',
    fr: 'Si tous passent encore, on redistribue les cartes.',
    de: 'Passen wieder alle, wird neu gegeben.'
  },
  helpStick: { en: 'If everybody passes again, the dealer must choose.', nl: 'Past iedereen weer, dan moet de deler kiezen.', fr: 'Si tous passent encore, le donneur doit choisir.', de: 'Passen wieder alle, muss der Geber wählen.' },
  helpBenny: {
    en: 'The two of spades joins the game, and is always the highest trump. If it is turned up, the dealer gets it, but must choose trumps without looking.',
    nl: 'Schoppen 2 doet mee, en is altijd de hoogste troef. Ligt die open, dan krijgt de deler hem, maar die moet troef kiezen zonder te kijken.',
    fr: 'Le deux de pique entre en jeu : c’est toujours l’atout le plus fort. S’il est retourné, le donneur le reçoit, mais choisit l’atout sans regarder ses cartes.',
    de: 'Die Pik 2 spielt mit und ist immer der höchste Trumpf. Liegt sie offen, bekommt sie der Geber, muss aber Trumpf wählen, ohne zu schauen.'
  },
  helpPartnerAlone: {
    en: 'The partner of the dealer may only choose the turned-up suit when playing alone.',
    nl: 'De partner van de deler mag de open soort alleen kiezen door alleen te spelen.',
    fr: 'Le partenaire du donneur ne peut choisir l’enseigne retournée qu’en jouant seul.',
    de: 'Der Partner des Gebers darf die offene Farbe nur wählen, wenn er allein spielt.'
  },
  helpAlone: {
    en: 'With a very good hand you can play alone. Your partner then sits out.',
    nl: 'Met heel goede kaarten kun je alleen spelen. Je partner doet dan niet mee.',
    fr: 'Avec une très bonne main, vous pouvez jouer seul. Votre partenaire ne joue alors pas.',
    de: 'Mit sehr guten Karten kannst du allein spielen. Dein Partner setzt dann aus.'
  },
  helpPoints: {
    en: 'Whoever chose trumps gets 1 point for three or four tricks, and 2 for all five, or 4 when playing alone. With fewer than three tricks, the other pair gets 2 points.',
    nl: 'Wie troef koos, krijgt 1 punt voor drie of vier slagen, en 2 voor alle vijf, of 4 als je alleen speelt. Bij minder dan drie slagen krijgt het andere paar 2 punten.',
    fr: 'L’équipe qui a choisi l’atout marque 1 point pour trois ou quatre plis, 2 pour les cinq, ou 4 en jouant seul. Avec moins de trois plis, l’autre équipe marque 2 points.',
    de: 'Wer Trumpf gewählt hat, bekommt 1 Punkt für drei oder vier Stiche und 2 für alle fünf, oder 4 beim Alleinspiel. Bei weniger als drei Stichen bekommt das andere Paar 2 Punkte.'
  },
  helpPointsThree: {
    en: 'Whoever chose trumps gets 1 point for three or four tricks, and 3 for all five. With fewer than three tricks, both others get 2 points.',
    nl: 'Wie troef koos, krijgt 1 punt voor drie of vier slagen, en 3 voor alle vijf. Bij minder dan drie slagen krijgen de twee anderen elk 2 punten.',
    fr: 'Celui qui a choisi l’atout marque 1 point pour trois ou quatre plis, et 3 pour les cinq. Avec moins de trois plis, les deux autres marquent 2 points chacun.',
    de: 'Wer Trumpf gewählt hat, bekommt 1 Punkt für drei oder vier Stiche und 3 für alle fünf. Bei weniger als drei Stichen bekommen die beiden anderen je 2 Punkte.'
  }
};
