/*
  1560 Games Space Gravel, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} is filled in by the game: keep it as it is.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Space Gravel', nl: 'Ruimtegruis', fr: 'Gravier de l’espace', de: 'Weltraumkies' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same rocks for everyone', nl: 'Voor iedereen dezelfde rotsen', fr: 'Les mêmes rochers pour tous', de: 'Für alle die gleichen Felsen' },
  aboutClassic: { en: 'Fly between the rocks and shoot them to bits', nl: 'Vlieg tussen de rotsen en schiet ze tot gruis', fr: 'Volez entre les rochers et réduisez-les en miettes', de: 'Flieg zwischen den Felsen und schieß sie klein' },
  together: { en: 'Together', nl: 'Samen', fr: 'Ensemble', de: 'Zusammen' },
  aboutTogether: { en: 'Two rockets, two people, one phone', nl: 'Twee raketten, twee mensen, één telefoon', fr: 'Deux fusées, deux personnes, un téléphone', de: 'Zwei Raketen, zwei Leute, ein Handy' },
  walls: { en: 'Closed box', nl: 'Gesloten doos', fr: 'Boîte fermée', de: 'In der Kiste' },
  aboutWalls: { en: 'Everything bounces off the edges', nl: 'Alles stuitert tegen de randen', fr: 'Tout rebondit sur les bords', de: 'Alles prallt an den Rändern ab' },
  star: { en: 'Heavy star', nl: 'Zware ster', fr: 'Étoile lourde', de: 'Schwerer Stern' },
  aboutStar: { en: 'A star in the middle pulls at you and your shots', nl: 'Een ster in het midden trekt aan jou en je schoten', fr: 'Une étoile au centre vous attire, vous et vos tirs', de: 'Ein Stern in der Mitte zieht dich und deine Schüsse an' },
  anchor: { en: 'Anchored', nl: 'Voor anker', fr: 'À l’ancre', de: 'Vor Anker' },
  aboutAnchor: { en: 'You cannot fly, only turn', nl: 'Je kunt niet vliegen, alleen draaien', fr: 'Impossible de voler, vous ne faites que tourner', de: 'Du kannst nicht fliegen, nur drehen' },
  still: { en: 'Standstill', nl: 'Stilstand', fr: 'Temps suspendu', de: 'Stillstand' },
  aboutStill: { en: 'Time nearly stops when you let go', nl: 'De tijd staat bijna stil als je loslaat', fr: 'Le temps s’arrête presque quand vous relâchez', de: 'Die Zeit steht fast still, wenn du loslässt' },

  aboutEasy: { en: 'Few, slow rocks and four rockets', nl: 'Weinig, trage rotsen en vier raketten', fr: 'Peu de rochers, lents, et quatre fusées', de: 'Wenige, langsame Felsen und vier Raketen' },
  aboutMedium: { en: 'More rocks, three rockets', nl: 'Meer rotsen, drie raketten', fr: 'Plus de rochers, trois fusées', de: 'Mehr Felsen, drei Raketen' },
  aboutHard: { en: 'Many fast rocks and sharp drones', nl: 'Veel snelle rotsen en drones die goed mikken', fr: 'Beaucoup de rochers rapides et des drones précis', de: 'Viele schnelle Felsen und treffsichere Drohnen' },

  // On the board
  wave: { en: 'Wave {n}', nl: 'Golf {n}', fr: 'Vague {n}', de: 'Welle {n}' },
  showButtons: { en: 'Show steering buttons', nl: 'Toon stuurknoppen', fr: 'Afficher les boutons de pilotage', de: 'Steuertasten anzeigen' },
  showButtonsInfo: { en: 'Turn and thrust with buttons', nl: 'Draaien en gas geven met knoppen', fr: 'Tourner et accélérer avec des boutons', de: 'Drehen und Schub geben mit Tasten' },
  turnLeft: { en: 'Turn left', nl: 'Naar links draaien', fr: 'Tourner à gauche', de: 'Nach links drehen' },
  turnRight: { en: 'Turn right', nl: 'Naar rechts draaien', fr: 'Tourner à droite', de: 'Nach rechts drehen' },
  thrust: { en: 'Engine', nl: 'Motor', fr: 'Moteur', de: 'Motor' },

  // How to play
  ruleSteer: {
    en: 'Put your finger anywhere on the screen and push it the way you want to go. A small push only turns the rocket, a longer push starts the engine. It shoots by itself. Arrow keys work too.',
    nl: 'Zet je vinger ergens op het scherm en duw in de richting die je op wilt. Een klein duwtje draait de raket alleen, bij een langere duw start de motor. Hij schiet vanzelf. Pijltjestoetsen werken ook.',
    fr: 'Posez le doigt n’importe où sur l’écran et poussez dans la direction voulue. Une petite poussée fait seulement tourner la fusée, une plus longue allume le moteur. Elle tire toute seule. Les touches fléchées marchent aussi.',
    de: 'Leg den Finger irgendwo auf den Bildschirm und schiebe ihn dorthin, wo du hinwillst. Ein kleiner Schub dreht die Rakete nur, ein längerer startet den Motor. Sie schießt von selbst. Pfeiltasten gehen auch.'
  },
  ruleAnchor: {
    en: 'Your rocket stays in the middle. Push your finger the way you want to shoot. It shoots by itself. The arrow keys left and right work too.',
    nl: 'Je raket blijft in het midden. Duw je vinger in de richting waarin je wilt schieten. Hij schiet vanzelf. De pijltjestoetsen links en rechts werken ook.',
    fr: 'Votre fusée reste au centre. Poussez le doigt dans la direction où vous voulez tirer. Elle tire toute seule. Les flèches gauche et droite marchent aussi.',
    de: 'Deine Rakete bleibt in der Mitte. Schiebe den Finger dorthin, wohin du schießen willst. Sie schießt von selbst. Die Pfeiltasten links und rechts gehen auch.'
  },
  ruleTogether: {
    en: 'Sit on either side of the phone. A finger on the lower half steers the green rocket, a finger on the upper half the pink one. With keys: the arrows, and A, D and W. The rockets left are for both of you.',
    nl: 'Ga elk aan een kant van de telefoon zitten. Een vinger op de onderste helft stuurt de groene raket, een vinger op de bovenste helft de roze. Met toetsen: de pijltjes, en A, D en W. De raketten die over zijn, delen jullie.',
    fr: 'Asseyez-vous de part et d’autre du téléphone. Un doigt sur la moitié du bas pilote la fusée verte, un doigt sur celle du haut la rose. Au clavier : les flèches, et A, D et W. Vous partagez les fusées restantes.',
    de: 'Setzt euch auf je eine Seite des Handys. Ein Finger auf der unteren Hälfte steuert die grüne Rakete, einer auf der oberen die rosa. Mit Tasten: die Pfeile sowie A, D und W. Die übrigen Raketen teilt ihr euch.'
  },
  ruleRocks: {
    en: 'A large rock breaks in two, and so does a middle one. The small ones become gravel. Smaller rocks are worth more: 20, 50 and 100 points.',
    nl: 'Een grote rots breekt in twee, en een middelgrote ook. De kleine worden gruis. Kleinere rotsen zijn meer waard: 20, 50 en 100 punten.',
    fr: 'Un grand rocher se casse en deux, un moyen aussi. Les petits deviennent du gravier. Plus un rocher est petit, plus il rapporte : 20, 50 et 100 points.',
    de: 'Ein großer Felsen bricht in zwei Teile, ein mittlerer auch. Die kleinen werden zu Kies. Kleinere Felsen zählen mehr: 20, 50 und 100 Punkte.'
  },
  ruleEdges: {
    en: 'What leaves on one side comes back on the other. That goes for you, the rocks and your shots.',
    nl: 'Wat er aan de ene kant uit gaat, komt aan de andere kant terug. Dat geldt voor jou, de rotsen en je schoten.',
    fr: 'Ce qui sort d’un côté revient de l’autre : vous, les rochers et vos tirs.',
    de: 'Was auf einer Seite verschwindet, kommt auf der anderen zurück: du, die Felsen und deine Schüsse.'
  },
  ruleStar: {
    en: 'Do not touch the star. Fast around it is safer than slow.',
    nl: 'Raak de ster niet aan. Er snel omheen vliegen is veiliger dan traag.',
    fr: 'Ne touchez pas l’étoile. Tourner vite autour est plus sûr que lentement.',
    de: 'Berühre den Stern nicht. Schnell um ihn herum ist sicherer als langsam.'
  },
  ruleDrone: {
    en: 'Now and then a lost drone comes by and shoots at you. It is worth 200 points.',
    nl: 'Af en toe komt er een verdwaalde drone langs die op je schiet. Hij is 200 punten waard.',
    fr: 'De temps en temps, un drone égaré passe et vous tire dessus. Il vaut 200 points.',
    de: 'Ab und zu kommt eine verirrte Drohne vorbei und schießt auf dich. Sie bringt 200 Punkte.'
  },
  ruleGift: {
    en: 'Fly through a golden ring for a shield. It stops one hit.',
    nl: 'Vlieg door een gouden ring voor een schild. Dat houdt één botsing tegen.',
    fr: 'Traversez un anneau doré pour obtenir un bouclier. Il arrête un choc.',
    de: 'Flieg durch einen goldenen Ring, dann bekommst du einen Schild. Er hält einen Treffer ab.'
  },
  ruleLives: {
    en: 'After every third wave you get an extra rocket, up to five.',
    nl: 'Na elke derde golf krijg je een raket erbij, tot vijf.',
    fr: 'Toutes les trois vagues, vous gagnez une fusée, jusqu’à cinq.',
    de: 'Nach jeder dritten Welle bekommst du eine Rakete dazu, höchstens fünf.'
  },
  ruleDaily: {
    en: 'Everyone gets the same rocks today. You can play as often as you like.',
    nl: 'Vandaag krijgt iedereen dezelfde rotsen. Je mag zo vaak spelen als je wilt.',
    fr: 'Aujourd’hui, tout le monde a les mêmes rochers. Vous pouvez jouer autant que vous voulez.',
    de: 'Heute bekommen alle die gleichen Felsen. Du kannst so oft spielen, wie du willst.'
  },

  // The pop-up at the end
  over_lives: { en: 'Out of rockets', nl: 'Geen raketten meer', fr: 'Plus de fusées', de: 'Keine Raketen mehr' },

  // The statistics page
  statBeaten: { en: 'Rocks', nl: 'Rotsen', fr: 'Rochers', de: 'Felsen' },
  statWave: { en: 'Furthest wave', nl: 'Verste golf', fr: 'Vague atteinte', de: 'Weiteste Welle' }
};
