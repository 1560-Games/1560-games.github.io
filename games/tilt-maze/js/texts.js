/*
  1560 Games Tilting maze, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Tilting maze', nl: 'Knikkerdoolhof', fr: 'Labyrinthe à bille', de: 'Murmellabyrinth' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same maze for everyone', nl: 'Voor iedereen hetzelfde doolhof', fr: 'Le même labyrinthe pour tous', de: 'Für alle das gleiche Labyrinth' },
  aboutClassic: { en: 'Roll to the flag, past the holes', nl: 'Rol naar de vlag, langs de gaten', fr: 'Roulez jusqu’au drapeau, évitez les trous', de: 'Rolle zur Fahne, vorbei an den Löchern' },
  trip: { en: 'Journey', nl: 'Op reis', fr: 'Voyage', de: 'Reise' },
  aboutTrip: { en: 'Maze after maze with three marbles', nl: 'Doolhof na doolhof met drie knikkers', fr: 'De labyrinthe en labyrinthe, avec trois billes', de: 'Labyrinth um Labyrinth mit drei Murmeln' },
  open: { en: 'No holes', nl: 'Zonder gaten', fr: 'Sans trous', de: 'Ohne Löcher' },
  aboutOpen: { en: 'Just find the way, as fast as you can', nl: 'Vind gewoon de weg, zo snel je kunt', fr: 'Trouvez le chemin, le plus vite possible', de: 'Finde einfach den Weg, so schnell du kannst' },
  stars: { en: 'Stars', nl: 'Sterren', fr: 'Étoiles', de: 'Sterne' },
  aboutStars: { en: 'Pick up all stars, then go to the flag', nl: 'Pak alle sterren en ga dan naar de vlag', fr: 'Ramassez toutes les étoiles, puis allez au drapeau', de: 'Sammle alle Sterne, dann ab zur Fahne' },
  twins: { en: 'Two marbles', nl: 'Twee knikkers', fr: 'Deux billes', de: 'Zwei Murmeln' },
  aboutTwins: { en: 'They roll together, both have to arrive', nl: 'Ze rollen samen en moeten er allebei geraken', fr: 'Elles roulent ensemble, les deux doivent arriver', de: 'Sie rollen zusammen, beide müssen ankommen' },
  night: { en: 'Dark', nl: 'Donker', fr: 'Nuit noire', de: 'Dunkel' },
  aboutNight: { en: 'You only see what is near the marble', nl: 'Je ziet alleen wat dicht bij de knikker is', fr: 'Vous ne voyez qu’autour de la bille', de: 'Du siehst nur, was nahe bei der Murmel ist' },

  aboutEasy: { en: 'Small, few holes', nl: 'Klein, weinig gaten', fr: 'Petit, peu de trous', de: 'Klein, wenige Löcher' },
  aboutMedium: { en: 'Bigger, with more holes', nl: 'Groter, met meer gaten', fr: 'Plus grand, avec plus de trous', de: 'Größer, mit mehr Löchern' },
  aboutHard: { en: 'Big, with a lot of holes', nl: 'Groot, met veel gaten', fr: 'Grand, avec beaucoup de trous', de: 'Groß, mit vielen Löchern' },
  aboutExpert: { en: 'Very big, holes almost everywhere', nl: 'Heel groot, bijna overal gaten', fr: 'Très grand, des trous presque partout', de: 'Sehr groß, fast überall Löcher' },
  aboutSmall: { en: 'A small maze', nl: 'Een klein doolhof', fr: 'Un petit labyrinthe', de: 'Ein kleines Labyrinth' },
  aboutBig: { en: 'A big maze', nl: 'Een groot doolhof', fr: 'Un grand labyrinthe', de: 'Ein großes Labyrinth' },
  aboutHuge: { en: 'A huge maze', nl: 'Een reusachtig doolhof', fr: 'Un immense labyrinthe', de: 'Ein riesiges Labyrinth' },
  aboutFewHoles: { en: 'Few holes', nl: 'Weinig gaten', fr: 'Peu de trous', de: 'Wenige Löcher' },
  aboutSomeHoles: { en: 'More holes', nl: 'Meer gaten', fr: 'Plus de trous', de: 'Mehr Löcher' },
  aboutManyHoles: { en: 'A lot of holes', nl: 'Veel gaten', fr: 'Beaucoup de trous', de: 'Viele Löcher' },

  // While playing
  tapThenTilt: { en: 'Tap, then tilt your phone', nl: 'Tik en kantel dan je telefoon', fr: 'Touchez, puis inclinez le téléphone', de: 'Tippe und kippe dann dein Handy' },
  dragToTilt: { en: 'Drag to tilt the board', nl: 'Sleep om het bord te kantelen', fr: 'Glissez pour incliner le plateau', de: 'Ziehe, um das Brett zu kippen' },
  maze: { en: 'Maze {n}', nl: 'Doolhof {n}', fr: 'Labyrinthe {n}', de: 'Labyrinth {n}' },
  falls: { en: ['{n} fall', '{n} falls'], nl: ['{n} keer gevallen', '{n} keer gevallen'], fr: ['{n} chute', '{n} chutes'], de: ['{n} Sturz', '{n} Stürze'] },

  // Options
  useTilt: { en: 'Tilt with your phone', nl: 'Kantelen met je telefoon', fr: 'Incliner avec le téléphone', de: 'Mit dem Handy kippen' },
  useTiltInfo: { en: 'If your device can feel that. Dragging always works too.', nl: 'Als je toestel dat kan voelen. Slepen werkt ook altijd.', fr: 'Si votre appareil le permet. Glisser marche toujours.', de: 'Wenn dein Gerät das spürt. Ziehen geht immer.' },

  // How to play
  ruleTilt: {
    en: 'Tilt your phone, and the marble rolls. How you hold it when you tap to start counts as flat, so you can also play on the couch. To set it again, tap pause and tap the board.',
    nl: 'Kantel je telefoon en de knikker rolt. Hoe je hem vasthoudt als je tikt om te beginnen, telt als vlak, dus je kunt ook in de zetel spelen. Opnieuw instellen? Tik op pauze en dan op het bord.',
    fr: 'Inclinez votre téléphone et la bille roule. La façon dont vous le tenez en touchant pour commencer compte comme à plat, vous pouvez donc jouer dans le canapé. Pour la régler à nouveau, touchez pause puis le plateau.',
    de: 'Kippe dein Handy, und die Murmel rollt. Wie du es beim Antippen zum Start hältst, gilt als flach, du kannst also auch auf dem Sofa spielen. Zum Neueinstellen tippe auf Pause und dann auf das Brett.'
  },
  ruleDrag: {
    en: 'You can also drag with your finger: the further you drag, the more the board tilts. Arrow keys work too.',
    nl: 'Je kunt ook slepen met je vinger: hoe verder je sleept, hoe schuiner het bord. Pijltjestoetsen werken ook.',
    fr: 'Vous pouvez aussi glisser avec le doigt : plus vous glissez loin, plus le plateau s’incline. Les touches fléchées marchent aussi.',
    de: 'Du kannst auch mit dem Finger ziehen: Je weiter du ziehst, desto schräger das Brett. Pfeiltasten gehen auch.'
  },
  ruleHoles: {
    en: 'A marble that falls into a hole starts again at the last mint ring you reached. There is always a way past the holes: roll along the other wall.',
    nl: 'Een knikker die in een gat valt, begint opnieuw bij de laatste muntgroene ring die je hebt bereikt. Er is altijd een weg langs de gaten: rol langs de andere muur.',
    fr: 'Une bille tombée dans un trou repart du dernier anneau vert atteint. On peut toujours passer à côté des trous : roulez le long de l’autre mur.',
    de: 'Eine Murmel, die in ein Loch fällt, beginnt wieder beim letzten mintgrünen Ring, den du erreicht hast. Es gibt immer einen Weg vorbei: Rolle an der anderen Wand entlang.'
  },
  ruleTime: { en: 'The fastest time counts.', nl: 'De snelste tijd telt.', fr: 'C’est le temps le plus court qui compte.', de: 'Die schnellste Zeit zählt.' },
  ruleTrip: {
    en: 'Every maze is bigger than the one before. The game ends when your three marbles are gone.',
    nl: 'Elk doolhof is groter dan het vorige. Het spel stopt als je drie knikkers op zijn.',
    fr: 'Chaque labyrinthe est plus grand que le précédent. La partie se termine quand vos trois billes sont perdues.',
    de: 'Jedes Labyrinth ist größer als das vorige. Das Spiel endet, wenn deine drei Murmeln weg sind.'
  },
  ruleStars: { en: 'The flag stays grey until you have all stars.', nl: 'De vlag blijft grijs tot je alle sterren hebt.', fr: 'Le drapeau reste gris tant qu’il manque une étoile.', de: 'Die Fahne bleibt grau, bis du alle Sterne hast.' },
  ruleTwins: { en: 'A marble that has reached the flag stays there.', nl: 'Een knikker die bij de vlag is, blijft daar.', fr: 'Une bille arrivée au drapeau y reste.', de: 'Eine Murmel, die bei der Fahne ist, bleibt dort.' },

  // The pop-up at the end
  arrived: { en: 'You made it!', nl: 'Gehaald!', fr: 'Arrivé !', de: 'Geschafft!' },
  noMarbles: { en: 'No marbles left', nl: 'Geen knikkers meer', fr: 'Plus de billes', de: 'Keine Murmeln mehr' },
  mazes: { en: ['{n} maze', '{n} mazes'], nl: ['{n} doolhof', '{n} doolhoven'], fr: ['{n} labyrinthe', '{n} labyrinthes'], de: ['{n} Labyrinth', '{n} Labyrinthe'] },
  noFalls: { en: 'Without falling once!', nl: 'Zonder één keer te vallen!', fr: 'Sans une seule chute !', de: 'Ohne einen einzigen Sturz!' },
  isBestToday: { en: 'This is your best time today.', nl: 'Dit is je beste tijd van vandaag.', fr: 'C’est votre meilleur temps du jour.', de: 'Das ist heute deine Bestzeit.' },
  yourBestToday: { en: 'Your best is {n} today.', nl: 'Je beste tijd van vandaag is {n}.', fr: 'Votre meilleur temps du jour est {n}.', de: 'Deine Bestzeit heute ist {n}.' },
  isBestLevel: { en: 'This is your best on {level}.', nl: 'Dit is je beste op niveau {level}.', fr: 'C’est votre record au niveau {level}.', de: 'Das ist dein Rekord auf Stufe {level}.' },
  yourBestLevel: { en: 'Your best is {n} on {level}.', nl: 'Je beste op niveau {level} is {n}.', fr: 'Votre record au niveau {level} est {n}.', de: 'Dein Rekord auf Stufe {level} ist {n}.' },

  // The statistics page
  statMazes: { en: 'Mazes', nl: 'Doolhoven', fr: 'Labyrinthes', de: 'Labyrinthe' },
  statNoFalls: { en: 'Without falling', nl: 'Zonder vallen', fr: 'Sans chute', de: 'Ohne Sturz' }
};
