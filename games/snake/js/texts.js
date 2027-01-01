/*
  1560 Games Snake, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Snake', nl: 'Snake', fr: 'Snake', de: 'Snake' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same stones and apples for everyone', nl: 'Voor iedereen dezelfde stenen en appels', fr: 'Les mêmes pierres et pommes pour tous', de: 'Für alle die gleichen Steine und Äpfel' },
  aboutClassic: { en: 'Eat, grow, and mind the walls', nl: 'Eet, groei en let op de muren', fr: 'Mangez, grandissez, évitez les murs', de: 'Friss, wachse und meide die Wände' },
  open: { en: 'No walls', nl: 'Geen muren', fr: 'Sans murs', de: 'Ohne Wände' },
  aboutOpen: { en: 'Out on one side, back in on the other', nl: 'Aan de ene kant eruit, aan de andere weer erin', fr: 'Sortez d’un côté, rentrez de l’autre', de: 'Auf einer Seite hinaus, auf der anderen herein' },
  stones: { en: 'Stones', nl: 'Stenen', fr: 'Pierres', de: 'Steine' },
  aboutStones: { en: 'Every third apple brings a stone', nl: 'Bij elke derde appel komt er een steen bij', fr: 'Une pierre de plus toutes les trois pommes', de: 'Jeder dritte Apfel bringt einen Stein' },
  turnabout: { en: 'Turnabout', nl: 'Omkeren', fr: 'Demi-tour', de: 'Kehrtwende' },
  aboutTurnabout: { en: 'After every apple the tail becomes the head', nl: 'Na elke appel wordt de staart de kop', fr: 'Après chaque pomme, la queue devient la tête', de: 'Nach jedem Apfel wird der Schwanz zum Kopf' },
  calm: { en: 'No hurry', nl: 'Geen haast', fr: 'Sans hâte', de: 'Ohne Eile' },
  aboutCalm: { en: 'One swipe is one step, so take your time', nl: 'Eén veeg is één stap, dus denk rustig na', fr: 'Un geste, un pas : prenez votre temps', de: 'Ein Wisch, ein Schritt: Lass dir Zeit' },

  aboutEasy: { en: 'Small board, slow snake', nl: 'Klein bord, trage slang', fr: 'Petite grille, serpent lent', de: 'Kleines Feld, langsame Schlange' },
  aboutMedium: { en: 'Larger board, faster snake', nl: 'Groter bord, snellere slang', fr: 'Grille plus grande, serpent plus rapide', de: 'Größeres Feld, schnellere Schlange' },
  aboutHard: { en: 'Large board, fast snake', nl: 'Groot bord, snelle slang', fr: 'Grande grille, serpent rapide', de: 'Großes Feld, schnelle Schlange' },
  aboutSmall: { en: 'Small board, 11 by 14', nl: 'Klein bord, 11 bij 14', fr: 'Petite grille, 11 sur 14', de: 'Kleines Feld, 11 mal 14' },
  aboutMiddle: { en: 'Larger board, 13 by 17', nl: 'Groter bord, 13 bij 17', fr: 'Grille moyenne, 13 sur 17', de: 'Größeres Feld, 13 mal 17' },
  aboutLarge: { en: 'Large board, 15 by 20', nl: 'Groot bord, 15 bij 20', fr: 'Grande grille, 15 sur 20', de: 'Großes Feld, 15 mal 20' },

  // How to play
  ruleSwipe: {
    en: 'Swipe to turn the snake, anywhere on the screen. You can keep your finger down. Arrow keys work too.',
    nl: 'Veeg om de slang te laten draaien, waar je maar wilt op het scherm. Je mag je vinger laten staan. Pijltjestoetsen werken ook.',
    fr: 'Balayez n’importe où sur l’écran pour faire tourner le serpent. Vous pouvez garder le doigt posé. Les touches fléchées marchent aussi.',
    de: 'Wische irgendwo auf dem Bildschirm, um die Schlange zu lenken. Dein Finger darf liegen bleiben. Pfeiltasten gehen auch.'
  },
  ruleApple: {
    en: 'An apple is one point and makes the snake two squares longer. The snake also gets a little faster.',
    nl: 'Een appel is één punt en maakt de slang twee vakjes langer. De slang wordt ook een beetje sneller.',
    fr: 'Une pomme vaut un point et allonge le serpent de deux cases. Le serpent accélère aussi un peu.',
    de: 'Ein Apfel ist ein Punkt und macht die Schlange zwei Felder länger. Sie wird auch ein bisschen schneller.'
  },
  ruleBerry: {
    en: 'After every fifth apple a golden berry appears for a short while. It is worth three points and does not make you longer.',
    nl: 'Na elke vijfde appel verschijnt er even een gouden bes. Die is drie punten waard en maakt je niet langer.',
    fr: 'Toutes les cinq pommes, une baie dorée apparaît un court moment. Elle vaut trois points et ne vous allonge pas.',
    de: 'Nach jedem fünften Apfel erscheint kurz eine goldene Beere. Sie bringt drei Punkte und macht dich nicht länger.'
  },
  ruleCrash: {
    en: 'Do not bump into the walls, a stone or yourself. At the last moment you still have a blink of time to turn.',
    nl: 'Bots niet tegen de muren, een steen of jezelf. Op het laatste moment heb je nog heel even om te draaien.',
    fr: 'Ne heurtez ni les murs, ni une pierre, ni vous-même. Au dernier moment, il vous reste un bref instant pour tourner.',
    de: 'Stoß nicht gegen die Wände, einen Stein oder dich selbst. Im letzten Moment bleibt dir noch ein Augenblick zum Lenken.'
  },
  ruleOpen: {
    en: 'There are no walls here. The snake leaves on one side and comes back on the other.',
    nl: 'Hier zijn geen muren. De slang gaat er aan de ene kant uit en komt er aan de andere weer in.',
    fr: 'Ici, pas de murs. Le serpent sort d’un côté et revient de l’autre.',
    de: 'Hier gibt es keine Wände. Die Schlange verschwindet auf einer Seite und kommt auf der anderen zurück.'
  },
  ruleStones: {
    en: 'A new stone falls after every third apple. There is always a way around it.',
    nl: 'Na elke derde appel valt er een nieuwe steen. Je kunt er altijd omheen.',
    fr: 'Une nouvelle pierre tombe toutes les trois pommes. On peut toujours la contourner.',
    de: 'Nach jedem dritten Apfel fällt ein neuer Stein. Man kommt immer um ihn herum.'
  },
  ruleTurnabout: {
    en: 'After every apple the snake goes back the other way: the tail becomes the head. So watch your tail before you eat.',
    nl: 'Na elke appel gaat de slang de andere kant op: de staart wordt de kop. Kijk dus naar je staart voor je eet.',
    fr: 'Après chaque pomme, le serpent repart dans l’autre sens : la queue devient la tête. Repérez donc le bout du serpent avant de manger.',
    de: 'Nach jedem Apfel geht es andersherum weiter: Der Schwanz wird zum Kopf. Achte also darauf, wo das Ende der Schlange liegt, bevor du frisst.'
  },
  ruleCalm: {
    en: 'The snake only moves when you swipe, and bumping does no harm. The game ends when you cannot move any more.',
    nl: 'De slang beweegt alleen als je veegt, en botsen kan geen kwaad. Het spel stopt als je nergens meer heen kunt.',
    fr: 'Le serpent n’avance que quand vous balayez, et se cogner ne fait rien. La partie se termine quand vous êtes bloqué.',
    de: 'Die Schlange bewegt sich nur, wenn du wischst, und Anstoßen schadet nicht. Das Spiel endet, wenn du nicht mehr weiterkommst.'
  },
  ruleDaily: {
    en: 'Everyone gets the same stones and apples today. You can play as often as you like.',
    nl: 'Vandaag krijgt iedereen dezelfde stenen en appels. Je mag zo vaak spelen als je wilt.',
    fr: 'Aujourd’hui, tout le monde a les mêmes pierres et les mêmes pommes. Vous pouvez jouer autant que vous voulez.',
    de: 'Heute bekommen alle die gleichen Steine und Äpfel. Du kannst so oft spielen, wie du willst.'
  },

  // The pop-up at the end
  over_wall: { en: 'Into the wall', nl: 'Tegen de muur', fr: 'Dans le mur', de: 'Gegen die Wand' },
  over_stone: { en: 'Into a stone', nl: 'Tegen een steen', fr: 'Contre une pierre', de: 'Gegen einen Stein' },
  over_self: { en: 'You bit yourself', nl: 'Je beet jezelf', fr: 'Vous vous êtes mordu', de: 'Du hast dich gebissen' },
  over_stuck: { en: 'No way out', nl: 'Je zit vast', fr: 'Plus d’issue', de: 'Kein Ausweg' },
  over_full: { en: 'The whole board is snake!', nl: 'Het hele bord is slang!', fr: 'Le serpent remplit la grille !', de: 'Das ganze Feld ist Schlange!' },

  // The statistics page
  statApples: { en: 'Apples', nl: 'Appels', fr: 'Pommes', de: 'Äpfel' },
  statLongest: { en: 'Longest snake', nl: 'Langste slang', fr: 'Serpent le plus long', de: 'Längste Schlange' }
};
