/*
  1560 Games Gable Cat, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  texts.js: all words of this game, in four languages.
  Texts that every game uses, such as Easy, are in language.js, and those of the arcade games in arcade-texts.js.
  {n} and the other names between braces are filled in by the game: keep them as they are.

  Dutch: waiting for a check by a native speaker. French and German: NOT CHECKED yet by a speaker.
*/
const TEXTS = {
  gameName: { en: 'Gable Cat', nl: 'Gevelkat', fr: 'Chat des pignons', de: 'Giebelkatze' },

  // The ways to play. The other names are in language.js.
  aboutDaily: { en: 'The same roofs for everyone', nl: 'Voor iedereen dezelfde daken', fr: 'Les mêmes toits pour tous', de: 'Für alle die gleichen Dächer' },
  journey: { en: 'Journey', nl: 'Tocht', fr: 'Voyage', de: 'Reise' },
  aboutJourney: { en: 'Twelve streets, a bell at the end of each', nl: 'Twaalf straten, met telkens een klok aan het eind', fr: 'Douze rues, avec une cloche au bout', de: 'Zwölf Straßen, jede mit einer Glocke am Ende' },
  streets: { en: 'New streets', nl: 'Nieuwe straten', fr: 'Nouvelles rues', de: 'Neue Straßen' },
  aboutStreets: { en: 'Endless streets, each with its own number', nl: 'Eindeloos veel straten, elk met een eigen nummer', fr: 'Des rues à l’infini, chacune avec son numéro', de: 'Endlos viele Straßen, jede mit eigener Nummer' },
  streetsPick: { en: 'Which number? A number gives everyone the same street.', nl: 'Welk nummer? Een nummer geeft iedereen dezelfde straat.', fr: 'Quel numéro ? Un numéro donne la même rue à tous.', de: 'Welche Nummer? Eine Nummer gibt allen die gleiche Straße.' },
  streetsOther: { en: 'Other street', nl: 'Andere straat', fr: 'Autre rue', de: 'Andere Straße' },
  streetsName: { en: 'Street {n}', nl: 'Straat {n}', fr: 'Rue {n}', de: 'Straße {n}' },
  aboutClassic: { en: 'Roofs without end. How far do you get?', nl: 'Daken zonder einde. Hoe ver kom je?', fr: 'Des toits sans fin. Jusqu’où irez-vous ?', de: 'Dächer ohne Ende. Wie weit kommst du?' },
  run: { en: 'On the run', nl: 'Op de loop', fr: 'En fuite', de: 'Auf der Flucht' },
  aboutRun: { en: 'The cat never stops. You only jump', nl: 'De kat stopt nooit. Jij springt alleen', fr: 'Le chat ne s’arrête jamais. Vous ne faites que sauter', de: 'Die Katze hält nie an. Du springst nur' },
  night: { en: 'By night', nl: 'Bij nacht', fr: 'De nuit', de: 'Bei Nacht' },
  aboutNight: { en: 'You only see what is close by', nl: 'Je ziet alleen wat dichtbij is', fr: 'Vous ne voyez que ce qui est proche', de: 'Du siehst nur, was nah ist' },
  ice: { en: 'Slippery', nl: 'Spekglad', fr: 'Ça glisse', de: 'Spiegelglatt' },
  aboutIce: { en: 'Ice on the roofs: stopping takes long', nl: 'IJs op de daken: stoppen duurt lang', fr: 'Du verglas sur les toits : freinez à temps', de: 'Eis auf den Dächern: Bremsen dauert lange' },
  feather: { en: 'Light as a feather', nl: 'Vederlicht', fr: 'Léger comme une plume', de: 'Federleicht' },
  aboutFeather: { en: 'High, slow jumps', nl: 'Hoge, trage sprongen', fr: 'Des sauts hauts et lents', de: 'Hohe, langsame Sprünge' },

  aboutEasy: { en: 'Nine lives, calm roofs at first', nl: 'Negen levens, eerst rustige daken', fr: 'Neuf vies, des toits d’abord tranquilles', de: 'Neun Leben, anfangs ruhige Dächer' },
  aboutMedium: { en: 'Six lives, birds and awnings', nl: 'Zes levens, vogels en luifels', fr: 'Six vies, des oiseaux et des auvents', de: 'Sechs Leben, Vögel und Markisen' },
  aboutHard: { en: 'Three lives, hoists and dogs at once', nl: 'Drie levens, meteen hijsliften en honden', fr: 'Trois vies, treuils et chiens dès le début', de: 'Drei Leben, gleich Aufzüge und Hunde' },

  // The streets of the journey
  pickRules: { en: 'Pick a street.', nl: 'Kies een straat.', fr: 'Choisissez une rue.', de: 'Wähle eine Straße.' },
  otherRules: { en: 'Other street', nl: 'Andere straat', fr: 'Autre rue', de: 'Andere Straße' },
  nextStreet: { en: 'Next street', nl: 'Volgende straat', fr: 'Rue suivante', de: 'Nächste Straße' },
  stars0: { en: 'Not finished yet', nl: 'Nog niet uitgespeeld', fr: 'Pas encore terminée', de: 'Noch nicht geschafft' },
  stars1: { en: '★☆☆', nl: '★☆☆', fr: '★☆☆', de: '★☆☆' },
  stars2: { en: '★★☆', nl: '★★☆', fr: '★★☆', de: '★★☆' },
  stars3: { en: '★★★', nl: '★★★', fr: '★★★', de: '★★★' },
  baker: { en: '1. Baker Street', nl: '1. Bakkerstraat', fr: '1. Rue du Boulanger', de: '1. Bäckerstraße' },
  mill: { en: '2. Mill Street', nl: '2. Molenstraat', fr: '2. Rue du Moulin', de: '2. Mühlenstraße' },
  market: { en: '3. Market Street', nl: '3. Marktstraat', fr: '3. Rue du Marché', de: '3. Marktstraße' },
  canal: { en: '4. Canal Street', nl: '4. Reistraat', fr: '4. Rue du Canal', de: '4. Kanalstraße' },
  smith: { en: '5. Smith Street', nl: '5. Smidsstraat', fr: '5. Rue du Forgeron', de: '5. Schmiedestraße' },
  weaver: { en: '6. Weaver Street', nl: '6. Weversstraat', fr: '6. Rue des Tisserands', de: '6. Weberstraße' },
  hoist: { en: '7. Hoist Street', nl: '7. Takelstraat', fr: '7. Rue du Treuil', de: '7. Kranstraße' },
  dog: { en: '8. Dog Street', nl: '8. Hondstraat', fr: '8. Rue du Chien', de: '8. Hundestraße' },
  church: { en: '9. Church Street', nl: '9. Kerkstraat', fr: '9. Rue de l’Église', de: '9. Kirchstraße' },
  chimney: { en: '10. Chimney Street', nl: '10. Schouwstraat', fr: '10. Rue des Cheminées', de: '10. Schornsteinstraße' },
  harbour: { en: '11. Harbour Street', nl: '11. Havenstraat', fr: '11. Rue du Port', de: '11. Hafenstraße' },
  belfry: { en: '12. Belfry Street', nl: '12. Belfortstraat', fr: '12. Rue du Beffroi', de: '12. Belfriedstraße' },

  // While playing
  slideToWalk: { en: 'Hold ‹ or › to walk, swipe up to jump', nl: 'Houd ‹ of › vast om te lopen, veeg omhoog om te springen', fr: 'Maintenez ‹ ou › pour marcher, glissez vers le haut pour sauter', de: 'Halte ‹ oder › zum Laufen, wische hoch zum Springen' },
  useButtons: { en: 'Use the buttons to start', nl: 'Begin met de knoppen', fr: 'Commencez avec les boutons', de: 'Starte mit den Tasten' },
  tapToRun: { en: 'Tap to run. Tap again to jump', nl: 'Tik om te lopen. Tik nog eens om te springen', fr: 'Touchez pour courir, puis pour sauter', de: 'Tippe zum Laufen, dann zum Springen' },
  touchToGoOn: { en: 'Touch to go on', nl: 'Raak het scherm aan om verder te gaan', fr: 'Touchez pour continuer', de: 'Berühre den Bildschirm zum Weiterspielen' },
  metres: { en: '{n} m', nl: '{n} m', fr: '{n} m', de: '{n} m' },
  fishOf: { en: '{n} of {all} fish', nl: '{n} van {all} vissen', fr: '{n} poissons sur {all}', de: '{n} von {all} Fischen' },
  jump: { en: 'Jump', nl: 'Springen', fr: 'Sauter', de: 'Springen' },
  showButtons: { en: 'Show buttons instead of using one thumb', nl: 'Toon knoppen in plaats van met één duim te spelen', fr: 'Afficher des boutons au lieu de jouer avec un pouce', de: 'Tasten anzeigen statt mit einem Daumen zu spielen' },

  firstDog: { en: 'A dog! It barks first, then runs straight at you. Jump over it. Touch to go on', nl: 'Een hond! Hij blaft eerst en rent dan recht op je af. Spring erover. Raak het scherm aan om verder te gaan', fr: 'Un chien ! Il aboie d’abord, puis fonce droit sur vous. Sautez par-dessus. Touchez pour continuer', de: 'Ein Hund! Er bellt erst und rennt dann geradeaus auf dich zu. Spring darüber. Berühre den Bildschirm zum Weiterspielen' },

  // The breeds, see BREEDS in rules.js
  pickBreed: { en: 'Which cat?', nl: 'Welke kat?', fr: 'Quel chat ?', de: 'Welche Katze?' },
  ginger: { en: 'Ginger cat', nl: 'Rosse kat', fr: 'Chat roux', de: 'Rote Katze' },
  about_ginger: { en: 'Good at everything', nl: 'Goed in alles', fr: 'Bon en tout', de: 'Kann alles gut' },
  siamese: { en: 'Siamese', nl: 'Siamees', fr: 'Siamois', de: 'Siamkatze' },
  about_siamese: { en: 'Jumps higher, runs a bit slower', nl: 'Springt hoger, loopt wat trager', fr: 'Saute plus haut, court un peu moins vite', de: 'Springt höher, läuft etwas langsamer' },
  bengal: { en: 'Bengal', nl: 'Bengaal', fr: 'Bengal', de: 'Bengalkatze' },
  about_bengal: { en: 'Runs faster, but does not stop as quickly', nl: 'Loopt sneller, maar staat minder vlug stil', fr: 'Court plus vite, mais s’arrête moins vite', de: 'Läuft schneller, bleibt aber nicht so schnell stehen' },
  coon: { en: 'Maine Coon', nl: 'Maine Coon', fr: 'Maine Coon', de: 'Maine Coon' },
  about_coon: { en: 'So big that dogs bark longer first, but slow to get going', nl: 'Zo groot dat honden eerst langer blaffen, maar komt traag op gang', fr: 'Si grand que les chiens aboient plus longtemps, mais lent à démarrer', de: 'So groß, dass Hunde erst länger bellen, kommt aber langsam in Gang' },
  breedNote: { en: 'Every cat can pass every street. Your choice counts from your next new game. The Daily always has the ginger cat, so that you can compare scores.', nl: 'Elke kat raakt door elke straat. Je keuze telt vanaf je volgende nieuwe spel. Het dagelijkse spel heeft altijd de rosse kat, zodat je scores kunt vergelijken.', fr: 'Chaque chat peut passer toutes les rues. Votre choix compte dès la prochaine nouvelle partie. Le jeu du jour a toujours le chat roux, pour pouvoir comparer les scores.', de: 'Jede Katze schafft jede Straße. Deine Wahl zählt ab deinem nächsten neuen Spiel. Das tägliche Spiel hat immer die rote Katze, damit ihr Punkte vergleichen könnt.' },

  // How to play
  ruleGoal: {
    en: 'Run and jump over the roofs to the end of the street, and jump up to ring the bell. If you fall in the canal or meet a dog, you lose one of your nine lives, and start again at the last roof.',
    nl: 'Loop en spring over de daken tot het eind van de straat, en spring daar omhoog om de klok te luiden. Val je in de rei of loop je tegen een hond, dan kost dat een van je negen levens, en begin je opnieuw op het laatste dak.',
    fr: 'Courez et sautez sur les toits jusqu’au bout de la rue, puis sautez pour sonner la cloche. Si vous tombez dans le canal ou croisez un chien, vous perdez une de vos neuf vies et repartez du dernier toit.',
    de: 'Lauf und spring über die Dächer bis ans Ende der Straße und spring dort hoch, um die Glocke zu läuten. Fällst du in den Kanal oder triffst du einen Hund, kostet das eins deiner neun Leben, und du beginnst wieder auf dem letzten Dach.'
  },
  ruleStreets: {
    en: 'The game makes these streets itself, from building blocks. They slowly get harder, with a calmer one now and then. The same number is the same street for everyone, so you can try the one of a friend.',
    nl: 'Het spel maakt deze straten zelf, met bouwstenen. Ze worden langzaam moeilijker, met af en toe een rustigere. Hetzelfde nummer is voor iedereen dezelfde straat, dus je kunt ook die van een vriend proberen.',
    fr: 'Le jeu construit ces rues lui-même, avec des blocs. Elles deviennent peu à peu plus difficiles, avec parfois une plus calme. Un même numéro donne la même rue à tous : essayez celle d’un ami.',
    de: 'Das Spiel baut diese Straßen selbst, aus Bausteinen. Sie werden langsam schwieriger, ab und zu ist eine ruhigere dabei. Die gleiche Nummer ist für alle die gleiche Straße, du kannst also auch die eines Freundes probieren.'
  },
  ruleEndless: {
    en: 'The roofs go on for ever and get harder. Every metre is a point, a fish is 5, and a bird you chase away 10.',
    nl: 'De daken gaan altijd door en worden moeilijker. Elke meter is een punt, een vis 5, en een vogel die je wegjaagt 10.',
    fr: 'Les toits continuent sans fin et deviennent plus difficiles. Un mètre vaut un point, un poisson 5, un oiseau chassé 10.',
    de: 'Die Dächer hören nie auf und werden schwieriger. Jeder Meter ist ein Punkt, ein Fisch 5 und ein verjagter Vogel 10.'
  },
  ruleThumb: {
    en: 'Rest your thumb below the board: on the right side the cat runs to the right, on the left side to the left. Slide back a little to turn around, wherever your thumb is. Let go to stop. Swipe up to jump, you may let go while you do. Pull your thumb back down for a short jump. A tap on the board jumps too. You can also choose buttons above.',
    nl: 'Leg je duim onder het bord: aan de rechterkant loopt de kat naar rechts, aan de linkerkant naar links. Schuif een klein stukje terug om om te keren, waar je duim ook ligt. Laat los om te stoppen. Veeg omhoog om te springen, je mag daarbij loslaten. Trek je duim weer omlaag voor een korte sprong. Tikken op het bord is ook springen. Je kunt hierboven ook knoppen kiezen.',
    fr: 'Posez le pouce sous le plateau : à droite, le chat court vers la droite, à gauche, vers la gauche. Glissez un peu en arrière pour faire demi-tour, où que soit votre pouce. Relâchez pour vous arrêter. Glissez vers le haut pour sauter, vous pouvez relâcher en même temps. Ramenez le pouce vers le bas pour un saut court. Toucher le plateau fait aussi sauter. Vous pouvez aussi choisir des boutons ci-dessus.',
    de: 'Leg den Daumen unter das Spielfeld: Auf der rechten Seite läuft die Katze nach rechts, auf der linken nach links. Schieb den Daumen ein kleines Stück zurück, um umzukehren, egal wo er liegt. Lass los, um anzuhalten. Wische hoch zum Springen, dabei darfst du loslassen. Zieh den Daumen wieder herunter für einen kurzen Sprung. Auch Tippen auf das Spielfeld ist Springen. Oben kannst du auch Tasten wählen.'
  },
  ruleRun: {
    en: 'The cat runs by itself, faster and faster. Tap to jump, and hold for a higher jump.',
    nl: 'De kat loopt vanzelf, steeds sneller. Tik om te springen, en houd vast voor een hogere sprong.',
    fr: 'Le chat court tout seul, de plus en plus vite. Touchez pour sauter, et maintenez pour sauter plus haut.',
    de: 'Die Katze läuft von selbst, immer schneller. Tippe zum Springen und halte für einen höheren Sprung.'
  },
  ruleNight: { en: 'It is dark: you only see what is around the cat.', nl: 'Het is donker: je ziet alleen wat rond de kat is.', fr: 'Il fait noir : vous ne voyez qu’autour du chat.', de: 'Es ist dunkel: Du siehst nur, was um die Katze herum ist.' },
  ruleIce: { en: 'The roofs are slippery. Let go in time.', nl: 'De daken zijn glad. Laat op tijd los.', fr: 'Les toits glissent. Relâchez à temps.', de: 'Die Dächer sind glatt. Lass rechtzeitig los.' },
  ruleFeather: { en: 'The cat weighs almost nothing, so it jumps higher and falls slowly.', nl: 'De kat weegt bijna niets, dus springt ze hoger en valt ze traag.', fr: 'Le chat ne pèse presque rien : il saute plus haut et retombe lentement.', de: 'Die Katze wiegt fast nichts, also springt sie höher und fällt langsam.' },
  ruleRoofs: {
    en: 'You can jump on washing lines from below. An awning throws you up high. Loose boards fall when you stand on them. A chimney with a red band blows out hot steam: wait until it stops.',
    nl: 'Op waslijnen kun je van onderaf springen. Een luifel gooit je hoog op. Losse planken vallen als je erop staat. Een schouw met een rode band blaast hete stoom: wacht tot het stopt.',
    fr: 'On peut sauter sur les cordes à linge par en dessous. Un auvent vous lance très haut. Les planches branlantes tombent sous vos pattes. Une cheminée à bande rouge crache de la vapeur : attendez qu’elle s’arrête.',
    de: 'Auf Wäscheleinen kannst du von unten springen. Eine Markise wirft dich hoch. Lose Bretter fallen, wenn du darauf stehst. Ein Schornstein mit rotem Band bläst heißen Dampf: Warte, bis er aufhört.'
  },
  about_fish: { en: 'Catch as many as you can.', nl: 'Vang er zoveel je kunt.', fr: 'Attrapez-en le plus possible.', de: 'Fang so viele, wie du kannst.' },
  about_pigeon: { en: 'Jump on top of a pigeon and it flies away. Do not walk into it.', nl: 'Spring boven op een duif en ze vliegt weg. Loop er niet tegenaan.', fr: 'Sautez sur un pigeon et il s’envole. Ne lui rentrez pas dedans.', de: 'Spring auf eine Taube, und sie fliegt weg. Lauf nicht gegen sie.' },
  about_gull: { en: 'The same goes for a gull, but it flies to and fro.', nl: 'Bij een meeuw ook, maar die vliegt heen en weer.', fr: 'Pareil pour une mouette, mais elle va et vient.', de: 'Bei einer Möwe auch, aber sie fliegt hin und her.' },
  about_dog: { en: 'Too big to jump on. It barks first, and then runs straight at you: jump over it. At a chimney or an edge it gives up and walks away.', nl: 'Te groot om op te springen. Hij blaft eerst en rent dan recht op je af: spring erover. Bij een schouw of een rand geeft hij het op en loopt hij weg.', fr: 'Trop grand pour lui sauter dessus. Il aboie d’abord, puis fonce droit sur vous : sautez par-dessus. Devant une cheminée ou un bord, il abandonne et s’éloigne.', de: 'Zu groß, um daraufzuspringen. Er bellt erst und rennt dann geradeaus auf dich zu: Spring darüber. An einem Schornstein oder einer Kante gibt er auf und geht weg.' },
  ruleStars: {
    en: 'One star for ringing the bell, one for catching three quarters of the fish, and one for not losing a life.',
    nl: 'Eén ster als je de klok luidt, één voor drie kwart van de vissen, en één als je geen enkel leven verliest.',
    fr: 'Une étoile pour la cloche, une pour les trois quarts des poissons, et une si vous ne perdez aucune vie.',
    de: 'Ein Stern für die Glocke, einer für drei Viertel der Fische und einer, wenn du kein Leben verlierst.'
  },
  ruleLives: {
    en: 'For every 50 fish you get a lost life back.',
    nl: 'Voor elke 50 vissen krijg je een verloren leven terug.',
    fr: 'Tous les 50 poissons, vous récupérez une vie perdue.',
    de: 'Für je 50 Fische bekommst du ein verlorenes Leben zurück.'
  },
  ruleDaily: {
    en: 'Everyone gets the same roofs today. You can play as often as you like.',
    nl: 'Vandaag krijgt iedereen dezelfde daken. Je mag zo vaak spelen als je wilt.',
    fr: 'Aujourd’hui, tout le monde a les mêmes toits. Jouez autant que vous voulez.',
    de: 'Heute bekommen alle die gleichen Dächer. Du kannst so oft spielen, wie du willst.'
  },
  ruleKeys: {
    en: 'With a keyboard: the arrows left and right, and up or the space bar to jump. P pauses.',
    nl: 'Met een toetsenbord: pijltjes links en rechts, en omhoog of de spatiebalk om te springen. P is pauze.',
    fr: 'Au clavier : flèches gauche et droite, et haut ou espace pour sauter. P met en pause.',
    de: 'Mit Tastatur: Pfeile links und rechts, und hoch oder Leertaste zum Springen. P macht Pause.'
  },

  // The pop-up at the end
  over_won: { en: 'The bell rings!', nl: 'De klok luidt!', fr: 'La cloche sonne !', de: 'Die Glocke läutet!' },
  over_lost: { en: 'Out of lives', nl: 'Geen levens meer', fr: 'Plus de vies', de: 'Keine Leben mehr' },
  livesLost: { en: ['{n} life lost.', '{n} lives lost.'], nl: ['{n} leven verloren.', '{n} levens verloren.'], fr: ['{n} vie perdue.', '{n} vies perdues.'], de: ['{n} Leben verloren.', '{n} Leben verloren.'] },
  noLivesLost: { en: 'No life lost.', nl: 'Geen leven verloren.', fr: 'Aucune vie perdue.', de: 'Kein Leben verloren.' },
  tryAgain: { en: 'Take your time: only the steam and the hoists have a rhythm.', nl: 'Neem je tijd: alleen de stoom en de hijsliften hebben een ritme.', fr: 'Prenez votre temps : seuls la vapeur et les treuils ont un rythme.', de: 'Lass dir Zeit: Nur Dampf und Aufzüge haben einen Takt.' },

  // The statistics page
  statFish: { en: 'Fish', nl: 'Vissen', fr: 'Poissons', de: 'Fische' },
  statStars: { en: 'Stars', nl: 'Sterren', fr: 'Étoiles', de: 'Sterne' },
  statFar: { en: 'Furthest', nl: 'Verste', fr: 'Distance max.', de: 'Rekordweite' }
};
