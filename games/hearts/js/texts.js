/*
  1560 Games Hearts, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: the words that only Hearts uses, in four languages. The words of all trick-taking games are in
  tricks-texts.js, those of all games with other players in card-table-texts.js, the names of the cards in
  card-texts.js, and words such as Undo in language.js. {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Hearts', nl: 'Hartenjagen', fr: 'Dame de pique', de: 'Hearts' },
  classicAbout: { en: 'Avoid hearts and the queen of spades', nl: 'Ontwijk harten en schoppenvrouw', fr: 'Évitez les cœurs et la dame de pique', de: 'Meide Herz und die Pik-Dame' },

  // The variants. A name has the same key as in VARIANTS in rules.js.
  jack: { en: 'Jack of diamonds', nl: 'Ruitenboer', fr: 'Valet de carreau', de: 'Karo-Bube' },
  jackAbout: { en: 'Whoever wins the jack of diamonds loses 10 points', nl: 'Wie ruitenboer wint, krijgt 10 punten minder', fr: 'Le valet de carreau enlève 10 points', de: 'Der Karo-Bube bringt 10 Punkte weniger' },
  spot: { en: 'Spot Hearts', nl: 'Dure harten', fr: 'Cœurs chers', de: 'Teure Herzen' },
  spotAbout: {
    en: 'High hearts cost more: the ace 14, the two 2',
    nl: 'Hoge harten kosten meer: de aas 14, de twee 2',
    fr: 'Les gros cœurs coûtent plus : 14 pour l’as, 2 pour le deux',
    de: 'Hohe Herzen kosten mehr: das Ass 14, die Zwei 2'
  },
  three: { en: 'Three players', nl: 'Drie spelers', fr: 'Trois joueurs', de: 'Drei Spieler' },
  threeAbout: { en: 'Everybody gets 17 cards', nl: 'Iedereen krijgt 17 kaarten', fr: 'Chacun reçoit 17 cartes', de: 'Alle bekommen 17 Karten' },
  maria: { en: 'Black Maria', nl: 'Black Maria', fr: 'Black Maria', de: 'Black Maria' },
  mariaAbout: { en: 'Three players, and three costly spades', nl: 'Drie spelers, en drie dure schoppen', fr: 'Trois joueurs et trois piques coûteux', de: 'Drei Spieler und drei teure Pikkarten' },

  // On the table
  thisRound: { en: 'This round: {n}', nl: 'Deze ronde: {n}', fr: 'Cette manche : {n}', de: 'Diese Runde: {n}' },
  roundPoints: { en: 'round: {n}', nl: 'ronde: {n}', fr: 'manche : {n}', de: 'Runde: {n}' },
  choosePass: { en: 'Choose three cards for {name}.', nl: 'Kies drie kaarten voor {name}.', fr: 'Choisissez trois cartes pour {name}.', de: 'Wähle drei Karten für {name}.' },
  passTo: { en: 'Pass to {name} ({n}/3)', nl: 'Geef aan {name} ({n}/3)', fr: 'Passer à {name} ({n}/3)', de: 'An {name} geben ({n}/3)' },
  twoStarts: { en: 'The two of clubs starts.', nl: 'Klaveren 2 begint.', fr: 'Le deux de trèfle commence.', de: 'Die Kreuz 2 beginnt.' },
  notBroken: {
    en: 'You can start with hearts once a heart has been played.',
    nl: 'Je mag pas met harten beginnen als er al harten gespeeld is.',
    fr: 'On peut entamer à cœur dès qu’un cœur a été joué.',
    de: 'Mit Herz darfst du erst beginnen, wenn schon Herz gespielt wurde.'
  },
  noPointsYet: { en: 'No points in the first trick.', nl: 'Geen punten in de eerste slag.', fr: 'Pas de points au premier pli.', de: 'Keine Punkte im ersten Stich.' },
  youMoon: {
    en: 'You shot the moon! All {n} points go to the others.',
    nl: 'Je hebt alles gepakt! De anderen krijgen elk {n} punten.',
    fr: 'Vous avez tout pris ! Les autres reçoivent {n} points chacun.',
    de: 'Du hast alles geholt! Die anderen bekommen je {n} Punkte.'
  },
  theyMoon: {
    en: '{name} shot the moon. Everybody else gets {n} points.',
    nl: '{name} heeft alles gepakt. Alle anderen krijgen {n} punten.',
    fr: '{name} a tout pris. Tous les autres reçoivent {n} points.',
    de: '{name} hat alles geholt. Alle anderen bekommen {n} Punkte.'
  },
  statMoons: { en: 'Took it all', nl: 'Alles gepakt', fr: 'Tout pris', de: 'Alles geholt' },

  // The rules
  helpGoal: {
    en: 'Win as few points as you can. The game is over when somebody reaches the limit, and then the lowest score wins.',
    nl: 'Pak zo weinig mogelijk punten. Het spel is afgelopen als iemand de grens haalt, en dan wint de laagste stand.',
    fr: 'Prenez le moins de points possible. La partie s’arrête quand un joueur atteint la limite : le plus petit score gagne.',
    de: 'Hol so wenige Punkte wie möglich. Das Spiel endet, wenn jemand die Grenze erreicht, und dann gewinnt der niedrigste Stand.'
  },
  helpPoints: {
    en: 'Every heart in your tricks costs 1 point, the queen of spades {n}.',
    nl: 'Elke harten in je slagen kost 1 punt, schoppenvrouw {n}.',
    fr: 'Chaque cœur dans vos plis coûte 1 point, la dame de pique {n}.',
    de: 'Jedes Herz in deinen Stichen kostet 1 Punkt, die Pik-Dame {n}.'
  },
  helpSpot: {
    en: 'A heart costs as many points as its number: the jack 11, the queen 12, the king 13, the ace 14. The queen of spades costs {n}.',
    nl: 'Een harten kost zoveel punten als het getal: de boer 11, de vrouw 12, de heer 13, de aas 14. Schoppenvrouw kost {n}.',
    fr: 'Un cœur coûte autant de points que son chiffre : le valet 11, la dame 12, le roi 13, l’as 14. La dame de pique coûte {n}.',
    de: 'Ein Herz kostet so viele Punkte wie seine Zahl: der Bube 11, die Dame 12, der König 13, das Ass 14. Die Pik-Dame kostet {n}.'
  },
  helpMaria: {
    en: 'Every heart in your tricks costs 1 point, the queen of spades 13, the king of spades 10 and the ace of spades 7. There are no limits on the first card of a trick.',
    nl: 'Elke harten in je slagen kost 1 punt, schoppenvrouw 13, schoppenheer 10 en schoppenaas 7. Je mag een slag met elke kaart beginnen.',
    fr: 'Chaque cœur dans vos plis coûte 1 point, la dame de pique 13, le roi de pique 10 et l’as de pique 7. On peut entamer avec n’importe quelle carte.',
    de: 'Jedes Herz in deinen Stichen kostet 1 Punkt, die Pik-Dame 13, der Pik-König 10 und das Pik-Ass 7. Du darfst einen Stich mit jeder Karte beginnen.'
  },
  helpJack: {
    en: 'Whoever wins the jack of diamonds gets 10 points off.',
    nl: 'Wie ruitenboer wint, krijgt 10 punten minder.',
    fr: 'Celui qui gagne le valet de carreau retire 10 points.',
    de: 'Wer den Karo-Buben gewinnt, bekommt 10 Punkte abgezogen.'
  },
  helpPass: {
    en: 'Before each round you pass three cards: to the left, then to the right, then across. In every fourth round you keep your cards.',
    nl: 'Voor elke ronde geef je drie kaarten door: naar links, dan naar rechts, dan naar de overkant. In elke vierde ronde houd je je kaarten.',
    fr: 'Avant chaque manche, vous passez trois cartes : à gauche, puis à droite, puis en face. À la quatrième manche, vous gardez vos cartes.',
    de: 'Vor jeder Runde gibst du drei Karten weiter: nach links, dann nach rechts, dann nach gegenüber. In jeder vierten Runde behältst du deine Karten.'
  },
  helpPassThree: {
    en: 'Before each round you pass three cards: to the left, then to the right. In every third round you keep your cards.',
    nl: 'Voor elke ronde geef je drie kaarten door: naar links, dan naar rechts. In elke derde ronde houd je je kaarten.',
    fr: 'Avant chaque manche, vous passez trois cartes : à gauche, puis à droite. À la troisième manche, vous gardez vos cartes.',
    de: 'Vor jeder Runde gibst du drei Karten weiter: nach links, dann nach rechts. In jeder dritten Runde behältst du deine Karten.'
  },
  helpPassRight: {
    en: 'Before each round you pass three cards to the right.',
    nl: 'Voor elke ronde geef je drie kaarten door naar rechts.',
    fr: 'Avant chaque manche, vous passez trois cartes à droite.',
    de: 'Vor jeder Runde gibst du drei Karten nach rechts weiter.'
  },
  helpStrict: {
    en: 'The two of clubs starts. In the first trick you may not play points. You may only start a trick with hearts once a heart has been played.',
    nl: 'Klaveren 2 begint. In de eerste slag mag je geen punten spelen. Je mag pas met harten beginnen als er al harten gespeeld is.',
    fr: 'Le deux de trèfle commence. Pas de points au premier pli. On ne peut entamer à cœur que si un cœur a déjà été joué.',
    de: 'Die Kreuz 2 beginnt. Im ersten Stich darfst du keine Punkte spielen. Mit Herz darfst du erst beginnen, wenn schon Herz gespielt wurde.'
  },
  helpMoon: {
    en: 'Shooting the moon: if you win all cards with points, you get none and everybody else gets {n}.',
    nl: 'Alles pakken: als je alle kaarten met punten wint, krijg jij er geen en alle anderen {n}.',
    fr: 'Tout prendre : si vous gagnez toutes les cartes à points, vous n’en recevez aucun et chaque autre joueur en reçoit {n}.',
    de: 'Alles holen: Wenn du alle Karten mit Punkten gewinnst, bekommst du keine und alle anderen je {n}.'
  }
};
