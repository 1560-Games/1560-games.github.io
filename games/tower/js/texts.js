/*
  1560 Games Stacking tower, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Stacking tower', nl: 'Stapeltoren', fr: 'Tour à empiler', de: 'Stapelturm' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same blocks for everyone', nl: 'Voor iedereen dezelfde blokken', fr: 'Les mêmes blocs pour tous', de: 'Für alle die gleichen Blöcke' },
  aboutClassic: { en: 'Drop the blocks, build a high tower', nl: 'Laat de blokken vallen, bouw een hoge toren', fr: 'Lâchez les blocs, bâtissez une haute tour', de: 'Lass die Blöcke fallen, baue einen hohen Turm' },
  build: { en: 'Builder', nl: 'Zelf bouwen', fr: 'À la main', de: 'Selbst bauen' },
  aboutBuild: { en: 'Turn and place all kinds of shapes', nl: 'Draai en plaats allerlei vormen', fr: 'Tournez et posez toutes sortes de formes', de: 'Drehe und setze allerlei Formen' },
  friend: { en: 'With a friend', nl: 'Met een vriend', fr: 'Avec un ami', de: 'Mit einem Freund' },
  aboutFriend: { en: 'In turns on one tower. Who makes it fall?', nl: 'Om de beurt op één toren. Wie laat hem vallen?', fr: 'Chacun son tour, une seule tour. Qui la fera tomber ?', de: 'Abwechselnd auf einem Turm. Wer bringt ihn zu Fall?' },
  normal: { en: 'Normal blocks', nl: 'Gewone blokken', fr: 'Blocs normaux', de: 'Normale Blöcke' },
  aboutNormal: { en: 'All blocks are equally high', nl: 'Alle blokken zijn even hoog', fr: 'Tous les blocs ont la même hauteur', de: 'Alle Blöcke sind gleich hoch' },
  shapes: { en: 'Shapes', nl: 'Vormen', fr: 'Formes', de: 'Formen' },
  aboutShapes: { en: 'Planks, pillars, roofs and barrels', nl: 'Planken, pilaren, daken en tonnen', fr: 'Planches, piliers, toits et tonneaux', de: 'Bretter, Säulen, Dächer und Fässer' },
  windy: { en: 'Wind', nl: 'Wind', fr: 'Vent', de: 'Wind' },
  aboutWindy: { en: 'Gusts push against the tower', nl: 'Windstoten duwen tegen de toren', fr: 'Des rafales poussent la tour', de: 'Böen drücken gegen den Turm' },
  rocking: { en: 'Rocking base', nl: 'Wiebelvoet', fr: 'Socle à bascule', de: 'Wackelfuß' },
  aboutRocking: { en: 'Keep left and right in balance', nl: 'Hou links en rechts in evenwicht', fr: 'Gardez la gauche et la droite en équilibre', de: 'Halte links und rechts im Gleichgewicht' },
  moon: { en: 'On the moon', nl: 'Op de maan', fr: 'Sur la lune', de: 'Auf dem Mond' },
  aboutMoon: { en: 'Blocks fall slowly and drift along', nl: 'Blokken vallen traag en drijven mee', fr: 'Les blocs tombent lentement et dérivent', de: 'Blöcke fallen langsam und treiben mit' },

  aboutEasy: { en: 'Wide blocks, slow crane, a line to aim', nl: 'Brede blokken, trage kraan, met een richtlijn', fr: 'Blocs larges, grue lente, ligne de visée', de: 'Breite Blöcke, langsamer Kran, mit Ziellinie' },
  aboutMedium: { en: 'Normal blocks, normal crane', nl: 'Gewone blokken, gewone kraan', fr: 'Blocs normaux, grue normale', de: 'Normale Blöcke, normaler Kran' },
  aboutHard: { en: 'Narrow blocks, fast crane', nl: 'Smalle blokken, snelle kraan', fr: 'Blocs étroits, grue rapide', de: 'Schmale Blöcke, schneller Kran' },
  aboutFiveLives: { en: 'You may lose four blocks', nl: 'Je mag vier blokken verliezen', fr: 'Vous pouvez perdre quatre blocs', de: 'Du darfst vier Blöcke verlieren' },
  aboutThreeLives: { en: 'You may lose two blocks', nl: 'Je mag twee blokken verliezen', fr: 'Vous pouvez perdre deux blocs', de: 'Du darfst zwei Blöcke verlieren' },
  aboutOneLife: { en: 'Not one block may fall', nl: 'Er mag geen enkel blok vallen', fr: 'Aucun bloc ne peut tomber', de: 'Kein einziger Block darf fallen' },

  // While playing
  tapToDrop: { en: 'Tap to drop a block', nl: 'Tik om een blok te laten vallen', fr: 'Touchez pour lâcher un bloc', de: 'Tippe, um einen Block fallen zu lassen' },
  dragAndDrop: { en: 'Drag and let go, tap to turn', nl: 'Sleep en laat los, tik om te draaien', fr: 'Glissez et lâchez, touchez pour tourner', de: 'Ziehen und loslassen, tippen zum Drehen' },
  exact: { en: 'Exact!', nl: 'Precies!', fr: 'Pile !', de: 'Genau!' },
  player: { en: 'Player {n}', nl: 'Speler {n}', fr: 'Joueur {n}', de: 'Spieler {n}' },
  point: { en: 'Point for player {n}', nl: 'Punt voor speler {n}', fr: 'Point : joueur {n}', de: 'Punkt: Spieler {n}' },
  blocks: { en: ['{n} block', '{n} blocks'], nl: ['{n} blok', '{n} blokken'], fr: ['{n} bloc', '{n} blocs'], de: ['{n} Block', '{n} Blöcke'] },
  height: { en: '{n} cm', nl: '{n} cm', fr: '{n} cm', de: '{n} cm' },

  // How to play
  ruleDrop: {
    en: 'A block swings on the crane. Tap to drop it on the tower. On a computer, press the down arrow.',
    nl: 'Aan de kraan zwaait een blok. Tik om het op de toren te laten vallen. Druk op een computer op het pijltje omlaag.',
    fr: 'Un bloc se balance à la grue. Touchez pour le lâcher sur la tour. Sur ordinateur, appuyez sur la flèche du bas.',
    de: 'Am Kran schwingt ein Block. Tippe, um ihn auf den Turm fallen zu lassen. Am Computer drückst du die Pfeiltaste nach unten.'
  },
  ruleBuild: {
    en: 'Tap to turn the shape. Drag it to its place and let go. The height of the tower counts. On a computer, use the arrow keys.',
    nl: 'Tik om de vorm te draaien. Sleep hem naar zijn plaats en laat los. De hoogte van de toren telt. Gebruik op een computer de pijltjes.',
    fr: 'Touchez pour tourner la forme. Faites-la glisser à sa place et lâchez. C’est la hauteur de la tour qui compte. Sur ordinateur, utilisez les flèches.',
    de: 'Tippe, um die Form zu drehen. Zieh sie an ihren Platz und lass los. Die Höhe des Turms zählt. Am Computer nimmst du die Pfeiltasten.'
  },
  ruleExact: {
    en: 'Three blocks exactly on top of each other in a row give you a heart back.',
    nl: 'Drie blokken na elkaar precies op elkaar geven je een hartje terug.',
    fr: 'Trois blocs de suite posés pile l’un sur l’autre vous rendent un cœur.',
    de: 'Drei Blöcke hintereinander genau aufeinander geben dir ein Herz zurück.'
  },
  ruleLives: {
    en: 'Every block that falls off costs a heart. Without hearts the game is over.',
    nl: 'Elk blok dat eraf valt, kost een hartje. Zonder hartjes stopt het spel.',
    fr: 'Chaque bloc qui tombe coûte un cœur. Sans cœur, la partie est finie.',
    de: 'Jeder Block, der herunterfällt, kostet ein Herz. Ohne Herzen ist das Spiel vorbei.'
  },
  ruleFaster: {
    en: 'The higher the tower, the faster the crane and the narrower the blocks.',
    nl: 'Hoe hoger de toren, hoe sneller de kraan en hoe smaller de blokken.',
    fr: 'Plus la tour est haute, plus la grue est rapide et les blocs étroits.',
    de: 'Je höher der Turm, desto schneller der Kran und desto schmaler die Blöcke.'
  },
  ruleFriend: {
    en: 'Drop a block in turns. If a block falls off, the other player gets the point, even if it falls a bit later. First to three rounds wins.',
    nl: 'Laat om de beurt een blok vallen. Valt er een blok af, dan krijgt de ander het punt, ook als het even later valt. Wie eerst drie rondes heeft, wint.',
    fr: 'Lâchez un bloc chacun votre tour. Si un bloc tombe, l’autre joueur marque le point, même s’il tombe un peu plus tard. Le premier à trois manches gagne.',
    de: 'Lasst abwechselnd einen Block fallen. Fällt einer herunter, bekommt der andere den Punkt, auch wenn er etwas später fällt. Wer zuerst drei Runden hat, gewinnt.'
  },

  // The pop-up at the end
  towerDone: { en: 'What a tower!', nl: 'Wat een toren!', fr: 'Quelle tour !', de: 'Was für ein Turm!' },
  playerWins: { en: 'Player {n} wins!', nl: 'Speler {n} wint!', fr: 'Le joueur {n} gagne !', de: 'Spieler {n} gewinnt!' },
  threeRounds: { en: 'First to three rounds', nl: 'Wie eerst drie rondes heeft', fr: 'Premier à trois manches', de: 'Wer zuerst drei Runden hat' },

  // The statistics page
  statBlocks: { en: 'Blocks', nl: 'Blokken', fr: 'Blocs', de: 'Blöcke' },
  statHighest: { en: 'Highest tower', nl: 'Hoogste toren', fr: 'Plus haute tour', de: 'Höchster Turm' }
};
